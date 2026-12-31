import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  formatHistoryActorLabel,
  formatHistoryDiff,
} from '@/web/lib/formatters.ts';

/**
 * History Formatters - History Formatters.
 *
 * Verifies History actor label deduplication and human-readable logo upload
 * values without internal hex version hashes.
 *
 * @since 1.0.0
 */
describe('historyFormatters', () => {
  it('deduplicates identical display name and username in actor labels while preserving distinct ones', () => {
    expect(formatHistoryActorLabel('admin (admin)')).toBe('admin');

    expect(formatHistoryActorLabel('Admin (admin)')).toBe('Admin');

    expect(formatHistoryActorLabel('Alex Mercer (admin)')).toBe('Alex Mercer (admin)');

    expect(formatHistoryActorLabel('System')).toBe('System');

    return;
  });

  it('formats logo upload MIME values cleanly and strips internal hex hashes', () => {
    expect(formatHistoryDiff(null, null, 'image/png (3a8d0b76d8cf67fc)', 'America/Chicago')).toBe('Value: (none) → PNG image');

    expect(formatHistoryDiff(null, null, 'image/png (3a8d0b76d8cf67fc)', 'America/Chicago').includes('3a8d0b76d8cf67fc')).toBe(false);

    expect(formatHistoryDiff(null, 'image/jpeg (abcdef0123456789)', 'image/webp (9876543210fedcba)', 'America/Chicago')).toBe('Value: JPEG image → WebP image');

    expect(formatHistoryDiff(null, null, 'image/svg+xml', 'America/Chicago')).toBe('Value: (none) → SVG image');

    return;
  });

  return;
});
