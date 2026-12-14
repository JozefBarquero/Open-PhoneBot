package com.blunnix.phonebot.engine

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters

/** Drains pending outbox rows when WorkManager decides the network is ready. */
class RetryWorker(
  context: Context,
  params: WorkerParameters
) : CoroutineWorker(context, params) {

  override suspend fun doWork(): Result {
    return try {
      DispatchEngine.drain(applicationContext)
      Result.success()
    } catch (exception: Exception) {
      Result.retry()
    }
  }
}
