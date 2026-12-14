# Cómo contribuir

Gracias por querer mejorar Open-PhoneBot.

## Antes de empezar

- La app es **solo Android**. No se aceptan cambios para iOS o web.
- El proyecto usa Expo SDK 58, React Native 0.88 y un módulo nativo propio en Kotlin.
- La app **no funciona en Expo Go**: necesitas un development build.
- No envíes tokens, contraseñas, keystores ni datos personales en issues, logs o capturas.

## Preparar el entorno

```bash
git clone https://github.com/JozefBarquero/Open-PhoneBot.git
cd Open-PhoneBot
npm ci
npx expo prebuild --platform android
```

Requisitos completos en el [README](README.md#requisitos).

## Comprobar los cambios

Antes de abrir un pull request, ejecuta:

```bash
bash scripts/verify.sh
```

El script pasa TypeScript, ESLint, Jest y los tests JVM del módulo Kotlin. Si tocaste código nativo, prueba también en un dispositivo real los eventos que hayas modificado.

## Estilo

- TypeScript estricto, sin `any` innecesarios.
- Componentes de React Native Paper y tokens del tema (`src/core/theme`), sin colores sueltos.
- Los textos de la interfaz viven en `src/i18n/locales/`, nunca hardcodeados en pantallas o componentes. Para añadir un idioma, sigue la [guía de traducciones](docs/traducciones.md).
- La lógica de configuración vive en Kotlin; la UI no debe duplicarla.
- No añadas dependencias si Expo o el núcleo nativo ya resuelven el problema.

## Pull requests

1. Abre una rama descriptiva (`fix/...`, `feat/...`).
2. Explica el problema y la solución.
3. Incluye pruebas cuando cambie la lógica.
4. Mantén el cambio acotado; evita refactors no relacionados.
5. Asegúrate de que `scripts/verify.sh` termina en verde.

Al enviar una contribución aceptas que se publique bajo la licencia MIT del proyecto.
