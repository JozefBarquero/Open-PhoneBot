package com.blunnix.phonebot.channels

import com.blunnix.phonebot.util.Time
import com.blunnix.phonebot.engine.OutgoingMessage
import com.blunnix.phonebot.model.TargetRecord
import com.blunnix.phonebot.util.Json
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import com.blunnix.phonebot.util.isAscii
import com.blunnix.phonebot.util.redactSecrets
import com.blunnix.phonebot.util.truncate
import java.net.URLEncoder

/** ntfy: plain HTTP POST of the message body to `{server}/{topic}`. */
class NtfyChannel(private val language: String = "es") : Channel {

  override fun send(
    target: TargetRecord,
    message: OutgoingMessage,
    secret: (String) -> String?
  ): SendResult {
    val startedAt = Time.monotonicMs()
    val config = Json.decodeObject(target.config)

    val server = Json.string(config, "serverUrl", "https://ntfy.sh").trimEnd('/')
    val topic = Json.string(config, "topic")
    if (topic.isBlank()) {
      return ChannelResult.failure(
        startedAt,
        "invalid_config",
        NativeStrings.get(language, NativeText.NTFY_MISSING_TOPIC),
        retryable = false
      )
    }

    val headers = mutableMapOf<String, String>()

    // ntfy headers must be ASCII; non-ASCII titles go only in the body.
    if (message.title.isNotBlank() && message.title.isAscii()) {
      headers["X-Title"] = message.title.truncate(200)
    }

    val priority = Json.int(config, "priority", 0)
    if (priority in 1..5) {
      headers["X-Priority"] = priority.toString()
    }

    val tags = Json.stringList(config, "tags")
    if (tags.isNotEmpty()) {
      headers["X-Tags"] = tags.joinToString(",")
    }

    val token = secret("token")
    if (!token.isNullOrBlank()) {
      headers["Authorization"] = "Bearer $token"
    }

    val body = message.body.truncate(4096).toByteArray(Charsets.UTF_8)
    val encodedTopic = URLEncoder.encode(topic, "UTF-8").replace("+", "%20")

    return try {
      val response = HttpSender.request(
        url = "$server/$encodedTopic",
        method = "POST",
        body = body,
        contentType = "text/plain; charset=utf-8",
        headers = headers,
        language = language
      )

      if (response.status in 200..299) {
        ChannelResult.success(startedAt, response.status)
      } else {
        ChannelResult.httpFailure(
          startedAt,
          response.status,
          response.bodySnippet.redactSecrets(),
          NativeStrings.get(language, NativeText.NTFY_REJECTED)
        ).copy(retryAfterMs = response.retryAfterMs)
      }
    } catch (exception: Exception) {
      ChannelResult.failure(
        startedAt,
        "network_error",
        exception.message?.redactSecrets()
          ?: NativeStrings.get(language, NativeText.NTFY_CONNECT),
        retryable = true
      )
    }
  }
}
