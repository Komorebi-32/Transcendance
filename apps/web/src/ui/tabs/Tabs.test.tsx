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

const getTab = (name: string) => screen.getByRole('tab', { name });

describe('Tabs', () => {
  it('has a named tab list, and shows the first panel', () => {
    render(<Tabs label="Sections" tabs={tabs} />);

    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
    expect(getTab('What?')).toHaveAttribute('aria-selected', 'true');
    expect(getTab('Why?')).toHaveAttribute('aria-selected', 'false');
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

    await userEvent.click(getTab('Why?'));

    expect(getTab('Why?')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second panel');
    expect(onSelect).toHaveBeenCalledWith('why');
  });

  it('puts only the selected tab on the Tab key path, then the panel', async () => {
    const user = userEvent.setup();
    render(<Tabs label="Sections" tabs={tabs} />);

    await user.tab();
    expect(getTab('What?')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
  });

  it('moves with the arrow keys, wrapping at both ends', async () => {
    const user = userEvent.setup();
    render(<Tabs label="Sections" tabs={tabs} />);
    await user.tab();

    await user.keyboard('{ArrowRight}');
    expect(getTab('Why?')).toHaveFocus();
    expect(getTab('Why?')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(getTab('What?')).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(getTab('How?')).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Third panel');
  });

  it('goes to the first and last tab with Home and End', async () => {
    const user = userEvent.setup();
    render(<Tabs label="Sections" tabs={tabs} />);
    await user.tab();

    await user.keyboard('{End}');
    expect(getTab('How?')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(getTab('What?')).toHaveFocus();
  });

  it('follows selectedId when the page keeps the selection', async () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <Tabs label="Sections" tabs={tabs} selectedId="why" onSelect={onSelect} />,
    );

    await userEvent.click(getTab('How?'));
    expect(onSelect).toHaveBeenCalledWith('how');
    expect(getTab('Why?')).toHaveAttribute('aria-selected', 'true'); // the page hasn't changed it yet

    rerender(<Tabs label="Sections" tabs={tabs} selectedId="how" onSelect={onSelect} />);
    expect(getTab('How?')).toHaveAttribute('aria-selected', 'true');
  });
});
