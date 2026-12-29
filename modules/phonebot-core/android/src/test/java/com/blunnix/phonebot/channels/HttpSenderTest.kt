package com.blunnix.phonebot.channels

import okhttp3.mockwebserver.MockResponse
import okhttp3.mockwebserver.MockWebServer
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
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

  @Test
  fun refusesCrossOriginRedirectWithoutContactingOtherServer() {
    val origin = MockWebServer()
    val other = MockWebServer()
    origin.start()
    other.start()
    try {
      origin.enqueue(
        MockResponse()
          .setResponseCode(307)
          .addHeader("Location", other.url("/stolen").toString())
      )
      other.enqueue(MockResponse().setResponseCode(200).setBody("should not be reached"))

      val response = HttpSender.request(
        url = origin.url("/hook").toString(),
        method = "POST",
        body = "secret-body".toByteArray(),
        contentType = "application/json",
        headers = mapOf("X-API-Key" to "secret", "Authorization" to "Bearer token")
      )

      assertEquals(307, response.status)
      assertEquals("Cross-origin redirect refused", response.bodySnippet)
      assertEquals(1, origin.requestCount)
      assertEquals(0, other.requestCount)
    } finally {
      origin.shutdown()
      other.shutdown()
    }
  }

  @Test
  fun followsSameOriginRedirectAndKeepsTheBody() {
    val server = MockWebServer()
    server.start()
    try {
      server.enqueue(
        MockResponse()
          .setResponseCode(307)
          .addHeader("Location", server.url("/final").toString())
      )
      server.enqueue(MockResponse().setResponseCode(200).setBody("ok"))

      val response = HttpSender.request(
        url = server.url("/hook").toString(),
        method = "POST",
        body = "hello".toByteArray(),
        contentType = "text/plain",
        headers = emptyMap()
      )

      assertEquals(200, response.status)
      assertEquals("ok", response.bodySnippet)
      assertEquals("/hook", server.takeRequest().path)
      val finalRequest = server.takeRequest()
      assertEquals("/final", finalRequest.path)
      assertEquals("hello", finalRequest.body.readUtf8())
    } finally {
      server.shutdown()
    }
  }

  @Test
  fun convertsPostToGetOnSameOrigin303() {
    val server = MockWebServer()
    server.start()
    try {
      server.enqueue(
        MockResponse()
          .setResponseCode(303)
          .addHeader("Location", "/result")
      )
      server.enqueue(MockResponse().setResponseCode(200).setBody("done"))

      val response = HttpSender.request(
        url = server.url("/hook").toString(),
        method = "POST",
        body = "hello".toByteArray(),
        contentType = "text/plain",
        headers = emptyMap()
      )

      assertEquals(200, response.status)
      server.takeRequest()
      val next = server.takeRequest()
      assertEquals("GET", next.method)
      assertEquals("/result", next.path)
      assertTrue(next.body.size == 0L)
    } finally {
      server.shutdown()
    }
  }
}
