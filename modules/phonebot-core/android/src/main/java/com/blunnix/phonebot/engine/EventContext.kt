package com.blunnix.phonebot.engine

import android.content.Context
import android.os.Build
import com.blunnix.phonebot.service.RuntimeState
import com.blunnix.phonebot.util.BatteryState
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import com.blunnix.phonebot.util.Time

/**
 * Builds the variable map available to every template.
 *
 * Every key is always present so the preview and the native renderer agree on
 * what "missing" means: an empty string.
 */
object EventContext {

  fun build(context: Context, event: TriggerEvent): Map<String, String> {
    val battery = BatteryState.read(context)
    val language = RuntimeState.language(context)

    val percent = (event.data["percent"] as? Number)?.toInt() ?: battery.percent
    val plugged = (event.data["plugged"] as? Boolean) ?: battery.plugged

    return mapOf(
      "evento" to TriggerTypes.label(event.type, language),
      "fecha" to Time.date(event.at),
      "hora" to Time.clock(event.at),
      "dispositivo" to "${Build.MANUFACTURER} ${Build.MODEL}".trim(),
      "nivel_bateria" to (percent?.toString() ?: ""),
      "cargando" to when (plugged) {
        true -> NativeStrings.get(language, NativeText.YES)
        false -> NativeStrings.get(language, NativeText.NO)
        null -> ""
      },
      "ssid" to (event.data["ssid"]?.toString() ?: ""),
      "app_name" to (event.data["appName"]?.toString() ?: ""),
      "titulo" to (event.data["title"]?.toString() ?: ""),
      "mensaje" to (event.data["body"]?.toString() ?: "")
    )
  }
}
