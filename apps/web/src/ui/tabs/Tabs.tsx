import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import './tabs.css';

export type TabItem = {
  /** Unique in the list. */
  id: string;
  /** The tab's text, already translated. */
  label: string;
  /** What the tab shows when it is selected. */
  content: ReactNode;
};

type TabsProps = {
  /** What the tabs are about, already translated ("Profile sections"). Screen readers read it. */
  label: string;
  tabs: TabItem[];
};

/** Finds the index of the tab a key moves to, or null for a key the tabs don't use. */
function findTargetIndex(key: string, current: number, count: number): number | null {
  switch (key) {
    case 'ArrowRight':
      return (current + 1) % count;
    case 'ArrowLeft':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/**
 * Shows panels of the same card one at a time, behind a row of tabs (Figma: Tab).
 *
 * Follows the WAI-ARIA tabs pattern: Tab enters the selected tab, the arrow keys (and Home, End)
 * move to the others and show their panel, Tab again goes into the panel.
 */
export function Tabs({ label, tabs }: TabsProps) {
  const [selectedId, setSelectedId] = useState(tabs[0]?.id);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const target = findTargetIndex(event.key, index, tabs.length);
    const next = target === null ? undefined : tabs[target];
    if (target === null || !next) return;
    event.preventDefault(); // Home and End would scroll the page
    setSelectedId(next.id);
    tabRefs.current[target]?.focus();
  };

  return (
    <div className="tabs">
      <div role="tablist" aria-label={label} className="tabs__list">
        {tabs.map((tab, index) => {
          const isSelected = tab.id === selectedId;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1} // only the selected tab is on the Tab key's path
              className="tabs__tab"
              onClick={() => setSelectedId(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-panel-${tab.id}`}
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          tabIndex={0} // reachable with Tab, even when the panel holds no link or field
          hidden={tab.id !== selectedId}
          className="tabs__panel"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
