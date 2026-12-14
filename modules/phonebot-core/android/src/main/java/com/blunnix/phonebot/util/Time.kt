package com.blunnix.phonebot.util

import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * Date helpers.
 *
 * `java.time` needs API 26 and core library desugaring, which is not something
 * a local module should depend on implicitly. `SimpleDateFormat` works on every
 * supported API level (24+).
 */
object Time {

  fun now(): Long = System.currentTimeMillis()

  /** Monotonic milliseconds, safe to use from unit tests. */
  fun monotonicMs(): Long = System.nanoTime() / 1_000_000L

  /** ISO 8601 UTC, e.g. `2026-12-11T21:04:05.123Z`. */
  fun iso(epochMillis: Long = now()): String {
    val format = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
    format.timeZone = TimeZone.getTimeZone("UTC")
    return format.format(Date(epochMillis))
  }

  /** Local time `HH:mm`, used by the template variables. */
  fun clock(epochMillis: Long = now()): String {
    val format = SimpleDateFormat("HH:mm", Locale.getDefault())
    return format.format(Date(epochMillis))
  }

  /** Local date `dd/MM/yyyy`, used by the template variables. */
  fun date(epochMillis: Long = now()): String {
    val format = SimpleDateFormat("dd/MM/yyyy", Locale.getDefault())
    return format.format(Date(epochMillis))
  }

  /**
   * Parses `HH:mm` into minutes since midnight, or null when malformed.
   */
  fun minutesOfDay(hhmm: String): Int? {
    val parts = hhmm.trim().split(":")
    if (parts.size != 2) {
      return null
    }
    val hour = parts[0].toIntOrNull() ?: return null
    val minute = parts[1].toIntOrNull() ?: return null
    if (hour !in 0..23 || minute !in 0..59) {
      return null
    }
    return hour * 60 + minute
  }

  /** Minutes since midnight for the given instant, in the device time zone. */
  fun minutesOfDay(epochMillis: Long): Int {
    val calendar = Calendar.getInstance()
    calendar.timeInMillis = epochMillis
    return calendar.get(Calendar.HOUR_OF_DAY) * 60 + calendar.get(Calendar.MINUTE)
  }
}
