package com.blunnix.phonebot.channels

import com.blunnix.phonebot.util.Time
import com.blunnix.phonebot.engine.OutgoingMessage
import com.blunnix.phonebot.model.TargetRecord

data class SendResult(
  val ok: Boolean,
  val httpStatus: Int?,
  val latencyMs: Long,
  /** Whether another attempt can succeed without user action. */
  val retryable: Boolean,
  val errorCode: String?,
  val errorMessage: String?,
  /** Server-provided wait (429), already in milliseconds. */
  val retryAfterMs: Long? = null
)

/**
 * One delivery destination. Implementations are blocking; call them on IO.
 *
 * Credentials arrive as a lookup function instead of the whole `SecretStore`,
 * so channels can be exercised in unit tests without Android Keystore.
 */
interface Channel {
  fun send(
    target: TargetRecord,
    message: OutgoingMessage,
    secret: (field: String) -> String?
  ): SendResult
}

internal object ChannelResult {

  fun success(startedAt: Long, httpStatus: Int?): SendResult = SendResult(
    ok = true,
    httpStatus = httpStatus,
    latencyMs = Time.monotonicMs() - startedAt,
    retryable = false,
    errorCode = null,
    errorMessage = null
  )

  fun httpFailure(
    startedAt: Long,
    status: Int,
    body: String,
    serverRejected: String
  ): SendResult {
    val retryable = status == 408 || status == 429 || status >= 500
    return SendResult(
      ok = false,
      httpStatus = status,
      latencyMs = Time.monotonicMs() - startedAt,
      retryable = retryable,
      errorCode = "http_$status",
      errorMessage = if (serverRejected.isBlank()) body else "$serverRejected ${body.take(180)}".trim()
    )
  }

  fun failure(
    startedAt: Long,
    code: String,
    message: String,
    retryable: Boolean
  ): SendResult = SendResult(
    ok = false,
    httpStatus = null,
    latencyMs = Time.monotonicMs() - startedAt,
    retryable = retryable,
    errorCode = code,
    errorMessage = message
  )
}
