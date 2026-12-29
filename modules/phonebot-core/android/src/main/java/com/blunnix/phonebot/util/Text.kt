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

private val SECRET_PATTERNS: List<Pair<Regex, String>> = listOf(
  // Credentials or tokens embedded in URL userinfo, path or query.
  Regex(
    "(?i)(https?://)(?:[^/@\\s?#]+@)?([^/?#\\s\"'<>]+)(?:[?#/][^\\s\"'<>]*)?"
  ) to "\$1\$2/***",
  // Whole header value, including spaces (e.g. "Authorization: Basic ...").
  Regex(
    "(?i)((?:proxy-)?authorization|x-api-key|api-key|x-auth-token|x-authentication" +
      "|x-access-token|x-secret|x-signature|x-webhook-signature|x-webhook-secret)" +
      "[\"']?\\s*[:=]\\s*[^\\r\\n]+"
  ) to "\$1: ***",
  // Standalone auth scheme values in error text.
  Regex("(?i)\\b(Bearer|Basic|Digest)\\s+[A-Za-z0-9._~+/=-]+") to "\$1 ***",
  // Query parameters / key=value pairs.
  Regex(
    "(?i)\\b(token|api[_-]?key|access[_-]?token|password|passwd|secret|key)=([^&\\s\"'<>]+)"
  ) to "\$1=***",
  // Telegram bot URL token.
  Regex("(?i)(bot\\d+:)[A-Za-z0-9_-]+") to "\$1***"
)

/**
 * Masks credentials that may leak into error messages or log previews.
 * Handles query parameters, auth headers, bearer/basic schemes and Telegram
 * bot URLs.
 */
fun String.redactSecrets(): String {
  var result = this
  SECRET_PATTERNS.forEach { (pattern, replacement) ->
    result = pattern.replace(result, replacement)
  }
  return result
}
