# Traducciones

Open-PhoneBot usa un catálogo propio, sin librería de i18n en tiempo de ejecución. Cada idioma es un archivo TypeScript con claves planas y el español es la fuente de verdad.

```
src/i18n/
  locales/es.ts       # catálogo canónico
  locales/en.ts       # inglés, tipado contra es.ts
  languages.ts        # idiomas disponibles
  translate.ts        # interpolación y fallback
  useTranslation.ts   # hook de React
```

## Cómo añadir un idioma

1. Copia `src/i18n/locales/es.ts` a `src/i18n/locales/<código>.ts`, por ejemplo `fr.ts`.
2. Traduce **solo los valores**. No cambies las claves, los placeholders `{...}` ni las claves de las variables de plantilla (`{{evento}}`, `{{ssid}}`…).
3. Añade el idioma a `src/i18n/types.ts`:

   ```ts
   export type Language = 'es' | 'en' | 'fr';
   ```

4. Regístralo en `src/i18n/languages.ts`:

   ```ts
   import { fr } from './locales/fr';

   export const SUPPORTED_LANGUAGES = [
     { code: 'es', nativeName: 'Español', catalog: es },
     { code: 'en', nativeName: 'English', catalog: en },
     { code: 'fr', nativeName: 'Français', catalog: fr },
   ];
   ```

5. Ejecuta:

   ```bash
   npm run typecheck
   npm test
   ```

6. Abre un pull request con el título `i18n: add <language>`.

TypeScript comprobará que no falta ninguna clave y el test de catálogos comprobará que no sobran claves, que no hay traducciones vacías y que los placeholders coinciden con el español.

## Reglas de estilo

- Traduce la interfaz, no los nombres propios: `Telegram`, `ntfy`, `SMTP`, `Webhook`, `Open-PhoneBot`.
- «Destino» se traduce como «destination» en inglés; «regla» como «rule»; «registro» como «log».
- Usa un tono directo y cercano, sin mayúsculas innecesarias.
- Conserva el formato de los placeholders: `{count}`, `{step}`, `{total}`.
- Los plurales usan claves separadas `...One` / `...Other`.
- No traduzcas las claves de las variables de plantilla (`evento`, `fecha`, `ssid`…). Son parte del contrato con el renderizador nativo.

## Textos nativos

La notificación del servicio, los nombres de eventos y los errores de los canales se generan en Kotlin, sin acceso a los catálogos de JavaScript. Viven en:

```
modules/phonebot-core/android/src/main/java/com/blunnix/phonebot/util/NativeStrings.kt
```

Cada texto es una entrada del enum `NativeText` con sus traducciones:

```kotlin
STATUS_PAUSED("es" to "En pausa", "en" to "Paused"),
```

La app envía el idioma resuelto con `PhoneBot.setLanguage(...)`; el módulo lo guarda y actualiza la notificación del servicio. Para añadir un idioma nativo, añade su código a cada entrada del enum:

```kotlin
STATUS_PAUSED("es" to "En pausa", "en" to "Paused", "fr" to "En pause"),
```

`NativeStrings.get` usa el idioma solicitado y cae a inglés, luego a español, si falta una traducción. El test `NativeStringsTest` comprueba que todos los textos tienen español e inglés y que los placeholders `{0}` coinciden.

Si añades un idioma nativo, amplía también `NativeLanguage` en `modules/phonebot-core/src/PhoneBotCore.types.ts`.
