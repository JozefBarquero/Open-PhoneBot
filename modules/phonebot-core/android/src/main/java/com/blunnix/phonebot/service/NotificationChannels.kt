package com.blunnix.phonebot.service

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText

object NotificationChannels {

  const val STATUS = "phonebot_status"

  fun ensure(context: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
      return
    }

    val manager = context.getSystemService(NotificationManager::class.java) ?: return
    val language = RuntimeState.language(context)
    val channel = NotificationChannel(
      STATUS,
      NativeStrings.get(language, NativeText.CHANNEL_NAME),
      NotificationManager.IMPORTANCE_LOW
    ).apply {
      description = NativeStrings.get(language, NativeText.CHANNEL_DESCRIPTION)
      setShowBadge(false)
      enableVibration(false)
    }

    manager.createNotificationChannel(channel)
  }
}
