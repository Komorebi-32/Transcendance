import { expect, it } from 'vitest';
import { maxUploadMegabytes, moduleCount, projectName } from './00_exercises';

it('1. projectName is "Showcase Room"', () => {
  expect(projectName).toBe('Showcase Room');
});

it('2. moduleCount is the number 16, not the text "16"', () => {
  expect(moduleCount).toBe(16);
});

it('3. maxUploadMegabytes is the size limit of an upload, in MB', () => {
  expect(maxUploadMegabytes).toBe(10);
});
