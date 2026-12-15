# Historial de cambios

Todos los cambios relevantes de Open-PhoneBot se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa
[versionado semántico](https://semver.org/lang/es/).

## [1.0.0] - 2026-12-14

### Añadido

- App Android (Expo SDK 58, React Native 0.88, New Architecture) con interfaz en español e inglés.
- Disparadores de batería baja (15 % y 30 %), batería completa, cargador conectado y desconectado,
  conexión y desconexión de una Wi-Fi concreta, notificación de una app y arranque del dispositivo.
- Plantillas de mensaje con variables (`{{evento}}`, `{{nivel_bateria}}`, `{{ssid}}`, `{{app_name}}`…).
- Destinos Telegram, ntfy, correo SMTP y webhook, con envío de prueba.
- Núcleo nativo en Kotlin con detección en segundo plano, reintentos, historial local, horas
  silenciosas y cooldown.
- APK de release firmado con la clave propia del proyecto y publicado en GitHub Releases junto a su
  suma SHA-256.
- Workflow de release disparado por tag que verifica, compila y publica el APK.

[1.0.0]: https://github.com/JozefBarquero/Open-PhoneBot/releases/tag/v1.0.0
