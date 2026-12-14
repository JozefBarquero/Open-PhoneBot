package com.blunnix.phonebot.db

import android.content.ContentValues
import android.database.Cursor
import android.database.sqlite.SQLiteDatabase
import com.blunnix.phonebot.crypto.AtRestCipher
import com.blunnix.phonebot.model.TargetRecord

object TargetDao {

  fun all(db: SQLiteDatabase): List<TargetRecord> = query(db, null, null)

  fun findById(db: SQLiteDatabase, id: String): TargetRecord? =
    query(db, "id = ?", arrayOf(id)).firstOrNull()

  fun upsert(db: SQLiteDatabase, target: TargetRecord) {
    val values = ContentValues().apply {
      put("id", target.id)
      put("type", target.type)
      put("name", target.name)
      put("enabled", if (target.enabled) 1 else 0)
      put("config", AtRestCipher.encrypt(target.config))
      put("created_at", target.createdAt)
    }

    val updated = db.update("targets", values, "id = ?", arrayOf(target.id))
    if (updated == 0) {
      db.insertOrThrow("targets", null, values)
    }
  }

  fun delete(db: SQLiteDatabase, id: String) {
    db.delete("targets", "id = ?", arrayOf(id))
    // Remove every queued delivery aimed at a target that no longer exists.
    db.delete("outbox", "target_id = ?", arrayOf(id))
  }

  fun setEnabled(db: SQLiteDatabase, id: String, enabled: Boolean) {
    val values = ContentValues().apply { put("enabled", if (enabled) 1 else 0) }
    db.update("targets", values, "id = ?", arrayOf(id))
  }

  private fun query(db: SQLiteDatabase, selection: String?, args: Array<String>?): List<TargetRecord> {
    val rows = mutableListOf<TargetRecord>()
    db.query("targets", null, selection, args, null, null, "created_at ASC").use { cursor ->
      while (cursor.moveToNext()) {
        rows.add(cursor.toTarget())
      }
    }
    return rows
  }

  private fun Cursor.toTarget(): TargetRecord = TargetRecord(
    id = getString(getColumnIndexOrThrow("id")),
    type = getString(getColumnIndexOrThrow("type")),
    name = getString(getColumnIndexOrThrow("name")),
    enabled = getInt(getColumnIndexOrThrow("enabled")) != 0,
    config = AtRestCipher.decrypt(getString(getColumnIndexOrThrow("config"))),
    createdAt = getString(getColumnIndexOrThrow("created_at"))
  )
}
