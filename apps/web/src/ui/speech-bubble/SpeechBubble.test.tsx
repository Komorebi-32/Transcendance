// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SpeechBubble } from './SpeechBubble';

describe('SpeechBubble', () => {
  it('has its tail at the bottom by default, or at the top', () => {
    const { rerender } = render(<SpeechBubble>Music</SpeechBubble>);
    expect(screen.getByText('Music')).toHaveClass('speech-bubble--tail-bottom');

    rerender(<SpeechBubble tail="top">Music</SpeechBubble>);
    expect(screen.getByText('Music')).toHaveClass('speech-bubble--tail-top');
  });

  it('keeps its look when the page adds a class, a role and an id', () => {
    render(
      <SpeechBubble className="room-label" role="tooltip" id="music-label">
        Music
      </SpeechBubble>,
    );

    const bubble = screen.getByRole('tooltip');
    expect(bubble).toHaveClass('speech-bubble', 'room-label');
    expect(bubble).toHaveAttribute('id', 'music-label');
  });
});
