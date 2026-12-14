package com.blunnix.phonebot.triggers

import android.content.Intent
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class BootActionsTest {

  @Test
  fun acceptsOnlyTheSystemBootBroadcasts() {
    assertTrue(BootActions.accepts(Intent.ACTION_BOOT_COMPLETED))
    assertTrue(BootActions.accepts(Intent.ACTION_MY_PACKAGE_REPLACED))
    assertFalse(BootActions.accepts("com.example.TRIGGER"))
    assertFalse(BootActions.accepts(null))
  }
}
