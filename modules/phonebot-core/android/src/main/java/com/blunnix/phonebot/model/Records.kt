package com.blunnix.phonebot.model

/**
 * Rows as they are stored in SQLite.
 *
 * JSON-shaped fields (`triggerConfig`, `config`, `targetIds`, `quietHours`,
 * `variables`) stay as text in the database and are only parsed at the edge
 * where the value is consumed.
 */

data class RuleRecord(
  val id: String,
  val name: String,
  val enabled: Boolean,
  val triggerType: String,
  val triggerConfig: String,
  val templateId: String,
  val targetIds: String,
  val cooldownSec: Int,
  val quietHours: String?,
  val createdAt: String,
  val updatedAt: String,
  val lastFiredAt: String?,
  /** Battery hysteresis state: true when the rule may fire again. */
  val armed: Boolean
)

data class TargetRecord(
  val id: String,
  val type: String,
  val name: String,
  val enabled: Boolean,
  val config: String,
  val createdAt: String
)

data class TemplateRecord(
  val id: String,
  val name: String,
  val body: String,
  val variables: String,
  val createdAt: String
)

data class OutboxRecord(
  val id: String,
  val eventId: String,
  val ruleId: String,
  val targetId: String,
  val triggerType: String,
  /** Final rendered message: `{"title": "...", "body": "..."}`. */
  val payload: String,
  val status: String,
  val attempts: Int,
  val nextAttemptAt: Long,
  val lastError: String?,
  val createdAt: Long
)

data class LogRecord(
  val id: String,
  val eventId: String,
  val ruleId: String,
  val targetId: String,
  val triggerType: String,
  val renderedPreview: String,
  /** Full rendered message, used to retry a delivery byte for byte. */
  val payload: String,
  val status: String,
  val httpStatus: Int?,
  val latencyMs: Long?,
  val attempts: Int,
  val errorCode: String?,
  val errorMessage: String?,
  val createdAt: Long
)

object DeliveryStatus {
  const val PENDING = "pending"
  const val SENDING = "sending"
  const val SENT = "sent"
  const val FAILED = "failed"
  const val DEAD = "dead"
}
