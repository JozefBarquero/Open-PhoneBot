# Pruebas en dispositivo

Checklist para validar Open-PhoneBot en un teléfono real antes de distribuir una versión. Los comandos `adb` están pensados para un solo dispositivo conectado.

## Preparación

```bash
npx expo run:android                     # development build
# o
npx eas-cli@latest build --profile preview --platform android
```

Concede los permisos que la app pedirá en el asistente:

```bash
adb shell pm grant com.blunnix.openphonebot android.permission.POST_NOTIFICATIONS
adb shell pm grant com.blunnix.openphonebot android.permission.NEARBY_WIFI_DEVICES
```

Acceso a notificaciones (requiere la app abierta una vez):

```bash
adb shell cmd notification allow_listener \
  com.blunnix.openphonebot/com.blunnix.phonebot.triggers.NotificationRelay
adb shell cmd notification allow_listener   # comprobar que aparece
```

Si el dispositivo dio la app de alta a mano y no aparece el permiso:

> Ajustes → Apps → Open-PhoneBot → ⋮ → Permitir ajustes restringidos.

Prepara un receptor HTTPS (por ejemplo `https://webhook.site`) o un servidor propio con un certificado válido, y configura un destino webhook apuntando a esa URL. La app rechaza `http://`.

---

## 1. Entrega básica

1. Crea un destino webhook y pulsa **Enviar prueba**.
2. Espera `POST /hook` con el texto «Mensaje de prueba de Open-PhoneBot…».
3. Repite con Telegram, ntfy y SMTP.

**Criterio:** los cuatro canales entregan y la app muestra el estado correcto en **Registros**.

## 2. Batería y cargador

Con una regla de batería al 30 % y una de cargador desconectado:

```bash
adb shell dumpsys battery set level 100     # rearma
adb shell dumpsys battery set level 29      # debe disparar batería baja
adb shell dumpsys battery unplug           # debe disparar cargador desconectado
adb shell dumpsys battery set ac 1         # debe disparar cargador conectado
adb shell dumpsys battery reset
```

**Criterio:** un solo mensaje por evento, aunque repitas el mismo nivel. El segundo evento dentro del cooldown debe ignorarse.

## 3. App matada

El caso que rompe estas apps si la lógica vive en JS:

```bash
adb shell am force-stop com.blunnix.openphonebot
adb shell dumpsys battery unplug
```

**Criterio:** llega el aviso en menos de ~5 s. Si no llega, revisa que el servicio estuviera «En marcha» antes de matar la app y la guía de batería del fabricante.

## 4. Doze y standby

```bash
adb shell dumpsys deviceidle force-idle
adb shell am set-standby-bucket com.blunnix.openphonebot rare
adb shell dumpsys battery unplug
```

Espera y comprueba el registro. Después:

```bash
adb shell dumpsys deviceidle unforce
adb shell am set-standby-bucket com.blunnix.openphonebot active
```

**Criterio:** con el servicio en primer plano y la app excluida de optimización, los eventos llegan con retraso pero llegan. En Doze profundo el sistema puede agruparlos: es esperado.

## 5. Reinicio

```bash
adb reboot
```

Tras arrancar, comprueba en el panel que el servicio está «En marcha» sin abrir nada más, y que la regla de arranque envió su mensaje.

## 6. Notificaciones de otra app

```bash
adb shell cmd notification post -t "Ana" "Prueba" hola
```

**Criterio:** si tienes una regla de notificaciones con `shell` en la lista de apps, llega el aviso. Las notificaciones persistentes (música, descargas) se ignoran si la regla lo indica.

## 7. Reintentos

1. Detén el receptor del webhook.
2. Fuerza un evento (paso 2).
3. En **Registros** debe aparecer un intento con estado «Reintentando».
4. Levanta el receptor y pulsa **Reintentar envío** en el detalle.

**Criterio:** el mensaje llega con el texto original. El worker de WorkManager también reintenta solo cuando vuelve la red.

## 8. Wi-Fi

Con una regla para tu red:

```bash
adb shell svc wifi disable
adb shell svc wifi enable
```

**Criterio:** llegan desconexión y conexión con el SSID correcto. En Android 13+ sin `NEARBY_WIFI_DEVICES` el SSID será desconocido y la regla no dispara (no debe asumirse una red).

## 9. Icono, splash y notificación

- El launcher muestra el icono nuevo (normal, adaptativo y temático en Android 13+).
- El splash aparece en claro y en oscuro. Compruébalo en un build **release**: Expo Go y los development builds no reproducen el splash real.
- La notificación persistente usa el avión de papel de Open-PhoneBot, no el icono de sincronización del sistema.

**Criterio:** no queda ningún asset genérico de Expo y el icono se lee bien a tamaño de launcher.

---

## Matriz mínima de dispositivos

| Dispositivo | Qué cubre |
|---|---|
| Android 8 o 9 | Sin restricciones modernas de FGS ni notificaciones |
| Android 13 | `POST_NOTIFICATIONS` y ajustes restringidos |
| Android 15/16 | Arranque del FGS `specialUse` y límites de segundo plano |
| Xiaomi/Redmi (MIUI/HyperOS) | El caso que más rompe: autostart, ahorro y tarjeta bloqueada |

## Problemas conocidos

| Síntoma | Causa probable |
|---|---|
| El servicio aparece «Detenido» tras matar la app | El OEM bloqueó el arranque en segundo plano; revisa autostart |
| No llegan notificaciones de una app | Falta el acceso a notificaciones o la app está en la lista de excluidas |
| `network_error` en todos los envíos | Sin red, DNS, o el servidor usa un certificado no válido |
| El webhook no llega | La URL no es `https://`, el servidor no es accesible desde el móvil o responde con error |
| Los mensajes llegan repetidos | Varias reglas para el mismo evento, o cooldown a 0 |
