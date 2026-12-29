import type { TranslationCatalog } from '../types';

/**
 * English catalog. The type guarantees that every Spanish key is present and
 * that no extra keys sneak in.
 */
export const en: TranslationCatalog = {
  /* Common ---------------------------------------------------------------- */
  'common.cancel': 'Cancel',
  'common.loadMore': 'Load more',
  'common.settings': 'Settings',
  'common.unknown': 'Unknown',
  'common.destinationDeleted': 'Deleted destination',
  'common.empty': '(empty)',
  'common.noContent': '(no content)',
  'permission.granted': 'Granted',
  'permission.missing': 'Missing',

  /* Navigation ------------------------------------------------------------ */
  'nav.dashboard': 'Dashboard',
  'nav.rules': 'Rules',
  'nav.destinations': 'Destinations',
  'nav.logs': 'Logs',
  'nav.settings': 'Settings',
  'nav.newRule': 'New rule',
  'nav.editRule': 'Edit rule',
  'nav.newDestination': 'New destination',
  'nav.destination': 'Destination',
  'nav.logDetail': 'Delivery details',
  'nav.batteryGuide': 'Battery by manufacturer',
  'nav.privacy': 'Privacy',
  'nav.advanced': 'Advanced',
  'nav.about': 'About',
  'nav.language': 'Language',

  /* Root ------------------------------------------------------------------ */
  'root.loading': 'Reading configuration…',
  'root.errorTitle': 'Could not read the configuration',
  'root.errorBody': 'The native module did not respond.',
  'root.retry': 'Retry',

  /* Onboarding ------------------------------------------------------------ */
  'onboarding.step': 'Step {step} of {total}',
  'onboarding.language.title': 'Language',
  'onboarding.language.description':
    'Choose the app language. You can change it later in Settings.',
  'onboarding.welcome.title': 'Your phone, notifying you wherever you want',
  'onboarding.welcome.description':
    'Open-PhoneBot watches device events and sends them to Telegram, ntfy, email or a webhook. Everything happens on your phone.',
  'onboarding.welcome.start': 'Get started',
  'onboarding.highlight.battery.title': 'Battery and charger',
  'onboarding.highlight.battery.body':
    'Get notified when the battery drops below 15% or 30%, when you plug in the charger, or when it reaches 100%.',
  'onboarding.highlight.wifi.title': 'Wi-Fi and boot',
  'onboarding.highlight.wifi.body':
    'Detects when you join or leave a specific network and when the phone restarts.',
  'onboarding.highlight.notifications.title': 'Notifications from an app',
  'onboarding.highlight.notifications.body':
    'Forward notifications from the apps you choose, without reading SMS or calls.',

  'onboarding.permissions.title': 'Grant only the permissions you need',
  'onboarding.permissions.description':
    'None are required to explore the app, but without them no notification will arrive.',
  'onboarding.permissions.continue': 'Continue',
  'onboarding.permission.notifications.title': 'Notifications',
  'onboarding.permission.notifications.description': 'Shows the service status in the bar.',
  'onboarding.permission.listener.title': 'Notification access',
  'onboarding.permission.listener.description':
    'Only if you want to forward notifications from other apps.',
  'onboarding.permission.battery.title': 'Battery optimization',
  'onboarding.permission.battery.description': 'Prevents Android from sleeping the process.',
  'onboarding.permission.battery.granted': 'Excluded',
  'onboarding.permission.battery.missing': 'Optimized',
  'onboarding.permission.wifi.title': 'Nearby Wi-Fi',
  'onboarding.permission.wifi.description': 'Required to read the network name.',
  'onboarding.permission.manual.title': 'If you installed the app manually',
  'onboarding.permission.manual.body':
    'Android 13 and later block notification access for manually installed apps. Go to Settings → Apps → Open-PhoneBot → ⋮ menu → "Allow restricted settings", then enable access.',

  'onboarding.firstTarget.title': 'Choose where to receive notifications',
  'onboarding.firstTarget.description':
    'You can start with Telegram, which is the quickest, or with ntfy, email or a webhook.',
  'onboarding.firstTarget.existing': 'You already have:',
  'onboarding.firstTarget.create': 'Create destination',
  'onboarding.firstTarget.notNow': 'Not now',
  'onboarding.firstTarget.telegramHelp':
    'On Telegram: create a bot with @BotFather, copy the token and send it a message to get your chat ID. You can also use @userinfobot.',

  'onboarding.checklist.title': 'Everything is ready for a final check',
  'onboarding.checklist.description':
    'This is what is missing. You can finish now and complete it from the dashboard.',
  'onboarding.checklist.finish': 'Finish',
  'onboarding.checklist.reviewPermissions': 'Review permissions',
  'onboarding.checklist.notifications': 'Notifications',
  'onboarding.checklist.listener': 'Notification access',
  'onboarding.checklist.battery': 'Battery not optimized',
  'onboarding.checklist.target': 'At least one destination',
  'onboarding.checklist.rule': 'At least one rule',
  'onboarding.checklist.required': 'Required',
  'onboarding.checklist.optional': 'Optional',
  'onboarding.checklist.allDone':
    'Nothing required is missing. The service will start with the first enabled rule.',
  'onboarding.checklist.missingOne': '{count} required item is missing.',
  'onboarding.checklist.missingOther': '{count} required items are missing.',
  'onboarding.checklist.service': 'Current service status: {state}.',
  'onboarding.checklist.serviceRunning': 'running',
  'onboarding.checklist.serviceStopped': 'stopped',

  /* Dashboard ------------------------------------------------------------- */
  'dashboard.title': 'Dashboard',
  'dashboard.subtitle': 'Bot status on this device.',
  'dashboard.service.title': 'Monitoring service',
  'dashboard.service.description':
    'Native process that watches device events and delivers notifications.',
  'dashboard.service.refresh': 'Refresh status',
  'dashboard.service.status': 'Status',
  'dashboard.service.running': 'Running',
  'dashboard.service.stopped': 'Stopped',
  'dashboard.service.manufacturer': 'Manufacturer',
  'dashboard.service.unknown': 'Unknown',
  'dashboard.service.activeRules': 'active rules',
  'dashboard.service.activeTargets': 'active destinations',
  'dashboard.service.start': 'Start service',
  'dashboard.service.stop': 'Stop service',
  'dashboard.service.startError': 'Could not change the service.',
  'dashboard.service.settingsError': 'Could not open the system setting on this device.',
  'dashboard.permissions.title': 'Android permissions',
  'dashboard.permissions.description':
    'Without these accesses the bot cannot read events or warn you when something fails.',
  'dashboard.permission.notifications.title': 'Notifications',
  'dashboard.permission.notifications.description':
    'Required to show the service status in the bar.',
  'dashboard.permission.listener.title': 'Notification access',
  'dashboard.permission.listener.description':
    'Allows forwarding notifications from the apps you choose.',
  'dashboard.permission.battery.title': 'Battery optimization',
  'dashboard.permission.battery.description':
    'Without an exclusion, Android may sleep the process and miss events.',
  'dashboard.permission.battery.granted': 'Excluded',
  'dashboard.permission.battery.missing': 'Optimized',
  'dashboard.permission.wifi.title': 'Nearby Wi-Fi',
  'dashboard.permission.wifi.description':
    'Required to read the name of the network you are connected to.',
  'dashboard.logs.title': 'Latest deliveries',
  'dashboard.logs.description': 'The three most recent attempts.',
  'dashboard.logs.viewAll': 'View all',
  'dashboard.logs.emptyTitle': 'No deliveries yet',
  'dashboard.logs.emptyDescription':
    'When a rule runs, you will see the result of each delivery here.',
  'dashboard.start.title': 'Get started',
  'dashboard.start.description': 'A rule combines an event with a message and a destination.',
  'dashboard.start.newRule': 'New rule',
  'dashboard.start.newTarget': 'New destination',

  /* Rules list ------------------------------------------------------------ */
  'rules.title': 'Rules',
  'rules.emptyHeader': 'None yet',
  'rules.countOne': '{count} rule',
  'rules.countOther': '{count} rules',
  'rules.new': 'New',
  'rules.emptyTitle': 'No rules yet',
  'rules.emptyDescription':
    'Each rule combines a device event with a template and one or more destinations.',
  'rules.toggleError': 'Could not change the rule.',
  'rules.card.targetsOne': '{count} destination',
  'rules.card.targetsOther': '{count} destinations',
  'rules.card.lastDelivery': 'Last delivery {relative}',
  'rules.card.neverRun': 'Never run',

  /* Rule form ------------------------------------------------------------- */
  'rules.form.name.title': 'Name',
  'rules.form.name.description': 'Only for you, it is not sent.',
  'rules.form.name.label': 'Rule name',
  'rules.form.enabled': 'Rule enabled',
  'rules.form.trigger.title': 'What triggers it',
  'rules.form.trigger.description': 'Choose the device event.',
  'rules.form.conditions.title': 'Conditions',
  'rules.form.message.title': 'Message',
  'rules.form.message.description': 'Template with variables in braces.',
  'rules.form.targets.title': 'Destinations',
  'rules.form.targets.description': 'You can send to several at once.',
  'rules.form.frequency.title': 'Frequency',
  'rules.form.frequency.description': 'Avoid bursts of messages.',
  'rules.form.cooldown.label': 'Minimum wait between deliveries (seconds)',
  'rules.form.cooldown.helper': '0 disables the wait. One day is 86400 s.',
  'rules.form.quiet': 'Silence at night',
  'rules.form.quietFrom': 'From',
  'rules.form.quietTo': 'To',
  'rules.form.saveChanges': 'Save changes',
  'rules.form.create': 'Create rule',
  'rules.form.saveError': 'Could not save the rule.',
  'rules.form.footnote':
    'If you enable the rule, the monitoring service starts automatically.',
  'rules.form.notFoundTitle': 'Rule not found',
  'rules.form.notFoundDescription':
    'It may have been deleted from another device or the link may be wrong.',

  /* Trigger fields -------------------------------------------------------- */
  'rules.trigger.rearmUp.label': 'Rearm (points above)',
  'rules.trigger.rearmUp.helper':
    'Avoids repeated alerts: the rule re-arms when the level rises by this margin.',
  'rules.trigger.batteryLevel.label': 'Battery level (%)',
  'rules.trigger.batteryLevel.helper': 'Usually 100.',
  'rules.trigger.rearmDown.label': 'Rearm (points below)',
  'rules.trigger.rearmDown.helper':
    'The rule re-arms when the battery drops by this margin.',
  'rules.trigger.ssid.label': 'Network name (SSID)',
  'rules.trigger.ssid.helper': 'Exactly as it appears in Wi-Fi settings, without quotes.',
  'rules.trigger.matchCase.label': 'Match case',
  'rules.trigger.matchCase.helper': 'Off by default: "Home" and "home" count the same.',
  'rules.trigger.wifiNote':
    'Android may hide the SSID if you do not grant the nearby Wi-Fi permission.',
  'rules.trigger.excludeOngoing.label': 'Ignore persistent notifications',
  'rules.trigger.excludeOngoing.helper': 'Music, downloads and other pinned notifications.',
  'rules.trigger.titleContains.label': 'Title contains (optional)',
  'rules.trigger.textContains.label': 'Text contains (optional)',
  'rules.trigger.bootNote': 'A notification will be sent every time the phone finishes booting.',
  'rules.trigger.noConfig': 'There are no additional settings for this event.',

  /* App selector ---------------------------------------------------------- */
  'rules.apps.loading': 'Reading applications…',
  'rules.apps.loadError': 'Could not read the app list.',
  'rules.apps.noneSelected': 'No app selected.',
  'rules.apps.search': 'Search app',
  'rules.apps.noMatches': 'No matches.',

  /* Target selector ------------------------------------------------------- */
  'rules.targets.empty': 'There are no destinations yet. Create one to send the notification.',
  'rules.targets.create': 'Create destination',
  'rules.targets.allDisabled': 'All destinations are disabled.',
  'rules.targets.add': 'Add destination',

  /* Targets list ---------------------------------------------------------- */
  'targets.title': 'Destinations',
  'targets.emptyHeader': 'None yet',
  'targets.countOne': '{count} channel',
  'targets.countOther': '{count} channels',
  'targets.new': 'New',
  'targets.emptyTitle': 'No destinations configured',
  'targets.emptyDescription':
    'Add a Telegram bot, an ntfy topic, an SMTP account or a webhook to receive notifications.',
  'targets.toggleError': 'Could not change the destination.',
  'targets.card.configured': 'Configured',
  'targets.card.missingSecret': 'Missing {secret}',
  'targets.card.password': 'password',
  'targets.card.token': 'token',

  /* Target form ----------------------------------------------------------- */
  'targets.form.type.title': 'Destination type',
  'targets.form.type.description': 'You can change it; the configuration is kept.',
  'targets.form.details.title': 'Details',
  'targets.form.name.label': 'Name',
  'targets.form.enabled': 'Destination enabled',
  'targets.form.telegram.title': 'Telegram',
  'targets.form.chatId.label': 'Chat ID',
  'targets.form.chatId.helper':
    'Your numeric ID or @channel. Send the bot a message first so it can reply.',
  'targets.form.format.label': 'Format',
  'targets.form.format.plain': 'Plain text',
  'targets.form.format.html': 'HTML',
  'targets.form.ntfy.title': 'ntfy',
  'targets.form.server.label': 'Server',
  'targets.form.ntfy.server.helper': 'https://ntfy.sh or your own server.',
  'targets.form.topic.label': 'Topic',
  'targets.form.topic.helper': 'The name of the channel you subscribe to.',
  'targets.form.priority.label': 'Priority (1-5)',
  'targets.form.priority.helper': '3 is normal; 5 is urgent.',
  'targets.form.tags.label': 'Tags (comma-separated)',
  'targets.form.tags.helper': 'For example: battery, phone',
  'targets.form.smtp.title': 'SMTP email',
  'targets.form.smtp.host.placeholder': 'smtp.yourserver.com',
  'targets.form.port.label': 'Port',
  'targets.form.port.helper': '587 with STARTTLS, 465 with SSL.',
  'targets.form.security.label': 'Security',
  'targets.form.username.label': 'Username',
  'targets.form.from.label': 'Sender',
  'targets.form.to.label': 'Recipients',
  'targets.form.to.helper': 'Separate several addresses with commas.',
  'targets.form.subject.label': 'Subject',
  'targets.form.subject.helper': 'Supports variables, for example {{evento}}.',
  'targets.form.webhook.title': 'Webhook',
  'targets.form.url.label': 'URL',
  'targets.form.bodyFormat.label': 'Body format',
  'targets.form.bodyFormat.text': 'Text',
  'targets.form.method.label': 'Method',
  'targets.form.contentType.label': 'Content-Type',
  'targets.form.headers.label': 'Headers (one per line)',
  'targets.form.headers.helper': 'Format: Key: value. Do not put credentials here.',
  'targets.form.bodyTemplate.label': 'Body template (optional)',
  'targets.form.bodyTemplate.helper':
    'If left empty, the rendered message is sent as-is.',
  'targets.form.credential.title': 'Credential',
  'targets.form.credential.description':
    'Stored encrypted on the device and never shown again.',
  'targets.form.credential.existing':
    'A credential is already stored. Leave it empty to keep it.',
  'targets.form.credential.required': 'Required for this channel.',
  'targets.form.credential.optional': 'Optional for this channel.',
  'targets.form.saveChanges': 'Save changes',
  'targets.form.create': 'Create destination',
  'targets.form.sendTest': 'Send test',
  'targets.form.saveFirst': 'Save the destination first to send a test.',
  'targets.form.saveError': 'Could not save the destination.',
  'targets.form.testSuccess': 'Test sent successfully ({latency} ms).',
  'targets.form.testFailure': 'Failed: {error}',
  'targets.form.testError': 'Could not test the destination.',
  'targets.form.unknownError': 'unknown error',
  'targets.form.notFoundTitle': 'Destination not found',
  'targets.form.notFoundDescription':
    'It may have been deleted. Go back to the list and create a new one.',

  /* Secret labels --------------------------------------------------------- */
  'targets.secret.smtpPassword': 'SMTP password',
  'targets.secret.authorization': 'Authorization header (optional)',
  'targets.secret.ntfyToken': 'Access token (optional)',
  'targets.secret.botToken': 'Bot token',

  /* Target types ---------------------------------------------------------- */
  'targetType.telegram.label': 'Telegram',
  'targetType.telegram.description': 'A bot and a chat. The quickest to set up.',
  'targetType.ntfy.label': 'ntfy',
  'targetType.ntfy.description': 'ntfy server, self-hosted or ntfy.sh.',
  'targetType.smtp.label': 'Email (SMTP)',
  'targetType.smtp.description': 'Email over STARTTLS or SSL.',
  'targetType.webhook.label': 'Webhook',
  'targetType.webhook.description': 'Any HTTP URL, with Discord and Slack presets.',

  /* Triggers -------------------------------------------------------------- */
  'trigger.battery_low.label': 'Battery low',
  'trigger.battery_low.description': 'When the battery level falls below the threshold.',
  'trigger.battery_full.label': 'Battery full',
  'trigger.battery_full.description': 'When the battery reaches 100%.',
  'trigger.charger_connected.label': 'Charger connected',
  'trigger.charger_connected.description': 'When the charger is plugged in.',
  'trigger.charger_disconnected.label': 'Charger disconnected',
  'trigger.charger_disconnected.description': 'When the charger is unplugged.',
  'trigger.wifi_connected.label': 'Wi-Fi connected',
  'trigger.wifi_connected.description': 'When connected to a specific network.',
  'trigger.wifi_disconnected.label': 'Wi-Fi disconnected',
  'trigger.wifi_disconnected.description': 'When a specific network is lost.',
  'trigger.notification.label': 'App notification',
  'trigger.notification.description': 'When an app you choose shows a notification.',
  'trigger.boot.label': 'Device reboot',
  'trigger.boot.description': 'When the phone finishes booting.',

  /* Status ---------------------------------------------------------------- */
  'status.pending': 'Queued',
  'status.sending': 'Sending',
  'status.sent': 'Delivered',
  'status.failed': 'Retrying',
  'status.dead': 'Failed',
  'status.ok': 'Active',
  'status.warning': 'Pending',
  'status.error': 'Error',
  'status.disabled': 'Disabled',

  /* Logs ------------------------------------------------------------------ */
  'logs.title': 'Logs',
  'logs.subtitle': 'Result of each delivery attempt.',
  'logs.clear': 'Clear',
  'logs.filter.all': 'All',
  'logs.filter.sent': 'Delivered',
  'logs.filter.failed': 'Retrying',
  'logs.filter.dead': 'Failed',
  'logs.filter.pending': 'Queued',
  'logs.clearConfirm': 'Clear all logs? This cannot be undone.',
  'logs.emptyTitle': 'No logs',
  'logs.emptyDescription':
    'Every delivery attempt will appear here with its status, HTTP code and latency.',
  'logs.error': 'Could not read the log.',
  'logs.loadMoreError': 'Could not load more logs.',
  'logs.detail.title': 'Result',
  'logs.detail.status': 'Status',
  'logs.detail.target': 'Destination',
  'logs.detail.event': 'Event',
  'logs.detail.date': 'Date',
  'logs.detail.attempts': 'Attempts',
  'logs.detail.http': 'HTTP',
  'logs.detail.latency': 'Latency',
  'logs.detail.message': 'Sent message',
  'logs.detail.messageDescription': 'First 200 characters, with secrets hidden.',
  'logs.detail.error': 'Error',
  'logs.detail.retry': 'Retry delivery',
  'logs.detail.copy': 'Copy details',
  'logs.detail.copySuccess': 'Details copied to the clipboard.',
  'logs.detail.missingId': 'The log identifier is missing.',
  'logs.detail.notFound': 'The log no longer exists.',
  'logs.detail.notAvailable': 'Log unavailable.',
  'logs.detail.readError': 'Could not read the log.',
  'logs.detail.retrySuccess': 'Retry delivered successfully ({latency} ms).',
  'logs.detail.retryFailure': 'The retry failed: {error}',
  'logs.detail.retryError': 'Could not retry the delivery.',
  'logs.detail.unknownError': 'unknown error',
  'logs.copy.status': 'Status: {status}',
  'logs.copy.event': 'Event: {event}',
  'logs.copy.target': 'Destination: {target}',
  'logs.copy.date': 'Date: {date}',
  'logs.copy.attempts': 'Attempts: {attempts}',
  'logs.copy.http': 'HTTP: {http}',
  'logs.copy.latency': 'Latency: {latency} ms',
  'logs.copy.code': 'Code: {code}',
  'logs.copy.error': 'Error: {error}',

  /* Settings -------------------------------------------------------------- */
  'settings.status.title': 'Status',
  'settings.status.description': 'Service and app summary.',
  'settings.status.monitoring': 'Monitoring',
  'settings.status.running': 'Running',
  'settings.status.stopped': 'Stopped',
  'settings.status.manufacturer': 'Manufacturer',
  'settings.status.unknown': 'Unknown',
  'settings.status.version': 'Version',
  'settings.device.title': 'Device settings',
  'settings.device.battery.title': 'Battery by manufacturer',
  'settings.device.battery.description': 'Concrete steps so Android does not close the app.',
  'settings.device.privacy.description': 'What is read, what is sent and what never leaves the phone.',
  'settings.device.about.title': 'About',
  'settings.device.about.description': 'Version, source code and license.',
  'settings.device.advanced.title': 'Advanced',
  'settings.device.advanced.description':
    'Export configuration, clear logs and restart the tutorial.',
  'settings.device.language.title': 'Language',
  'settings.device.repeat.title': 'Repeat initial setup',
  'settings.device.repeat.description': 'Show the permissions assistant again.',
  'settings.privacy.title': 'Privacy',
  'settings.privacy.policy': 'Privacy policy',
  'settings.privacy.screenCapture.title': 'Prevent screenshots',
  'settings.privacy.screenCapture.description':
    'Hides the app in screenshots and recordings. Turn it off if you need to capture the content.',
  'settings.footer':
    'Open-PhoneBot does not read SMS or log calls. Notifications travel only to the destinations you configure.',

  /* Language screen ------------------------------------------------------- */
  'language.title': 'Language',
  'language.description':
    'Choose the interface language. "Automatic" follows the system language and uses English if it is not available.',
  'language.system': 'Automatic (system)',
  'language.systemDescription':
    'Uses the device language. If it is not Spanish or English, uses English.',
  'language.contribute': 'Want to translate the app?',
  'language.contributeDescription': 'See the guide to add a new language.',
  'language.openGuide': 'Open guide',
  'language.current': 'Current language: {language}',

  /* Privacy --------------------------------------------------------------- */
  'privacy.read.title': 'What the app reads',
  'privacy.read.body':
    'Only the events you enable: battery level, charger connection, Wi-Fi network name, phone boot and notifications from the apps you choose (Android delivers every notification to the service and the app immediately discards unselected apps). You can disable each rule separately.',
  'privacy.notRead.title': 'What it never reads',
  'privacy.notRead.body':
    'It does not read SMS, does not access the call log, does not use the accessibility service and does not enumerate every installed app. The app selector only sees apps with a launcher icon.',
  'privacy.data.title': 'Where the data travels',
  'privacy.data.body':
    'Only to the destinations you configure: your Telegram bot, your ntfy server, your SMTP account or your webhook URL. There are no Open-PhoneBot servers in between, and the app requires HTTPS for ntfy and webhooks.',
  'privacy.credentials.title': 'How credentials are stored',
  'privacy.credentials.body':
    'Tokens and passwords are stored encrypted with the Android Keystore and are never sent back to the interface. Messages and destination configuration are also stored encrypted. Export hides secrets, webhook URLs, chat IDs, email addresses and Wi-Fi names.',
  'privacy.logs.title': 'Logs',
  'privacy.logs.body':
    'Each delivery stores the full message encrypted so it can be retried, plus a 200-character preview with secrets hidden. You can clear the history from Advanced.',
  'privacy.footer':
    'This app is distributed as open source. You can audit exactly what is sent in the project repository.',
  'privacy.source': 'View source code',
  'privacy.issue': 'Open an issue',

  /* Advanced -------------------------------------------------------------- */
  'advanced.diagnostics.title': 'Diagnostics',
  'advanced.package': 'Package',
  'advanced.version': 'Version',
  'advanced.data.title': 'Data',
  'advanced.data.description':
    'The export includes rules, destinations and templates. Dedicated secrets, webhook URLs, ntfy topics, sensitive headers, chat IDs, email addresses and Wi-Fi names are hidden; the rest may contain personal data.',
  'advanced.export': 'Copy configuration (JSON)',
  'advanced.exportSuccess':
    'Configuration copied. Webhook URLs, ntfy topics, sensitive headers, chat IDs, email addresses and Wi-Fi names were hidden.',
  'advanced.exportError': 'Could not export.',
  'advanced.clearLogs': 'Clear delivery logs',
  'advanced.clearLogsSuccess': 'Logs cleared.',
  'advanced.clearLogsError': 'Could not clear the logs.',
  'advanced.tutorial.title': 'Tutorial',
  'advanced.resetOnboarding': 'Mark initial setup as pending',
  'advanced.unknown': 'unknown',

  /* About ----------------------------------------------------------------- */
  'about.app.title': 'Open-PhoneBot',
  'about.app.description': 'Android events sent to your own channels.',
  'about.app.body':
    'Forwards battery, charger, Wi-Fi, boot and notifications to Telegram, ntfy, email or a webhook.',
  'about.app.privacy':
    'Everything happens on your phone. No accounts, analytics or developer servers.',
  'about.version': 'Version',
  'about.package': 'Package',
  'about.project.title': 'Project',
  'about.project.source': 'Source code',
  'about.project.sourceDescription': 'github.com/JozefBarquero/Open-PhoneBot',
  'about.project.issues': 'Issues',
  'about.project.issuesDescription': 'Bugs and suggestions',
  'about.project.website': 'Blunnix.com',
  'about.project.websiteDescription': 'Author website',
  'about.project.privacy': 'Privacy',
  'about.project.privacyDescription': 'What is read and what is sent',
  'about.license.title': 'License',
  'about.license.body':
    'The code is open and you can use, modify and redistribute it under the terms of the MIT license.',
  'about.license.view': 'View license',
  'about.license.thirdParty': 'Third-party licenses',
  'about.unknown': 'unknown',

  /* Battery guide --------------------------------------------------------- */
  'battery.check.title': 'Check',
  'battery.check.description': 'Android does not always reflect the change instantly.',
  'battery.check.battery': 'Battery optimization',
  'battery.check.excluded': 'Excluded',
  'battery.check.active': 'Active',
  'battery.check.excludedMessage': 'The app is already excluded from battery optimization.',
  'battery.check.stillOptimized': 'Still optimized. Repeat the steps above.',
  'battery.check.error': 'Could not check the status.',
  'battery.openBattery': 'Open battery settings',
  'battery.openApp': 'Open app settings',
  'battery.recheck': 'I did it, check again',
  'battery.note':
    'Even if you do everything right, some manufacturers restrict the app again after a system update. If notifications stop arriving, check this screen again.',

  /* OEM guides ------------------------------------------------------------ */
  'oem.xiaomi.vendor': 'Xiaomi / Redmi / POCO (MIUI, HyperOS)',
  'oem.xiaomi.summary': 'MIUI is the system that most aggressively closes background apps.',
  'oem.xiaomi.step1':
    'Settings → Apps → Open-PhoneBot → Battery saver → "No restrictions".',
  'oem.xiaomi.step2': 'Settings → Apps → Open-PhoneBot → Autostart → enable.',
  'oem.xiaomi.step3':
    'In Recents, long-press the Open-PhoneBot card and choose the lock to pin it.',
  'oem.samsung.vendor': 'Samsung (One UI)',
  'oem.samsung.summary': 'One UI suspends apps you have not used for days.',
  'oem.samsung.step1':
    'Settings → Battery → Background usage limits → remove Open-PhoneBot from "Sleeping apps".',
  'oem.samsung.step2': 'Settings → Battery → disable "Suspend unused apps".',
  'oem.samsung.step3': 'Settings → Apps → Open-PhoneBot → Battery → "Unrestricted".',
  'oem.huawei.vendor': 'Huawei / Honor (EMUI, MagicOS)',
  'oem.huawei.summary': 'EMUI manages startup on its own.',
  'oem.huawei.step1':
    'Settings → Battery → App launch → Open-PhoneBot → manual management.',
  'oem.huawei.step2':
    'Enable "Auto-launch", "Secondary launch" and "Run in background".',
  'oem.oppo.vendor': 'OPPO / Realme / OnePlus (ColorOS, OxygenOS)',
  'oem.oppo.summary': 'ColorOS freezes apps when you leave the screen.',
  'oem.oppo.step1':
    'Settings → Battery → Background battery usage → Open-PhoneBot → "Allow".',
  'oem.oppo.step2': 'Settings → Apps → Auto-start → enable Open-PhoneBot.',
  'oem.vivo.vendor': 'Vivo / iQOO (Funtouch, OriginOS)',
  'oem.vivo.summary': 'Funtouch limits high background power consumption.',
  'oem.vivo.step1':
    'Settings → Battery → Background power consumption → Open-PhoneBot → "Allow".',
  'oem.vivo.step2': 'Settings → Apps → Autostart → enable Open-PhoneBot.',
  'oem.stock.vendor': 'Standard Android',
  'oem.stock.summary': 'The battery optimization exclusion is usually enough.',
  'oem.stock.step1': 'Settings → Apps → Open-PhoneBot → Battery → "Unrestricted".',
  'oem.stock.step2': 'If your system allows it, also disable suspending unused apps.',

  /* Dates ----------------------------------------------------------------- */
  'dates.now': 'just now',
  'dates.minutesAgo': '{count} min ago',
  'dates.hoursAgo': '{count} h ago',
  'dates.daysAgo': '{count} d ago',

  /* Templates ------------------------------------------------------------- */
  'template.message.label': 'Message',
  'template.message.a11y': 'Message text',
  'template.characters': '{count} characters',
  'template.charactersLimit': '{count} / {limit} characters',
  'template.empty': 'The message is empty.',
  'template.preview': 'Preview',
  'template.sampleData': 'With sample data.',
  'template.unknownVariables': 'Unknown variables: {variables}. They will be sent empty.',
  'template.malformed': 'There are malformed braces. Use the {{variable}} format.',
  'template.overLimit':
    'Exceeds the channel limit ({max} characters). It will be truncated when sent.',
  'template.defaultBody': '{{evento}} on {{dispositivo}} at {{hora}}.',
  'template.variable.evento': 'Event',
  'template.variable.fecha': 'Date',
  'template.variable.hora': 'Time',
  'template.variable.dispositivo': 'Device',
  'template.variable.nivel_bateria': 'Battery level',
  'template.variable.cargando': 'Charging',
  'template.variable.ssid': 'Wi-Fi network',
  'template.variable.app_name': 'App',
  'template.variable.titulo': 'Notification title',
  'template.variable.mensaje': 'Notification text',
  'template.example.evento': 'Battery low',
  'template.example.fecha': '12/11/2026',
  'template.example.hora': '9:05 PM',
  'template.example.dispositivo': 'Pixel 8',
  'template.example.nivel_bateria': '18',
  'template.example.cargando': 'No',
  'template.example.ssid': 'Home',
  'template.example.app_name': 'WhatsApp',
  'template.example.titulo': 'Ana',
  'template.example.mensaje': 'Are you coming?',

  /* Validation ------------------------------------------------------------ */
  'validation.target.nameRequired': 'Give it a name.',
  'validation.target.nameTooLong': 'The name cannot exceed 60 characters.',
  'validation.target.chatIdRequired':
    'The chat ID is required (it can be a number or @channel).',
  'validation.target.httpsRequired': 'The URL must start with https://.',
  'validation.target.topicRequired': 'The topic is required.',
  'validation.target.serverRequired': 'The server is required.',
  'validation.target.portRange': 'Port between 1 and 65535.',
  'validation.target.senderInvalid': 'Invalid sender.',
  'validation.target.recipientRequired': 'Add at least one recipient.',
  'validation.rule.nameRequired': 'Give it a name of at least 2 characters.',
  'validation.rule.nameTooLong': 'The name cannot exceed 60 characters.',
  'validation.rule.rearmRange': 'Use a number between 1 and 30.',
  'validation.rule.batteryFullRange': 'Use a number between 50 and 100.',
  'validation.rule.bodyRequired': 'The message cannot be empty.',
  'validation.rule.bodyTooLong': 'The message cannot exceed 4000 characters.',
  'validation.rule.targetsRequired': 'Choose at least one destination.',
  'validation.rule.cooldownDigits': 'Use seconds, without decimals.',
  'validation.rule.cooldownMax': 'The maximum is one day (86400 s).',
  'validation.rule.quietFormat': 'HH:MM format.',
  'validation.rule.ssidRequired': 'Enter the network name (SSID).',
  'validation.rule.appsRequired': 'Choose at least one application.',
  'validation.rule.quietDifferent': 'The end time must differ from the start time.',

  /* Errors ---------------------------------------------------------------- */
  'error.serviceState': 'Could not read the service status.',
  'error.permissionState': 'Could not read the permission status.',

  /* Accessibility --------------------------------------------------------- */
  'a11y.openSettings': 'Open settings for {title}',
  'a11y.editRule': 'Edit rule {name}',
  'a11y.editTarget': 'Edit destination {name}',
  'a11y.insertVariable': 'Insert {label}',
  'a11y.targetChip': '{name}, {type}',
};
