package com.blunnix.phonebot.db

import android.content.ContentValues
import android.database.Cursor
import android.database.sqlite.SQLiteDatabase
import com.blunnix.phonebot.crypto.AtRestCipher
import com.blunnix.phonebot.model.TemplateRecord

object TemplateDao {

  fun all(db: SQLiteDatabase): List<TemplateRecord> = query(db, null, null)

  fun findById(db: SQLiteDatabase, id: String): TemplateRecord? =
    query(db, "id = ?", arrayOf(id)).firstOrNull()

  fun upsert(db: SQLiteDatabase, template: TemplateRecord) {
    val values = ContentValues().apply {
      put("id", template.id)
      put("name", template.name)
      put("body", AtRestCipher.encrypt(template.body))
      put("variables", template.variables)
      put("created_at", template.createdAt)
    }

    val updated = db.update("templates", values, "id = ?", arrayOf(template.id))
    if (updated == 0) {
      db.insertOrThrow("templates", null, values)
    }
  }

  fun delete(db: SQLiteDatabase, id: String) {
    db.delete("templates", "id = ?", arrayOf(id))
  }

  private fun query(db: SQLiteDatabase, selection: String?, args: Array<String>?): List<TemplateRecord> {
    val rows = mutableListOf<TemplateRecord>()
    db.query("templates", null, selection, args, null, null, "created_at ASC").use { cursor ->
      while (cursor.moveToNext()) {
        rows.add(cursor.toTemplate())
      }
    }
    return rows
  }

  private fun Cursor.toTemplate(): TemplateRecord = TemplateRecord(
    id = getString(getColumnIndexOrThrow("id")),
    name = getString(getColumnIndexOrThrow("name")),
    body = AtRestCipher.decrypt(getString(getColumnIndexOrThrow("body"))),
    variables = getString(getColumnIndexOrThrow("variables")),
    createdAt = getString(getColumnIndexOrThrow("created_at"))
  )
}
