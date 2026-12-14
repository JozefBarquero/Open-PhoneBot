package com.blunnix.phonebot.engine

/**
 * Backoff schedule for the outbox.
 *
 * Delays are applied manually through `next_attempt_at` instead of WorkManager
 * backoff, because the outbox is shared by several workers and the attempt
 * count lives in the database.
 */
object RetryPolicy {

  const val MAX_ATTEMPTS = 6

  private val DELAYS_MS = longArrayOf(
    30_000L,       // 30 s
    120_000L,      // 2 min
    600_000L,      // 10 min
    1_800_000L,    // 30 min
    7_200_000L,    // 2 h
    21_600_000L    // 6 h
  )

  /** Delay before attempt number `attempts` (1-based), or null when exhausted. */
  fun delayFor(attempts: Int): Long? = DELAYS_MS.getOrNull(attempts - 1)

  fun isExhausted(attempts: Int): Boolean = attempts >= MAX_ATTEMPTS
}
