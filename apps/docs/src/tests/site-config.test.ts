import { describe, expect, it } from 'vitest';

import config from '../../docusaurus.config.js';

/**
 * Tests - Site Config - Clockatoo Documentation.
 *
 * @since 0.0.0
 */
describe('Clockatoo documentation', () => {
  it('uses the public site origin and the documented quick start route', () => {
    expect(config['url']).toBe('https://clockatoo.cbnventures.io');

    expect(config['themeConfig']).toMatchObject({
      navbar: {
        items: expect.arrayContaining([expect.objectContaining({
          label: 'Quick Start',
          to: '/docs/getting-started/quickstart/',
        })]),
      },
    });

    return;
  });

  return;
});
