# Política de privacidad de Open-PhoneBot

**Última actualización:** 12 de diciembre de 2026

Open-PhoneBot es una aplicación de código abierto que reenvía eventos de tu teléfono Android a destinos que tú eliges. Esta política describe qué datos trata la app y qué hace con ellos.

## Resumen

- La app **no tiene servidores propios**, ni cuentas, ni analítica, ni publicidad.
- Los datos se leen y se procesan **en tu dispositivo**.
- Los mensajes se envían **solo** a los destinos que tú configuras (Telegram, ntfy, SMTP o webhook).
- Las credenciales se guardan **cifradas** con el Keystore de Android y nunca se muestran de vuelta.

## Qué datos trata la app

Solo cuando tú activas una regla para ello:

| Dato | Origen | Uso |
|---|---|---|
| Nivel de batería y estado de carga | Sistema Android | Disparadores de batería |
| Conexión y desconexión del cargador | Sistema Android | Disparadores de cargador |
| Nombre de la red Wi-Fi (SSID) | Sistema Android | Disparadores de Wi-Fi |
| Arranque del dispositivo | Sistema Android | Disparador de arranque |
| Título y texto de notificaciones | `NotificationListenerService`, solo de las apps que elijas | Disparador de notificaciones |
| Fabricante y modelo del dispositivo | Sistema Android | Variable `{{dispositivo}}` y guía de batería |
| Fecha y hora | Reloj del dispositivo | Variables `{{fecha}}` y `{{hora}}` |

La app **no** lee SMS, **no** accede al registro de llamadas, **no** usa el servicio de accesibilidad y **no** solicita `QUERY_ALL_PACKAGES`. El selector de apps solo ve las aplicaciones con icono en el lanzador, gracias a una consulta acotada en el manifiesto.

## Dónde se guardan los datos

Todo se guarda **localmente** en el teléfono:

- **Configuración** (reglas, destinos, plantillas) en una base de datos SQLite privada de la app. Los campos sensibles se cifran con una clave del Keystore de Android.
- **Credenciales** (token de Telegram, contraseña SMTP, cabecera de autorización) en `EncryptedSharedPreferences`, cifradas con una clave del Keystore de Android.
- **Registro de entregas**: hasta 500 registros. Cada uno guarda el mensaje completo renderizado, cifrado, para poder reintentar el envío, y una vista previa de 200 caracteres con secretos ocultos que es la que se muestra en la interfaz. Puedes borrar todo el historial desde **Ajustes → Avanzado**.

No se envía nada a Open-PhoneBot ni a terceros distintos de los destinos que configures.

## A dónde viajan los datos

Cuando una regla se ejecuta, el mensaje renderizado se envía al destino configurado:

- **Telegram**: `api.telegram.org`. Se aplica la política de privacidad de Telegram.
- **ntfy**: el servidor que indiques (`ntfy.sh` o uno propio). Se aplica la política de ese servidor.
- **SMTP**: el servidor de correo que configures. Se aplica la política de tu proveedor.
- **Webhook**: la URL que indiques. Se aplica la política del servicio receptor.

La app exige `https://` para los destinos HTTP (ntfy y webhook). Si usas un servidor autoalojado, configúralo con TLS; el tráfico nunca viaja sin cifrar.

## Permisos

| Permiso | Para qué |
|---|---|
| `POST_NOTIFICATIONS` | Mostrar la notificación del servicio en la barra |
| `BIND_NOTIFICATION_LISTENER_SERVICE` | Recibir las notificaciones de las apps elegidas |
| `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` | Evitar que Android duerma el proceso |
| `NEARBY_WIFI_DEVICES` / `ACCESS_FINE_LOCATION` (≤ Android 12) | Leer el SSID |
| `RECEIVE_BOOT_COMPLETED` | Reanudar el monitoreo tras reiniciar |
| `INTERNET` | Enviar los mensajes |

Puedes revocar cualquier permiso desde los ajustes de Android. La app seguirá abriéndose, pero las funciones que dependen de ese permiso dejarán de funcionar.

## Retención y borrado

- Los registros se recortan automáticamente a los 500 más recientes y puedes borrarlos en cualquier momento.
- Al desinstalar la app se eliminan la base de datos, las credenciales y el historial.
- Borrar un destino elimina sus credenciales y los envíos pendientes que le apuntaban.

## Menores

La app no está dirigida a menores de 13 años y no recopila datos personales de forma centralizada.

## Cambios

Si esta política cambia, la fecha de la cabecera se actualizará y la nueva versión se publicará con la app.

## Contacto

El código fuente está en [github.com/JozefBarquero/Open-PhoneBot](https://github.com/JozefBarquero/Open-PhoneBot). Para cualquier duda sobre privacidad, abre una [incidencia en GitHub](https://github.com/JozefBarquero/Open-PhoneBot/issues).
