package com.blunnix.phonebot.channels

import org.junit.Assert.assertThrows
import org.junit.Test

class HttpSenderTest {

  @Test
  fun rejectsCleartextToRemoteHosts() {
    assertThrows(IllegalArgumentException::class.java) {
      HttpSender.request(
        url = "http://192.168.1.10/hook",
        method = "POST",
        body = null,
        contentType = null,
        headers = emptyMap()
      )
    }
  }
}
