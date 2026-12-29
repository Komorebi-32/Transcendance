// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('is named by its label, not by its icon', () => {
    render(<IconButton icon="close" label="Close" />);

    expect(screen.getByRole('button', { name: 'Close' })).toHaveAttribute('type', 'button');
  });

  it('fires onClick on click and Enter', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconButton icon="menu" label="Open the menu" onClick={onClick} />);

    await user.tab();
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('does nothing when disabled', async () => {
    const onClick = vi.fn();
    render(<IconButton icon="menu" label="Open the menu" onClick={onClick} disabled />);

    await userEvent.click(screen.getByRole('button'));

    expect(onClick).not.toHaveBeenCalled();
  });
});
