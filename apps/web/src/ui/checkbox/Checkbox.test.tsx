// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('is checked by a click on its label', async () => {
    render(<Checkbox label="Remember me" />);

    await userEvent.click(screen.getByText('Remember me'));

    expect(screen.getByRole('checkbox', { name: 'Remember me' })).toBeChecked();
  });

  it('is reached with Tab and toggled with Space', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label="Remember me" defaultChecked onChange={onChange} />);

    await user.tab();
    await user.keyboard(' ');

    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('gives its value to FormData only when checked', async () => {
    render(
      <form aria-label="Login">
        <Checkbox label="Remember me" name="remember" value="yes" />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>('form');

    expect(new FormData(form).get('remember')).toBeNull();
    await userEvent.click(screen.getByRole('checkbox'));

    expect(new FormData(form).get('remember')).toBe('yes');
  });

  it('does nothing when disabled', async () => {
    render(<Checkbox label="Remember me" disabled />);

    await userEvent.click(screen.getByText('Remember me'));

    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });
});
