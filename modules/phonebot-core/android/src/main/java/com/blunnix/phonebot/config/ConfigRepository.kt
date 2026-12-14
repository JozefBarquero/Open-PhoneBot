package com.blunnix.phonebot.config

import android.content.Context
import com.blunnix.phonebot.db.PhoneBotDatabase
import com.blunnix.phonebot.db.RuleDao
import com.blunnix.phonebot.db.TargetDao
import com.blunnix.phonebot.db.TemplateDao
import com.blunnix.phonebot.model.RuleRecord
import com.blunnix.phonebot.model.TargetRecord
import com.blunnix.phonebot.model.TemplateRecord
import com.blunnix.phonebot.service.RuntimeState
import com.blunnix.phonebot.util.Json
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import com.blunnix.phonebot.util.Time
import java.util.UUID

/**
 * Translates between the JS-facing `ConfigSnapshot` shape and the SQLite rows.
 *
 * Every write goes through here so the `armed` flag and timestamps stay
 * consistent, and so the module never has to know about column names.
 */
object ConfigRepository {

  const val SCHEMA_VERSION = 1

  fun snapshot(context: Context): Map<String, Any?> {
    val db = PhoneBotDatabase.get(context).writableDatabase
    val secrets = SecretStore(context)

    return mapOf(
      "schemaVersion" to SCHEMA_VERSION,
      "rules" to RuleDao.all(db).map { it.toMap() },
      "targets" to TargetDao.all(db).map { it.toMap(secrets) },
      "templates" to TemplateDao.all(db).map { it.toMap() }
    )
  }

  fun createId(): String = UUID.randomUUID().toString()

  fun saveRule(context: Context, payload: Map<String, Any?>) {
    val language = RuntimeState.language(context)
    val id = Json.optString(payload, "id")
      ?: throw IllegalArgumentException(
        NativeStrings.get(language, NativeText.CONFIG_RULE_ID)
      )

    val db = PhoneBotDatabase.get(context).writableDatabase
    val existing = RuleDao.findById(db, id)
    val now = Time.iso()

    val record = RuleRecord(
      id = id,
      name = Json.string(
        payload,
        "name",
        NativeStrings.get(language, NativeText.CONFIG_RULE_NAME)
      ),
      enabled = Json.bool(payload, "enabled", false),
      triggerType = Json.string(payload, "triggerType")
        .ifBlank {
          throw IllegalArgumentException(
            NativeStrings.get(language, NativeText.CONFIG_RULE_TRIGGER)
          )
        },
      triggerConfig = Json.encode(payload["triggerConfig"]),
      templateId = Json.string(payload, "templateId"),
      targetIds = Json.encode(Json.stringList(payload, "targetIds")),
      cooldownSec = Json.int(payload, "cooldownSec", 60).coerceAtLeast(0),
      quietHours = payload["quietHours"]?.let { Json.encode(it) },
      createdAt = existing?.createdAt ?: Json.string(payload, "createdAt", now),
      updatedAt = now,
      lastFiredAt = existing?.lastFiredAt,
      armed = existing?.armed ?: true
    )

    RuleDao.upsert(db, record)
  }

  fun saveTarget(context: Context, payload: Map<String, Any?>) {
    val language = RuntimeState.language(context)
    val id = Json.optString(payload, "id")
      ?: throw IllegalArgumentException(
        NativeStrings.get(language, NativeText.CONFIG_TARGET_ID)
      )
    val type = Json.string(payload, "type")
      .ifBlank {
        throw IllegalArgumentException(
          NativeStrings.get(language, NativeText.CONFIG_TARGET_TYPE)
        )
      }

    val db = PhoneBotDatabase.get(context).writableDatabase
    val existing = TargetDao.findById(db, id)
    val now = Time.iso()

    val record = TargetRecord(
      id = id,
      type = type,
      name = Json.string(payload, "name", type),
      enabled = Json.bool(payload, "enabled", true),
      config = Json.encode(payload["config"]),
      createdAt = existing?.createdAt ?: Json.string(payload, "createdAt", now)
    )

    TargetDao.upsert(db, record)
  }

  fun saveTemplate(context: Context, payload: Map<String, Any?>) {
    val language = RuntimeState.language(context)
    val id = Json.optString(payload, "id")
      ?: throw IllegalArgumentException(
        NativeStrings.get(language, NativeText.CONFIG_TEMPLATE_ID)
      )

    val db = PhoneBotDatabase.get(context).writableDatabase
    val existing = TemplateDao.findById(db, id)
    val now = Time.iso()

    val record = TemplateRecord(
      id = id,
      name = Json.string(
        payload,
        "name",
        NativeStrings.get(language, NativeText.CONFIG_TEMPLATE_NAME)
      ),
      body = Json.string(payload, "body"),
      variables = Json.encode(Json.stringList(payload, "variables")),
      createdAt = existing?.createdAt ?: Json.string(payload, "createdAt", now)
    )

    TemplateDao.upsert(db, record)
  }

  fun deleteRule(context: Context, id: String) {
    RuleDao.delete(PhoneBotDatabase.get(context).writableDatabase, id)
  }

  fun deleteTarget(context: Context, id: String) {
    val db = PhoneBotDatabase.get(context).writableDatabase
    TargetDao.delete(db, id)
    SecretStore(context).deleteTarget(id)
  }

  fun deleteTemplate(context: Context, id: String) {
    TemplateDao.delete(PhoneBotDatabase.get(context).writableDatabase, id)
  }

  fun setRuleEnabled(context: Context, id: String, enabled: Boolean) {
    RuleDao.setEnabled(PhoneBotDatabase.get(context).writableDatabase, id, enabled)
  }

  fun setTargetEnabled(context: Context, id: String, enabled: Boolean) {
    TargetDao.setEnabled(PhoneBotDatabase.get(context).writableDatabase, id, enabled)
  }

  fun findTarget(context: Context, id: String): TargetRecord? =
    TargetDao.findById(PhoneBotDatabase.get(context).writableDatabase, id)

  fun findTemplate(context: Context, id: String): TemplateRecord? =
    TemplateDao.findById(PhoneBotDatabase.get(context).writableDatabase, id)

  /** Field that holds the credential for each channel type. */
  fun secretFieldFor(type: String): String = when (type) {
    "smtp" -> "password"
    "webhook" -> "authorization"
    else -> "token"
  }

  private fun RuleRecord.toMap(): Map<String, Any?> = mapOf(
    "id" to id,
    "name" to name,
    "enabled" to enabled,
    "triggerType" to triggerType,
    "triggerConfig" to Json.decodeObject(triggerConfig),
    "templateId" to templateId,
    "targetIds" to Json.decodeStringList(targetIds),
    "cooldownSec" to cooldownSec,
    "quietHours" to quietHours?.let { Json.decodeObject(it) },
    "createdAt" to createdAt,
    "updatedAt" to updatedAt,
    "lastFiredAt" to lastFiredAt
  )

  private fun TargetRecord.toMap(secrets: SecretStore): Map<String, Any?> {
    val field = secretFieldFor(type)
    return mapOf(
      "id" to id,
      "type" to type,
      "name" to name,
      "enabled" to enabled,
      "config" to Json.decodeObject(config),
      "hasSecret" to secrets.has(id, field),
      "createdAt" to createdAt
    )
  }

  private fun TemplateRecord.toMap(): Map<String, Any?> = mapOf(
    "id" to id,
    "name" to name,
    "body" to body,
    "variables" to Json.decodeStringList(variables),
    "createdAt" to createdAt
  )
}
