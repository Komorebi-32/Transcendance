import { describe, expect, it } from 'vitest';
import tokensCss from '../tokens.css?raw';
import { colorGroups, fontFamilies, radii, shadows, spacings, textStyles } from './tokens';

describe('gallery tokens', () => {
  it('lists every token of tokens.css, once', () => {
    // A declaration starts its line: "  --space-sm: 8px;"
    const declared = [...tokensCss.matchAll(/^\s*(--[\w-]+):/gm)].map((match) => match[1]);
    const shown = [
      ...colorGroups.flatMap((group) => group.tokens),
      ...fontFamilies,
      ...textStyles,
      ...spacings,
      ...radii,
      ...shadows,
    ];

    expect(declared).not.toHaveLength(0);
    expect(shown.sort()).toEqual(declared.sort());
  });
});
