package com.blunnix.phonebot.channels

import com.blunnix.phonebot.util.Time
import com.blunnix.phonebot.engine.OutgoingMessage
import com.blunnix.phonebot.model.TargetRecord
import com.blunnix.phonebot.util.Json
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import com.blunnix.phonebot.util.escapeTelegramHtml
import com.blunnix.phonebot.util.redactSecrets
import com.blunnix.phonebot.util.truncate
import org.json.JSONObject

/**
 * Telegram Bot API.
 *
 * HTML mode is opt-in per target and always escapes the rendered text, so a
 * user template can never break the message entity parsing.
 */
class TelegramChannel(
  /** Overridable only for tests; production always talks to the real API. */
  private val baseUrl: String = "https://api.telegram.org",
  private val language: String = "es"
) : Channel {

  override fun send(
    target: TargetRecord,
    message: OutgoingMessage,
    secret: (String) -> String?
  ): SendResult {
    val startedAt = Time.monotonicMs()
    val config = Json.decodeObject(target.config)

    val token = secret("token")
    if (token.isNullOrBlank()) {
      return ChannelResult.failure(
        startedAt,
        "missing_secret",
        NativeStrings.get(language, NativeText.TELEGRAM_MISSING_TOKEN),
        retryable = false
      )
    }

    val chatId = Json.string(config, "chatId")
    if (chatId.isBlank()) {
      return ChannelResult.failure(
        startedAt,
        "invalid_config",
        NativeStrings.get(language, NativeText.TELEGRAM_MISSING_CHAT_ID),
        retryable = false
      )
    }

    val useHtml = Json.string(config, "parseMode", "none").equals("HTML", ignoreCase = true)
    val text = (if (useHtml) message.body.escapeTelegramHtml() else message.body).truncate(4096)

    val payload = JSONObject().apply {
      put("chat_id", chatId)
      put("text", text)
      put("disable_web_page_preview", true)
      if (useHtml) {
        put("parse_mode", "HTML")
      }
    }.toString().toByteArray(Charsets.UTF_8)

    return try {
      val response = HttpSender.request(
        url = "$baseUrl/bot$token/sendMessage",
        method = "POST",
        body = payload,
        contentType = "application/json; charset=utf-8",
        headers = emptyMap(),
        language = language
      )

      if (response.status in 200..299) {
        ChannelResult.success(startedAt, response.status)
      } else {
        ChannelResult.httpFailure(
          startedAt,
          response.status,
          response.bodySnippet.redactSecrets(),
          NativeStrings.get(language, NativeText.TELEGRAM_REJECTED)
        ).copy(retryAfterMs = response.retryAfterMs)
      }
    } catch (exception: Exception) {
      ChannelResult.failure(
        startedAt,
        "network_error",
        exception.message?.redactSecrets()
          ?: NativeStrings.get(language, NativeText.TELEGRAM_CONNECT),
        retryable = true
      )
    }
  }
}
