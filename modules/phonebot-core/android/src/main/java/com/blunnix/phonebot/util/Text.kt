package com.blunnix.phonebot.util

/** Truncates to a maximum length, marking the cut with an ellipsis. */
fun String.truncate(max: Int): String {
  if (max <= 0) {
    return ""
  }
  return if (length <= max) this else substring(0, max - 1) + "…"
}

/** Escapes the three characters Telegram rejects in HTML mode. */
fun String.escapeTelegramHtml(): String =
  replace("&", "&amp;")
    .replace("<", "&lt;")
    .replace(">", "&gt;")

/** True when every character is printable ASCII, required by ntfy headers. */
fun String.isAscii(): Boolean = all { it.code in 32..126 }

/**
 * Masks credentials that may leak into error messages or log previews.
 * Handles `?token=...`, `Authorization:` headers and Telegram bot URLs.
 */
fun String.redactSecrets(): String {
  var result = this
  result = result.replace(Regex("(token=)[^&\\s]+", RegexOption.IGNORE_CASE), "\$1***")
  result = result.replace(
    Regex("(bot\\d+:)[A-Za-z0-9_-]+", RegexOption.IGNORE_CASE),
    "\$1***"
  )
  result = result.replace(
    Regex("(Bearer\\s+)[A-Za-z0-9._~+/=-]+", RegexOption.IGNORE_CASE),
    "\$1***"
  )
  result = result.replace(
    Regex("(Authorization\\s*[:=]\\s*)\\S+", RegexOption.IGNORE_CASE),
    "\$1***"
  )
  return result
}
