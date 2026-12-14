package com.blunnix.phonebot.service

import android.Manifest
import android.app.AlarmManager
import android.app.Notification
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.net.wifi.WifiManager
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.blunnix.phonebot.R
import com.blunnix.phonebot.engine.DispatchScheduler
import com.blunnix.phonebot.engine.TriggerEvent
import com.blunnix.phonebot.engine.TriggerTypes
import com.blunnix.phonebot.runtime.PhoneBotRuntime
import com.blunnix.phonebot.util.BatteryState
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import com.blunnix.phonebot.util.Time
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

/**
 * Persistent monitoring service.
 *
 * It owns the two receivers that cannot live in the manifest (battery level and
 * Wi-Fi changes) and keeps the process alive between events. The charger and
 * boot receivers stay in the manifest so they work with the app killed.
 */
class PhoneBotForegroundService : Service() {

  private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
  private var heartbeatJob: Job? = null

  private var lastPercent: Int? = null
  private var lastPlugged: Boolean? = null
  private var currentSsid: String? = null

  private var batteryRegistered = false
  private var networkRegistered = false

  private val batteryReceiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
      if (intent.action != Intent.ACTION_BATTERY_CHANGED) {
        return
      }
      handleBattery(BatteryState.fromIntent(intent))
    }
  }

  private val networkCallback = object : ConnectivityManager.NetworkCallback() {
    override fun onAvailable(network: Network) {
      val ssid = readSsid() ?: return
      if (ssid == currentSsid) {
        return
      }
      currentSsid = ssid
      PhoneBotRuntime.dispatch(
        this@PhoneBotForegroundService,
        TriggerEvent(type = TriggerTypes.WIFI_CONNECTED, data = mapOf("ssid" to ssid))
      )
    }

    override fun onLost(network: Network) {
      val ssid = currentSsid ?: return
      currentSsid = null
      PhoneBotRuntime.dispatch(
        this@PhoneBotForegroundService,
        TriggerEvent(type = TriggerTypes.WIFI_DISCONNECTED, data = mapOf("ssid" to ssid))
      )
    }
  }

  override fun onCreate() {
    super.onCreate()
    isRunning = true
    RuntimeState.markServiceStarted(this)
    RuntimeState.setHeartbeat(this)
    NotificationChannels.ensure(this)

    registerBatteryReceiver()
    registerNetworkCallback()
    startHeartbeat()

    // Flush anything left in the outbox by a previous process.
    DispatchScheduler.scheduleDrain(this)
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    startForeground(NOTIFICATION_ID, buildNotification())

    when (intent?.action) {
      ACTION_REFRESH -> refreshNotification()

      ControlReceiver.ACTION_PAUSE -> {
        RuntimeState.setPauseUntil(this, Time.now() + PAUSE_DURATION_MS)
        refreshNotification()
      }

      ControlReceiver.ACTION_RESUME -> {
        RuntimeState.setPauseUntil(this, 0L)
        refreshNotification()
      }
    }

    return START_STICKY
  }

  override fun onDestroy() {
    heartbeatJob?.cancel()
    serviceScope.cancel()

    if (batteryRegistered) {
      try {
        unregisterReceiver(batteryReceiver)
      } catch (exception: Exception) {
        // Already unregistered.
      }
      batteryRegistered = false
    }

    if (networkRegistered) {
      try {
        val manager = getSystemService(ConnectivityManager::class.java)
        manager?.unregisterNetworkCallback(networkCallback)
      } catch (exception: Exception) {
        // Already unregistered.
      }
      networkRegistered = false
    }

    isRunning = false
    RuntimeState.markServiceStopped(this)
    super.onDestroy()
  }

  override fun onTaskRemoved(rootIntent: Intent?) {
    super.onTaskRemoved(rootIntent)

    if (RuntimeState.isPaused(this)) {
      return
    }

    // Best-effort resurrection. Android 12+ can reject a background FGS start;
    // in that case the app restarts the service next time it is opened.
    try {
      val restartIntent = Intent(this, PhoneBotForegroundService::class.java)
      val pendingIntent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        PendingIntent.getForegroundService(this, 40, restartIntent, pendingIntentFlags())
      } else {
        PendingIntent.getService(this, 40, restartIntent, pendingIntentFlags())
      }
      val alarmManager = getSystemService(AlarmManager::class.java)
      alarmManager?.setAndAllowWhileIdle(
        AlarmManager.RTC_WAKEUP,
        System.currentTimeMillis() + 3_000L,
        pendingIntent
      )
    } catch (exception: Exception) {
      // Ignored on purpose.
    }
  }

  override fun onBind(intent: Intent?): IBinder? = null

  private fun registerBatteryReceiver() {
    val sticky = try {
      registerReceiver(batteryReceiver, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
    } catch (exception: Exception) {
      null
    }
    batteryRegistered = true

    if (sticky != null) {
      handleBattery(BatteryState.fromIntent(sticky))
    }
  }

  private fun registerNetworkCallback() {
    val manager = getSystemService(ConnectivityManager::class.java) ?: return
    val request = NetworkRequest.Builder()
      .addTransportType(NetworkCapabilities.TRANSPORT_WIFI)
      .build()

    try {
      manager.registerNetworkCallback(request, networkCallback)
      networkRegistered = true
    } catch (exception: Exception) {
      networkRegistered = false
    }
  }

  private fun handleBattery(snapshot: BatteryState.Snapshot) {
    val plugged = snapshot.plugged
    if (plugged != null) {
      val previous = lastPlugged
      if (previous != null && previous != plugged) {
        PhoneBotRuntime.dispatch(
          this,
          TriggerEvent(
            type = if (plugged) TriggerTypes.CHARGER_CONNECTED else TriggerTypes.CHARGER_DISCONNECTED,
            data = mapOf("plugged" to plugged)
          )
        )
      }
      lastPlugged = plugged
    }

    val percent = snapshot.percent ?: return
    if (percent == lastPercent) {
      return
    }
    lastPercent = percent

    val data = mapOf("percent" to percent, "plugged" to (plugged ?: false))
    PhoneBotRuntime.dispatch(this, TriggerEvent(type = TriggerTypes.BATTERY_LOW, data = data))

    if (percent >= 100) {
      PhoneBotRuntime.dispatch(this, TriggerEvent(type = TriggerTypes.BATTERY_FULL, data = data))
    }
  }

  @Suppress("DEPRECATION")
  private fun readSsid(): String? {
    val permission = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      Manifest.permission.NEARBY_WIFI_DEVICES
    } else {
      Manifest.permission.ACCESS_FINE_LOCATION
    }

    if (checkSelfPermission(permission) != PackageManager.PERMISSION_GRANTED) {
      return null
    }

    val wifiManager = applicationContext.getSystemService(Context.WIFI_SERVICE) as? WifiManager
      ?: return null
    val ssid = wifiManager.connectionInfo?.ssid ?: return null
    if (ssid.isBlank() || ssid == "<unknown ssid>") {
      return null
    }

    return ssid.trim('"')
  }

  private fun startHeartbeat() {
    heartbeatJob = serviceScope.launch {
      while (isActive) {
        RuntimeState.setHeartbeat(this@PhoneBotForegroundService)
        delay(HEARTBEAT_INTERVAL_MS)
      }
    }
  }

  private fun refreshNotification() {
    NotificationManagerCompat.from(this).notify(NOTIFICATION_ID, buildNotification())
  }

  private fun buildNotification(): Notification {
    val paused = RuntimeState.isPaused(this)
    val language = RuntimeState.language(this)
    val flags = pendingIntentFlags()

    val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
    val contentIntent = launchIntent?.let {
      PendingIntent.getActivity(this, 0, it, flags)
    }

    val builder = NotificationCompat.Builder(this, NotificationChannels.STATUS)
      .setSmallIcon(R.drawable.ic_stat_phonebot)
      .setColor(0xFF1B6C6F.toInt())
      .setContentTitle("Open-PhoneBot")
      .setContentText(
        NativeStrings.get(
          language,
          if (paused) NativeText.STATUS_PAUSED else NativeText.STATUS_WATCHING
        )
      )
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setPriority(NotificationCompat.PRIORITY_LOW)
      .setCategory(NotificationCompat.CATEGORY_SERVICE)

    if (contentIntent != null) {
      builder.setContentIntent(contentIntent)
    }

    val toggleAction = if (paused) ControlReceiver.ACTION_RESUME else ControlReceiver.ACTION_PAUSE
    builder.addAction(
      0,
      NativeStrings.get(
        language,
        if (paused) NativeText.ACTION_RESUME else NativeText.ACTION_PAUSE
      ),
      PendingIntent.getBroadcast(
        this,
        1,
        Intent(this, ControlReceiver::class.java).setAction(toggleAction),
        flags
      )
    )

    builder.addAction(
      0,
      NativeStrings.get(language, NativeText.ACTION_STOP),
      PendingIntent.getBroadcast(
        this,
        2,
        Intent(this, ControlReceiver::class.java).setAction(ControlReceiver.ACTION_STOP),
        flags
      )
    )

    return builder.build()
  }

  private fun pendingIntentFlags(): Int =
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE

  companion object {
    private const val TAG = "PhoneBotService"
    private const val NOTIFICATION_ID = 4711
    private const val HEARTBEAT_INTERVAL_MS = 15 * 60 * 1000L
    private const val PAUSE_DURATION_MS = 60 * 60 * 1000L
    private const val ACTION_REFRESH = "com.blunnix.phonebot.action.REFRESH"

    /** True while the service is alive in this process. */
    @Volatile
    var isRunning: Boolean = false
      private set

    /** Rebuilds the ongoing notification after the language changes. */
    fun refreshLanguage(context: Context) {
      if (!isRunning) {
        return
      }
      try {
        context.startService(
          Intent(context, PhoneBotForegroundService::class.java).setAction(ACTION_REFRESH)
        )
      } catch (exception: Exception) {
        Log.w(TAG, "Could not refresh the notification language", exception)
      }
    }
  }
}
