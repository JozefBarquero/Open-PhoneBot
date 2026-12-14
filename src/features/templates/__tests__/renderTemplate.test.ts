import fixtures from '../../../../shared/template-fixtures.json';
import { renderTemplate } from '@/features/templates/renderTemplate';

type Fixture = {
  name: string;
  template: string;
  context: Record<string, string>;
  expected: string;
  unknownVariables: string[];
};

// The JSON file is not typed; the test itself validates its content.
const cases = fixtures.cases as unknown as Fixture[];

describe('renderTemplate', () => {
  it.each(cases.map((item) => [item.name, item] as const))(
    'matches the shared fixture: %s',
    (_name, fixture) => {
      const result = renderTemplate(fixture.template, fixture.context);

      expect(result.text).toBe(fixture.expected);
      expect(result.unknownVariables).toEqual(fixture.unknownVariables);
    },
  );
});
