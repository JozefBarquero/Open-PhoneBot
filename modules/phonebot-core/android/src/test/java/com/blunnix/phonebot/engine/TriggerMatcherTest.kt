package com.blunnix.phonebot.engine

import com.blunnix.phonebot.model.RuleRecord
import com.blunnix.phonebot.util.Time
import java.util.Calendar
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class TriggerMatcherTest {

  private fun rule(
    triggerType: String,
    triggerConfig: String,
    armed: Boolean = true,
    cooldownSec: Int = 0,
    lastFiredAt: String? = null,
    quietHours: String? = null,
  ) = RuleRecord(
    id = "rule-1",
    name = "Test",
    enabled = true,
    triggerType = triggerType,
    triggerConfig = triggerConfig,
    templateId = "template-1",
    targetIds = "[]",
    cooldownSec = cooldownSec,
    quietHours = quietHours,
    createdAt = "2026-01-01T00:00:00.000Z",
    updatedAt = "2026-01-01T00:00:00.000Z",
    lastFiredAt = lastFiredAt,
    armed = armed,
  )

  @Test
  fun lowBatteryFiresWhenArmed() {
    val record = rule("battery_low", """{"thresholdPercent":30,"rearmDeltaPercent":5}""")
    val event = TriggerEvent(type = "battery_low", data = mapOf("percent" to 20))

    assertTrue(TriggerMatcher.matches(record, event))
  }

  @Test
  fun lowBatteryDoesNotFireAboveThreshold() {
    val record = rule("battery_low", """{"thresholdPercent":30,"rearmDeltaPercent":5}""")
    val event = TriggerEvent(type = "battery_low", data = mapOf("percent" to 41))

    assertFalse(TriggerMatcher.matches(record, event))
  }

  @Test
  fun lowBatteryRearmsAboveTheMargin() {
    val record = rule("battery_low", """{"thresholdPercent":30,"rearmDeltaPercent":5}""", armed = false)
    val rearmed = mutableListOf<Boolean>()

    val fired = TriggerMatcher.matches(
      record,
      TriggerEvent(type = "battery_low", data = mapOf("percent" to 40)),
      onRearm = { rearmed.add(it) },
    )

    assertFalse(fired)
    assertEquals(listOf(true), rearmed)
  }

  @Test
  fun lowBatteryStaysDisarmedInsideTheMargin() {
    val record = rule("battery_low", """{"thresholdPercent":30,"rearmDeltaPercent":5}""", armed = false)
    val rearmed = mutableListOf<Boolean>()

    val fired = TriggerMatcher.matches(
      record,
      TriggerEvent(type = "battery_low", data = mapOf("percent" to 33)),
      onRearm = { rearmed.add(it) },
    )

    assertFalse(fired)
    assertTrue(rearmed.isEmpty())
  }

  @Test
  fun fullBatteryRearmsWhenLevelDrops() {
    val record = rule(
      "battery_full",
      """{"atPercent":100,"rearmDeltaPercent":5}""",
      armed = false,
    )
    val rearmed = mutableListOf<Boolean>()

    TriggerMatcher.matches(
      record,
      TriggerEvent(type = "battery_full", data = mapOf("percent" to 94)),
      onRearm = { rearmed.add(it) },
    )

    assertEquals(listOf(true), rearmed)
  }

  @Test
  fun wifiMatchesIgnoringCaseByDefault() {
    val record = rule("wifi_connected", """{"ssid":"Casa","matchCase":false}""")
    val event = TriggerEvent(type = "wifi_connected", data = mapOf("ssid" to "casa"))

    assertTrue(TriggerMatcher.matches(record, event))
  }

  @Test
  fun wifiRespectsCaseWhenAsked() {
    val record = rule("wifi_connected", """{"ssid":"Casa","matchCase":true}""")
    val event = TriggerEvent(type = "wifi_connected", data = mapOf("ssid" to "casa"))

    assertFalse(TriggerMatcher.matches(record, event))
  }

  @Test
  fun wifiWithoutSsidNeverMatches() {
    val record = rule("wifi_disconnected", """{"ssid":"Casa","matchCase":false}""")
    val event = TriggerEvent(type = "wifi_disconnected", data = mapOf("ssid" to ""))

    assertFalse(TriggerMatcher.matches(record, event))
  }

  @Test
  fun notificationFiltersPackageAndOngoing() {
    val record = rule(
      "notification",
      """{"packageNames":["com.whatsapp"],"excludeOngoing":true}""",
    )

    assertTrue(
      TriggerMatcher.matches(
        record,
        TriggerEvent(
          type = "notification",
          data = mapOf("packageName" to "com.whatsapp", "ongoing" to false),
        ),
      ),
    )

    assertFalse(
      TriggerMatcher.matches(
        record,
        TriggerEvent(
          type = "notification",
          data = mapOf("packageName" to "com.whatsapp", "ongoing" to true),
        ),
      ),
    )

    assertFalse(
      TriggerMatcher.matches(
        record,
        TriggerEvent(
          type = "notification",
          data = mapOf("packageName" to "com.telegram", "ongoing" to false),
        ),
      ),
    )
  }

  @Test
  fun notificationTextFilterIsCaseInsensitive() {
    val record = rule(
      "notification",
      """{"packageNames":["com.x"],"excludeOngoing":false,"textContains":"urgente"}""",
    )
    val event = TriggerEvent(
      type = "notification",
      data = mapOf("packageName" to "com.x", "body" to "Esto es URGENTE", "ongoing" to false),
    )

    assertTrue(TriggerMatcher.matches(record, event))
  }

  @Test
  fun notificationWithoutPackagesNeverMatches() {
    val record = rule("notification", """{"packageNames":[],"excludeOngoing":false}""")
    val event = TriggerEvent(
      type = "notification",
      data = mapOf("packageName" to "com.x", "body" to "hola", "ongoing" to false),
    )

    assertFalse(TriggerMatcher.matches(record, event))
  }

  @Test
  fun quietHoursCrossMidnight() {
    val record = rule(
      "boot",
      "{}",
      quietHours = """{"start":"22:00","end":"07:00"}""",
    )

    assertTrue(TriggerMatcher.isWithinQuietHours(record, at(23, 30)))
    assertTrue(TriggerMatcher.isWithinQuietHours(record, at(3, 0)))
    assertFalse(TriggerMatcher.isWithinQuietHours(record, at(12, 0)))
  }

  @Test
  fun cooldownBlocksRecentFirings() {
    val now = System.currentTimeMillis()
    val coolingDown = rule("boot", "{}", cooldownSec = 300, lastFiredAt = Time.iso(now - 60_000))
    val ready = rule("boot", "{}", cooldownSec = 300, lastFiredAt = Time.iso(now - 600_000))

    assertTrue(TriggerMatcher.isCoolingDown(coolingDown, now))
    assertFalse(TriggerMatcher.isCoolingDown(ready, now))
  }

  private fun at(hour: Int, minute: Int): Long {
    val calendar = Calendar.getInstance()
    calendar.set(Calendar.HOUR_OF_DAY, hour)
    calendar.set(Calendar.MINUTE, minute)
    calendar.set(Calendar.SECOND, 0)
    calendar.set(Calendar.MILLISECOND, 0)
    return calendar.timeInMillis
  }
}
