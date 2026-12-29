/**
 * Spanish catalog. It is the source of truth for every translation key.
 *
 * Community translators copy this file, translate the values and add the new
 * language to `src/i18n/languages.ts`. Never rename a key without updating
 * every catalog and the code that uses it.
 */
export const es = {
  /* Common ---------------------------------------------------------------- */
  'common.cancel': 'Cancelar',
  'common.loadMore': 'Cargar más',
  'common.settings': 'Ajustes',
  'common.unknown': 'Desconocido',
  'common.destinationDeleted': 'Destino borrado',
  'common.empty': '(vacío)',
  'common.noContent': '(sin contenido)',
  'permission.granted': 'Concedido',
  'permission.missing': 'Falta',

  /* Navigation ------------------------------------------------------------ */
  'nav.dashboard': 'Panel',
  'nav.rules': 'Reglas',
  'nav.destinations': 'Destinos',
  'nav.logs': 'Registros',
  'nav.settings': 'Ajustes',
  'nav.newRule': 'Nueva regla',
  'nav.editRule': 'Editar regla',
  'nav.newDestination': 'Nuevo destino',
  'nav.destination': 'Destino',
  'nav.logDetail': 'Detalle del envío',
  'nav.batteryGuide': 'Batería por fabricante',
  'nav.privacy': 'Privacidad',
  'nav.advanced': 'Avanzado',
  'nav.about': 'Acerca de',
  'nav.language': 'Idioma',

  /* Root ------------------------------------------------------------------ */
  'root.loading': 'Leyendo la configuración…',
  'root.errorTitle': 'No se pudo leer la configuración',
  'root.errorBody': 'El módulo nativo no respondió.',
  'root.retry': 'Reintentar',

  /* Onboarding ------------------------------------------------------------ */
  'onboarding.step': 'Paso {step} de {total}',
  'onboarding.language.title': 'Idioma',
  'onboarding.language.description':
    'Elige el idioma de la app. Puedes cambiarlo después en Ajustes.',
  'onboarding.welcome.title': 'Tu teléfono, avisándote donde tú quieras',
  'onboarding.welcome.description':
    'Open-PhoneBot vigila eventos del dispositivo y los envía a Telegram, ntfy, correo o un webhook. Todo ocurre en el teléfono.',
  'onboarding.welcome.start': 'Empezar',
  'onboarding.highlight.battery.title': 'Batería y cargador',
  'onboarding.highlight.battery.body':
    'Avisa cuando la batería baja del 15 % o del 30 %, al enchufar o al llegar al 100 %.',
  'onboarding.highlight.wifi.title': 'Wi-Fi y arranque',
  'onboarding.highlight.wifi.body':
    'Detecta cuándo entras o sales de una red concreta y cuándo el teléfono se reinicia.',
  'onboarding.highlight.notifications.title': 'Notificaciones de una app',
  'onboarding.highlight.notifications.body':
    'Reenvía los avisos de las apps que elijas, sin leer SMS ni llamadas.',

  'onboarding.permissions.title': 'Dale los permisos justos',
  'onboarding.permissions.description':
    'Ninguno es obligatorio para explorar la app, pero sin ellos no llegará ningún aviso.',
  'onboarding.permissions.continue': 'Continuar',
  'onboarding.permission.notifications.title': 'Notificaciones',
  'onboarding.permission.notifications.description': 'Muestra el estado del servicio en la barra.',
  'onboarding.permission.listener.title': 'Acceso a notificaciones',
  'onboarding.permission.listener.description':
    'Solo si quieres reenviar avisos de otras apps.',
  'onboarding.permission.battery.title': 'Optimización de batería',
  'onboarding.permission.battery.description': 'Evita que Android duerma el proceso.',
  'onboarding.permission.battery.granted': 'Excluida',
  'onboarding.permission.battery.missing': 'Optimizada',
  'onboarding.permission.wifi.title': 'Wi-Fi cercano',
  'onboarding.permission.wifi.description': 'Necesario para leer el nombre de la red.',
  'onboarding.permission.manual.title': 'Si instalaste la app manualmente',
  'onboarding.permission.manual.body':
    'Android 13 y superiores bloquean el acceso a notificaciones en apps instaladas a mano. Ve a Ajustes → Apps → Open-PhoneBot → menú ⋮ → «Permitir ajustes restringidos», y luego activa el acceso.',

  'onboarding.firstTarget.title': 'Elige dónde recibir los avisos',
  'onboarding.firstTarget.description':
    'Puedes empezar con Telegram, que es lo más rápido, o con ntfy, correo o un webhook.',
  'onboarding.firstTarget.existing': 'Ya tienes configurados:',
  'onboarding.firstTarget.create': 'Crear destino',
  'onboarding.firstTarget.notNow': 'Ahora no',
  'onboarding.firstTarget.telegramHelp':
    'En Telegram: crea un bot con @BotFather, copia el token y escríbele un mensaje para obtener tu chat ID. También puedes usar @userinfobot.',

  'onboarding.checklist.title': 'Todo listo para revisar',
  'onboarding.checklist.description':
    'Esto es lo que falta. Puedes terminar ahora y completarlo desde el panel.',
  'onboarding.checklist.finish': 'Terminar',
  'onboarding.checklist.reviewPermissions': 'Revisar permisos',
  'onboarding.checklist.notifications': 'Notificaciones',
  'onboarding.checklist.listener': 'Acceso a notificaciones',
  'onboarding.checklist.battery': 'Batería sin optimizar',
  'onboarding.checklist.target': 'Al menos un destino',
  'onboarding.checklist.rule': 'Al menos una regla',
  'onboarding.checklist.required': 'Necesario',
  'onboarding.checklist.optional': 'Opcional',
  'onboarding.checklist.allDone':
    'No falta nada obligatorio. El servicio arrancará con la primera regla activa.',
  'onboarding.checklist.missingOne': 'Falta {count} punto obligatorio.',
  'onboarding.checklist.missingOther': 'Faltan {count} puntos obligatorios.',
  'onboarding.checklist.service': 'Estado actual del servicio: {state}.',
  'onboarding.checklist.serviceRunning': 'en marcha',
  'onboarding.checklist.serviceStopped': 'detenido',

  /* Dashboard ------------------------------------------------------------- */
  'dashboard.title': 'Panel',
  'dashboard.subtitle': 'Estado del bot en este dispositivo.',
  'dashboard.service.title': 'Servicio de monitoreo',
  'dashboard.service.description':
    'Proceso nativo que vigila los eventos del dispositivo y entrega los avisos.',
  'dashboard.service.refresh': 'Actualizar estado',
  'dashboard.service.status': 'Estado',
  'dashboard.service.running': 'En marcha',
  'dashboard.service.stopped': 'Detenido',
  'dashboard.service.manufacturer': 'Fabricante',
  'dashboard.service.unknown': 'Desconocido',
  'dashboard.service.activeRules': 'reglas activas',
  'dashboard.service.activeTargets': 'destinos activos',
  'dashboard.service.start': 'Iniciar servicio',
  'dashboard.service.stop': 'Detener servicio',
  'dashboard.service.startError': 'No se pudo cambiar el servicio.',
  'dashboard.service.settingsError':
    'No se pudo abrir el ajuste del sistema en este dispositivo.',
  'dashboard.permissions.title': 'Permisos de Android',
  'dashboard.permissions.description':
    'Sin estos accesos el bot no puede leer eventos ni avisarte cuando algo falla.',
  'dashboard.permission.notifications.title': 'Notificaciones',
  'dashboard.permission.notifications.description':
    'Necesarias para mostrar el estado del servicio en la barra.',
  'dashboard.permission.listener.title': 'Acceso a notificaciones',
  'dashboard.permission.listener.description':
    'Permite reenviar las notificaciones de las apps que elijas.',
  'dashboard.permission.battery.title': 'Optimización de batería',
  'dashboard.permission.battery.description':
    'Sin exclusión, Android puede dormir el proceso y perder eventos.',
  'dashboard.permission.battery.granted': 'Excluida',
  'dashboard.permission.battery.missing': 'Optimizada',
  'dashboard.permission.wifi.title': 'Wi-Fi cercano',
  'dashboard.permission.wifi.description':
    'Necesario para leer el nombre de la red a la que estás conectado.',
  'dashboard.logs.title': 'Últimos envíos',
  'dashboard.logs.description': 'Los tres intentos más recientes.',
  'dashboard.logs.viewAll': 'Ver todo',
  'dashboard.logs.emptyTitle': 'Todavía no hay envíos',
  'dashboard.logs.emptyDescription':
    'Cuando una regla se ejecute, verás aquí el resultado de cada entrega.',
  'dashboard.start.title': 'Empezar',
  'dashboard.start.description': 'Una regla combina un evento con un mensaje y un destino.',
  'dashboard.start.newRule': 'Nueva regla',
  'dashboard.start.newTarget': 'Nuevo destino',

  /* Rules list ------------------------------------------------------------ */
  'rules.title': 'Reglas',
  'rules.emptyHeader': 'Todavía no hay ninguna',
  'rules.countOne': '{count} regla',
  'rules.countOther': '{count} reglas',
  'rules.new': 'Nueva',
  'rules.emptyTitle': 'Sin reglas todavía',
  'rules.emptyDescription':
    'Cada regla combina un evento del dispositivo con una plantilla y uno o varios destinos.',
  'rules.toggleError': 'No se pudo cambiar la regla.',
  'rules.card.targetsOne': '{count} destino',
  'rules.card.targetsOther': '{count} destinos',
  'rules.card.lastDelivery': 'Último envío {relative}',
  'rules.card.neverRun': 'Nunca se ha ejecutado',

  /* Rule form ------------------------------------------------------------- */
  'rules.form.name.title': 'Nombre',
  'rules.form.name.description': 'Solo para ti, no se envía.',
  'rules.form.name.label': 'Nombre de la regla',
  'rules.form.enabled': 'Regla activa',
  'rules.form.trigger.title': 'Qué lo activa',
  'rules.form.trigger.description': 'Elige el evento del dispositivo.',
  'rules.form.conditions.title': 'Condiciones',
  'rules.form.message.title': 'Mensaje',
  'rules.form.message.description': 'Plantilla con variables entre llaves.',
  'rules.form.targets.title': 'Destinos',
  'rules.form.targets.description': 'Puedes enviar a varios a la vez.',
  'rules.form.frequency.title': 'Frecuencia',
  'rules.form.frequency.description': 'Evita ráfagas de mensajes.',
  'rules.form.cooldown.label': 'Espera mínima entre envíos (segundos)',
  'rules.form.cooldown.helper': '0 desactiva la espera. Un día son 86400 s.',
  'rules.form.quiet': 'Silenciar por la noche',
  'rules.form.quietFrom': 'Desde',
  'rules.form.quietTo': 'Hasta',
  'rules.form.saveChanges': 'Guardar cambios',
  'rules.form.create': 'Crear regla',
  'rules.form.saveError': 'No se pudo guardar la regla.',
  'rules.form.footnote':
    'Si activas la regla, el servicio de monitoreo se inicia automáticamente.',
  'rules.form.notFoundTitle': 'Regla no encontrada',
  'rules.form.notFoundDescription':
    'Puede que se haya borrado desde otro dispositivo o que el enlace esté mal.',

  /* Trigger fields -------------------------------------------------------- */
  'rules.trigger.rearmUp.label': 'Rearme (puntos por encima)',
  'rules.trigger.rearmUp.helper':
    'Evita avisos repetidos: la regla vuelve a armarse al subir este margen.',
  'rules.trigger.batteryLevel.label': 'Nivel de batería (%)',
  'rules.trigger.batteryLevel.helper': 'Normalmente 100.',
  'rules.trigger.rearmDown.label': 'Rearme (puntos por debajo)',
  'rules.trigger.rearmDown.helper':
    'La regla se rearma cuando la batería baja de este margen.',
  'rules.trigger.ssid.label': 'Nombre de la red (SSID)',
  'rules.trigger.ssid.helper': 'Tal cual aparece en los ajustes de Wi-Fi, sin comillas.',
  'rules.trigger.matchCase.label': 'Distinguir mayúsculas',
  'rules.trigger.matchCase.helper': 'Desactivado por defecto: «Casa» y «casa» cuentan igual.',
  'rules.trigger.wifiNote':
    'Android puede ocultar el SSID si no concedes el permiso de Wi-Fi cercano.',
  'rules.trigger.excludeOngoing.label': 'Ignorar notificaciones persistentes',
  'rules.trigger.excludeOngoing.helper': 'Música, descargas y otras notificaciones fijas.',
  'rules.trigger.titleContains.label': 'El título contiene (opcional)',
  'rules.trigger.textContains.label': 'El texto contiene (opcional)',
  'rules.trigger.bootNote':
    'Se enviará un aviso cada vez que el teléfono termine de arrancar.',
  'rules.trigger.noConfig': 'No hay ajustes adicionales para este evento.',

  /* App selector ---------------------------------------------------------- */
  'rules.apps.loading': 'Leyendo aplicaciones…',
  'rules.apps.loadError': 'No se pudo leer la lista de apps.',
  'rules.apps.noneSelected': 'Ninguna app seleccionada.',
  'rules.apps.search': 'Buscar app',
  'rules.apps.noMatches': 'No hay coincidencias.',

  /* Target selector ------------------------------------------------------- */
  'rules.targets.empty': 'Aún no hay destinos. Crea uno para poder enviar el aviso.',
  'rules.targets.create': 'Crear destino',
  'rules.targets.allDisabled': 'Todos los destinos están desactivados.',
  'rules.targets.add': 'Añadir destino',

  /* Targets list ---------------------------------------------------------- */
  'targets.title': 'Destinos',
  'targets.emptyHeader': 'Todavía no hay ninguno',
  'targets.countOne': '{count} canal',
  'targets.countOther': '{count} canales',
  'targets.new': 'Nuevo',
  'targets.emptyTitle': 'Sin destinos configurados',
  'targets.emptyDescription':
    'Añade un bot de Telegram, un tema de ntfy, una cuenta SMTP o un webhook para recibir los avisos.',
  'targets.toggleError': 'No se pudo cambiar el destino.',
  'targets.card.configured': 'Configurado',
  'targets.card.missingSecret': 'Falta el {secret}',
  'targets.card.password': 'contraseña',
  'targets.card.token': 'token',

  /* Target form ----------------------------------------------------------- */
  'targets.form.type.title': 'Tipo de destino',
  'targets.form.type.description': 'Puedes cambiarlo; la configuración se conserva.',
  'targets.form.details.title': 'Datos',
  'targets.form.name.label': 'Nombre',
  'targets.form.enabled': 'Destino activo',
  'targets.form.telegram.title': 'Telegram',
  'targets.form.chatId.label': 'Chat ID',
  'targets.form.chatId.helper':
    'Tu ID numérico o @canal. Escríbele antes al bot para que pueda responderte.',
  'targets.form.format.label': 'Formato',
  'targets.form.format.plain': 'Texto plano',
  'targets.form.format.html': 'HTML',
  'targets.form.ntfy.title': 'ntfy',
  'targets.form.server.label': 'Servidor',
  'targets.form.ntfy.server.helper': 'https://ntfy.sh o tu servidor propio.',
  'targets.form.topic.label': 'Tema',
  'targets.form.topic.helper': 'El nombre del canal al que te suscribes.',
  'targets.form.priority.label': 'Prioridad (1-5)',
  'targets.form.priority.helper': '3 es normal; 5 es urgente.',
  'targets.form.tags.label': 'Etiquetas (separadas por comas)',
  'targets.form.tags.helper': 'Por ejemplo: bateria, movil',
  'targets.form.smtp.title': 'Correo SMTP',
  'targets.form.smtp.host.placeholder': 'smtp.tuservidor.com',
  'targets.form.port.label': 'Puerto',
  'targets.form.port.helper': '587 con STARTTLS, 465 con SSL.',
  'targets.form.security.label': 'Seguridad',
  'targets.form.username.label': 'Usuario',
  'targets.form.from.label': 'Remitente',
  'targets.form.to.label': 'Destinatarios',
  'targets.form.to.helper': 'Separa varios correos con comas.',
  'targets.form.subject.label': 'Asunto',
  'targets.form.subject.helper': 'Admite variables, por ejemplo {{evento}}.',
  'targets.form.webhook.title': 'Webhook',
  'targets.form.url.label': 'URL',
  'targets.form.bodyFormat.label': 'Formato del cuerpo',
  'targets.form.bodyFormat.text': 'Texto',
  'targets.form.method.label': 'Método',
  'targets.form.contentType.label': 'Content-Type',
  'targets.form.headers.label': 'Cabeceras (una por línea)',
  'targets.form.headers.helper': 'Formato: Clave: valor. No pongas aquí credenciales.',
  'targets.form.bodyTemplate.label': 'Plantilla del cuerpo (opcional)',
  'targets.form.bodyTemplate.helper':
    'Si se deja vacía se envía el mensaje renderizado tal cual.',
  'targets.form.credential.title': 'Credencial',
  'targets.form.credential.description':
    'Se guarda cifrada en el dispositivo y nunca se muestra de vuelta.',
  'targets.form.credential.existing':
    'Ya hay una credencial guardada. Déjalo vacío para conservarla.',
  'targets.form.credential.required': 'Obligatorio para este canal.',
  'targets.form.credential.optional': 'Opcional para este canal.',
  'targets.form.saveChanges': 'Guardar cambios',
  'targets.form.create': 'Crear destino',
  'targets.form.sendTest': 'Enviar prueba',
  'targets.form.saveFirst': 'Guarda el destino primero para poder enviar una prueba.',
  'targets.form.saveError': 'No se pudo guardar el destino.',
  'targets.form.testSuccess': 'Prueba enviada correctamente ({latency} ms).',
  'targets.form.testFailure': 'Falló: {error}',
  'targets.form.testError': 'No se pudo probar el destino.',
  'targets.form.unknownError': 'error desconocido',
  'targets.form.notFoundTitle': 'Destino no encontrado',
  'targets.form.notFoundDescription':
    'Puede que se haya borrado. Vuelve a la lista y crea uno nuevo.',

  /* Secret labels --------------------------------------------------------- */
  'targets.secret.smtpPassword': 'Contraseña SMTP',
  'targets.secret.authorization': 'Cabecera Authorization (opcional)',
  'targets.secret.ntfyToken': 'Token de acceso (opcional)',
  'targets.secret.botToken': 'Token del bot',

  /* Target types ---------------------------------------------------------- */
  'targetType.telegram.label': 'Telegram',
  'targetType.telegram.description': 'Un bot y un chat. Lo más rápido de configurar.',
  'targetType.ntfy.label': 'ntfy',
  'targetType.ntfy.description': 'Servidor ntfy, propio o ntfy.sh.',
  'targetType.smtp.label': 'Correo (SMTP)',
  'targetType.smtp.description': 'Correo electrónico por STARTTLS o SSL.',
  'targetType.webhook.label': 'Webhook',
  'targetType.webhook.description': 'Cualquier URL HTTP, con presets para Discord y Slack.',

  /* Triggers -------------------------------------------------------------- */
  'trigger.battery_low.label': 'Batería baja',
  'trigger.battery_low.description': 'Cuando el nivel de batería cae por debajo del umbral.',
  'trigger.battery_full.label': 'Batería completa',
  'trigger.battery_full.description': 'Cuando la batería llega al 100 %.',
  'trigger.charger_connected.label': 'Cargador conectado',
  'trigger.charger_connected.description': 'Al enchufar el cargador.',
  'trigger.charger_disconnected.label': 'Cargador desconectado',
  'trigger.charger_disconnected.description': 'Al desenchufar el cargador.',
  'trigger.wifi_connected.label': 'Conexión a una Wi-Fi',
  'trigger.wifi_connected.description': 'Al conectarse a una red concreta.',
  'trigger.wifi_disconnected.label': 'Desconexión de una Wi-Fi',
  'trigger.wifi_disconnected.description': 'Al perder una red concreta.',
  'trigger.notification.label': 'Notificación de una app',
  'trigger.notification.description': 'Cuando una app que elijas muestra una notificación.',
  'trigger.boot.label': 'Reinicio del dispositivo',
  'trigger.boot.description': 'Cuando el teléfono termina de arrancar.',

  /* Status ---------------------------------------------------------------- */
  'status.pending': 'En cola',
  'status.sending': 'Enviando',
  'status.sent': 'Entregado',
  'status.failed': 'Reintentando',
  'status.dead': 'Fallido',
  'status.ok': 'Activo',
  'status.warning': 'Pendiente',
  'status.error': 'Error',
  'status.disabled': 'Desactivado',

  /* Logs ------------------------------------------------------------------ */
  'logs.title': 'Registros',
  'logs.subtitle': 'Resultado de cada intento de entrega.',
  'logs.clear': 'Borrar',
  'logs.filter.all': 'Todos',
  'logs.filter.sent': 'Entregados',
  'logs.filter.failed': 'Reintentando',
  'logs.filter.dead': 'Fallidos',
  'logs.filter.pending': 'En cola',
  'logs.clearConfirm': '¿Borrar todos los registros? No se puede deshacer.',
  'logs.emptyTitle': 'Sin registros',
  'logs.emptyDescription':
    'Aquí aparecerá cada intento de entrega con su estado, el código HTTP y la latencia.',
  'logs.error': 'No se pudo leer el registro.',
  'logs.loadMoreError': 'No se pudo cargar más registros.',
  'logs.detail.title': 'Resultado',
  'logs.detail.status': 'Estado',
  'logs.detail.target': 'Destino',
  'logs.detail.event': 'Evento',
  'logs.detail.date': 'Fecha',
  'logs.detail.attempts': 'Intentos',
  'logs.detail.http': 'HTTP',
  'logs.detail.latency': 'Latencia',
  'logs.detail.message': 'Mensaje enviado',
  'logs.detail.messageDescription': 'Primeros 200 caracteres, con secretos ocultos.',
  'logs.detail.error': 'Error',
  'logs.detail.retry': 'Reintentar envío',
  'logs.detail.copy': 'Copiar detalle',
  'logs.detail.copySuccess': 'Detalle copiado al portapapeles.',
  'logs.detail.missingId': 'Falta el identificador del registro.',
  'logs.detail.notFound': 'El registro ya no existe.',
  'logs.detail.notAvailable': 'Registro no disponible.',
  'logs.detail.readError': 'No se pudo leer el registro.',
  'logs.detail.retrySuccess': 'Reintento entregado correctamente ({latency} ms).',
  'logs.detail.retryFailure': 'El reintento falló: {error}',
  'logs.detail.retryError': 'No se pudo reintentar el envío.',
  'logs.detail.unknownError': 'error desconocido',
  'logs.copy.status': 'Estado: {status}',
  'logs.copy.event': 'Evento: {event}',
  'logs.copy.target': 'Destino: {target}',
  'logs.copy.date': 'Fecha: {date}',
  'logs.copy.attempts': 'Intentos: {attempts}',
  'logs.copy.http': 'HTTP: {http}',
  'logs.copy.latency': 'Latencia: {latency} ms',
  'logs.copy.code': 'Código: {code}',
  'logs.copy.error': 'Error: {error}',

  /* Settings -------------------------------------------------------------- */
  'settings.status.title': 'Estado',
  'settings.status.description': 'Resumen del servicio y de la app.',
  'settings.status.monitoring': 'Monitoreo',
  'settings.status.running': 'En marcha',
  'settings.status.stopped': 'Detenido',
  'settings.status.manufacturer': 'Fabricante',
  'settings.status.unknown': 'Desconocido',
  'settings.status.version': 'Versión',
  'settings.device.title': 'Configuración del dispositivo',
  'settings.device.battery.title': 'Batería por fabricante',
  'settings.device.battery.description': 'Pasos concretos para que Android no cierre la app.',
  'settings.device.privacy.description':
    'Qué se lee, qué se envía y qué nunca sale del teléfono.',
  'settings.device.about.title': 'Acerca de',
  'settings.device.about.description': 'Versión, código fuente y licencia.',
  'settings.device.advanced.title': 'Avanzado',
  'settings.device.advanced.description':
    'Exportar configuración, borrar registros y reiniciar el tutorial.',
  'settings.device.language.title': 'Idioma',
  'settings.device.repeat.title': 'Repetir configuración inicial',
  'settings.device.repeat.description': 'Vuelve a mostrar el asistente de permisos.',
  'settings.privacy.title': 'Privacidad',
  'settings.privacy.policy': 'Política de privacidad',
  'settings.privacy.screenCapture.title': 'Impedir capturas de pantalla',
  'settings.privacy.screenCapture.description':
    'Oculta la app en capturas y grabaciones. Desactívalo si necesitas capturar el contenido.',
  'settings.footer':
    'Open-PhoneBot no lee SMS ni registra llamadas. Los avisos viajan solo a los destinos que tú configuras.',

  /* Language screen ------------------------------------------------------- */
  'language.title': 'Idioma',
  'language.description':
    'Elige el idioma de la interfaz. «Automático» sigue el idioma del sistema y usa inglés si no está disponible.',
  'language.system': 'Automático (sistema)',
  'language.systemDescription':
    'Usa el idioma del dispositivo. Si no es español o inglés, usa inglés.',
  'language.contribute': '¿Quieres traducir la app?',
  'language.contributeDescription': 'Consulta la guía para añadir un idioma nuevo.',
  'language.openGuide': 'Abrir guía',
  'language.current': 'Idioma actual: {language}',

  /* Privacy --------------------------------------------------------------- */
  'privacy.read.title': 'Qué lee la app',
  'privacy.read.body':
    'Solo los eventos que tú actives: nivel de batería, conexión del cargador, nombre de la red Wi-Fi, arranque del teléfono y las notificaciones de las apps que elijas (Android entrega todas al servicio y la app descarta de inmediato las no seleccionadas). Puedes desactivar cada regla por separado.',
  'privacy.notRead.title': 'Qué no lee nunca',
  'privacy.notRead.body':
    'No lee SMS, no accede al registro de llamadas, no usa el servicio de accesibilidad y no enumera todas las apps instaladas. El selector de apps solo ve las que tienen icono en el lanzador.',
  'privacy.data.title': 'A dónde viajan los datos',
  'privacy.data.body':
    'Solo a los destinos que configures: tu bot de Telegram, tu servidor ntfy, tu cuenta SMTP o la URL de tu webhook. No hay servidores de Open-PhoneBot en medio y la app exige HTTPS para ntfy y webhooks.',
  'privacy.credentials.title': 'Cómo se guardan las credenciales',
  'privacy.credentials.body':
    'Los tokens y contraseñas se guardan cifrados con el Keystore de Android y nunca se envían de vuelta a la interfaz. Los mensajes y la configuración de destinos también se guardan cifrados. La exportación oculta los secretos, las URLs de webhook, los chat IDs, los correos y los nombres de Wi-Fi.',
  'privacy.logs.title': 'Registros',
  'privacy.logs.body':
    'Cada envío guarda el mensaje completo cifrado para poder reintentarlo y una vista previa de 200 caracteres con secretos ocultos. Puedes borrar el historial desde Avanzado.',
  'privacy.footer':
    'Esta app se distribuye como código abierto. Puedes auditar exactamente qué se envía en el repositorio del proyecto.',
  'privacy.source': 'Ver código fuente',
  'privacy.issue': 'Abrir una incidencia',

  /* Advanced -------------------------------------------------------------- */
  'advanced.diagnostics.title': 'Diagnóstico',
  'advanced.package': 'Paquete',
  'advanced.version': 'Versión',
  'advanced.data.title': 'Datos',
  'advanced.data.description':
    'La exportación incluye reglas, destinos y plantillas. Los secretos dedicados, las URLs de webhook, los temas ntfy, las cabeceras sensibles, los chat IDs, los correos y los nombres de Wi-Fi se ocultan; el resto puede contener datos personales.',
  'advanced.export': 'Copiar configuración (JSON)',
  'advanced.exportSuccess':
    'Configuración copiada. Se ocultaron URLs de webhook, temas ntfy, cabeceras sensibles, chat IDs, correos y nombres de Wi-Fi.',
  'advanced.exportError': 'No se pudo exportar.',
  'advanced.clearLogs': 'Borrar registros de envío',
  'advanced.clearLogsSuccess': 'Registros borrados.',
  'advanced.clearLogsError': 'No se pudieron borrar los registros.',
  'advanced.tutorial.title': 'Tutorial',
  'advanced.resetOnboarding': 'Marcar la configuración inicial como pendiente',
  'advanced.unknown': 'desconocido',

  /* About ----------------------------------------------------------------- */
  'about.app.title': 'Open-PhoneBot',
  'about.app.description': 'Eventos de Android enviados a tus propios canales.',
  'about.app.body':
    'Reenvía batería, cargador, Wi-Fi, arranque y notificaciones a Telegram, ntfy, correo o webhook.',
  'about.app.privacy':
    'Todo ocurre en tu teléfono. Sin cuentas, analítica ni servidores del desarrollador.',
  'about.version': 'Versión',
  'about.package': 'Paquete',
  'about.project.title': 'Proyecto',
  'about.project.source': 'Código fuente',
  'about.project.sourceDescription': 'github.com/JozefBarquero/Open-PhoneBot',
  'about.project.issues': 'Incidencias',
  'about.project.issuesDescription': 'Errores y sugerencias',
  'about.project.website': 'Blunnix.com',
  'about.project.websiteDescription': 'Web del autor',
  'about.project.privacy': 'Privacidad',
  'about.project.privacyDescription': 'Qué se lee y qué se envía',
  'about.license.title': 'Licencia',
  'about.license.body':
    'El código es abierto y puedes usarlo, modificarlo y redistribuirlo bajo los términos de la licencia MIT.',
  'about.license.view': 'Ver licencia',
  'about.license.thirdParty': 'Licencias de terceros',
  'about.unknown': 'desconocida',

  /* Battery guide --------------------------------------------------------- */
  'battery.check.title': 'Comprobación',
  'battery.check.description': 'Android no siempre refleja el cambio al instante.',
  'battery.check.battery': 'Optimización de batería',
  'battery.check.excluded': 'Excluida',
  'battery.check.active': 'Activa',
  'battery.check.excludedMessage': 'La app ya está excluida de la optimización de batería.',
  'battery.check.stillOptimized': 'Sigue optimizada. Repite los pasos de arriba.',
  'battery.check.error': 'No se pudo comprobar el estado.',
  'battery.openBattery': 'Abrir ajustes de batería',
  'battery.openApp': 'Abrir ajustes de la app',
  'battery.recheck': 'Ya lo hice, comprobar',
  'battery.note':
    'Aunque hagas todo bien, algunos fabricantes vuelven a limitar la app tras una actualización del sistema. Si dejan de llegar avisos, revisa esta pantalla otra vez.',

  /* OEM guides ------------------------------------------------------------ */
  'oem.xiaomi.vendor': 'Xiaomi / Redmi / POCO (MIUI, HyperOS)',
  'oem.xiaomi.summary': 'MIUI es el sistema que más agresivamente cierra apps en segundo plano.',
  'oem.xiaomi.step1':
    'Ajustes → Aplicaciones → Open-PhoneBot → Ahorro de batería → «Sin restricciones».',
  'oem.xiaomi.step2': 'Ajustes → Aplicaciones → Open-PhoneBot → Autostart → activar.',
  'oem.xiaomi.step3':
    'En Recientes, mantén pulsada la tarjeta de Open-PhoneBot y elige el candado para bloquearla.',
  'oem.samsung.vendor': 'Samsung (One UI)',
  'oem.samsung.summary': 'One UI suspende apps que no usas durante días.',
  'oem.samsung.step1':
    'Ajustes → Batería → Límites de uso en segundo plano → quita Open-PhoneBot de «Apps en suspensión».',
  'oem.samsung.step2': 'Ajustes → Batería → desactiva «Suspender apps en desuso».',
  'oem.samsung.step3': 'Ajustes → Aplicaciones → Open-PhoneBot → Batería → «Sin restricciones».',
  'oem.huawei.vendor': 'Huawei / Honor (EMUI, MagicOS)',
  'oem.huawei.summary': 'EMUI gestiona el arranque por su cuenta.',
  'oem.huawei.step1':
    'Ajustes → Batería → Inicio de aplicaciones → Open-PhoneBot → gestión manual.',
  'oem.huawei.step2':
    'Activa «Inicio automático», «Ejecución secundaria» y «Ejecución en segundo plano».',
  'oem.oppo.vendor': 'OPPO / Realme / OnePlus (ColorOS, OxygenOS)',
  'oem.oppo.summary': 'ColorOS congela apps al salir de pantalla.',
  'oem.oppo.step1':
    'Ajustes → Batería → Uso de batería en segundo plano → Open-PhoneBot → «Permitir».',
  'oem.oppo.step2': 'Ajustes → Aplicaciones → Inicio automático → activar Open-PhoneBot.',
  'oem.vivo.vendor': 'Vivo / iQOO (Funtouch, OriginOS)',
  'oem.vivo.summary': 'Funtouch limita el consumo alto en segundo plano.',
  'oem.vivo.step1':
    'Ajustes → Batería → Consumo de energía en segundo plano → Open-PhoneBot → «Permitir».',
  'oem.vivo.step2': 'Ajustes → Aplicaciones → Autoinicio → activar Open-PhoneBot.',
  'oem.stock.vendor': 'Android estándar',
  'oem.stock.summary': 'Con la exclusión de optimización de batería suele ser suficiente.',
  'oem.stock.step1': 'Ajustes → Aplicaciones → Open-PhoneBot → Batería → «Sin restricciones».',
  'oem.stock.step2': 'Si tu sistema lo permite, desactiva también la suspensión de apps en desuso.',

  /* Dates ----------------------------------------------------------------- */
  'dates.now': 'ahora mismo',
  'dates.minutesAgo': 'hace {count} min',
  'dates.hoursAgo': 'hace {count} h',
  'dates.daysAgo': 'hace {count} d',

  /* Templates ------------------------------------------------------------- */
  'template.message.label': 'Mensaje',
  'template.message.a11y': 'Texto del mensaje',
  'template.characters': '{count} caracteres',
  'template.charactersLimit': '{count} / {limit} caracteres',
  'template.empty': 'El mensaje está vacío.',
  'template.preview': 'Vista previa',
  'template.sampleData': 'Con datos de ejemplo.',
  'template.unknownVariables':
    'Variables desconocidas: {variables}. Se enviarán vacías.',
  'template.malformed': 'Hay llaves mal formadas. Usa el formato {{variable}}.',
  'template.overLimit':
    'Supera el límite del canal ({max} caracteres). Se recortará al enviar.',
  'template.defaultBody': '{{evento}} en {{dispositivo}} a las {{hora}}.',
  'template.variable.evento': 'Evento',
  'template.variable.fecha': 'Fecha',
  'template.variable.hora': 'Hora',
  'template.variable.dispositivo': 'Dispositivo',
  'template.variable.nivel_bateria': 'Nivel de batería',
  'template.variable.cargando': 'Cargando',
  'template.variable.ssid': 'Red Wi-Fi',
  'template.variable.app_name': 'App',
  'template.variable.titulo': 'Título de la notificación',
  'template.variable.mensaje': 'Texto de la notificación',
  'template.example.evento': 'Batería baja',
  'template.example.fecha': '11/12/2026',
  'template.example.hora': '21:05',
  'template.example.dispositivo': 'Pixel 8',
  'template.example.nivel_bateria': '18',
  'template.example.cargando': 'No',
  'template.example.ssid': 'Casa',
  'template.example.app_name': 'WhatsApp',
  'template.example.titulo': 'Ana',
  'template.example.mensaje': '¿Vienes?',

  /* Validation ------------------------------------------------------------ */
  'validation.target.nameRequired': 'Ponle un nombre.',
  'validation.target.nameTooLong': 'El nombre no puede superar los 60 caracteres.',
  'validation.target.chatIdRequired':
    'El chat ID es obligatorio (puede ser un número o @canal).',
  'validation.target.httpsRequired': 'La URL debe empezar por https://.',
  'validation.target.topicRequired': 'El tema es obligatorio.',
  'validation.target.serverRequired': 'El servidor es obligatorio.',
  'validation.target.portRange': 'Puerto entre 1 y 65535.',
  'validation.target.senderInvalid': 'Remitente no válido.',
  'validation.target.recipientRequired': 'Añade al menos un destinatario.',
  'validation.rule.nameRequired': 'Ponle un nombre de al menos 2 caracteres.',
  'validation.rule.nameTooLong': 'El nombre no puede superar los 60 caracteres.',
  'validation.rule.rearmRange': 'Usa un número entre 1 y 30.',
  'validation.rule.batteryFullRange': 'Usa un número entre 50 y 100.',
  'validation.rule.bodyRequired': 'El mensaje no puede estar vacío.',
  'validation.rule.bodyTooLong': 'El mensaje no puede superar los 4000 caracteres.',
  'validation.rule.targetsRequired': 'Elige al menos un destino.',
  'validation.rule.cooldownDigits': 'Usa segundos, sin decimales.',
  'validation.rule.cooldownMax': 'El máximo es un día (86400 s).',
  'validation.rule.quietFormat': 'Formato HH:MM.',
  'validation.rule.ssidRequired': 'Escribe el nombre de la red (SSID).',
  'validation.rule.appsRequired': 'Elige al menos una aplicación.',
  'validation.rule.quietDifferent': 'La hora de fin debe ser distinta de la de inicio.',

  /* Errors ---------------------------------------------------------------- */
  'error.serviceState': 'No se pudo leer el estado del servicio.',
  'error.permissionState': 'No se pudo leer el estado de permisos.',

  /* Accessibility --------------------------------------------------------- */
  'a11y.openSettings': 'Abrir ajustes de {title}',
  'a11y.editRule': 'Editar regla {name}',
  'a11y.editTarget': 'Editar destino {name}',
  'a11y.insertVariable': 'Insertar {label}',
  'a11y.targetChip': '{name}, {type}',
} as const;
