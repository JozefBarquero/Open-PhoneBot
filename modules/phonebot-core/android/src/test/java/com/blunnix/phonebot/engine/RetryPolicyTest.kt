package com.blunnix.phonebot.engine

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class RetryPolicyTest {

  @Test
  fun firstDelayIsThirtySeconds() {
    assertEquals(30_000L, RetryPolicy.delayFor(1))
  }

  @Test
  fun delaysGrowUntilTheLastAttempt() {
    assertEquals(120_000L, RetryPolicy.delayFor(2))
    assertEquals(600_000L, RetryPolicy.delayFor(3))
    assertEquals(1_800_000L, RetryPolicy.delayFor(4))
    assertEquals(7_200_000L, RetryPolicy.delayFor(5))
    assertEquals(21_600_000L, RetryPolicy.delayFor(6))
  }

  @Test
  fun thereIsNoDelayBeyondTheMaximum() {
    assertNull(RetryPolicy.delayFor(7))
    assertTrue(RetryPolicy.isExhausted(6))
    assertFalse(RetryPolicy.isExhausted(5))
  }
}
