package com.blunnix.phonebot.engine

import android.content.Context
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import java.util.concurrent.TimeUnit

/**
 * Schedules the retry worker for a specific outbox row.
 *
 * One unique work per row (`KEEP`-like `REPLACE`) so a manual retry or a new
 * failure always supersedes the previous delay instead of stacking workers.
 */
object DispatchScheduler {

  private const val WORK_PREFIX = "phonebot_dispatch_"

  fun schedule(context: Context, outboxId: String, delayMs: Long) {
    val request = OneTimeWorkRequestBuilder<RetryWorker>()
      .setInitialDelay(delayMs.coerceAtLeast(0L), TimeUnit.MILLISECONDS)
      .setConstraints(
        Constraints.Builder()
          .setRequiredNetworkType(NetworkType.CONNECTED)
          .build()
      )
      .addTag("phonebot_dispatch")
      .build()

    WorkManager.getInstance(context).enqueueUniqueWork(
      WORK_PREFIX + outboxId,
      ExistingWorkPolicy.REPLACE,
      request
    )
  }

  /** Drains the outbox as soon as the network is available. */
  fun scheduleDrain(context: Context) {
    val request = OneTimeWorkRequestBuilder<RetryWorker>()
      .setConstraints(
        Constraints.Builder()
          .setRequiredNetworkType(NetworkType.CONNECTED)
          .build()
      )
      .addTag("phonebot_dispatch")
      .build()

    WorkManager.getInstance(context).enqueueUniqueWork(
      "phonebot_drain",
      ExistingWorkPolicy.REPLACE,
      request
    )
  }
}
