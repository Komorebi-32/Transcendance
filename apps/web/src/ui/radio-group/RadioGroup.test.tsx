// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { RadioGroup } from './RadioGroup';

const options = [
  { value: 'public', label: 'Public' },
  { value: 'friends', label: 'Friends only' },
  { value: 'private', label: 'Private' },
];

describe('RadioGroup', () => {
  it('is a group named by its legend, with one radio per option', () => {
    render(<RadioGroup legend="Who can see it?" name="visibility" options={options} />);

    expect(screen.getByRole('group', { name: 'Who can see it?' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(options.length);
    expect(screen.getByRole('radio', { name: 'Friends only' })).not.toBeChecked();
  });

  it('works uncontrolled: FormData reads the selected option', async () => {
    render(
      <form aria-label="Room">
        <RadioGroup
          legend="Who can see it?"
          name="visibility"
          options={options}
          defaultValue="public"
        />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>('form');

    expect(new FormData(form).get('visibility')).toBe('public');
    await userEvent.click(screen.getByText('Private'));

    expect(new FormData(form).get('visibility')).toBe('private');
  });

  it('works controlled: the selection comes from React state', async () => {
    function VisibilityChoice() {
      const [visibility, setVisibility] = useState('public');
      return (
        <>
          <RadioGroup
            legend="Who can see it?"
            name="visibility"
            options={options}
            value={visibility}
            onChange={(event) => setVisibility(event.target.value)}
          />
          <output>{visibility}</output>
        </>
      );
    }
    render(<VisibilityChoice />);

    await userEvent.click(screen.getByRole('radio', { name: 'Friends only' }));

    expect(screen.getByRole('radio', { name: 'Friends only' })).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('friends');
  });

  it('is reached with Tab, and the arrow keys move the selection', async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup
        legend="Who can see it?"
        name="visibility"
        options={options}
        defaultValue="public"
      />,
    );

    await user.tab();
    await user.keyboard('{ArrowDown}');

    expect(screen.getByRole('radio', { name: 'Friends only' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Friends only' })).toHaveFocus();
  });

  it('disables every option at once', () => {
    render(<RadioGroup legend="Who can see it?" name="visibility" options={options} disabled />);

    screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled());
  });
});
