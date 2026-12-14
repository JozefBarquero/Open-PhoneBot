import type { TranslationKey, Translator } from '@/i18n/types';

export type TemplateVariable = {
  key: string;
  labelKey: TranslationKey;
  exampleKey: TranslationKey;
};

/**
 * Variables available in every template. The list is mirrored by the native
 * renderer in `EventContext.kt`; if a key is added here it must be added there
 * too, or the parity test in `shared/template-fixtures.json` will catch it.
 */
export const TEMPLATE_VARIABLES: TemplateVariable[] = [
  { key: 'evento', labelKey: 'template.variable.evento', exampleKey: 'template.example.evento' },
  { key: 'fecha', labelKey: 'template.variable.fecha', exampleKey: 'template.example.fecha' },
  { key: 'hora', labelKey: 'template.variable.hora', exampleKey: 'template.example.hora' },
  {
    key: 'dispositivo',
    labelKey: 'template.variable.dispositivo',
    exampleKey: 'template.example.dispositivo',
  },
  {
    key: 'nivel_bateria',
    labelKey: 'template.variable.nivel_bateria',
    exampleKey: 'template.example.nivel_bateria',
  },
  {
    key: 'cargando',
    labelKey: 'template.variable.cargando',
    exampleKey: 'template.example.cargando',
  },
  { key: 'ssid', labelKey: 'template.variable.ssid', exampleKey: 'template.example.ssid' },
  {
    key: 'app_name',
    labelKey: 'template.variable.app_name',
    exampleKey: 'template.example.app_name',
  },
  { key: 'titulo', labelKey: 'template.variable.titulo', exampleKey: 'template.example.titulo' },
  { key: 'mensaje', labelKey: 'template.variable.mensaje', exampleKey: 'template.example.mensaje' },
];

export function sampleContext(t: Translator): Record<string, string> {
  return Object.fromEntries(
    TEMPLATE_VARIABLES.map((variable) => [variable.key, t(variable.exampleKey)]),
  );
}
