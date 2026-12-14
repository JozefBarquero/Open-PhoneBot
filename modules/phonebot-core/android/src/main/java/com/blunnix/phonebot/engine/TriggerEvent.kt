package com.blunnix.phonebot.engine

import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import java.util.UUID

/** Something that happened on the device and may satisfy one or more rules. */
data class TriggerEvent(
  val type: String,
  val id: String = UUID.randomUUID().toString(),
  val at: Long = System.currentTimeMillis(),
  val data: Map<String, Any?> = emptyMap()
)

object TriggerTypes {
  const val BATTERY_LOW = "battery_low"
  const val CHARGER_CONNECTED = "charger_connected"
  const val CHARGER_DISCONNECTED = "charger_disconnected"
  const val BATTERY_FULL = "battery_full"
  const val WIFI_CONNECTED = "wifi_connected"
  const val WIFI_DISCONNECTED = "wifi_disconnected"
  const val NOTIFICATION = "notification"
  const val BOOT = "boot"

  fun label(type: String, language: String = "es"): String = when (type) {
    BATTERY_LOW -> NativeStrings.get(language, NativeText.TRIGGER_BATTERY_LOW)
    CHARGER_CONNECTED -> NativeStrings.get(language, NativeText.TRIGGER_CHARGER_CONNECTED)
    CHARGER_DISCONNECTED ->
      NativeStrings.get(language, NativeText.TRIGGER_CHARGER_DISCONNECTED)
    BATTERY_FULL -> NativeStrings.get(language, NativeText.TRIGGER_BATTERY_FULL)
    WIFI_CONNECTED -> NativeStrings.get(language, NativeText.TRIGGER_WIFI_CONNECTED)
    WIFI_DISCONNECTED -> NativeStrings.get(language, NativeText.TRIGGER_WIFI_DISCONNECTED)
    NOTIFICATION -> NativeStrings.get(language, NativeText.TRIGGER_NOTIFICATION)
    BOOT -> NativeStrings.get(language, NativeText.TRIGGER_BOOT)
    else -> type
  }
}

/** One rendered message, before it is handed to a channel. */
data class OutgoingMessage(
  val title: String,
  val body: String
)
