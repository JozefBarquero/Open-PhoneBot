package com.blunnix.phonebot.util

import org.junit.Assert.assertEquals
import org.junit.Test

class TextTest {

  @Test
  fun redactsQueryParameters() {
    assertEquals(
      "https://example.test/***",
      "https://example.test/hook?api_key=SECRET123&x=1".redactSecrets()
    )
    assertEquals(
      "https://example.test/***",
      "https://example.test/hook?access_token=abc.def".redactSecrets()
    )
  }

  @Test
  fun redactsAuthorizationAndCustomHeaderValues() {
    assertEquals(
      "Authorization: ***",
      "Authorization: Basic dXNlcjpwYXNz".redactSecrets()
    )
    assertEquals(
      "X-API-Key: ***",
      "X-API-Key: abc123".redactSecrets()
    )
    assertEquals(
      "server said X-Webhook-Signature: ***",
      "server said X-Webhook-Signature: deadbeef".redactSecrets()
    )
  }

  @Test
  fun redactsStandaloneSchemesAndTelegramTokens() {
    assertEquals(
      "failed with Bearer ***",
      "failed with Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig".redactSecrets()
    )
    assertEquals(
      "https://api.telegram.org/***",
      "https://api.telegram.org/bot123456:ABC-DEF_123/sendMessage".redactSecrets()
    )
    assertEquals(
      "token bot123456:***",
      "token bot123456:ABC-DEF_123".redactSecrets()
    )
  }

  @Test
  fun redactsUrlUserinfoPathAndQuery() {
    assertEquals(
      "failed at https://hooks.example.com/***",
      "failed at https://user:pass@hooks.example.com/api/TOKEN/send?key=1".redactSecrets()
    )
    assertEquals(
      "https://example.test/***",
      "https://example.test?token=abc".redactSecrets()
    )
  }
}
