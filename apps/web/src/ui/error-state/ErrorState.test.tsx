// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import '../../i18n/i18n';
import { ErrorState } from './ErrorState';

describe('ErrorState', () => {
  it('announces the error, without the button in the announcement', () => {
    render(<ErrorState message="The list did not load." onRetry={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent(/^The list did not load\.$/);
  });

  it('retries with the keyboard', async () => {
    const onRetry = vi.fn();
    render(<ErrorState message="The list did not load." onRetry={onRetry} />);

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Try again' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    expect(onRetry).toHaveBeenCalledOnce();
  });
});
