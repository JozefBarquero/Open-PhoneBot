package com.blunnix.phonebot.channels

import com.blunnix.phonebot.model.TargetRecord

object ChannelFactory {

  fun forTarget(target: TargetRecord, language: String = "es"): Channel? = when (target.type) {
    "telegram" -> TelegramChannel(language = language)
    "ntfy" -> NtfyChannel(language)
    "webhook" -> WebhookChannel(language)
    "smtp" -> SmtpChannel(language)
    else -> null
  }
}
