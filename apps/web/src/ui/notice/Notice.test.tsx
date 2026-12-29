// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Notice } from './Notice';

describe('Notice', () => {
  it('shows an info message without interrupting screen readers', () => {
    render(<Notice>Keep the tags you like.</Notice>);

    expect(screen.getByText('Keep the tags you like.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('announces an error as an alert', () => {
    render(<Notice tone="error">The upload failed.</Notice>);

    expect(screen.getByRole('alert')).toHaveTextContent('The upload failed.');
  });
});
