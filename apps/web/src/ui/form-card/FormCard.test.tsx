// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '../../i18n/i18n';
import { RequiredLegend } from '../required-legend/RequiredLegend';
import { FormCard } from './FormCard';

describe('FormCard', () => {
  it('is a section named by its title bar', () => {
    render(
      <FormCard title="Create your profile">
        <RequiredLegend />
      </FormCard>,
    );

    expect(screen.getByRole('region', { name: 'Create your profile' })).toHaveTextContent(
      'Required fields',
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Create your profile');
  });
});
