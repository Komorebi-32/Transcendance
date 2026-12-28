// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../../i18n/i18n';
import { ToastProvider } from './ToastProvider';
import { useToast } from './use-toast';

const LONG_AFTER_MS = 60_000;

function SaveButtons() {
  const showToast = useToast();
  return (
    <>
      <button onClick={() => showToast('Content saved')}>Save</button>
      <button onClick={() => showToast('Content deleted')}>Delete</button>
    </>
  );
}

function renderSaveButtons() {
  render(
    <ToastProvider>
      <SaveButtons />
    </ToastProvider>,
  );
}

function clickButton(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

function wait(durationMs: number) {
  act(() => vi.advanceTimersByTime(durationMs));
}

describe('useToast', () => {
  it('announces the message in a status that was already in the page', () => {
    renderSaveButtons();
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();

    clickButton('Save');

    expect(status).toHaveTextContent('Content saved');
  });

  it('replaces the toast on screen', () => {
    renderSaveButtons();

    clickButton('Save');
    clickButton('Delete');

    expect(screen.getByRole('status')).toHaveTextContent('Content deleted');
    expect(screen.queryByText('Content saved')).not.toBeInTheDocument();
  });

  it('closes with the keyboard', async () => {
    renderSaveButtons();
    clickButton('Save');

    screen.getByRole('button', { name: 'Close' }).focus();
    await userEvent.keyboard('{Enter}');

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('fails with a clear message without a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}); // React logs the error too
    expect(() => render(<SaveButtons />)).toThrow('ToastProvider');
    vi.restoreAllMocks();
  });
});

describe('Toast countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('goes away by itself', () => {
    renderSaveButtons();
    clickButton('Save');

    wait(5000);
    expect(screen.getByText('Content saved')).toBeInTheDocument();

    wait(1000);
    expect(screen.queryByText('Content saved')).not.toBeInTheDocument();
  });

  it('starts again when the same message is shown again', () => {
    renderSaveButtons();
    clickButton('Save');
    wait(5000);
    clickButton('Save');

    wait(5000);

    expect(screen.getByText('Content saved')).toBeInTheDocument();
  });

  it('stays while the pointer is on it', () => {
    renderSaveButtons();
    clickButton('Save');

    fireEvent.mouseEnter(screen.getByText('Content saved'));
    wait(LONG_AFTER_MS);
    expect(screen.getByText('Content saved')).toBeInTheDocument();

    fireEvent.mouseLeave(screen.getByText('Content saved'));
    wait(LONG_AFTER_MS);
    expect(screen.queryByText('Content saved')).not.toBeInTheDocument();
  });

  it('stays while its button has the focus, even when the pointer leaves', () => {
    renderSaveButtons();
    clickButton('Save');
    fireEvent.mouseEnter(screen.getByText('Content saved'));
    act(() => screen.getByRole('button', { name: 'Close' }).focus());

    fireEvent.mouseLeave(screen.getByText('Content saved'));
    wait(LONG_AFTER_MS);

    expect(screen.getByText('Content saved')).toBeInTheDocument();
  });
});
