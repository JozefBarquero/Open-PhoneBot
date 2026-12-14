package com.blunnix.phonebot.util

/**
 * User-facing strings generated while the JS engine is not running.
 *
 * The JS catalogs cannot reach the foreground service or the delivery workers,
 * so the few native messages live here. Add a language by adding the same code
 * to every entry; [NativeStrings.get] falls back to English, then Spanish.
 */
enum class NativeText(vararg translations: Pair<String, String>) {
  STATUS_PAUSED("es" to "En pausa", "en" to "Paused"),
  STATUS_WATCHING(
    "es" to "Vigilando eventos del dispositivo",
    "en" to "Watching device events"
  ),
  ACTION_RESUME("es" to "Reanudar", "en" to "Resume"),
  ACTION_PAUSE("es" to "Pausar 1 h", "en" to "Pause 1 h"),
  ACTION_STOP("es" to "Detener", "en" to "Stop"),
  CHANNEL_NAME("es" to "Estado del bot", "en" to "Bot status"),
  CHANNEL_DESCRIPTION(
    "es" to "Muestra si Open-PhoneBot está vigilando los eventos del dispositivo.",
    "en" to "Shows whether Open-PhoneBot is watching device events."
  ),

  TRIGGER_BATTERY_LOW("es" to "Batería baja", "en" to "Battery low"),
  TRIGGER_CHARGER_CONNECTED("es" to "Cargador conectado", "en" to "Charger connected"),
  TRIGGER_CHARGER_DISCONNECTED(
    "es" to "Cargador desconectado",
    "en" to "Charger disconnected"
  ),
  TRIGGER_BATTERY_FULL("es" to "Batería completa", "en" to "Battery full"),
  TRIGGER_WIFI_CONNECTED("es" to "Wi-Fi conectado", "en" to "Wi-Fi connected"),
  TRIGGER_WIFI_DISCONNECTED("es" to "Wi-Fi desconectado", "en" to "Wi-Fi disconnected"),
  TRIGGER_NOTIFICATION("es" to "Notificación", "en" to "Notification"),
  TRIGGER_BOOT("es" to "Dispositivo reiniciado", "en" to "Device rebooted"),

  YES("es" to "Sí", "en" to "Yes"),
  NO("es" to "No", "en" to "No"),

  TEST_EVENT("es" to "Prueba", "en" to "Test"),
  TEST_TITLE("es" to "Prueba de Open-PhoneBot", "en" to "Open-PhoneBot test"),
  TEST_BODY_INTRO(
    "es" to "Mensaje de prueba de Open-PhoneBot.",
    "en" to "Test message from Open-PhoneBot."
  ),
  TEST_BODY_OK(
    "es" to "Si lo estás leyendo, el destino está bien configurado.",
    "en" to "If you are reading this, the destination is configured correctly."
  ),
  TEST_BODY_DEVICE("es" to "Dispositivo: {0}", "en" to "Device: {0}"),
  TEST_BODY_TIME("es" to "Hora: {0}", "en" to "Time: {0}"),

  SERVER_REJECTED(
    "es" to "El servidor rechazó el mensaje.",
    "en" to "The server rejected the message."
  ),
  HTTPS_REQUIRED(
    "es" to "Solo se permite HTTPS para los destinos.",
    "en" to "Only HTTPS is allowed for destinations."
  ),
  TELEGRAM_MISSING_TOKEN(
    "es" to "El destino de Telegram no tiene token de bot.",
    "en" to "The Telegram destination has no bot token."
  ),
  TELEGRAM_MISSING_CHAT_ID(
    "es" to "El destino de Telegram no tiene chatId.",
    "en" to "The Telegram destination has no chatId."
  ),
  TELEGRAM_REJECTED(
    "es" to "Telegram rechazó el mensaje.",
    "en" to "Telegram rejected the message."
  ),
  TELEGRAM_CONNECT(
    "es" to "No se pudo conectar con Telegram.",
    "en" to "Could not connect to Telegram."
  ),
  NTFY_MISSING_TOPIC(
    "es" to "El destino de ntfy no tiene tema.",
    "en" to "The ntfy destination has no topic."
  ),
  NTFY_REJECTED("es" to "ntfy rechazó el mensaje.", "en" to "ntfy rejected the message."),
  NTFY_CONNECT("es" to "No se pudo conectar con ntfy.", "en" to "Could not connect to ntfy."),
  WEBHOOK_MISSING_URL(
    "es" to "El webhook no tiene URL.",
    "en" to "The webhook has no URL."
  ),
  WEBHOOK_UNSUPPORTED_METHOD(
    "es" to "Método HTTP no soportado: {0}.",
    "en" to "Unsupported HTTP method: {0}."
  ),
  WEBHOOK_REJECTED(
    "es" to "El webhook rechazó el mensaje.",
    "en" to "The webhook rejected the message."
  ),
  WEBHOOK_CONNECT(
    "es" to "No se pudo conectar con el webhook.",
    "en" to "Could not connect to the webhook."
  ),
  SMTP_MISSING_CONFIG(
    "es" to "Faltan host, remitente o destinatarios en la configuración SMTP.",
    "en" to "The SMTP configuration is missing the host, sender or recipients."
  ),
  SMTP_MISSING_PASSWORD(
    "es" to "El destino SMTP no tiene contraseña guardada.",
    "en" to "The SMTP destination has no stored password."
  ),
  SMTP_AUTH_FAILED(
    "es" to "El servidor SMTP rechazó las credenciales.",
    "en" to "The SMTP server rejected the credentials."
  ),
  SMTP_RECIPIENT_REJECTED(
    "es" to "El servidor SMTP rechazó un destinatario.",
    "en" to "The SMTP server rejected a recipient."
  ),
  SMTP_SEND_FAILED(
    "es" to "No se pudo enviar el correo.",
    "en" to "Could not send the email."
  ),
  SMTP_UNEXPECTED(
    "es" to "Error inesperado al enviar el correo.",
    "en" to "Unexpected error while sending the email."
  ),
  TARGET_UNAVAILABLE(
    "es" to "El destino ya no existe o está desactivado.",
    "en" to "The destination no longer exists or is disabled."
  ),
  TARGET_UNSUPPORTED(
    "es" to "Tipo de destino no soportado: {0}.",
    "en" to "Unsupported destination type: {0}."
  ),
  TARGET_NOT_FOUND("es" to "El destino no existe.", "en" to "The destination does not exist."),
  RETRY_FAILED(
    "es" to "No se pudo reintentar el envío.",
    "en" to "Could not retry the delivery."
  ),
  SECRET_STORE_OPEN_FAILED(
    "es" to "No se pudo abrir el almacén cifrado de credenciales.",
    "en" to "Could not open the encrypted credential store."
  ),

  CONFIG_RULE_ID("es" to "La regla necesita un id.", "en" to "The rule needs an id."),
  CONFIG_RULE_NAME("es" to "Regla sin nombre", "en" to "Unnamed rule"),
  CONFIG_RULE_TRIGGER(
    "es" to "La regla necesita un triggerType.",
    "en" to "The rule needs a triggerType."
  ),
  CONFIG_TARGET_ID(
    "es" to "El destino necesita un id.",
    "en" to "The destination needs an id."
  ),
  CONFIG_TARGET_TYPE(
    "es" to "El destino necesita un type.",
    "en" to "The destination needs a type."
  ),
  CONFIG_TEMPLATE_ID(
    "es" to "La plantilla necesita un id.",
    "en" to "The template needs an id."
  ),
  CONFIG_TEMPLATE_NAME("es" to "Plantilla sin nombre", "en" to "Unnamed template"),

  RUNTIME_PROCESS_FAILED(
    "es" to "No se pudo procesar el evento {0}",
    "en" to "Could not process event {0}"
  ),
  RUNTIME_EMIT_FAILED(
    "es" to "No se pudo emitir {0}",
    "en" to "Could not emit {0}"
  );

  internal val translations: Map<String, String> = translations.toMap()
}

object NativeStrings {

  fun get(language: String?, text: NativeText, vararg args: Any): String {
    val code = language?.trim()?.lowercase()?.substringBefore('-').orEmpty()
    val template = text.translations[code]
      ?: text.translations["en"]
      ?: text.translations["es"]
      ?: text.name

    var value = template
    args.forEachIndexed { index, arg ->
      value = value.replace("{$index}", arg.toString())
    }
    return value
  }
}
