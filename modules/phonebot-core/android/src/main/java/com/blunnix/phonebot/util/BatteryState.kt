package com.blunnix.phonebot.util

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager

/** Snapshot of the device battery, read from the sticky system broadcast. */
object BatteryState {

  data class Snapshot(val percent: Int?, val plugged: Boolean?)

  fun read(context: Context): Snapshot {
    val sticky = try {
      context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
    } catch (exception: Exception) {
      null
    } ?: return Snapshot(null, null)

    return fromIntent(sticky)
  }

  fun fromIntent(intent: Intent): Snapshot {
    val level = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
    val scale = intent.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
    val percent = if (level >= 0 && scale > 0) level * 100 / scale else null
    val plugged = intent.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0
    return Snapshot(percent, plugged)
  }
}
