// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from './Card';

describe('Card', () => {
  it('is a region named by its title bar', () => {
    render(<Card title="Friends">Three members</Card>);

    expect(screen.getByRole('region', { name: 'Friends' })).toHaveTextContent('Three members');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Friends');
  });

  it('has no title bar without a title', () => {
    render(<Card>Three members</Card>);

    expect(screen.getByText('Three members')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});
