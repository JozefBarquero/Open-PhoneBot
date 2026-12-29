package com.blunnix.phonebot.channels

import org.junit.Assert.assertEquals
import org.junit.Test

class SmtpChannelTest {

  @Test
  fun startTlsRequiresTheServerIdentity() {
    val properties = SmtpChannel().buildProperties("smtp.example.com", 587, "starttls")

    assertEquals("true", properties.getProperty("mail.smtp.ssl.checkserveridentity"))
    assertEquals("true", properties.getProperty("mail.smtp.starttls.required"))
    assertEquals("TLSv1.2 TLSv1.3", properties.getProperty("mail.smtp.ssl.protocols"))
  }

  @Test
  fun implicitTlsRequiresTheServerIdentity() {
    val properties = SmtpChannel().buildProperties("smtp.example.com", 465, "ssl")

    assertEquals("true", properties.getProperty("mail.smtp.ssl.checkserveridentity"))
    assertEquals("true", properties.getProperty("mail.smtp.ssl.enable"))
    assertEquals("TLSv1.2 TLSv1.3", properties.getProperty("mail.smtp.ssl.protocols"))
  }

  @Test
  fun legacyDevicesOnlyEnableSupportedTlsProtocols() {
    assertEquals("TLSv1.2", SmtpChannel.tlsProtocols(setOf("TLSv1.1", "TLSv1.2")))
    assertEquals("TLSv1.2", SmtpChannel.tlsProtocols(emptySet()))
    assertEquals(
      "TLSv1.2 TLSv1.3",
      SmtpChannel.tlsProtocols(setOf("TLSv1.2", "TLSv1.3"))
    )
  }
}
