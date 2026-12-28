// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '../../i18n/i18n';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('tells screen readers that the list is loading, once for all its rows', () => {
    render(<Skeleton />);

    expect(screen.getByRole('status')).toHaveTextContent(/^Loading…$/);
  });

  it('draws the number of rows asked for', () => {
    const { container } = render(<Skeleton rowCount={5} />);

    expect(container.querySelectorAll('.skeleton__row')).toHaveLength(5);
  });
});
