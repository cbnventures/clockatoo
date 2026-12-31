import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  acknowledgeNoticeDisclaimer,
  hasAcknowledgedNoticeDisclaimer,
  noticeDisclaimerKey,
} from '@/web/lib/notice-disclaimer.ts';

import type {
  Tests_Web_NoticeDisclaimer_Bool,
  Tests_Web_NoticeDisclaimer_Storage,
  Tests_Web_NoticeDisclaimer_StorageMap,
} from '@/types/tests/web/notice-disclaimer.test.d.ts';

/**
 * Notice Disclaimer - Notice Disclaimer.
 *
 * Verifies that acknowledgment keys are namespaced per installation and that
 * acknowledging once persists across Setup Wizard Step 5 and Settings -> Staff notice.
 *
 * @since 1.0.0
 */
describe('noticeDisclaimer', () => {
  it('namespaces acknowledgment by instanceId and shares state across callers', () => {
    const entries: Tests_Web_NoticeDisclaimer_StorageMap = new Map();
    const storage: Tests_Web_NoticeDisclaimer_Storage = {
      getItem: (key) => entries.get(key) ?? null,
      setItem: (key, value) => {
        entries.set(key, value);

        return;
      },
    };

    expect(noticeDisclaimerKey('inst-a')).toBe('clockatoo-staff-notice-warning:v1:inst-a');

    expect(hasAcknowledgedNoticeDisclaimer('inst-a', storage)).toBe(false);

    acknowledgeNoticeDisclaimer('inst-a', storage);

    expect(hasAcknowledgedNoticeDisclaimer('inst-a', storage)).toBe(true);

    expect(hasAcknowledgedNoticeDisclaimer('inst-b', storage)).toBe(false);

    return;
  });

  it('handles storage errors gracefully without throwing', () => {
    const blocked: Tests_Web_NoticeDisclaimer_Bool = true;
    const brokenStorage: Tests_Web_NoticeDisclaimer_Storage = {
      getItem: () => {
        if (blocked === true) {
          throw new Error('Storage blocked');
        }

        return null;
      },
      setItem: () => {
        if (blocked === true) {
          throw new Error('Storage blocked');
        }

        return;
      },
    };

    expect(hasAcknowledgedNoticeDisclaimer('inst-a', brokenStorage)).toBe(false);

    expect(() => acknowledgeNoticeDisclaimer('inst-a', brokenStorage)).not.toThrow();

    return;
  });

  return;
});
