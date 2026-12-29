package com.blunnix.phonebot.channels

import com.blunnix.phonebot.util.Time
import com.blunnix.phonebot.engine.OutgoingMessage
import com.blunnix.phonebot.model.TargetRecord
import com.blunnix.phonebot.util.Json
import com.blunnix.phonebot.util.NativeStrings
import com.blunnix.phonebot.util.NativeText
import com.blunnix.phonebot.util.redactSecrets
import com.blunnix.phonebot.util.truncate
import java.util.Properties
import javax.mail.AuthenticationFailedException
import javax.net.ssl.SSLContext
import javax.mail.Authenticator
import javax.mail.Message
import javax.mail.MessagingException
import javax.mail.PasswordAuthentication
import javax.mail.SendFailedException
import javax.mail.Session
import javax.mail.Transport
import javax.mail.internet.InternetAddress
import javax.mail.internet.MimeMessage

/**
 * SMTP over STARTTLS (587) or implicit TLS (465).
 *
 * Uses `com.sun.mail:android-mail`, the javax-based port that still works on
 * Android. Jakarta Mail 2.x is not usable here.
 */
class SmtpChannel(private val language: String = "es") : Channel {

  override fun send(
    target: TargetRecord,
    message: OutgoingMessage,
    secret: (String) -> String?
  ): SendResult {
    val startedAt = Time.monotonicMs()
    val config = Json.decodeObject(target.config)

    val host = Json.string(config, "host")
    val port = Json.int(config, "port", 587)
    val security = Json.string(config, "security", "starttls")
    val username = Json.string(config, "username")
    val from = Json.string(config, "from")
    val recipients = Json.stringList(config, "to")

    if (host.isBlank() || from.isBlank() || recipients.isEmpty()) {
      return ChannelResult.failure(
        startedAt,
        "invalid_config",
        NativeStrings.get(language, NativeText.SMTP_MISSING_CONFIG),
        retryable = false
      )
    }

    val password = secret("password")
    if (password.isNullOrBlank()) {
      return ChannelResult.failure(
        startedAt,
        "missing_secret",
        NativeStrings.get(language, NativeText.SMTP_MISSING_PASSWORD),
        retryable = false
      )
    }

    val properties = buildProperties(host, port, security)

    val session = Session.getInstance(
      properties,
      object : Authenticator() {
        override fun getPasswordAuthentication(): PasswordAuthentication {
          return PasswordAuthentication(username, password)
        }
      }
    )

    return try {
      val mime = MimeMessage(session).apply {
        setFrom(InternetAddress(from))
        setRecipients(Message.RecipientType.TO, recipients.joinToString(","))
        setSubject(message.title.truncate(180), "UTF-8")
        setText(message.body, "UTF-8")
      }

      Transport.send(mime)
      ChannelResult.success(startedAt, null)
    } catch (exception: AuthenticationFailedException) {
      val detail = exception.message?.redactSecrets()?.take(180)
      val message = listOfNotNull(
        NativeStrings.get(language, NativeText.SMTP_AUTH_FAILED),
        detail?.takeIf { it.isNotBlank() }
      ).joinToString(" ")
      ChannelResult.failure(
        startedAt,
        "smtp_auth_failed",
        message,
        retryable = false
      )
    } catch (exception: SendFailedException) {
      ChannelResult.failure(
        startedAt,
        "smtp_recipient_rejected",
        exception.message?.redactSecrets()
          ?: NativeStrings.get(language, NativeText.SMTP_RECIPIENT_REJECTED),
        retryable = false
      )
    } catch (exception: MessagingException) {
      ChannelResult.failure(
        startedAt,
        "smtp_error",
        exception.message?.redactSecrets()
          ?: NativeStrings.get(language, NativeText.SMTP_SEND_FAILED),
        retryable = true
      )
    } catch (exception: Exception) {
      ChannelResult.failure(
        startedAt,
        "smtp_error",
        exception.message?.redactSecrets()
          ?: NativeStrings.get(language, NativeText.SMTP_UNEXPECTED),
        retryable = true
      )
    }
  }

  internal fun buildProperties(host: String, port: Int, security: String): Properties =
    Properties().apply {
      put("mail.smtp.host", host)
      put("mail.smtp.port", port.toString())
      put("mail.smtp.auth", "true")
      put("mail.smtp.connectiontimeout", "10000")
      put("mail.smtp.timeout", "20000")
      put("mail.smtp.writetimeout", "20000")

      // JavaMail validates the certificate chain but not the hostname unless
      // this property is enabled, which would allow a MITM with any valid
      // certificate for another domain.
      put("mail.smtp.ssl.checkserveridentity", "true")
      // Only list protocols supported by this device (TLSv1.3 is API 29+).
      put("mail.smtp.ssl.protocols", tlsProtocols())

      if (security.equals("ssl", ignoreCase = true)) {
        put("mail.smtp.ssl.enable", "true")
      } else {
        put("mail.smtp.starttls.enable", "true")
        put("mail.smtp.starttls.required", "true")
      }
    }

  companion object {
    internal fun tlsProtocols(
      supported: Set<String> = SSLContext.getDefault().supportedSSLParameters.protocols.toSet()
    ): String {
      val protocols = listOf("TLSv1.2", "TLSv1.3")
        .filter { it in supported }
        .joinToString(" ")
      return protocols.ifBlank { "TLSv1.2" }
    }
  }
}
