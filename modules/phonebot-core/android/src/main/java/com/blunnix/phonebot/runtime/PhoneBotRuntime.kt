package com.blunnix.phonebot.runtime

import android.content.Context
import android.util.Log
import com.blunnix.phonebot.db.PhoneBotDatabase
import com.blunnix.phonebot.db.RuleDao
import com.blunnix.phonebot.engine.DispatchEngine
import com.blunnix.phonebot.engine.TriggerEvent
import com.blunnix.phonebot.engine.TriggerTypes
import com.blunnix.phonebot.service.RuntimeState
import com.blunnix.phonebot.util.Json
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import com.blunnix.phonebot.util.Time
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

/**
 * Entry point shared by every trigger.
 *
 * Receivers and services are short-lived, so the actual work runs on an
 * application-wide scope. Callers that must keep the process alive (broadcast
 * receivers) pass a completion callback and call `goAsync().finish()` from it.
 */
object PhoneBotRuntime {

  private const val TAG = "PhoneBotRuntime"
  private const val DEDUPE_WINDOW_MS = 60_000L

  private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
  private val recentNotifications = mutableMapOf<String, Long>()

  fun dispatch(context: Context, event: TriggerEvent, onFinished: (() -> Unit)? = null) {
    val appContext = context.applicationContext
    val language = RuntimeState.language(appContext)

    RuntimeEvents.emit(
      "onEventDetected",
      mapOf(
        "id" to event.id,
        "triggerType" to event.type,
        "detectedAt" to Time.iso(event.at),
        "payload" to event.data
      ),
      language
    )

    scope.launch {
      try {
        DispatchEngine.handleEvent(appContext, event)
      } catch (exception: Exception) {
        Log.e(
          TAG,
          NativeStrings.get(language, NativeText.RUNTIME_PROCESS_FAILED, event.type),
          exception
        )
      } finally {
        onFinished?.invoke()
      }
    }
  }

  fun handleNotification(
    context: Context,
    packageName: String,
    appName: String,
    title: String,
    body: String,
    ongoing: Boolean,
    key: String
  ) {
    if (!isSelectedPackage(context, packageName)) {
      return
    }
    if (isDuplicate(key, title, body)) {
      return
    }

    dispatch(
      context,
      TriggerEvent(
        type = TriggerTypes.NOTIFICATION,
        data = mapOf(
          "packageName" to packageName,
          "appName" to appName,
          "title" to title,
          "body" to body,
          "ongoing" to ongoing
        )
      )
    )
  }

  /**
   * Fail-closed package allowlist check before any payload is emitted to JS or
   * processed by the dispatch pipeline. Android delivers every notification to
   * the listener, but only packages referenced by an enabled notification rule
   * should ever leave this method.
   */
  private fun isSelectedPackage(context: Context, packageName: String): Boolean {
    return try {
      val db = PhoneBotDatabase.get(context).readableDatabase
      val rules = RuleDao.enabledByTrigger(db, TriggerTypes.NOTIFICATION)
      rules.any { rule ->
        val config = Json.decodeObject(rule.triggerConfig)
        Json.stringList(config, "packageNames").contains(packageName)
      }
    } catch (exception: Exception) {
      false
    }
  }

  /**
   * A notification can be posted several times with identical content (progress
   * updates, re-posts after a reboot). Ignore exact repeats within a minute.
   */
  @Synchronized
  private fun isDuplicate(key: String, title: String, body: String): Boolean {
    val fingerprint = "$key|$title|$body"
    val now = Time.now()

    val iterator = recentNotifications.entries.iterator()
    while (iterator.hasNext()) {
      if (now - iterator.next().value > DEDUPE_WINDOW_MS) {
        iterator.remove()
      }
    }

    val lastSeen = recentNotifications[fingerprint]
    if (lastSeen != null && now - lastSeen <= DEDUPE_WINDOW_MS) {
      return true
    }

    recentNotifications[fingerprint] = now
    return false
  }
}
