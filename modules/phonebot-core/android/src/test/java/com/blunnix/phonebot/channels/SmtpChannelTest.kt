package com.blunnix.phonebot.channels

import org.junit.Assert.assertEquals
import org.junit.Test

class SmtpChannelTest {

  @Test
  fun startTlsRequiresTheServerIdentity() {
    val properties = SmtpChannel().buildProperties("smtp.example.com", 587, "starttls")

    assertEquals("true", properties.getProperty("mail.smtp.ssl.checkserveridentity"))
    assertEquals("true", properties.getProperty("mail.smtp.starttls.required"))
  }

  @Test
  fun implicitTlsRequiresTheServerIdentity() {
    val properties = SmtpChannel().buildProperties("smtp.example.com", 465, "ssl")

    assertEquals("true", properties.getProperty("mail.smtp.ssl.checkserveridentity"))
    assertEquals("true", properties.getProperty("mail.smtp.ssl.enable"))
  }
}
