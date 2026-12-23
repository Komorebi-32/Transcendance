// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FormEvent } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { ButtonLink } from './ButtonLink';

describe('Button', () => {
  it('renders its text, as a primary medium button by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });

    expect(button).toHaveClass('button', 'button--primary', 'button--medium');
  });

  it('is type="button" by default, so it does not submit its form', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>Cancel</Button>
      </form>,
    );

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
    await userEvent.click(screen.getByRole('button'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('can submit a form with type="submit"', () => {
    render(<Button type="submit">Send</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('takes the variant, the size and the class given by the page', () => {
    render(
      <Button variant="accent" size="large" className="welcome__sign-up">
        Sign up
      </Button>,
    );

    expect(screen.getByRole('button')).toHaveClass(
      'button--accent',
      'button--large',
      'welcome__sign-up',
    );
  });

  it('keeps its name when it has an icon: the icon is decorative', () => {
    render(<Button icon="check">Done</Button>);

    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument();
  });

  it('fires onClick on click, Enter and Space', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);

    await user.tab();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    await user.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('does nothing when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Save
      </Button>,
    );

    await userEvent.click(screen.getByRole('button'));

    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('ButtonLink', () => {
  it('is a link with the button look', () => {
    render(
      <MemoryRouter>
        <ButtonLink to="/signup" variant="secondary">
          Sign up
        </ButtonLink>
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: 'Sign up' });

    expect(link).toHaveAttribute('href', '/signup');
    expect(link).toHaveClass('button', 'button--secondary', 'button--medium');
  });
});
