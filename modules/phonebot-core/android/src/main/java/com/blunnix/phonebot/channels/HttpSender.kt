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

  private val REDIRECT_CODES = setOf(301, 302, 303, 307, 308)
  private const val MAX_REDIRECTS = 3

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
    var currentUrl = URL(url)
    requireAllowedUrl(currentUrl, language)
    var currentMethod = method
    var currentBody = body
    var redirects = 0

    while (true) {
      val connection = currentUrl.openConnection() as HttpURLConnection
      try {
        connection.requestMethod = currentMethod
        connection.connectTimeout = connectTimeoutMs
        connection.readTimeout = readTimeoutMs
        // Never let the platform replay credentials or a body to another origin.
        connection.instanceFollowRedirects = false
        connection.setRequestProperty("User-Agent", "Open-PhoneBot/1.0 (Android)")
        headers.forEach { (key, value) -> connection.setRequestProperty(key, value) }

        if (currentBody != null) {
          connection.doOutput = true
          if (contentType != null) {
            connection.setRequestProperty("Content-Type", contentType)
          }
          connection.setFixedLengthStreamingMode(currentBody.size)
          connection.outputStream.use { it.write(currentBody) }
        }

        val status = connection.responseCode
        val location =
          if (status in REDIRECT_CODES) connection.getHeaderField("Location") else null

        if (location != null && redirects < MAX_REDIRECTS) {
          val nextUrl = URL(currentUrl, location)
          requireAllowedUrl(nextUrl, language)

          if (!sameOrigin(currentUrl, nextUrl)) {
            // Fail closed: a redirect must never receive our credentials or payload.
            return HttpResponse(status, "Cross-origin redirect refused", null)
          }

          if (status == 303 ||
            ((status == 301 || status == 302) && currentMethod == "POST")
          ) {
            currentMethod = "GET"
            currentBody = null
          }
          currentUrl = nextUrl
          redirects += 1
          continue
        }

        val stream = if (status in 200..299) connection.inputStream else connection.errorStream
        val snippet = try {
          stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }?.take(500) ?: ""
        } catch (exception: Exception) {
          ""
        }

        return HttpResponse(
          status,
          snippet,
          parseRetryAfter(connection.getHeaderField("Retry-After"))
        )
      } finally {
        connection.disconnect()
      }
    }
  }

  private fun requireAllowedUrl(url: URL, language: String) {
    require(url.protocol == "https" || isLoopback(url.host)) {
      NativeStrings.get(language, NativeText.HTTPS_REQUIRED)
    }
  }

  private fun sameOrigin(a: URL, b: URL): Boolean =
    a.protocol.equals(b.protocol, ignoreCase = true) &&
      a.host.equals(b.host, ignoreCase = true) &&
      effectivePort(a) == effectivePort(b)

  private fun effectivePort(url: URL): Int = when {
    url.port > 0 -> url.port
    url.protocol.equals("https", ignoreCase = true) -> 443
    else -> 80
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
