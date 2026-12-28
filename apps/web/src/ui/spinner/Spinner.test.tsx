// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import '../../i18n/i18n';
import { Spinner } from './Spinner';

it('tells screen readers that the page is loading', () => {
  render(<Spinner />);

  expect(screen.getByRole('status')).toHaveTextContent('Loading…');
});
