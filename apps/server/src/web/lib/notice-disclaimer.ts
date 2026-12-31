import type {
  Web_Lib_NoticeDisclaimer_Bool,
  Web_Lib_NoticeDisclaimer_InstanceId,
  Web_Lib_NoticeDisclaimer_Key,
  Web_Lib_NoticeDisclaimer_ResolvedStorage,
  Web_Lib_NoticeDisclaimer_Storage,
  Web_Lib_NoticeDisclaimer_Void,
} from '@/types/web/lib/notice-disclaimer.d.ts';

/**
 * Notice Disclaimer - Notice Disclaimer Key.
 *
 * Namespaces the browser acknowledgment by installation and warning revision
 * so another installation at the same address still shows its disclaimer.
 *
 * @param {Web_Lib_NoticeDisclaimer_InstanceId} instanceId - Instance id.
 *
 * @returns {Web_Lib_NoticeDisclaimer_Key}
 *
 * @since 1.0.0
 */
export function noticeDisclaimerKey(instanceId: Web_Lib_NoticeDisclaimer_InstanceId): Web_Lib_NoticeDisclaimer_Key {
  return `clockatoo-staff-notice-warning:v1:${instanceId}`;
}

/**
 * Notice Disclaimer - Resolve Storage.
 *
 * Uses the provided storage override in unit tests or falls back to
 * window.localStorage in the browser when available.
 *
 * @param {Web_Lib_NoticeDisclaimer_Storage} [storage] - Storage.
 *
 * @returns {Web_Lib_NoticeDisclaimer_ResolvedStorage}
 *
 * @since 1.0.0
 */
function resolveStorage(storage?: Web_Lib_NoticeDisclaimer_Storage): Web_Lib_NoticeDisclaimer_ResolvedStorage {
  if (storage !== undefined) {
    return storage;
  }

  if (typeof window === 'undefined') {
    return undefined;
  }

  try {
    return window['localStorage'];
  } catch {
    return undefined;
  }
}

/**
 * Notice Disclaimer - Has Acknowledged Notice Disclaimer.
 *
 * Checks whether the current browser has already acknowledged the one-time
 * staff notice legal disclaimer for this installation.
 *
 * @param {Web_Lib_NoticeDisclaimer_InstanceId} instanceId - Instance id.
 * @param {Web_Lib_NoticeDisclaimer_Storage}    [storage]  - Storage.
 *
 * @returns {Web_Lib_NoticeDisclaimer_Bool}
 *
 * @since 1.0.0
 */
export function hasAcknowledgedNoticeDisclaimer(instanceId: Web_Lib_NoticeDisclaimer_InstanceId, storage?: Web_Lib_NoticeDisclaimer_Storage): Web_Lib_NoticeDisclaimer_Bool {
  const target: Web_Lib_NoticeDisclaimer_ResolvedStorage = resolveStorage(storage);

  if (target === undefined) {
    return false;
  }

  try {
    return target.getItem(noticeDisclaimerKey(instanceId)) === 'true';
  } catch {
    return false;
  }
}

/**
 * Notice Disclaimer - Acknowledge Notice Disclaimer.
 *
 * Persists the one-time staff notice legal disclaimer acknowledgment so
 * administrators are never prompted twice across Setup Wizard Step 5 and
 * Settings -> Staff notice.
 *
 * @param {Web_Lib_NoticeDisclaimer_InstanceId} instanceId - Instance id.
 * @param {Web_Lib_NoticeDisclaimer_Storage}    [storage]  - Storage.
 *
 * @returns {Web_Lib_NoticeDisclaimer_Void}
 *
 * @since 1.0.0
 */
export function acknowledgeNoticeDisclaimer(instanceId: Web_Lib_NoticeDisclaimer_InstanceId, storage?: Web_Lib_NoticeDisclaimer_Storage): Web_Lib_NoticeDisclaimer_Void {
  const target: Web_Lib_NoticeDisclaimer_ResolvedStorage = resolveStorage(storage);

  if (target === undefined) {
    return;
  }

  try {
    target.setItem(noticeDisclaimerKey(instanceId), 'true');
  } catch {
    // Browsers that block storage can still keep the acknowledgment in memory for this visit.
  }

  return;
}
