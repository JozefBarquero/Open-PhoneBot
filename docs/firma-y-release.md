# Firma y publicación de releases

Los APK de release se firman con un keystore propio del proyecto, nunca con la clave de
depuración de React Native (que es pública). El keystore y sus contraseñas viven fuera de git:
en `secrets/` en local y en GitHub Secrets para el workflow de publicación.

## Keystore y secretos

### Crear el keystore (una sola vez)

```bash
mkdir -p secrets && chmod 700 secrets
umask 077
keytool -genkeypair -v \
  -keystore secrets/release.keystore \
  -alias open-phonebot \
  -keyalg RSA -keysize 4096 -validity 10000 \
  -storetype PKCS12 \
  -dname "CN=Open-PhoneBot, OU=Blunnix, O=Blunnix, C=ES"
```

Guarda el keystore y las contraseñas en tu gestor de contraseñas y en una copia cifrada fuera
del repositorio. **Si se pierde el keystore no se podrán publicar actualizaciones** para quien ya
tenga la app instalada.

### Credenciales en local

Crea `secrets/keystore.properties` (ignorado por git, permisos `600`):

```properties
storeFile=/ruta/absoluta/Open-PhoneBot/secrets/release.keystore
storePassword=...
keyAlias=open-phonebot
keyPassword=...
```

### Secretos en GitHub

| Nombre | Tipo | Contenido |
|---|---|---|
| `ANDROID_KEYSTORE_BASE64` | secret | `base64 -w0 secrets/release.keystore` |
| `ANDROID_KEYSTORE_PASSWORD` | secret | `storePassword` |
| `ANDROID_KEY_ALIAS` | secret | `keyAlias` (`open-phonebot`) |
| `ANDROID_KEY_PASSWORD` | secret | `keyPassword` |
| `ANDROID_CERT_SHA256` | variable | Huella SHA-256 del certificado, separada por `:` |

Para subirlos:

```bash
gh secret set ANDROID_KEYSTORE_BASE64 --body "$(base64 -w0 secrets/release.keystore)"
gh secret set ANDROID_KEYSTORE_PASSWORD
gh secret set ANDROID_KEY_ALIAS
gh secret set ANDROID_KEY_PASSWORD
gh variable set ANDROID_CERT_SHA256
```

La huella del certificado se obtiene con:

```bash
keytool -list -v -keystore secrets/release.keystore -alias open-phonebot
```

## Compilar un APK firmado en local

```bash
bash scripts/build-release-apk.sh
```

El script carga `secrets/keystore.properties`, ejecuta `expo prebuild` y
`./gradlew :app:assembleRelease`. El plugin `plugins/withReleaseSigning.js` inyecta en el
`build.gradle` generado una configuración de firma que lee las variables
`PHONEBOT_KEYSTORE_PATH`, `PHONEBOT_KEYSTORE_PASSWORD`, `PHONEBOT_KEY_ALIAS` y
`PHONEBOT_KEY_PASSWORD`. Ningún secreto se escribe en disco dentro de `android/`.

Si prebuild se ejecuta sin esas variables, el plugin deja el release con la firma debug y avisa;
`npm run security:check` falla si existen credenciales y el `build.gradle` sigue firmando con
debug.

## Publicar un release

1. Actualiza la versión (sube `versionName` y suma uno a `versionCode`):

   ```bash
   npm run version:bump -- minor
   ```

2. Escribe las notas en `.github/release-notes/vX.Y.Z.md` (español e inglés).
3. Actualiza `CHANGELOG.md`.
4. Comprueba que todo pasa:

   ```bash
   bash scripts/verify.sh
   ```

5. Abre el PR, espera el CI y haz merge.
6. Crea y empuja el tag:

   ```bash
   git tag -a vX.Y.Z -m "Open-PhoneBot X.Y.Z"
   git push origin vX.Y.Z
   ```

El workflow `Release` reutiliza `verify.yml`, comprueba que el tag coincide con
`app.json.expo.version`, compila el APK, verifica su firma y sus metadatos (`versionName`,
`versionCode`, `com.blunnix.openphonebot`), calcula su SHA-256 y publica el release con
`gh release create` (o actualiza el existente si se relanza).

Para relanzar un release fallido sin borrar el tag:

```bash
gh workflow run release.yml -f tag=vX.Y.Z
```

Para deshacer un release:

```bash
gh release delete vX.Y.Z --cleanup-tag --yes
```

## Verificar un APK descargado

```bash
sha256sum -c open-phonebot-X.Y.Z.apk.sha256
apksigner verify --print-certs open-phonebot-X.Y.Z.apk
```

La huella SHA-256 del certificado (`certificate SHA-256 digest`, con o sin el prefijo
`Signer #1` / `V2 Signer` según la versión de `apksigner`) debe coincidir con la variable
`ANDROID_CERT_SHA256`. El `versionCode` y `versionName` pueden comprobarse con:

```bash
aapt2 dump badging open-phonebot-X.Y.Z.apk | head -n 1
```

## Política de versiones

- `versionName` sigue versionado semántico: `major` para cambios incompatibles de
  configuración, `minor` para funcionalidades, `patch` para correcciones.
- `versionCode` es entero y siempre crece; Android lo exige para instalar una actualización.
- El tag y el asunto del release usan `vX.Y.Z` y deben coincidir con `app.json`.
- La firma no cambia entre versiones. Cambiar de firma obliga a desinstalar antes de instalar.
