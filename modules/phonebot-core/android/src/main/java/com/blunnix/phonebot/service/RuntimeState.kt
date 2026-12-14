package com.blunnix.phonebot.service

import android.content.Context
import com.blunnix.phonebot.util.Time
import java.util.Locale

/**
 * Small key/value state that is read from receivers, the service and the JS
 * bridge alike. Deliberately not in SQLite: these are single scalars written on
 * every heartbeat.
 */
object RuntimeState {

  private const val PREFS = "phonebot_runtime"
  private const val KEY_PAUSE_UNTIL = "pause_until"
  private const val KEY_STARTED_AT = "service_started_at"
  private const val KEY_HEARTBEAT = "service_last_heartbeat"
  private const val KEY_LANGUAGE = "language"

  private fun prefs(context: Context) =
    context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun isPaused(context: Context): Boolean =
    prefs(context).getLong(KEY_PAUSE_UNTIL, 0L) > Time.now()

  fun pauseUntil(context: Context): Long = prefs(context).getLong(KEY_PAUSE_UNTIL, 0L)

  fun setPauseUntil(context: Context, epochMillis: Long) {
    prefs(context).edit().putLong(KEY_PAUSE_UNTIL, epochMillis).apply()
  }

  fun markServiceStarted(context: Context) {
    prefs(context).edit().putLong(KEY_STARTED_AT, Time.now()).apply()
  }

  fun markServiceStopped(context: Context) {
    prefs(context).edit().remove(KEY_STARTED_AT).remove(KEY_HEARTBEAT).apply()
  }

  fun startedAtIso(context: Context): String? {
    val value = prefs(context).getLong(KEY_STARTED_AT, 0L)
    return if (value <= 0L) null else Time.iso(value)
  }

  fun setHeartbeat(context: Context) {
    prefs(context).edit().putLong(KEY_HEARTBEAT, Time.now()).apply()
  }

  fun heartbeatIso(context: Context): String? {
    val value = prefs(context).getLong(KEY_HEARTBEAT, 0L)
    return if (value <= 0L) null else Time.iso(value)
  }

  /**
   * Language used by the native service and workers.
   *
   * JS pushes the resolved language on startup. Before the app has ever run,
   * use the device locale so a reboot does not switch a Spanish phone to English.
   */
  fun language(context: Context): String =
    prefs(context).getString(KEY_LANGUAGE, defaultLanguage()) ?: defaultLanguage()

  fun setLanguage(context: Context, language: String) {
    prefs(context).edit().putString(KEY_LANGUAGE, language.trim().lowercase()).apply()
  }

  private fun defaultLanguage(): String = Locale.getDefault().language
}
