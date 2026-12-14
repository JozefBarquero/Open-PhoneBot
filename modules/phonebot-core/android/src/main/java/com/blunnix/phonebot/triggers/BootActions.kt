package com.blunnix.phonebot.triggers

import android.content.Intent

/**
 * The only broadcasts allowed to start the monitoring service from BootReceiver.
 *
 * Both are protected system broadcasts, so a third-party app cannot forge them.
 * The allowlist also rejects arbitrary explicit intents aimed at the exported
 * receiver, which would otherwise start the service and fire boot rules.
 */
internal object BootActions {

  fun accepts(action: String?): Boolean =
    action == Intent.ACTION_BOOT_COMPLETED || action == Intent.ACTION_MY_PACKAGE_REPLACED
}
