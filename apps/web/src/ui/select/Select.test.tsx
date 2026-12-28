// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import '../../i18n/i18n';
import { Select } from './Select';

function renderCategorySelect(props: { error?: string; onChange?: () => void } = {}) {
  render(
    <Select label="Category" name="category" defaultValue="book" required {...props}>
      <option value="book">Book</option>
      <option value="film">Film</option>
    </Select>,
  );
  return screen.getByRole('combobox', { name: 'Category' });
}

describe('Select', () => {
  it('is a native select, linked to its label', () => {
    const select = renderCategorySelect();

    expect(select).toHaveValue('book');
    expect(select).toHaveAttribute('name', 'category');
  });

  it('changes when the member picks an option', async () => {
    const onChange = vi.fn();
    const select = renderCategorySelect({ onChange });

    await userEvent.selectOptions(select, 'film');

    expect(select).toHaveValue('film');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('can be reached with Tab', async () => {
    const select = renderCategorySelect();

    await userEvent.tab();

    expect(select).toHaveFocus();
  });

  it('shows its error', () => {
    const select = renderCategorySelect({ error: 'Pick a category.' });

    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAccessibleDescription('Pick a category.');
  });
});
