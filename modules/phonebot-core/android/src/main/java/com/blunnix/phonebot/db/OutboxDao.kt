package com.blunnix.phonebot.db

import android.content.ContentValues
import android.database.Cursor
import android.database.sqlite.SQLiteDatabase
import com.blunnix.phonebot.crypto.AtRestCipher
import com.blunnix.phonebot.model.DeliveryStatus
import com.blunnix.phonebot.model.OutboxRecord

object OutboxDao {

  fun insert(db: SQLiteDatabase, record: OutboxRecord) {
    val values = ContentValues().apply {
      put("id", record.id)
      put("event_id", record.eventId)
      put("rule_id", record.ruleId)
      put("target_id", record.targetId)
      put("trigger_type", record.triggerType)
      put("payload", AtRestCipher.encrypt(record.payload))
      put("status", record.status)
      put("attempts", record.attempts)
      put("next_attempt_at", record.nextAttemptAt)
      put("last_error", record.lastError?.let(AtRestCipher::encrypt))
      put("created_at", record.createdAt)
    }
    db.insertOrThrow("outbox", null, values)
  }

  fun findById(db: SQLiteDatabase, id: String): OutboxRecord? =
    query(db, "id = ?", arrayOf(id)).firstOrNull()

  fun pendingDue(db: SQLiteDatabase, now: Long, limit: Int = 20): List<OutboxRecord> =
    query(
      db,
      "status = ? AND next_attempt_at <= ?",
      arrayOf(DeliveryStatus.PENDING, now.toString()),
      limit
    )

  /** Atomically claims a due pending row; only one caller can win the update. */
  fun claimForSending(db: SQLiteDatabase, id: String, now: Long): Boolean {
    val values = ContentValues().apply { put("status", DeliveryStatus.SENDING) }
    return db.update(
      "outbox",
      values,
      "id = ? AND status = ? AND next_attempt_at <= ?",
      arrayOf(id, DeliveryStatus.PENDING, now.toString())
    ) == 1
  }

  /** Requeues rows left in `sending` after a crash or process death. */
  fun recoverStaleSending(db: SQLiteDatabase, olderThan: Long): Int {
    val values = ContentValues().apply { put("status", DeliveryStatus.PENDING) }
    return db.update(
      "outbox",
      values,
      "status = ? AND next_attempt_at <= ?",
      arrayOf(DeliveryStatus.SENDING, olderThan.toString())
    )
  }

  fun markSent(db: SQLiteDatabase, id: String) {
    val values = ContentValues().apply {
      put("status", DeliveryStatus.SENT)
      putNull("last_error")
    }
    db.update("outbox", values, "id = ?", arrayOf(id))
  }

  fun markRetry(db: SQLiteDatabase, id: String, attempts: Int, nextAttemptAt: Long, error: String?) {
    val values = ContentValues().apply {
      put("status", DeliveryStatus.PENDING)
      put("attempts", attempts)
      put("next_attempt_at", nextAttemptAt)
      put("last_error", error?.let(AtRestCipher::encrypt))
    }
    db.update("outbox", values, "id = ?", arrayOf(id))
  }

  fun markDead(db: SQLiteDatabase, id: String, attempts: Int, error: String?) {
    val values = ContentValues().apply {
      put("status", DeliveryStatus.DEAD)
      put("attempts", attempts)
      put("last_error", error?.let(AtRestCipher::encrypt))
    }
    db.update("outbox", values, "id = ?", arrayOf(id))
  }

  /** Removes finished rows, including their encrypted message payloads. */
  fun clearFinished(db: SQLiteDatabase) {
    db.delete(
      "outbox",
      "status IN (?, ?)",
      arrayOf(DeliveryStatus.SENT, DeliveryStatus.DEAD)
    )
  }

  /** Deletes finished rows so the outbox does not grow without bound. */
  fun pruneFinished(db: SQLiteDatabase, keep: Int = 200) {
    db.execSQL(
      "DELETE FROM outbox WHERE status IN (?, ?) AND id NOT IN " +
        "(SELECT id FROM outbox WHERE status IN (?, ?) ORDER BY created_at DESC LIMIT ?)",
      arrayOf<Any>(DeliveryStatus.SENT, DeliveryStatus.DEAD, DeliveryStatus.SENT, DeliveryStatus.DEAD, keep)
    )
  }

  private fun query(
    db: SQLiteDatabase,
    selection: String?,
    args: Array<String>?,
    limit: Int? = null
  ): List<OutboxRecord> {
    val rows = mutableListOf<OutboxRecord>()
    db.query(
      "outbox",
      null,
      selection,
      args,
      null,
      null,
      "next_attempt_at ASC",
      limit?.toString()
    ).use { cursor ->
      while (cursor.moveToNext()) {
        rows.add(cursor.toOutbox())
      }
    }
    return rows
  }

  private fun Cursor.toOutbox(): OutboxRecord = OutboxRecord(
    id = getString(getColumnIndexOrThrow("id")),
    eventId = getString(getColumnIndexOrThrow("event_id")),
    ruleId = getString(getColumnIndexOrThrow("rule_id")),
    targetId = getString(getColumnIndexOrThrow("target_id")),
    triggerType = getString(getColumnIndexOrThrow("trigger_type")),
    payload = AtRestCipher.decrypt(getString(getColumnIndexOrThrow("payload"))),
    status = getString(getColumnIndexOrThrow("status")),
    attempts = getInt(getColumnIndexOrThrow("attempts")),
    nextAttemptAt = getLong(getColumnIndexOrThrow("next_attempt_at")),
    lastError = if (isNull(getColumnIndexOrThrow("last_error"))) {
      null
    } else {
      AtRestCipher.decrypt(getString(getColumnIndexOrThrow("last_error")))
    },
    createdAt = getLong(getColumnIndexOrThrow("created_at"))
  )
}
