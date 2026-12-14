package com.blunnix.phonebot.db

import android.content.ContentValues
import android.database.Cursor
import android.database.sqlite.SQLiteDatabase
import com.blunnix.phonebot.crypto.AtRestCipher
import com.blunnix.phonebot.model.LogRecord

object LogDao {

  fun insert(db: SQLiteDatabase, record: LogRecord) {
    val values = ContentValues().apply {
      put("id", record.id)
      put("event_id", record.eventId)
      put("rule_id", record.ruleId)
      put("target_id", record.targetId)
      put("trigger_type", record.triggerType)
      put("rendered_preview", AtRestCipher.encrypt(record.renderedPreview))
      put("payload", AtRestCipher.encrypt(record.payload))
      put("status", record.status)
      if (record.httpStatus == null) putNull("http_status") else put("http_status", record.httpStatus)
      if (record.latencyMs == null) putNull("latency_ms") else put("latency_ms", record.latencyMs)
      put("attempts", record.attempts)
      put("error_code", record.errorCode)
      if (record.errorMessage == null) {
        putNull("error_message")
      } else {
        put("error_message", AtRestCipher.encrypt(record.errorMessage))
      }
      put("created_at", record.createdAt)
    }
    db.insertOrThrow("delivery_log", null, values)
  }

  fun findById(db: SQLiteDatabase, id: String): LogRecord? {
    db.query(
      "delivery_log",
      null,
      "id = ?",
      arrayOf(id),
      null,
      null,
      null,
      "1"
    ).use { cursor ->
      if (cursor.moveToFirst()) {
        return cursor.toLog()
      }
    }
    return null
  }

  fun page(
    db: SQLiteDatabase,
    limit: Int,
    cursor: Long?,
    status: String?,
    ruleId: String?
  ): List<LogRecord> {
    val clauses = mutableListOf<String>()
    val args = mutableListOf<String>()

    if (cursor != null) {
      clauses.add("created_at < ?")
      args.add(cursor.toString())
    }
    if (status != null) {
      clauses.add("status = ?")
      args.add(status)
    }
    if (ruleId != null) {
      clauses.add("rule_id = ?")
      args.add(ruleId)
    }

    val selection = if (clauses.isEmpty()) null else clauses.joinToString(" AND ")
    val rows = mutableListOf<LogRecord>()
    db.query(
      "delivery_log",
      null,
      selection,
      if (args.isEmpty()) null else args.toTypedArray(),
      null,
      null,
      "created_at DESC",
      limit.toString()
    ).use { cursorRows ->
      while (cursorRows.moveToNext()) {
        rows.add(cursorRows.toLog())
      }
    }
    return rows
  }

  fun clear(db: SQLiteDatabase) {
    db.delete("delivery_log", null, null)
  }

  /** Keeps the log bounded: newest [maxRows] survive. */
  fun prune(db: SQLiteDatabase, maxRows: Int = 500) {
    db.execSQL(
      "DELETE FROM delivery_log WHERE id NOT IN " +
        "(SELECT id FROM delivery_log ORDER BY created_at DESC LIMIT ?)",
      arrayOf<Any>(maxRows)
    )
  }

  private fun Cursor.toLog(): LogRecord = LogRecord(
    id = getString(getColumnIndexOrThrow("id")),
    eventId = getString(getColumnIndexOrThrow("event_id")),
    ruleId = getString(getColumnIndexOrThrow("rule_id")),
    targetId = getString(getColumnIndexOrThrow("target_id")),
    triggerType = getString(getColumnIndexOrThrow("trigger_type")),
    renderedPreview = AtRestCipher.decrypt(getString(getColumnIndexOrThrow("rendered_preview"))),
    payload = AtRestCipher.decrypt(getString(getColumnIndexOrThrow("payload"))),
    status = getString(getColumnIndexOrThrow("status")),
    httpStatus = if (isNull(getColumnIndexOrThrow("http_status"))) {
      null
    } else {
      getInt(getColumnIndexOrThrow("http_status"))
    },
    latencyMs = if (isNull(getColumnIndexOrThrow("latency_ms"))) {
      null
    } else {
      getLong(getColumnIndexOrThrow("latency_ms"))
    },
    attempts = getInt(getColumnIndexOrThrow("attempts")),
    errorCode = if (isNull(getColumnIndexOrThrow("error_code"))) {
      null
    } else {
      getString(getColumnIndexOrThrow("error_code"))
    },
    errorMessage = if (isNull(getColumnIndexOrThrow("error_message"))) {
      null
    } else {
      AtRestCipher.decrypt(getString(getColumnIndexOrThrow("error_message")))
    },
    createdAt = getLong(getColumnIndexOrThrow("created_at"))
  )
}
