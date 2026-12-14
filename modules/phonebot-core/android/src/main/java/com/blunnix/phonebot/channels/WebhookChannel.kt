package com.blunnix.phonebot.channels

import com.blunnix.phonebot.util.Time
import com.blunnix.phonebot.engine.OutgoingMessage
import com.blunnix.phonebot.model.TargetRecord
import com.blunnix.phonebot.util.Json
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import com.blunnix.phonebot.util.redactSecrets
import com.blunnix.phonebot.util.truncate
import org.json.JSONObject

/**
 * Generic webhook with Discord and Slack presets.
 *
 * The `authorization` secret stores the full header value, so `Bearer ...`,
 * `Basic ...` and signature schemes all work without special cases.
 */
class WebhookChannel(private val language: String = "es") : Channel {

  override fun send(
    target: TargetRecord,
    message: OutgoingMessage,
    secret: (String) -> String?
  ): SendResult {
    val startedAt = Time.monotonicMs()
    val config = Json.decodeObject(target.config)

    val url = Json.string(config, "url")
    if (url.isBlank()) {
      return ChannelResult.failure(
        startedAt,
        "invalid_config",
        NativeStrings.get(language, NativeText.WEBHOOK_MISSING_URL),
        retryable = false
      )
    }

    val preset = Json.string(config, "preset", "generic")
    val method = Json.string(config, "method", "POST").uppercase()
    if (method != "POST" && method != "PUT") {
      return ChannelResult.failure(
        startedAt,
        "invalid_config",
        NativeStrings.get(language, NativeText.WEBHOOK_UNSUPPORTED_METHOD, method),
        retryable = false
      )
    }

    val headers = mutableMapOf<String, String>()
    Json.map(config, "headers").forEach { (key, value) ->
      if (key.isNotBlank() && value != null) {
        headers[key] = value.toString()
      }
    }

    val authorization = secret("authorization")
    if (!authorization.isNullOrBlank()) {
      headers["Authorization"] = authorization
    }

    val bodyText = when (preset) {
      "discord" -> JSONObject().put("content", message.body.truncate(2000)).toString()
      "slack" -> JSONObject().put("text", message.body.truncate(4000)).toString()
      else -> message.body
    }

    val contentType = Json.string(config, "contentType", "application/json; charset=utf-8")

    return try {
      val response = HttpSender.request(
        url = url,
        method = method,
        body = bodyText.toByteArray(Charsets.UTF_8),
        contentType = contentType,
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
          NativeStrings.get(language, NativeText.WEBHOOK_REJECTED)
        ).copy(retryAfterMs = response.retryAfterMs)
      }
    } catch (exception: Exception) {
      ChannelResult.failure(
        startedAt,
        "network_error",
        exception.message?.redactSecrets()
          ?: NativeStrings.get(language, NativeText.WEBHOOK_CONNECT),
        retryable = true
      )
    }
  }
}
