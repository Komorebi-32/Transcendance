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

  it('shows the count in a badge, hidden from screen readers', () => {
    render(<IconButton icon="notifications" label="Notifications, 3 unread" count={3} />);

    expect(screen.getByText('3')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button')).toHaveAccessibleName('Notifications, 3 unread');
  });

  it('shows no badge for 0, and 99+ above 99', () => {
    const { rerender } = render(
      <IconButton icon="notifications" label="Notifications" count={0} />,
    );
    expect(screen.queryByText('0')).not.toBeInTheDocument();

    rerender(<IconButton icon="notifications" label="Notifications" count={150} />);
    expect(screen.getByText('99+')).toBeInTheDocument();
  });
});
