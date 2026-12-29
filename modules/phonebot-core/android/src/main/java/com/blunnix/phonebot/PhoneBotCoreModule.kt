package com.blunnix.phonebot

import android.Manifest
import android.app.NotificationManager
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.PersistableBundle
import android.os.PowerManager
import android.provider.Settings
import com.blunnix.phonebot.config.ConfigRepository
import com.blunnix.phonebot.config.SecretStore
import com.blunnix.phonebot.db.LogDao
import com.blunnix.phonebot.db.OutboxDao
import com.blunnix.phonebot.db.PhoneBotDatabase
import com.blunnix.phonebot.engine.DispatchEngine
import com.blunnix.phonebot.model.LogRecord
import com.blunnix.phonebot.service.NotificationChannels
import com.blunnix.phonebot.service.PhoneBotForegroundService
import com.blunnix.phonebot.service.RuntimeState
import com.blunnix.phonebot.runtime.RuntimeEvents
import com.blunnix.phonebot.service.ServiceController
import com.blunnix.phonebot.util.Json
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import com.blunnix.phonebot.util.Time
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Expo module surface for the native core.
 *
 * Phase 1 exposed read-only state. Phase 2 adds the configuration CRUD, the
 * monitoring service lifecycle, target testing and the delivery log. The heavy
 * lifting (receivers, outbox, channels) lives outside this class so it keeps
 * working when the JS engine is gone.
 */
class PhoneBotCoreModule : Module() {

  private val context: Context
    get() = requireNotNull(appContext.reactContext) {
      "React context is not available. PhoneBotCore can only be used while the app is running."
    }

  override fun definition() = ModuleDefinition {
    Name("PhoneBotCore")

    Events(
      "onEventDetected",
      "onDeliveryFinished",
      "onServiceStateChanged",
      "onPermissionChanged"
    )

    // Forward native pipeline events only while JS is listening, so a delivery
    // finishing with the app killed never touches a destroyed React context.
    OnStartObserving {
      RuntimeEvents.attach { name, payload -> sendEvent(name, payload) }
    }

    OnStopObserving {
      RuntimeEvents.detach()
    }

    /* ---------------------------------------------------------------- */
    /* Localization                                                     */
    /* ---------------------------------------------------------------- */

    AsyncFunction("setLanguage") { language: String ->
      RuntimeState.setLanguage(context, language)
      NotificationChannels.ensure(context)
      PhoneBotForegroundService.refreshLanguage(context)
    }

    /* ---------------------------------------------------------------- */
    /* Configuration                                                    */
    /* ---------------------------------------------------------------- */

    AsyncFunction("getConfig") {
      ConfigRepository.snapshot(context)
    }

    AsyncFunction("createId") {
      ConfigRepository.createId()
    }

    AsyncFunction("saveRule") { payload: Map<String, Any?> ->
      ConfigRepository.saveRule(context, payload)
      if (Json.bool(payload, "enabled", false)) {
        ServiceController.start(context)
      }
    }

    AsyncFunction("deleteRule") { id: String ->
      ConfigRepository.deleteRule(context, id)
    }

    AsyncFunction("setRuleEnabled") { id: String, enabled: Boolean ->
      ConfigRepository.setRuleEnabled(context, id, enabled)
      if (enabled) {
        ServiceController.start(context)
      }
    }

    AsyncFunction("saveTarget") { payload: Map<String, Any?> ->
      ConfigRepository.saveTarget(context, payload)
    }

    AsyncFunction("deleteTarget") { id: String ->
      ConfigRepository.deleteTarget(context, id)
    }

    AsyncFunction("setTargetEnabled") { id: String, enabled: Boolean ->
      ConfigRepository.setTargetEnabled(context, id, enabled)
    }

    AsyncFunction("saveTemplate") { payload: Map<String, Any?> ->
      ConfigRepository.saveTemplate(context, payload)
    }

    AsyncFunction("deleteTemplate") { id: String ->
      ConfigRepository.deleteTemplate(context, id)
    }

    /* ---------------------------------------------------------------- */
    /* Secrets                                                          */
    /* ---------------------------------------------------------------- */

    AsyncFunction("setSecret") { targetId: String, field: String, value: String ->
      val store = SecretStore(context)
      if (value.isBlank()) {
        store.remove(targetId, field)
      } else {
        store.set(targetId, field, value)
      }
    }

    AsyncFunction("hasSecret") { targetId: String, field: String ->
      SecretStore(context).has(targetId, field)
    }

    /* ---------------------------------------------------------------- */
    /* Monitoring lifecycle                                             */
    /* ---------------------------------------------------------------- */

    AsyncFunction("startMonitoring") {
      ServiceController.start(context)
      serviceState()
    }

    AsyncFunction("stopMonitoring") {
      ServiceController.stop(context)
      serviceState()
    }

    AsyncFunction("getServiceState") {
      serviceState()
    }

    AsyncFunction("getPermissionState") {
      mapOf(
        "notifications" to areNotificationsEnabled(),
        "notificationListener" to isNotificationListenerEnabled(),
        "batteryOptimizationsIgnored" to isIgnoringBatteryOptimizations(),
        "nearbyWifi" to hasWifiPermission()
      )
    }

    AsyncFunction("openSystemSettings") { target: String ->
      openSystemSettings(target)
    }

    /* ---------------------------------------------------------------- */
    /* Testing and logs                                                 */
    /* ---------------------------------------------------------------- */

    AsyncFunction("testTarget") { targetId: String ->
      val target = ConfigRepository.findTarget(context, targetId)
        ?: throw IllegalArgumentException(
          NativeStrings.get(
            RuntimeState.language(context),
            NativeText.TARGET_NOT_FOUND
          )
        )
      val result = DispatchEngine.sendTest(context, target)
      mapOf(
        "ok" to result.ok,
        "httpStatus" to result.httpStatus,
        "latencyMs" to result.latencyMs,
        "errorMessage" to result.errorMessage
      )
    }

    AsyncFunction("retryDelivery") { logId: String ->
      val result = DispatchEngine.retryDelivery(context, logId)
        ?: throw IllegalArgumentException(
          NativeStrings.get(
            RuntimeState.language(context),
            NativeText.RETRY_FAILED
          )
        )
      mapOf(
        "ok" to result.ok,
        "httpStatus" to result.httpStatus,
        "latencyMs" to result.latencyMs,
        "errorMessage" to result.errorMessage
      )
    }

    AsyncFunction("getInstalledApps") {
      installedApps()
    }

    AsyncFunction("getLogs") { query: Map<String, Any?> ->
      val limit = Json.int(query, "limit", 50).coerceIn(1, 200)
      val cursor = Json.optString(query, "cursor")?.toLongOrNull()
      val status = Json.optString(query, "status")
      val ruleId = Json.optString(query, "ruleId")

      val db = PhoneBotDatabase.get(context).writableDatabase
      val rows = LogDao.page(db, limit, cursor, status, ruleId)

      mapOf(
        "entries" to rows.map { it.toMap() },
        "nextCursor" to if (rows.size < limit) null else rows.last().createdAt.toString()
      )
    }

    AsyncFunction("getLog") { id: String ->
      val db = PhoneBotDatabase.get(context).writableDatabase
      LogDao.findById(db, id)?.toMap()
    }

    AsyncFunction("clearLogs") {
      val db = PhoneBotDatabase.get(context).writableDatabase
      LogDao.clear(db)
      OutboxDao.clearFinished(db)
    }

    /* ---------------------------------------------------------------- */
    /* Clipboard                                                        */
    /* ---------------------------------------------------------------- */

    AsyncFunction("copySensitiveText") { text: String ->
      val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
      val clip = ClipData.newPlainText("Open-PhoneBot", text)
      clip.description.setExtras(
        PersistableBundle().apply {
          putBoolean("android.content.extra.IS_SENSITIVE", true)
        }
      )
      clipboard.setPrimaryClip(clip)
    }
  }

  private fun serviceState(): Map<String, Any?> {
    val running = PhoneBotForegroundService.isRunning
    return mapOf(
      "running" to running,
      "startedAt" to if (running) RuntimeState.startedAtIso(context) else null,
      "lastHeartbeatAt" to if (running) RuntimeState.heartbeatIso(context) else null,
      "manufacturer" to Build.MANUFACTURER
    )
  }

  /**
   * Launchable apps, used by the notification trigger.
   *
   * Package visibility is scoped by the `<queries>` block in the module
   * manifest, so this does not need `QUERY_ALL_PACKAGES`.
   */
  private fun installedApps(): List<Map<String, Any?>> {
    val manager = context.packageManager
    val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
    val resolved = manager.queryIntentActivities(intent, 0)

    val seen = linkedSetOf<String>()
    val apps = mutableListOf<Map<String, Any?>>()

    for (info in resolved) {
      val packageName = info.activityInfo?.packageName ?: continue
      if (!seen.add(packageName)) {
        continue
      }
      val label = try {
        info.loadLabel(manager).toString()
      } catch (exception: Exception) {
        packageName
      }
      apps.add(mapOf("packageName" to packageName, "label" to label))
    }

    return apps.sortedBy { (it["label"] as? String)?.lowercase() ?: "" }
  }

  private fun areNotificationsEnabled(): Boolean {
    val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    return manager.areNotificationsEnabled()
  }

  private fun isNotificationListenerEnabled(): Boolean {
    // `Settings.Secure.ENABLED_NOTIFICATION_LISTENERS` is a hidden constant.
    val enabled = Settings.Secure.getString(
      context.contentResolver,
      "enabled_notification_listeners"
    ) ?: return false

    return enabled.split(':').any { it.startsWith("${context.packageName}/") }
  }

  private fun isIgnoringBatteryOptimizations(): Boolean {
    val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager
    return powerManager.isIgnoringBatteryOptimizations(context.packageName)
  }

  private fun hasWifiPermission(): Boolean {
    val permission = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      Manifest.permission.NEARBY_WIFI_DEVICES
    } else {
      Manifest.permission.ACCESS_FINE_LOCATION
    }

    return context.checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED
  }

  private fun openSystemSettings(target: String) {
    val intent = when (target) {
      "notification-listener" -> Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)
      "battery-optimization" -> Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
      "app-notifications" -> appNotificationSettingsIntent()
      "app-details" -> applicationDetailsIntent()
      "wifi" -> Intent(Settings.ACTION_WIFI_SETTINGS)
      else -> throw IllegalArgumentException("Unknown system settings target: $target")
    }

    launch(intent)
  }

  private fun appNotificationSettingsIntent(): Intent {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      return Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
        .putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
    }

    return applicationDetailsIntent()
  }

  private fun applicationDetailsIntent(): Intent =
    Intent(
      Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
      Uri.fromParts("package", context.packageName, null)
    )

  private fun launch(intent: Intent) {
    val activity = appContext.currentActivity
    if (activity != null) {
      activity.startActivity(intent)
    } else {
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      context.startActivity(intent)
    }
  }

  private fun LogRecord.toMap(): Map<String, Any?> = mapOf(
    "id" to id,
    "eventId" to eventId,
    "ruleId" to ruleId,
    "targetId" to targetId,
    "triggerType" to triggerType,
    "renderedPreview" to renderedPreview,
    "status" to status,
    "httpStatus" to httpStatus,
    "latencyMs" to latencyMs,
    "attempts" to attempts,
    "errorCode" to errorCode,
    "errorMessage" to errorMessage,
    "createdAt" to Time.iso(createdAt)
  )
}
