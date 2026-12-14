package com.blunnix.phonebot.db

import android.content.ContentValues
import android.database.Cursor
import android.database.sqlite.SQLiteDatabase
import com.blunnix.phonebot.crypto.AtRestCipher
import com.blunnix.phonebot.model.RuleRecord

object RuleDao {

  fun all(db: SQLiteDatabase): List<RuleRecord> = query(db, null, null)

  fun enabledByTrigger(db: SQLiteDatabase, triggerType: String): List<RuleRecord> =
    query(db, "trigger_type = ? AND enabled = 1", arrayOf(triggerType))

  fun findById(db: SQLiteDatabase, id: String): RuleRecord? =
    query(db, "id = ?", arrayOf(id)).firstOrNull()

  fun upsert(db: SQLiteDatabase, rule: RuleRecord) {
    val values = ContentValues().apply {
      put("id", rule.id)
      put("name", rule.name)
      put("enabled", if (rule.enabled) 1 else 0)
      put("trigger_type", rule.triggerType)
      put("trigger_config", AtRestCipher.encrypt(rule.triggerConfig))
      put("template_id", rule.templateId)
      put("target_ids", rule.targetIds)
      put("cooldown_sec", rule.cooldownSec)
      put("quiet_hours", rule.quietHours)
      put("created_at", rule.createdAt)
      put("updated_at", rule.updatedAt)
      put("last_fired_at", rule.lastFiredAt)
      put("armed", if (rule.armed) 1 else 0)
    }

    val updated = db.update("rules", values, "id = ?", arrayOf(rule.id))
    if (updated == 0) {
      db.insertOrThrow("rules", null, values)
    }
  }

  fun delete(db: SQLiteDatabase, id: String) {
    db.delete("rules", "id = ?", arrayOf(id))
  }

  fun setEnabled(db: SQLiteDatabase, id: String, enabled: Boolean) {
    val values = ContentValues().apply { put("enabled", if (enabled) 1 else 0) }
    db.update("rules", values, "id = ?", arrayOf(id))
  }

  fun setArmed(db: SQLiteDatabase, id: String, armed: Boolean) {
    val values = ContentValues().apply { put("armed", if (armed) 1 else 0) }
    db.update("rules", values, "id = ?", arrayOf(id))
  }

  fun markFired(db: SQLiteDatabase, id: String, firedAt: String) {
    val values = ContentValues().apply { put("last_fired_at", firedAt) }
    db.update("rules", values, "id = ?", arrayOf(id))
  }

  private fun query(db: SQLiteDatabase, selection: String?, args: Array<String>?): List<RuleRecord> {
    val rows = mutableListOf<RuleRecord>()
    db.query(
      "rules",
      null,
      selection,
      args,
      null,
      null,
      "created_at ASC"
    ).use { cursor ->
      while (cursor.moveToNext()) {
        rows.add(cursor.toRule())
      }
    }
    return rows
  }

  private fun Cursor.toRule(): RuleRecord = RuleRecord(
    id = getString(getColumnIndexOrThrow("id")),
    name = getString(getColumnIndexOrThrow("name")),
    enabled = getInt(getColumnIndexOrThrow("enabled")) != 0,
    triggerType = getString(getColumnIndexOrThrow("trigger_type")),
    triggerConfig = AtRestCipher.decrypt(getString(getColumnIndexOrThrow("trigger_config"))),
    templateId = getString(getColumnIndexOrThrow("template_id")),
    targetIds = getString(getColumnIndexOrThrow("target_ids")),
    cooldownSec = getInt(getColumnIndexOrThrow("cooldown_sec")),
    quietHours = if (isNull(getColumnIndexOrThrow("quiet_hours"))) {
      null
    } else {
      getString(getColumnIndexOrThrow("quiet_hours"))
    },
    createdAt = getString(getColumnIndexOrThrow("created_at")),
    updatedAt = getString(getColumnIndexOrThrow("updated_at")),
    lastFiredAt = if (isNull(getColumnIndexOrThrow("last_fired_at"))) {
      null
    } else {
      getString(getColumnIndexOrThrow("last_fired_at"))
    },
    armed = getInt(getColumnIndexOrThrow("armed")) != 0
  )
}
