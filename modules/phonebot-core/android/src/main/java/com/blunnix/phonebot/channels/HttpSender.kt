package com.blunnix.phonebot.channels

import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import java.net.HttpURLConnection
import java.net.URL

data class HttpResponse(
  val status: Int,
  val bodySnippet: String,
  val retryAfterMs: Long?
)

/**
 * Thin wrapper over `HttpURLConnection`.
 *
 * Deliberately not OkHttp: the module does not need connection pooling for a
 * handful of messages per hour, and avoiding a second HTTP stack removes a
 * version conflict with the one React Native already ships.
 */
object HttpSender {

  fun request(
    url: String,
    method: String,
    body: ByteArray?,
    contentType: String?,
    headers: Map<String, String>,
    connectTimeoutMs: Int = 10_000,
    readTimeoutMs: Int = 20_000,
    language: String = "es"
  ): HttpResponse {
    val parsed = URL(url)
    require(parsed.protocol == "https" || isLoopback(parsed.host)) {
      NativeStrings.get(language, NativeText.HTTPS_REQUIRED)
    }
    val connection = parsed.openConnection() as HttpURLConnection

    try {
      connection.requestMethod = method
      connection.connectTimeout = connectTimeoutMs
      connection.readTimeout = readTimeoutMs
      connection.instanceFollowRedirects = true
      connection.setRequestProperty("User-Agent", "Open-PhoneBot/1.0 (Android)")
      headers.forEach { (key, value) -> connection.setRequestProperty(key, value) }

      if (body != null) {
        connection.doOutput = true
        if (contentType != null) {
          connection.setRequestProperty("Content-Type", contentType)
        }
        connection.setFixedLengthStreamingMode(body.size)
        connection.outputStream.use { it.write(body) }
      }

      val status = connection.responseCode
      val stream = if (status in 200..299) connection.inputStream else connection.errorStream
      val snippet = try {
        stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }?.take(500) ?: ""
      } catch (exception: Exception) {
        ""
      }

      return HttpResponse(status, snippet, parseRetryAfter(connection.getHeaderField("Retry-After")))
    } finally {
      connection.disconnect()
    }
  }

  private fun parseRetryAfter(value: String?): Long? {
    if (value.isNullOrBlank()) {
      return null
    }
    val seconds = value.trim().toLongOrNull() ?: return null
    return (seconds * 1000L).coerceIn(0L, 3_600_000L)
  }

  /** Loopback is safe from network attackers and keeps the JVM tests usable. */
  private fun isLoopback(host: String): Boolean =
    host == "localhost" || host == "127.0.0.1" || host == "::1" || host == "[::1]"
}
