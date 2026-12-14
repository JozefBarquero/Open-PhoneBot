package com.blunnix.phonebot.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.blunnix.phonebot.util.Time

/** Handles the actions on the persistent notification. */
class ControlReceiver : BroadcastReceiver() {

  override fun onReceive(context: Context, intent: Intent) {
    when (intent.action) {
      ACTION_PAUSE -> {
        RuntimeState.setPauseUntil(context, Time.now() + PAUSE_DURATION_MS)
        ServiceController.start(context)
      }

      ACTION_RESUME -> {
        RuntimeState.setPauseUntil(context, 0L)
        ServiceController.start(context)
      }

      ACTION_STOP -> {
        ServiceController.stop(context)
      }
    }
  }

  companion object {
    const val ACTION_PAUSE = "com.blunnix.phonebot.action.PAUSE"
    const val ACTION_RESUME = "com.blunnix.phonebot.action.RESUME"
    const val ACTION_STOP = "com.blunnix.phonebot.action.STOP"

    private const val PAUSE_DURATION_MS = 60 * 60 * 1000L
  }
}
