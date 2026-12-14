package com.blunnix.phonebot.service

import android.content.Context

object ServiceController {

  /** Starts (or re-targets) the foreground service. Returns false when blocked. */
  fun start(context: Context): Boolean {
    return try {
      androidx.core.content.ContextCompat.startForegroundService(
        context,
        android.content.Intent(context, PhoneBotForegroundService::class.java)
      )
      true
    } catch (exception: Exception) {
      // Android 12+ can reject a background FGS start (e.g. from BOOT_COMPLETED
      // on some OEMs). The app will retry when it is opened.
      false
    }
  }

  fun stop(context: Context) {
    try {
      context.stopService(android.content.Intent(context, PhoneBotForegroundService::class.java))
    } catch (exception: Exception) {
      // Service already stopped.
    }
  }
}
