package com.blunnix.phonebot.triggers

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.blunnix.phonebot.engine.TriggerEvent
import com.blunnix.phonebot.engine.TriggerTypes
import com.blunnix.phonebot.runtime.PhoneBotRuntime
import com.blunnix.phonebot.service.PhoneBotForegroundService
import com.blunnix.phonebot.service.ServiceController

/**
 * Charger connect/disconnect.
 *
 * The service also observes `ACTION_BATTERY_CHANGED` while it is alive, so this
 * receiver only dispatches when it is the one waking the process; otherwise the
 * event would be delivered twice.
 */
class BatteryReceiver : BroadcastReceiver() {

  override fun onReceive(context: Context, intent: Intent) {
    val type = when (intent.action) {
      Intent.ACTION_POWER_CONNECTED -> TriggerTypes.CHARGER_CONNECTED
      Intent.ACTION_POWER_DISCONNECTED -> TriggerTypes.CHARGER_DISCONNECTED
      else -> return
    }

    val appContext = context.applicationContext
    val wasRunning = PhoneBotForegroundService.isRunning

    if (!wasRunning) {
      ServiceController.start(appContext)
    }

    if (wasRunning) {
      return
    }

    val pending = goAsync()
    val event = TriggerEvent(
      type = type,
      data = mapOf("plugged" to (type == TriggerTypes.CHARGER_CONNECTED))
    )

    PhoneBotRuntime.dispatch(appContext, event) {
      pending.finish()
    }
  }
}
