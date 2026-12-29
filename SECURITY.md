# Security

## Supported versions

The `main` branch receives security fixes. Older versions are not supported.

## Reporting a vulnerability

**Do not open a public issue** for security problems.

Use the repository's **Security → Report a vulnerability** tab:

<https://github.com/JozefBarquero/Open-PhoneBot/security/advisories/new>

Include:

- Open-PhoneBot and Android version.
- Description of the problem and its impact.
- Steps to reproduce it.
- Proof of concept, if you have one.

Do not include Telegram tokens, SMTP passwords, authorization headers or signing keys. If you need to share a secret to reproduce the issue, replace it first.

## Scope

This project processes local notifications and events and sends messages to user-configured destinations. Especially relevant:

- Leaks of credentials stored with the Keystore.
- Injection in templates or HTTP headers.
- Code execution or excessive permissions in the native module.
- Sending data to destinations that were not configured.

Deep link note: the `openphonebot://` scheme only opens app screens and does not carry
credentials or trigger sensitive actions. `src/core/deepLink.ts` and
`src/app/+native-intent.tsx` validate every route against an allowlist and require valid UUIDs
on detail screens; any unknown route falls back to the home screen. If sensitive flows are
added through links in the future, they must move to verified Android App Links.
