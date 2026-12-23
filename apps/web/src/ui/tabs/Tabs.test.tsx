// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tabs, type TabItem } from './Tabs';

const tabs: TabItem[] = [
  { id: 'what', label: 'What?', content: 'First panel' },
  { id: 'why', label: 'Why?', content: 'Second panel' },
  { id: 'how', label: 'How?', content: 'Third panel' },
];

const tab = (name: string) => screen.getByRole('tab', { name });

describe('Tabs', () => {
  it('has a named tab list, and shows the first panel', () => {
    render(<Tabs label="Sections" tabs={tabs} />);

    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
    expect(tab('What?')).toHaveAttribute('aria-selected', 'true');
    expect(tab('Why?')).toHaveAttribute('aria-selected', 'false');
    // Hidden panels are left out of the accessibility tree: only one is found
    expect(screen.getByRole('tabpanel')).toHaveTextContent('First panel');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('What?');
  });

  it('starts on defaultSelectedId', () => {
    render(<Tabs label="Sections" tabs={tabs} defaultSelectedId="how" />);

    expect(screen.getByRole('tabpanel')).toHaveTextContent('Third panel');
  });

  it('shows the panel of a clicked tab, and tells the page', async () => {
    const onSelect = vi.fn();
    render(<Tabs label="Sections" tabs={tabs} onSelect={onSelect} />);

    await userEvent.click(tab('Why?'));

    expect(tab('Why?')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second panel');
    expect(onSelect).toHaveBeenCalledWith('why');
  });

  it('puts only the selected tab on the Tab key path, then the panel', async () => {
    const user = userEvent.setup();
    render(<Tabs label="Sections" tabs={tabs} />);

    await user.tab();
    expect(tab('What?')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
  });

  it('moves with the arrow keys, wrapping at both ends', async () => {
    const user = userEvent.setup();
    render(<Tabs label="Sections" tabs={tabs} />);
    await user.tab();

    await user.keyboard('{ArrowRight}');
    expect(tab('Why?')).toHaveFocus();
    expect(tab('Why?')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(tab('What?')).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(tab('How?')).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Third panel');
  });

  it('goes to the first and last tab with Home and End', async () => {
    const user = userEvent.setup();
    render(<Tabs label="Sections" tabs={tabs} />);
    await user.tab();

    await user.keyboard('{End}');
    expect(tab('How?')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(tab('What?')).toHaveFocus();
  });

  it('follows selectedId when the page keeps the selection', async () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <Tabs label="Sections" tabs={tabs} selectedId="why" onSelect={onSelect} />,
    );

    await userEvent.click(tab('How?'));
    expect(onSelect).toHaveBeenCalledWith('how');
    expect(tab('Why?')).toHaveAttribute('aria-selected', 'true'); // the page hasn't changed it yet

    rerender(<Tabs label="Sections" tabs={tabs} selectedId="how" onSelect={onSelect} />);
    expect(tab('How?')).toHaveAttribute('aria-selected', 'true');
  });
});
