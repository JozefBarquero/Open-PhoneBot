# Open-PhoneBot

[![CI](https://github.com/JozefBarquero/Open-PhoneBot/actions/workflows/verify.yml/badge.svg)](https://github.com/JozefBarquero/Open-PhoneBot/actions/workflows/verify.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/JozefBarquero/Open-PhoneBot)](https://github.com/JozefBarquero/Open-PhoneBot/releases)

Convierte eventos de tu Android (batería, cargador, Wi-Fi, arranque y notificaciones de otras apps) en mensajes enviados a **Telegram**, **ntfy**, **correo SMTP** o un **webhook**.

Toda la vigilancia y el envío ocurren en el teléfono. No hay servidores de Open-PhoneBot en medio y los avisos viajan solo a los destinos que tú configuras.

- App Expo SDK 58 (React Native 0.88, New Architecture) para la interfaz.
- Núcleo Kotlin propio (módulo Expo local) para detección, renderizado, envío, reintentos y registro.
- El envío sigue funcionando con la app cerrada y el proceso en segundo plano.

---

## Descargar

Descarga el APK más reciente desde [GitHub Releases](https://github.com/JozefBarquero/Open-PhoneBot/releases). Es una app Android, por lo que tendrás que permitir «instalar apps desconocidas» la primera vez.

Tras instalarla, revisa el aviso de Android 13+ sobre los ajustes restringidos en [Permisos y por qué](#permisos-y-por-qué).

---

## Qué hace

| Disparador | Ejemplo de uso |
|---|---|
| Batería baja (15 % o 30 %) | Avisarte cuando el móvil de un familiar se queda sin batería |
| Batería completa | Avisar de que ya puedes desconectar el cargador |
| Cargador conectado / desconectado | Registrar cuándo se enchufa el teléfono |
| Conexión / desconexión de una Wi-Fi concreta | Saber cuándo alguien llega o sale de casa |
| Notificación de una app | Reenviar avisos de WhatsApp, Telegram o tu app de domótica |
| Arranque del dispositivo | Confirmar que el teléfono volvió a encenderse |

Cada regla combina un disparador con una **plantilla** (`{{evento}}`, `{{nivel_bateria}}`, `{{ssid}}`, `{{app_name}}`…) y uno o varios destinos.

**Fuera de alcance por diseño:** lectura de SMS, registro de llamadas, servicio de accesibilidad y `QUERY_ALL_PACKAGES`.

---

## Idiomas

La interfaz y la notificación del servicio están disponibles en **español** e **inglés**. La app sigue el idioma del sistema y usa inglés si el dispositivo está en un idioma que aún no está traducido. Puedes cambiarlo en **Ajustes → Idioma** o durante la configuración inicial.

¿Quieres añadir tu idioma? Sigue la [guía de traducciones](docs/traducciones.md). Hay que copiar el catálogo de JavaScript, traducir los valores, añadir el idioma a los textos nativos y abrir un pull request.

---

## Requisitos

| Herramienta | Versión |
|---|---|
| Node.js | 22.13 o superior |
| JDK | 17 o 21 |
| Android SDK | platform 37, build-tools 37.0.0, NDK 27.1.12297006 |
| Dispositivo / emulador | Android 7.0 (API 24) o superior, arm64 recomendado |

La app usa un módulo nativo propio: **no funciona en Expo Go**. Necesitas un development build o instalar el APK publicado en GitHub Releases.

---

## Instalación

Clona el repositorio e instala las dependencias:

```bash
git clone https://github.com/JozefBarquero/Open-PhoneBot.git
cd Open-PhoneBot
npm ci
```

Genera el proyecto Android solo si no existe `android/` (es código generado, no se edita a mano):

```bash
npx expo prebuild --platform android
```

Crea `android/local.properties` con la ruta de tu SDK si Gradle no la encuentra:

```properties
sdk.dir=/ruta/a/Android/Sdk
```

Compila e instala en un dispositivo conectado:

```bash
npx expo run:android
```

También puedes arrancar Metro sin recompilar si ya tienes el APK instalado:

```bash
npx expo start --dev-client
```

---

## Configuración de destinos

### Telegram

1. Habla con [@BotFather](https://t.me/BotFather), envía `/newbot` y guarda el **token**.
2. Escríbele algo a tu bot; después abre [@userinfobot](https://t.me/userinfobot) para obtener tu **chat ID**, o usa `https://api.telegram.org/bot<TU_TOKEN>/getUpdates`.
3. En la app: **Destinos → Nuevo → Telegram**, pega el chat ID y el token, y pulsa **Enviar prueba**.

El token se guarda cifrado con el Keystore de Android y no se vuelve a mostrar. Si el destino usa HTML, la app escapa el texto para que la plantilla no rompa el mensaje.

### ntfy

1. Usa `https://ntfy.sh` o tu servidor propio.
2. Elige un **tema** (canal) y suscríbete desde la app de ntfy o con `curl -s https://ntfy.sh/TU_TEMA/json`.
3. En la app: **Destinos → Nuevo → ntfy**, indica servidor y tema. El token es opcional.

Prueba rápida desde el ordenador:

```bash
curl -d "Hola desde Open-PhoneBot" https://ntfy.sh/TU_TEMA
```

### Correo (SMTP)

1. Usa una **contraseña de aplicación**, no la contraseña normal de tu cuenta.
2. Datos habituales: host `smtp.tuservidor.com`, puerto `587` con STARTTLS (o `465` con SSL), usuario y remitente.
3. En la app: **Destinos → Nuevo → Correo (SMTP)**, completa los campos y envía una prueba.

Los destinatarios se separan con comas. El asunto admite variables (`{{evento}}`).

### Webhook

1. Crea un endpoint que acepte `POST` (Discord, Slack, Home Assistant, n8n…).
2. En la app elige el preset: **Texto**, **Discord** (`{"content": …}`) o **Slack** (`{"text": …}`).
3. Si el endpoint pide autenticación, escribe la cabecera completa en **Cabecera Authorization** (`Bearer …`, `Basic …`…).

La app exige `https://` para ntfy y webhooks. Si usas un servidor autoalojado, configúralo con TLS.

---

## Permisos y por qué

| Permiso | Uso | Qué pasa si falta |
|---|---|---|
| Notificaciones (`POST_NOTIFICATIONS`) | Notificación persistente del servicio | El servicio funciona, pero no ves su estado |
| Acceso a notificaciones | Reenviar avisos de otras apps | El disparador de notificaciones no recibe nada |
| Exclusión de optimización de batería | Evitar que Android duerma el proceso | Se pierden eventos cuando el sistema entra en Doze |
| Wi-Fi cercano (`NEARBY_WIFI_DEVICES`) | Leer el SSID | Las reglas de Wi-Fi no pueden evaluarse |
| Arranque (`RECEIVE_BOOT_COMPLETED`) | Reiniciar el monitoreo tras un reinicio | Hay que abrir la app después de reiniciar |

Si instalaste el APK manualmente, Android 13+ bloquea el acceso a notificaciones: **Ajustes → Apps → Open-PhoneBot → ⋮ → Permitir ajustes restringidos**.

La app incluye una guía por fabricante (Xiaomi, Samsung, Huawei, OPPO/Realme, Vivo) en **Ajustes → Batería por fabricante**. En MIUI, One UI o ColorOS la exclusión de batería por sí sola no basta.

---

## Cómo funciona

```
Broadcast / NotificationListenerService
        │
        ▼
TriggerMatcher (umbral, SSID, filtros, cooldown, horas silenciosas)
        │
        ▼
TemplateRenderer ({{variables}})  ──►  outbox SQLite
        │
        ▼
DispatchEngine ──► Telegram / ntfy / SMTP / webhook
        │
        ├─ éxito ──► delivery_log
        └─ fallo ──► WorkManager (30 s → 2 min → 10 min → 30 min → 2 h → 6 h)
```

- **La configuración vive en Kotlin** (SQLite + `EncryptedSharedPreferences`). La UI lee un snapshot y cada cambio lo escribe el módulo; Zustand solo lo cachea.
- **La outbox se escribe antes del primer intento**, así que un cierre forzado no pierde el mensaje: el worker lo reintenta.
- **Las plantillas se renderizan en Kotlin**. `shared/template-fixtures.json` alimenta los tests de Jest y de JUnit, de modo que el preview de la app y el envío real no pueden divergir sin romper el build.
- **Los secretos no vuelven a JS**: el módulo solo expone `hasSecret`.

### Estructura

```
src/app/                 rutas de Expo Router (pantallas)
src/core/                stores, hooks, tema, formato, acceso al módulo
src/features/            reglas, destinos, plantillas, logs, onboarding
src/i18n/                catálogos de idioma y hook de traducción
modules/phonebot-core/   módulo Expo local
  android/               Kotlin: db, config, engine, channels, service, triggers
  src/                   contrato TypeScript del módulo
shared/                  fixtures compartidos TS ↔ Kotlin
docs/                    API, privacidad, pruebas
```

La API del módulo está documentada en [`docs/modulo-nativo.md`](docs/modulo-nativo.md).

---

## Tests

```bash
npm run typecheck
npm run lint
npm test

# Tests nativos (JVM, sin emulador)
cd android && ./gradlew :phonebot-core:testDebugUnitTest
```

Los tests nativos cubren la histeresis de batería, el matcher de Wi-Fi y notificaciones, las horas silenciosas, el cooldown, la política de reintentos y los cuatro canales contra un `MockWebServer` real.

La comprobación en dispositivo (eventos reales, Doze, app matada) está en [`docs/pruebas-en-dispositivo.md`](docs/pruebas-en-dispositivo.md).

---

## Compilar e instalar

### En local

Con un dispositivo o emulador conectado:

```bash
npx expo run:android            # compila, instala y arranca Metro
npx expo run:android --device   # elegir dispositivo
```

Si ya tienes el development build instalado y solo cambiaste JS/TS:

```bash
npx expo start --dev-client
```

Para generar un APK de release en local:

```bash
cd android
./gradlew :app:assembleRelease
adb install -r app/build/outputs/apk/release/app-release.apk
```

El release local se firma con el keystore de debug (`android/app/build.gradle`). Vale para probar en tu teléfono, pero no lo distribuyas: `prebuild --clean` regenera ese keystore y las actualizaciones dejarían de instalarse encima. Para distribuir, usa EAS.

### Con EAS

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile development --platform android
npx eas-cli@latest build --profile preview --platform android
npx eas-cli@latest build --profile production --platform android
```

| Perfil | Salida | Uso |
|---|---|---|
| `development` | APK con dev client | Desarrollo diario |
| `preview` | APK release | QA y pruebas en dispositivos reales |
| `production` | APK release | Publicación en GitHub Releases |

EAS gestiona el keystore del proyecto, así que la firma se mantiene entre builds. El `versionCode` se toma de `app.json` (`android.versionCode`): súbelo antes de cada release.

### Publicar en GitHub Releases

1. Sube `android.versionCode` en `app.json` (de 1 a 2, por ejemplo) y haz commit.
2. Lanza `npx eas-cli@latest build --profile production --platform android`.
3. Crea un tag (`git tag v1.0.1 && git push origin v1.0.1`) y una release en GitHub.
4. Adjunta el `.apk` que EAS deja descargar al terminar.

Los usuarios instalan el APK manualmente y tendrán que permitir «instalar apps desconocidas» la primera vez. Tras instalar, recuerda el aviso de Android 13+ sobre los ajustes restringidos (ver [Permisos y por qué](#permisos-y-por-qué)).

---

## Privacidad

La app no tiene servidores propios ni analítica. Los eventos se leen en el dispositivo y se envían solo a los destinos configurados. El historial guarda una vista previa de 200 caracteres con los secretos ocultos; el mensaje completo se conserva en la base local para poder reintentar el envío. Puedes borrarlo desde **Ajustes → Avanzado**.

Texto completo en [`docs/privacidad.md`](docs/privacidad.md).

---

## Problemas frecuentes

**Dejan de llegar avisos.** Revisa **Ajustes → Batería por fabricante** y comprueba que el servicio sigue «En marcha» en el panel. En MIUI bloquea la tarjeta de la app en Recientes.

**«Falta el token» aunque lo guardé.** El secreto se guarda al pulsar Guardar; si cambiaste de destino después, vuelve a introducirlo. Puedes comprobarlo con **Enviar prueba**.

**El webhook no llega.** Comprueba que la URL empieza por `https://` y que el servidor es accesible desde el móvil.

**El acceso a notificaciones no se puede activar.** Es la restricción de Android 13+ para apps instaladas a mano; habilita «Permitir ajustes restringidos» en los ajustes de la app.

¿Otro problema? Abre una [incidencia en GitHub](https://github.com/JozefBarquero/Open-PhoneBot/issues).

---

## Autor

**Jozef Barquero** — [Blunnix.com](https://blunnix.com)

## Licencia

MIT © 2026 Jozef Barquero (Blunnix). Consulta [`LICENSE`](LICENSE).

Las licencias de las dependencias de terceros están en [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
