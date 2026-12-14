# Seguridad

## Versiones soportadas

La rama `main` recibe correcciones de seguridad. Las versiones antiguas no tienen soporte.

## Cómo reportar una vulnerabilidad

**No abras una incidencia pública** para problemas de seguridad.

Usa la pestaña **Security → Report a vulnerability** del repositorio:

<https://github.com/JozefBarquero/Open-PhoneBot/security/advisories/new>

Incluye:

- Versión de Open-PhoneBot y de Android.
- Descripción del problema y su impacto.
- Pasos para reproducirlo.
- Prueba de concepto, si la tienes.

No incluyas tokens de Telegram, contraseñas SMTP, cabeceras de autorización ni claves de firma. Si necesitas compartir un secreto para reproducir el fallo, cámbialo antes.

## Alcance

Este proyecto procesa notificaciones y eventos locales y envía mensajes a destinos configurados por el usuario. Son especialmente relevantes:

- Fugas de credenciales almacenadas con el Keystore.
- Inyección en plantillas o cabeceras HTTP.
- Ejecución de código o permisos excesivos en el módulo nativo.
- Envío de datos a destinos no configurados.
