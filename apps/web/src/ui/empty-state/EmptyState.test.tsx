// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from '../button/Button';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('shows the message, with an icon hidden from screen readers', () => {
    render(<EmptyState icon="search" message="No content yet." />);

    expect(screen.getByText('No content yet.')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows the action', () => {
    render(
      <EmptyState icon="search" message="No content yet." action={<Button>Add one</Button>} />,
    );

    expect(screen.getByRole('button', { name: 'Add one' })).toBeInTheDocument();
  });
});
