package com.blunnix.phonebot.channels

import com.blunnix.phonebot.engine.OutgoingMessage
import com.blunnix.phonebot.model.TargetRecord
import okhttp3.mockwebserver.MockResponse
import okhttp3.mockwebserver.MockWebServer
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

/**
 * Channel behaviour against a real HTTP server, without Android.
 *
 * Telegram's base URL is injectable only for this kind of test; production code
 * always uses the real API.
 */
class ChannelsTest {

  private lateinit var server: MockWebServer

  private val message = OutgoingMessage(title = "Título", body = "Hola mundo")

  private val tokenLookup: (String) -> String? = { field ->
    if (field == "token") "123456:ABCDEF" else null
  }

  @Before
  fun setUp() {
    server = MockWebServer()
    server.start()
  }

  @After
  fun tearDown() {
    server.shutdown()
  }

  private fun target(type: String, config: String) = TargetRecord(
    id = "target-1",
    type = type,
    name = "Test",
    enabled = true,
    config = config,
    createdAt = "2026-01-01T00:00:00.000Z",
  )

  private fun baseUrl(): String = server.url("/").toString().trimEnd('/')

  /* ---------------------------------------------------------------- */
  /* ntfy                                                              */
  /* ---------------------------------------------------------------- */

  @Test
  fun ntfyPostsTheBodyToTheTopic() {
    server.enqueue(MockResponse().setResponseCode(200).setBody("ok"))
    val record = target("ntfy", """{"serverUrl":"${server.url("/")}","topic":"mi-tema"}""")

    val result = NtfyChannel().send(record, message) { null }

    assertTrue(result.ok)
    assertEquals(200, result.httpStatus)

    val request = server.takeRequest()
    assertEquals("/mi-tema", request.path)
    assertEquals("Hola mundo", request.body.readUtf8())
  }

  @Test
  fun ntfyServerErrorsAreRetryable() {
    server.enqueue(MockResponse().setResponseCode(500).setBody("boom"))
    val record = target("ntfy", """{"serverUrl":"${server.url("/")}","topic":"t"}""")

    val result = NtfyChannel().send(record, message) { null }

    assertFalse(result.ok)
    assertTrue(result.retryable)
    assertEquals("http_500", result.errorCode)
  }

  @Test
  fun ntfyAuthErrorsAreNotRetryable() {
    server.enqueue(MockResponse().setResponseCode(401).setBody("denied"))
    val record = target("ntfy", """{"serverUrl":"${server.url("/")}","topic":"t"}""")

    val result = NtfyChannel().send(record, message) { null }

    assertFalse(result.ok)
    assertFalse(result.retryable)
  }

  @Test
  fun ntfyHonoursRetryAfter() {
    server.enqueue(
      MockResponse()
        .setResponseCode(429)
        .addHeader("Retry-After", "30")
        .setBody("slow down"),
    )
    val record = target("ntfy", """{"serverUrl":"${server.url("/")}","topic":"t"}""")

    val result = NtfyChannel().send(record, message) { null }

    assertFalse(result.ok)
    assertTrue(result.retryable)
    assertEquals(30_000L, result.retryAfterMs)
  }

  @Test
  fun ntfyWithoutTopicFailsBeforeSending() {
    val record = target("ntfy", """{"serverUrl":"${server.url("/")}","topic":""}""")

    val result = NtfyChannel().send(record, message) { null }

    assertFalse(result.ok)
    assertFalse(result.retryable)
    assertEquals("invalid_config", result.errorCode)
  }

  @Test
  fun ntfyErrorsUseTheRequestedLanguage() {
    val record = target("ntfy", """{"serverUrl":"${server.url("/")}","topic":""}""")

    val result = NtfyChannel("en").send(record, message) { null }

    assertEquals("invalid_config", result.errorCode)
    assertEquals("The ntfy destination has no topic.", result.errorMessage)
  }

  /* ---------------------------------------------------------------- */
  /* Telegram                                                          */
  /* ---------------------------------------------------------------- */

  @Test
  fun telegramCallsSendMessageWithTheToken() {
    server.enqueue(MockResponse().setResponseCode(200).setBody("""{"ok":true}"""))
    val record = target("telegram", """{"chatId":"123","parseMode":"none"}""")

    val result = TelegramChannel(baseUrl()).send(record, message, tokenLookup)

    assertTrue(result.ok)

    val request = server.takeRequest()
    assertEquals("/bot123456:ABCDEF/sendMessage", request.path)
    assertTrue(request.body.readUtf8().contains("\"chat_id\":\"123\""))
  }

  @Test
  fun telegramEscapesHtmlWhenEnabled() {
    server.enqueue(MockResponse().setResponseCode(200).setBody("""{"ok":true}"""))
    val record = target("telegram", """{"chatId":"123","parseMode":"HTML"}""")

    TelegramChannel(baseUrl()).send(
      record,
      OutgoingMessage(title = "t", body = "<b>hola</b> & adiós"),
      tokenLookup,
    )

    val body = server.takeRequest().body.readUtf8()
    assertTrue(body.contains("&lt;b&gt;hola&lt;/b&gt; &amp; adiós"))
    assertTrue(body.contains("\"parse_mode\":\"HTML\""))
  }

  @Test
  fun telegramRejectsMissingTokenWithoutNetwork() {
    val record = target("telegram", """{"chatId":"123","parseMode":"none"}""")

    val result = TelegramChannel(baseUrl()).send(record, message) { null }

    assertFalse(result.ok)
    assertFalse(result.retryable)
    assertEquals("missing_secret", result.errorCode)
  }

  @Test
  fun telegramForbiddenIsNotRetryable() {
    server.enqueue(MockResponse().setResponseCode(403).setBody("""{"ok":false}"""))
    val record = target("telegram", """{"chatId":"123","parseMode":"none"}""")

    val result = TelegramChannel(baseUrl()).send(record, message, tokenLookup)

    assertFalse(result.ok)
    assertFalse(result.retryable)
  }

  /* ---------------------------------------------------------------- */
  /* Webhook                                                           */
  /* ---------------------------------------------------------------- */

  @Test
  fun discordPresetWrapsTheBodyInContent() {
    server.enqueue(MockResponse().setResponseCode(204))
    val record = target(
      "webhook",
      """{"url":"${server.url("/hook")}","preset":"discord","method":"POST","contentType":"application/json"}""",
    )

    val result = WebhookChannel().send(record, message) { null }

    assertTrue(result.ok)

    val request = server.takeRequest()
    assertEquals("/hook", request.path)
    val body = request.body.readUtf8()
    assertTrue(body.contains("\"content\":\"Hola mundo\""))
  }

  @Test
  fun webhookSendsTheAuthorizationSecret() {
    server.enqueue(MockResponse().setResponseCode(200))
    val record = target(
      "webhook",
      """{"url":"${server.url("/hook")}","preset":"generic","method":"POST","contentType":"text/plain"}""",
    )

    WebhookChannel().send(record, message) { field ->
      if (field == "authorization") "Bearer secreto" else null
    }

    val request = server.takeRequest()
    assertEquals("Bearer secreto", request.getHeader("Authorization"))
    assertEquals("Hola mundo", request.body.readUtf8())
  }
}
