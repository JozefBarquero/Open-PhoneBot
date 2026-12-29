# Translations

Open-PhoneBot uses its own catalog, with no runtime i18n library. Each language is a TypeScript file with flat keys, and Spanish is the source of truth.

```
src/i18n/
  locales/es.ts       # canonical catalog
  locales/en.ts       # English, typed against es.ts
  types.ts            # language and catalog types
  languages.ts        # available languages
  translate.ts        # interpolation and fallback
  device.ts           # detects the system language
  useTranslation.ts   # React hook
```

## How to add a language

1. Copy `src/i18n/locales/es.ts` to `src/i18n/locales/<code>.ts`, for example `fr.ts`.
2. Translate **only the values**. Do not change the keys, `{...}` placeholders or template variable keys (`{{evento}}`, `{{ssid}}`…).
3. Add the language to `src/i18n/types.ts`:

   ```ts
   export type Language = 'es' | 'en' | 'fr';
   ```

4. Register it in `src/i18n/languages.ts`:

   ```ts
   import { fr } from './locales/fr';

   export const SUPPORTED_LANGUAGES = [
     { code: 'es', nativeName: 'Español', catalog: es },
     { code: 'en', nativeName: 'English', catalog: en },
     { code: 'fr', nativeName: 'Français', catalog: fr },
   ];
   ```

5. Run:

   ```bash
   npm run typecheck
   npm test
   ```

6. Open a pull request titled `i18n: add <language>`.

TypeScript checks that no key is missing, and the catalog test checks that no keys are extra, no translations are empty and placeholders match Spanish.

## Style rules

- Translate the UI, not proper names: `Telegram`, `ntfy`, `SMTP`, `Webhook`, `Open-PhoneBot`.
- "Destino" is translated as "destination", "regla" as "rule", "registro" as "log".
- Use a direct, friendly tone without unnecessary capitalization.
- Keep placeholder formatting: `{count}`, `{step}`, `{total}`.
- Plurals use separate `...One` / `...Other` keys.
- Do not translate template variable keys (`evento`, `fecha`, `ssid`…). They are part of the contract with the native renderer.

## Native strings

The service notification, event names and channel errors are generated in Kotlin, without access to the JavaScript catalogs. They live in:

```
modules/phonebot-core/android/src/main/java/com/blunnix/phonebot/util/NativeStrings.kt
```

Each string is an entry in the `NativeText` enum with its translations:

```kotlin
STATUS_PAUSED("es" to "En pausa", "en" to "Paused"),
```

The app sends the resolved language with `PhoneBot.setLanguage(...)`; the module stores it and updates the service notification. To add a native language, add its code to every enum entry:

```kotlin
STATUS_PAUSED("es" to "En pausa", "en" to "Paused", "fr" to "En pause"),
```

`NativeStrings.get` uses the requested language and falls back to English, then Spanish, if a translation is missing. `NativeStringsTest` checks that every string has Spanish and English and that `{0}` placeholders match.

If you add a language, also extend `NativeLanguage` in `modules/phonebot-core/src/PhoneBotCore.types.ts`.
