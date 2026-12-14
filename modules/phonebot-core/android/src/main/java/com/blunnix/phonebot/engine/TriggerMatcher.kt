package com.blunnix.phonebot.engine

import com.blunnix.phonebot.model.RuleRecord
import com.blunnix.phonebot.util.Json
import com.blunnix.phonebot.util.Time

/**
 * Decides whether an event satisfies a rule.
 *
 * Battery rules use a persisted `armed` flag for hysteresis: a low-battery rule
 * fires once when the level crosses the threshold downwards and only re-arms
 * after the level climbs `rearmDeltaPercent` above it. `battery_full` mirrors
 * the logic in the other direction.
 */
object TriggerMatcher {

  fun matches(
    rule: RuleRecord,
    event: TriggerEvent,
    onRearm: (Boolean) -> Unit = {},
    now: Long = Time.now()
  ): Boolean {
    if (rule.triggerType != event.type) {
      return false
    }

    val config = Json.decodeObject(rule.triggerConfig)

    return when (event.type) {
      TriggerTypes.BATTERY_LOW -> matchesBatteryLow(rule, config, event, onRearm)
      TriggerTypes.BATTERY_FULL -> matchesBatteryFull(rule, config, event, onRearm)
      TriggerTypes.CHARGER_CONNECTED, TriggerTypes.CHARGER_DISCONNECTED -> true
      TriggerTypes.WIFI_CONNECTED, TriggerTypes.WIFI_DISCONNECTED -> matchesWifi(config, event)
      TriggerTypes.NOTIFICATION -> matchesNotification(config, event)
      TriggerTypes.BOOT -> true
      else -> false
    }
  }

  fun isCoolingDown(rule: RuleRecord, now: Long = Time.now()): Boolean {
    if (rule.cooldownSec <= 0) {
      return false
    }
    val lastFired = rule.lastFiredAt ?: return false
    val lastFiredAt = parseIso(lastFired) ?: return false
    return now - lastFiredAt < rule.cooldownSec * 1000L
  }

  fun isWithinQuietHours(rule: RuleRecord, now: Long = Time.now()): Boolean {
    val raw = rule.quietHours ?: return false
    val config = Json.decodeObject(raw)
    val start = Time.minutesOfDay(Json.string(config, "start")) ?: return false
    val end = Time.minutesOfDay(Json.string(config, "end")) ?: return false
    if (start == end) {
      return false
    }

    val current = Time.minutesOfDay(now)
    return if (start < end) {
      current in start until end
    } else {
      // Window crosses midnight, e.g. 22:00 -> 07:00.
      current >= start || current < end
    }
  }

  private fun matchesBatteryLow(
    rule: RuleRecord,
    config: Map<String, Any?>,
    event: TriggerEvent,
    onRearm: (Boolean) -> Unit
  ): Boolean {
    val percent = (event.data["percent"] as? Number)?.toInt() ?: return false
    val threshold = Json.int(config, "thresholdPercent", 30)
    val delta = Json.int(config, "rearmDeltaPercent", 5).coerceAtLeast(1)

    if (!rule.armed) {
      if (percent >= threshold + delta) {
        onRearm(true)
      }
      return false
    }

    return percent <= threshold
  }

  private fun matchesBatteryFull(
    rule: RuleRecord,
    config: Map<String, Any?>,
    event: TriggerEvent,
    onRearm: (Boolean) -> Unit
  ): Boolean {
    val percent = (event.data["percent"] as? Number)?.toInt() ?: return false
    val target = Json.int(config, "atPercent", 100)
    val delta = Json.int(config, "rearmDeltaPercent", 5).coerceAtLeast(1)

    if (!rule.armed) {
      if (percent <= target - delta) {
        onRearm(true)
      }
      return false
    }

    return percent >= target
  }

  private fun matchesWifi(config: Map<String, Any?>, event: TriggerEvent): Boolean {
    val expected = Json.string(config, "ssid").trim()
    if (expected.isBlank()) {
      return false
    }
    val actual = event.data["ssid"]?.toString()?.trim() ?: return false
    if (actual.isBlank()) {
      return false
    }

    val matchCase = Json.bool(config, "matchCase", false)
    return if (matchCase) actual == expected else actual.equals(expected, ignoreCase = true)
  }

  private fun matchesNotification(config: Map<String, Any?>, event: TriggerEvent): Boolean {
    val packageName = event.data["packageName"]?.toString().orEmpty()
    val allowedPackages = Json.stringList(config, "packageNames")

    // The UI requires at least one app. An empty list here means the rule
    // configuration was lost or corrupted; never forward every notification.
    if (allowedPackages.isEmpty() || !allowedPackages.contains(packageName)) {
      return false
    }

    if (Json.bool(config, "excludeOngoing", true) && event.data["ongoing"] == true) {
      return false
    }

    val titleFilter = Json.optString(config, "titleContains")
    if (titleFilter != null) {
      val title = event.data["title"]?.toString().orEmpty()
      if (!title.contains(titleFilter, ignoreCase = true)) {
        return false
      }
    }

    val textFilter = Json.optString(config, "textContains")
    if (textFilter != null) {
      val body = event.data["body"]?.toString().orEmpty()
      if (!body.contains(textFilter, ignoreCase = true)) {
        return false
      }
    }

    return true
  }

  @Suppress("DEPRECATION")
  private fun parseIso(value: String): Long? {
    return try {
      val format = java.text.SimpleDateFormat(
        "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
        java.util.Locale.US
      )
      format.timeZone = java.util.TimeZone.getTimeZone("UTC")
      format.parse(value)?.time
    } catch (exception: Exception) {
      null
    }
  }
}
