// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it } from 'vitest';
import '../../i18n/i18n'; // the counter's texts
import { TextArea } from './TextArea';

describe('TextArea', () => {
  it('links its label and has no counter without a limit', () => {
    render(<TextArea label="Description" required />);

    expect(screen.getByRole('textbox', { name: 'Description' })).not.toHaveAccessibleDescription();
  });

  it('counts down as the member types, uncontrolled', async () => {
    render(<TextArea label="Description" characterLimit={10} defaultValue="abc" required />);
    const textArea = screen.getByRole('textbox');

    expect(textArea).toHaveAccessibleDescription('7 characters left');
    await userEvent.type(textArea, 'defghij');
    expect(textArea).toHaveAccessibleDescription('0 characters left');
  });

  it('counts the value it is given, controlled', async () => {
    function ControlledTextArea() {
      const [value, setValue] = useState('');
      return (
        <TextArea
          label="Description"
          characterLimit={5}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          required
        />
      );
    }
    render(<ControlledTextArea />);

    await userEvent.type(screen.getByRole('textbox'), 'a');

    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('4 characters left');
  });

  it('lets the member type past the limit, then shows it as an error', async () => {
    render(<TextArea label="Description" characterLimit={3} required />);
    const textArea = screen.getByRole('textbox');

    await userEvent.type(textArea, 'abcd');

    expect(textArea).toHaveValue('abcd');
    expect(textArea).toHaveAttribute('aria-invalid', 'true');
    expect(textArea).toHaveAccessibleDescription('1 character too many');
  });

  it('shows the error with the counter', () => {
    render(<TextArea label="Description" characterLimit={3} error="Refused." required />);

    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Refused. 3 characters left');
  });

  it('counts again when its form is reset', async () => {
    render(
      <form>
        <TextArea label="Description" characterLimit={10} defaultValue="ab" required />
        <button type="reset">Reset</button>
      </form>,
    );
    const textArea = screen.getByRole('textbox');
    await userEvent.type(textArea, 'cdef');

    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));

    expect(textArea).toHaveValue('ab');
    expect(textArea).toHaveAccessibleDescription('8 characters left');
  });

  it('still gives the textarea to the ref of the page', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<TextArea ref={ref} label="Description" required />);

    expect(ref.current).toBe(screen.getByRole('textbox'));
  });
});
