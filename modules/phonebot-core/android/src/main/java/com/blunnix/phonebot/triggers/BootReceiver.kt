package com.blunnix.phonebot.triggers

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.blunnix.phonebot.engine.TriggerEvent
import com.blunnix.phonebot.engine.TriggerTypes
import com.blunnix.phonebot.runtime.PhoneBotRuntime
import com.blunnix.phonebot.service.ServiceController

/**
 * Restarts monitoring after a reboot or an app update.
 *
 * On Android 15+ a `specialUse` foreground service is allowed to start from
 * `BOOT_COMPLETED`; `ServiceController` still degrades silently when an OEM
 * blocks it.
 */
class BootReceiver : BroadcastReceiver() {

  override fun onReceive(context: Context, intent: Intent) {
    if (!BootActions.accepts(intent.action)) {
      return
    }

    val appContext = context.applicationContext

    ServiceController.start(appContext)

    val pending = goAsync()
    PhoneBotRuntime.dispatch(appContext, TriggerEvent(type = TriggerTypes.BOOT)) {
      pending.finish()
    }
  }
}
