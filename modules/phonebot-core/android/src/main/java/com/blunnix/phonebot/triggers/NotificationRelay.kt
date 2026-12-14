package com.blunnix.phonebot.triggers

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import com.blunnix.phonebot.runtime.PhoneBotRuntime

/**
 * Re-emits the notifications of the apps the user selected.
 *
 * System and own notifications are ignored, as are group summaries (they
 * duplicate the individual notifications) and notifications without text.
 */
class NotificationRelay : NotificationListenerService() {

  override fun onNotificationPosted(sbn: StatusBarNotification?) {
    val posted = sbn ?: return
    if (posted.packageName == packageName) {
      return
    }

    val notification = posted.notification ?: return
    val extras = notification.extras ?: return

    // `Notification.EXTRA_IS_GROUP_SUMMARY` is a hidden constant.
    if (extras.getBoolean("android.isGroupSummary", false)) {
      return
    }

    val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
    val body = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString().orEmpty()
    if (title.isBlank() && body.isBlank()) {
      return
    }

    val ongoing = (notification.flags and Notification.FLAG_ONGOING_EVENT) != 0

    PhoneBotRuntime.handleNotification(
      context = this,
      packageName = posted.packageName,
      appName = resolveAppName(posted.packageName),
      title = title,
      body = body,
      ongoing = ongoing,
      key = posted.key
    )
  }

  @Suppress("DEPRECATION")
  private fun resolveAppName(packageName: String): String {
    return try {
      val info = this.packageManager.getApplicationInfo(packageName, 0)
      this.packageManager.getApplicationLabel(info).toString()
    } catch (exception: Exception) {
      packageName
    }
  }
}
