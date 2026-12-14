/**
 * TypeScript twin of `TemplateRenderer.kt`.
 *
 * Grammar: only `{{variable}}`, with optional spaces inside the braces. No
 * conditionals, loops or JSON. Unknown variables become an empty string and are
 * reported so the preview can warn, but a literal `{{foo}}` never reaches a
 * delivery.
 */

export type RenderResult = {
  text: string;
  unknownVariables: string[];
};

const PATTERN_SOURCE = '\\{\\{\\s*([A-Za-z0-9_]+)\\s*\\}\\}';

export function renderTemplate(
  template: string,
  context: Record<string, string>,
): RenderResult {
  const unknown = new Set<string>();
  const pattern = new RegExp(PATTERN_SOURCE, 'g');

  const text = template.replace(pattern, (_match: string, name: string) => {
    const value = context[name];
    if (value === undefined) {
      unknown.add(name);
      return '';
    }
    return value;
  });

  return { text, unknownVariables: [...unknown] };
}

export function variablesOf(template: string): string[] {
  const pattern = new RegExp(PATTERN_SOURCE, 'g');
  const names: string[] = [];

  for (const match of template.matchAll(pattern)) {
    const name = match[1];
    if (name && !names.includes(name)) {
      names.push(name);
    }
  }

  return names;
}

/** True when the template contains a `{` or `}` that is not part of a variable. */
export function hasMalformedBraces(template: string): boolean {
  const stripped = template.replace(new RegExp(PATTERN_SOURCE, 'g'), '');
  return stripped.includes('{{') || stripped.includes('}}');
}
