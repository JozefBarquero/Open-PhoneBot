import { render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { PaperProvider } from 'react-native-paper';

import { StatusBadge } from '@/components/StatusBadge';
import { lightTheme } from '@/core/theme';

function renderBadge(ui: ReactElement) {
  return render(<PaperProvider theme={lightTheme}>{ui}</PaperProvider>);
}

describe('StatusBadge', () => {
  it('renders the default label for the tone', async () => {
    await renderBadge(<StatusBadge tone="ok" />);

    expect(screen.getByText('Activo')).toBeTruthy();
  });

  it('renders a custom label when provided', async () => {
    await renderBadge(<StatusBadge tone="error" label="Sin conexión" />);

    expect(screen.getByText('Sin conexión')).toBeTruthy();
  });
});
