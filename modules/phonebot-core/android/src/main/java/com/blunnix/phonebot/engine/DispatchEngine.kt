package com.blunnix.phonebot.engine

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import com.blunnix.phonebot.channels.ChannelFactory
import com.blunnix.phonebot.channels.SendResult
import com.blunnix.phonebot.config.ConfigRepository
import com.blunnix.phonebot.config.SecretStore
import com.blunnix.phonebot.db.LogDao
import com.blunnix.phonebot.db.OutboxDao
import com.blunnix.phonebot.db.PhoneBotDatabase
import com.blunnix.phonebot.db.RuleDao
import com.blunnix.phonebot.db.TargetDao
import com.blunnix.phonebot.model.DeliveryStatus
import com.blunnix.phonebot.model.LogRecord
import com.blunnix.phonebot.model.OutboxRecord
import com.blunnix.phonebot.model.RuleRecord
import com.blunnix.phonebot.model.TargetRecord
import com.blunnix.phonebot.runtime.RuntimeEvents
import com.blunnix.phonebot.service.RuntimeState
import com.blunnix.phonebot.util.Json
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import com.blunnix.phonebot.util.Time
import com.blunnix.phonebot.util.redactSecrets
import java.util.UUID
import org.json.JSONObject

/**
 * The event pipeline: event -> matching rules -> rendered message -> outbox ->
 * channel.
 *
 * The outbox row is written **before** the first delivery attempt, so a process
 * death mid-send leaves a `pending` row that the retry worker picks up.
 */
object DispatchEngine {

  private const val STALE_SENDING_MS = 15 * 60 * 1000L

  /** Serializes rule matching/enqueue so cooldown and armed checks are atomic. */
  private val matchLock = Any()

  fun handleEvent(context: Context, event: TriggerEvent) = synchronized(matchLock) {
    handleEventLocked(context, event)
  }

  private fun handleEventLocked(context: Context, event: TriggerEvent) {
    if (RuntimeState.isPaused(context)) {
      return
    }

    val db = PhoneBotDatabase.get(context).writableDatabase
    val rules = RuleDao.enabledByTrigger(db, event.type)
    if (rules.isEmpty()) {
      return
    }

    val variables = EventContext.build(context, event)

    for (rule in rules) {
      if (TriggerMatcher.isCoolingDown(rule)) {
        continue
      }
      if (TriggerMatcher.isWithinQuietHours(rule)) {
        continue
      }
      val rearm: (Boolean) -> Unit = { armed -> RuleDao.setArmed(db, rule.id, armed) }
      if (!TriggerMatcher.matches(rule, event, onRearm = rearm)) {
        continue
      }

      val template = ConfigRepository.findTemplate(context, rule.templateId) ?: continue
      val body = TemplateRenderer.render(template.body, variables).text
      if (body.isBlank()) {
        continue
      }

      val enqueued = enqueueForTargets(context, db, rule, event, body, variables)

      if (enqueued > 0) {
        RuleDao.markFired(db, rule.id, Time.iso(event.at))
        if (event.type == TriggerTypes.BATTERY_LOW || event.type == TriggerTypes.BATTERY_FULL) {
          RuleDao.setArmed(db, rule.id, false)
        }
      }
    }

    LogDao.prune(db)
    OutboxDao.pruneFinished(db)
  }

  fun drain(context: Context) {
    val db = PhoneBotDatabase.get(context).writableDatabase
    OutboxDao.recoverStaleSending(db, Time.now() - STALE_SENDING_MS)
    val due = OutboxDao.pendingDue(db, Time.now(), limit = 20)
    for (record in due) {
      dispatchOutbox(context, record.id)
    }
  }

  fun dispatchOutbox(context: Context, outboxId: String): SendResult? {
    val db = PhoneBotDatabase.get(context).writableDatabase
    val record = OutboxDao.findById(db, outboxId) ?: return null
    if (!OutboxDao.claimForSending(db, outboxId, Time.now())) {
      return null
    }
    val language = RuntimeState.language(context)

    val target = TargetDao.findById(db, record.targetId)
    if (target == null || !target.enabled) {
      val unavailableMessage = NativeStrings.get(language, NativeText.TARGET_UNAVAILABLE)
      OutboxDao.markDead(db, outboxId, record.attempts, unavailableMessage)
      val unavailable = SendResult(
        ok = false,
        httpStatus = null,
        latencyMs = 0,
        retryable = false,
        errorCode = "target_unavailable",
        errorMessage = unavailableMessage
      )
      writeLog(
        db = db,
        record = record,
        status = DeliveryStatus.DEAD,
        result = unavailable,
        attempts = record.attempts + 1,
        language = language
      )
      return unavailable
    }

    val payload = Json.decodeObject(record.payload)
    val message = OutgoingMessage(
      title = Json.string(payload, "title"),
      body = Json.string(payload, "body")
    )

    val channel = ChannelFactory.forTarget(target, language)
    val result = if (channel == null) {
      SendResult(
        ok = false,
        httpStatus = null,
        latencyMs = 0,
        retryable = false,
        errorCode = "unsupported_target",
        errorMessage = NativeStrings.get(
          language,
          NativeText.TARGET_UNSUPPORTED,
          target.type
        )
      )
    } else {
      val secrets = SecretStore(context)
      channel.send(target, message) { field -> secrets.get(target.id, field) }
    }

    val attempts = record.attempts + 1

    when {
      result.ok -> {
        OutboxDao.markSent(db, outboxId)
        writeLog(db, record, DeliveryStatus.SENT, result, attempts, language)
      }

      !result.retryable || RetryPolicy.isExhausted(attempts) -> {
        OutboxDao.markDead(db, outboxId, attempts, result.errorMessage)
        writeLog(db, record, DeliveryStatus.DEAD, result, attempts, language)
      }

      else -> {
        val delay = result.retryAfterMs ?: RetryPolicy.delayFor(attempts) ?: 21_600_000L
        OutboxDao.markRetry(db, outboxId, attempts, Time.now() + delay, result.errorMessage)
        DispatchScheduler.schedule(context, outboxId, delay)
        writeLog(db, record, DeliveryStatus.FAILED, result, attempts, language)
      }
    }

    return result
  }

  /** Sends an explicit test message to a single target, bypassing the outbox. */
  fun sendTest(context: Context, target: TargetRecord): SendResult {
    val language = RuntimeState.language(context)
    val variables = mapOf(
      "evento" to NativeStrings.get(language, NativeText.TEST_EVENT),
      "fecha" to Time.date(),
      "hora" to Time.clock(),
      "dispositivo" to "${android.os.Build.MANUFACTURER} ${android.os.Build.MODEL}".trim(),
      "nivel_bateria" to "",
      "cargando" to "",
      "ssid" to "",
      "app_name" to "",
      "titulo" to "",
      "mensaje" to ""
    )

    val title = subjectFor(target, variables)
      .ifBlank { NativeStrings.get(language, NativeText.TEST_TITLE) }

    val body = buildString {
      append(NativeStrings.get(language, NativeText.TEST_BODY_INTRO))
      append("\n\n")
      append(NativeStrings.get(language, NativeText.TEST_BODY_OK))
      append("\n")
      append(
        NativeStrings.get(
          language,
          NativeText.TEST_BODY_DEVICE,
          variables["dispositivo"].orEmpty()
        )
      )
      append("\n")
      append(
        NativeStrings.get(language, NativeText.TEST_BODY_TIME, variables["hora"].orEmpty())
      )
    }

    val channel = ChannelFactory.forTarget(target, language)
      ?: return SendResult(
        ok = false,
        httpStatus = null,
        latencyMs = 0,
        retryable = false,
        errorCode = "unsupported_target",
        errorMessage = NativeStrings.get(
          language,
          NativeText.TARGET_UNSUPPORTED,
          target.type
        )
      )

    val secrets = SecretStore(context)
    return channel.send(target, OutgoingMessage(title, body)) { field ->
      secrets.get(target.id, field)
    }
  }

  private fun enqueueForTargets(
    context: Context,
    db: SQLiteDatabase,
    rule: RuleRecord,
    event: TriggerEvent,
    body: String,
    variables: Map<String, String>
  ): Int {
    val targetIds = Json.decodeStringList(rule.targetIds)
    if (targetIds.isEmpty()) {
      return 0
    }

    var enqueued = 0
    val now = Time.now()
    val language = RuntimeState.language(context)

    for (targetId in targetIds) {
      val target = TargetDao.findById(db, targetId) ?: continue
      if (!target.enabled) {
        continue
      }

      val title = subjectFor(target, variables)
        .ifBlank { TriggerTypes.label(event.type, language) }
        .take(180)

      val payload = JSONObject()
        .put("title", title)
        .put("body", body)
        .toString()

      val outboxId = UUID.randomUUID().toString()

      OutboxDao.insert(
        db,
        OutboxRecord(
          id = outboxId,
          eventId = event.id,
          ruleId = rule.id,
          targetId = target.id,
          triggerType = event.type,
          payload = payload,
          status = DeliveryStatus.PENDING,
          attempts = 0,
          nextAttemptAt = now,
          lastError = null,
          createdAt = now
        )
      )

      enqueued++
      dispatchOutbox(context, outboxId)
    }

    return enqueued
  }

  private fun subjectFor(target: TargetRecord, variables: Map<String, String>): String {
    val config = Json.decodeObject(target.config)
    val template = if (target.type == "smtp") {
      Json.string(config, "subjectTemplate", "{{evento}}")
    } else {
      "{{evento}}"
    }
    return TemplateRenderer.render(template, variables).text
  }

  private fun writeLog(
    db: SQLiteDatabase,
    record: OutboxRecord,
    status: String,
    result: SendResult,
    attempts: Int,
    language: String
  ) {
    val payload = Json.decodeObject(record.payload)
    val preview = Json.string(payload, "body").take(200).redactSecrets()

    val logId = UUID.randomUUID().toString()
    val createdAt = Time.now()

    LogDao.insert(
      db,
      LogRecord(
        id = logId,
        eventId = record.eventId,
        ruleId = record.ruleId,
        targetId = record.targetId,
        triggerType = record.triggerType,
        renderedPreview = preview,
        status = status,
        httpStatus = result.httpStatus,
        latencyMs = result.latencyMs,
        attempts = attempts,
        errorCode = result.errorCode,
        payload = record.payload,
        errorMessage = result.errorMessage?.redactSecrets()?.take(400),
        createdAt = createdAt
      )
    )

    RuntimeEvents.emit(
      "onDeliveryFinished",
      mapOf(
        "id" to logId,
        "eventId" to record.eventId,
        "ruleId" to record.ruleId,
        "targetId" to record.targetId,
        "status" to status,
        "httpStatus" to result.httpStatus,
        "latencyMs" to result.latencyMs,
        "attempts" to attempts,
        "errorMessage" to result.errorMessage,
        "finishedAt" to Time.iso(createdAt)
      ),
      language
    )
  }

  /**
   * Re-enqueues a stored delivery exactly as it was sent (same rendered text),
   * which is what the user expects from "retry".
   */
  fun retryDelivery(context: Context, logId: String): SendResult? {
    val db = PhoneBotDatabase.get(context).writableDatabase
    val log = LogDao.findById(db, logId) ?: return null
    if (log.targetId.isBlank() || log.payload.isBlank()) {
      return null
    }

    val now = Time.now()
    val outboxId = UUID.randomUUID().toString()

    OutboxDao.insert(
      db,
      OutboxRecord(
        id = outboxId,
        eventId = log.eventId,
        ruleId = log.ruleId,
        targetId = log.targetId,
        triggerType = log.triggerType,
        payload = log.payload,
        status = DeliveryStatus.PENDING,
        attempts = 0,
        nextAttemptAt = now,
        lastError = null,
        createdAt = now
      )
    )

    return dispatchOutbox(context, outboxId)
  }
}
