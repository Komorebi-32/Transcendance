// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n/i18n';
import { Tag } from './Tag';

/** A tag that changes state when its button is pressed, as on a page. */
function ToggledTag({ isAddedAtFirst }: { isAddedAtFirst: boolean }) {
  const [isAdded, setIsAdded] = useState(isAddedAtFirst);
  return isAdded ? (
    <Tag label="jazz" state="added" onRemove={() => setIsAdded(false)} />
  ) : (
    <Tag label="jazz" state="suggested" onAdd={() => setIsAdded(true)} />
  );
}

describe('Tag', () => {
  beforeAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('is added by a click when it is suggested', async () => {
    const onAdd = vi.fn();
    render(<Tag label="jazz" state="suggested" onAdd={onAdd} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add the tag jazz' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('is removed by its cross when it is added, not by its text', async () => {
    const onRemove = vi.fn();
    render(<Tag label="jazz" state="added" onRemove={onRemove} />);

    await userEvent.click(screen.getByText('jazz'));
    expect(onRemove).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Remove the tag jazz' }));

    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('works with Tab, Enter and Space', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<Tag label="jazz" state="added" onRemove={onRemove} />);

    await user.tab();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');

    expect(onRemove).toHaveBeenCalledTimes(2);
  });

  it.each([
    { change: 'added', isAddedAtFirst: false, nextButton: 'Remove the tag jazz' },
    { change: 'removed', isAddedAtFirst: true, nextButton: 'Add the tag jazz' },
  ])('keeps the keyboard focus when it is $change', async ({ isAddedAtFirst, nextButton }) => {
    const user = userEvent.setup();
    render(<ToggledTag isAddedAtFirst={isAddedAtFirst} />);

    await user.tab();
    await user.keyboard('{Enter}');

    expect(screen.getByRole('button', { name: nextButton })).toHaveFocus();
  });
});
