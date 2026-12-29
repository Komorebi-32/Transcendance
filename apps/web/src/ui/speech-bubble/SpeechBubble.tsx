import type { ComponentPropsWithRef } from 'react';
import './speech-bubble.css';

type SpeechBubbleProps = ComponentPropsWithRef<'div'> & {
  /** The side the tail comes out of: `bottom` when the bubble is above what it talks about. */
  tail?: 'top' | 'bottom';
};

/**
 * Renders a text in a bubble with a tail (Figma: Speech bubble): a chat message, or the label of
 * a room object. The page places it, with its own `className` or `style`.
 */
export function SpeechBubble({ tail = 'bottom', className, ...rest }: SpeechBubbleProps) {
  const classes = ['speech-bubble', `speech-bubble--tail-${tail}`, className]
    .filter(Boolean)
    .join(' ');

  return <div className={classes} {...rest} />;
}
