// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import '../../i18n/i18n'; // the texts the field owns: "(optional)"
import { TextField } from './TextField';

describe('TextField (and the Field frame it shares)', () => {
  it('links its visible label to the input', () => {
    render(<TextField label="Email address" name="email" required />);

    expect(screen.getByRole('textbox', { name: /Email address/ })).toHaveAttribute('name', 'email');
  });

  it('marks a required field, and says "(optional)" on the others', () => {
    render(
      <>
        <TextField label="Name" required />
        <TextField label="Website" />
      </>,
    );

    expect(screen.getByRole('textbox', { name: 'Name' })).toBeRequired();
    expect(screen.getByRole('textbox', { name: 'Website (optional)' })).not.toBeRequired();
  });

  it('links the hint to the input', () => {
    render(<TextField label="Password" hint="At least 8 characters." required />);

    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('At least 8 characters.');
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('shows the error under the field and marks it invalid', () => {
    render(
      <TextField label="Email" hint="We never show it." error="This field is required." required />,
    );
    const input = screen.getByRole('textbox');

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('We never show it. This field is required.');
    expect(screen.getByRole('alert')).toHaveTextContent('This field is required.');
  });

  it('works uncontrolled: the browser keeps what the member types', async () => {
    render(<TextField label="City" defaultValue="Pa" required />);

    await userEvent.type(screen.getByRole('textbox'), 'ris');

    expect(screen.getByRole('textbox')).toHaveValue('Paris');
  });

  it('works controlled: the value comes from React state', async () => {
    function UpperCaseField() {
      const [value, setValue] = useState('');
      return (
        <TextField
          label="Code"
          value={value}
          onChange={(event) => setValue(event.target.value.toUpperCase())}
          required
        />
      );
    }
    render(<UpperCaseField />);

    await userEvent.type(screen.getByRole('textbox'), 'ab');

    expect(screen.getByRole('textbox')).toHaveValue('AB');
  });

  it('can be reached with Tab, and not when disabled', async () => {
    render(
      <>
        <TextField label="First" disabled required />
        <TextField label="Second" required />
      </>,
    );

    await userEvent.tab();

    expect(screen.getByRole('textbox', { name: 'Second' })).toHaveFocus();
  });
});
