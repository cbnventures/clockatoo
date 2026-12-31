import {
  expect,
  it,
} from 'vitest';

import { getCheckinHttpsRequirement } from '@/web/lib/checkin-secure-context.ts';

/**
 * Checkin Secure Context.
 *
 * Covers every combination of effective photo and location requirements.
 * Secure contexts and check-ins without evidence remain available.
 *
 * @since 1.0.0
 */
it('requires HTTPS only for active evidence capture in an insecure context', () => {
  expect(getCheckinHttpsRequirement(false, false, false)).toBeUndefined();

  expect(getCheckinHttpsRequirement(false, false, true)).toBe('camera');

  expect(getCheckinHttpsRequirement(false, true, false)).toBe('location');

  expect(getCheckinHttpsRequirement(false, true, true)).toBe('camera and location');

  expect(getCheckinHttpsRequirement(true, false, false)).toBeUndefined();

  expect(getCheckinHttpsRequirement(true, false, true)).toBeUndefined();

  expect(getCheckinHttpsRequirement(true, true, false)).toBeUndefined();

  expect(getCheckinHttpsRequirement(true, true, true)).toBeUndefined();

  return;
});
