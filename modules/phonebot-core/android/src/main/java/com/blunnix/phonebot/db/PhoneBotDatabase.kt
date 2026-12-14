package com.blunnix.phonebot.db

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import com.blunnix.phonebot.crypto.AtRestCipher

/**
 * SQLite storage for the native core.
 *
 * Plain `SQLiteOpenHelper` instead of Room on purpose: a local Expo module has
 * to stay free of annotation processors (KSP/Room version alignment with the
 * React Native Gradle plugin is fragile), and the schema here is five small
 * tables. The access layer lives in the `*Dao` objects.
 */
class PhoneBotDatabase(context: Context) : SQLiteOpenHelper(
  context.applicationContext,
  DATABASE_NAME,
  null,
  DATABASE_VERSION
) {

  override fun onCreate(db: SQLiteDatabase) {
    db.execSQL(
      """
      CREATE TABLE rules (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 0,
        trigger_type TEXT NOT NULL,
        trigger_config TEXT NOT NULL,
        template_id TEXT NOT NULL,
        target_ids TEXT NOT NULL,
        cooldown_sec INTEGER NOT NULL DEFAULT 0,
        quiet_hours TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        last_fired_at TEXT,
        armed INTEGER NOT NULL DEFAULT 1
      )
      """.trimIndent()
    )

    db.execSQL(
      """
      CREATE TABLE targets (
        id TEXT PRIMARY KEY NOT NULL,
        type TEXT NOT NULL,
        name TEXT NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1,
        config TEXT NOT NULL,
        created_at TEXT NOT NULL
      )
      """.trimIndent()
    )

    db.execSQL(
      """
      CREATE TABLE templates (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        body TEXT NOT NULL,
        variables TEXT NOT NULL,
        created_at TEXT NOT NULL
      )
      """.trimIndent()
    )

    db.execSQL(
      """
      CREATE TABLE outbox (
        id TEXT PRIMARY KEY NOT NULL,
        event_id TEXT NOT NULL,
        rule_id TEXT NOT NULL,
        target_id TEXT NOT NULL,
        trigger_type TEXT NOT NULL,
        payload TEXT NOT NULL,
        status TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        next_attempt_at INTEGER NOT NULL,
        last_error TEXT,
        created_at INTEGER NOT NULL
      )
      """.trimIndent()
    )

    db.execSQL(
      """
      CREATE TABLE delivery_log (
        id TEXT PRIMARY KEY NOT NULL,
        event_id TEXT NOT NULL,
        rule_id TEXT NOT NULL,
        target_id TEXT NOT NULL,
        trigger_type TEXT NOT NULL,
        rendered_preview TEXT NOT NULL,
        payload TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL,
        http_status INTEGER,
        latency_ms INTEGER,
        attempts INTEGER NOT NULL DEFAULT 1,
        error_code TEXT,
        error_message TEXT,
        created_at INTEGER NOT NULL
      )
      """.trimIndent()
    )

    db.execSQL("CREATE INDEX idx_rules_trigger ON rules(trigger_type, enabled)")
    db.execSQL("CREATE INDEX idx_outbox_due ON outbox(status, next_attempt_at)")
    db.execSQL("CREATE INDEX idx_log_created ON delivery_log(created_at)")
  }

  override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
    if (oldVersion < 2) {
      db.execSQL("ALTER TABLE delivery_log ADD COLUMN payload TEXT NOT NULL DEFAULT ''")
    }
  }

  override fun onOpen(db: SQLiteDatabase) {
    super.onOpen(db)
    AtRestCipher.migrate(db)
  }

  companion object {
    const val DATABASE_NAME = "phonebot-core.db"
    const val DATABASE_VERSION = 2

    @Volatile
    private var instance: PhoneBotDatabase? = null

    fun get(context: Context): PhoneBotDatabase {
      return instance ?: synchronized(this) {
        instance ?: PhoneBotDatabase(context.applicationContext).also { instance = it }
      }
    }
  }
}
