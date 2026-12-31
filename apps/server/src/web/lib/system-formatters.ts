import type {
  Web_Lib_SystemFormatters_Bytes,
  Web_Lib_SystemFormatters_Count,
  Web_Lib_SystemFormatters_DetailValue,
  Web_Lib_SystemFormatters_FormattedNumber,
  Web_Lib_SystemFormatters_Iso,
  Web_Lib_SystemFormatters_Parts,
  Web_Lib_SystemFormatters_Run,
  Web_Lib_SystemFormatters_Text,
  Web_Lib_SystemFormatters_UnitIndex,
  Web_Lib_SystemFormatters_Units,
  Web_Lib_SystemFormatters_Value,
} from '@/types/web/lib/system-formatters.d.ts';

/**
 * System Formatters - Format Byte Size.
 *
 * Converts a raw byte count into a compact human-readable label such as
 * "256 KB" or "1.2 MB" for backup lists and summaries.
 *
 * @param {Web_Lib_SystemFormatters_Bytes} sizeBytes - Size bytes.
 *
 * @returns {Web_Lib_SystemFormatters_Text}
 *
 * @since 1.0.0
 */
export function formatByteSize(sizeBytes: Web_Lib_SystemFormatters_Bytes): Web_Lib_SystemFormatters_Text {
  if (Number.isFinite(sizeBytes) === false || sizeBytes <= 0) {
    return '0 B';
  }

  if (sizeBytes < 1024) {
    return `${String(Math.round(sizeBytes))} B`;
  }

  const units: Web_Lib_SystemFormatters_Units = [
    'B',
    'KB',
    'MB',
    'GB',
    'TB',
  ];
  let value: Web_Lib_SystemFormatters_Value = sizeBytes;
  let unitIndex: Web_Lib_SystemFormatters_UnitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  const fixed: Web_Lib_SystemFormatters_FormattedNumber = value.toFixed(1);
  let rounded: Web_Lib_SystemFormatters_FormattedNumber = (fixed.endsWith('.0') === true) ? fixed.slice(0, -2) : fixed;

  if (value >= 100 || Number.isInteger(value) === true) {
    rounded = String(Math.round(value));
  }

  return `${rounded} ${units[unitIndex] ?? 'B'}`;
}

/**
 * System Formatters - Format System Timestamp.
 *
 * Renders an ISO UTC timestamp as "YYYY-MM-DD HH:MM UTC" for compact status
 * rows on Settings -> System.
 *
 * @param {Web_Lib_SystemFormatters_Iso} isoTimestamp - Iso timestamp.
 *
 * @returns {Web_Lib_SystemFormatters_Text}
 *
 * @since 1.0.0
 */
export function formatSystemTimestamp(isoTimestamp: Web_Lib_SystemFormatters_Iso): Web_Lib_SystemFormatters_Text {
  return `${isoTimestamp.replace('T', ' ').slice(0, 16)} UTC`;
}

/**
 * System Formatters - Read Numeric Detail.
 *
 * Safely extracts a finite numeric field from a system_runs details object so
 * display formatters can degrade cleanly when legacy rows omit structured keys.
 *
 * @param {Web_Lib_SystemFormatters_DetailValue} value - Value.
 *
 * @returns {Web_Lib_SystemFormatters_Count}
 *
 * @since 1.0.0
 */
function readNumericDetail(value: Web_Lib_SystemFormatters_DetailValue): Web_Lib_SystemFormatters_Count {
  return (typeof value === 'number' && Number.isFinite(value) === true) ? value : undefined;
}

/**
 * System Formatters - Format Backup Run Summary.
 *
 * Builds a concise last-backup line with a human-readable size instead of raw
 * byte counts.
 *
 * @param {Web_Lib_SystemFormatters_Run} run - Run.
 *
 * @returns {Web_Lib_SystemFormatters_Text}
 *
 * @since 1.0.0
 */
export function formatBackupRunSummary(run: Web_Lib_SystemFormatters_Run): Web_Lib_SystemFormatters_Text {
  if (run === null) {
    return 'Not run yet (nightly at 2:30 AM)';
  }

  const timestamp: Web_Lib_SystemFormatters_Text = formatSystemTimestamp(run['lastRunAt']);

  if (run['status'] === 'failed') {
    return `Failed (${timestamp}) — ${run['summary']}`;
  }

  const sizeBytes: Web_Lib_SystemFormatters_Count = readNumericDetail(run['details']['sizeBytes']);

  if (sizeBytes !== undefined) {
    return `${timestamp} · ${formatByteSize(sizeBytes)}`;
  }

  return timestamp;
}

/**
 * System Formatters - Format Cleanup Run Summary.
 *
 * Builds a concise evidence cleanup summary that omits zero-count categories
 * and surfaces only removed or held counts.
 *
 * @param {Web_Lib_SystemFormatters_Run} run - Run.
 *
 * @returns {Web_Lib_SystemFormatters_Text}
 *
 * @since 1.0.0
 */
export function formatCleanupRunSummary(run: Web_Lib_SystemFormatters_Run): Web_Lib_SystemFormatters_Text {
  if (run === null) {
    return 'Not run yet (daily at 3:00 AM)';
  }

  const timestamp: Web_Lib_SystemFormatters_Text = formatSystemTimestamp(run['lastRunAt']);

  if (run['status'] === 'failed') {
    return `Failed (${timestamp}) — ${run['summary']}`;
  }

  const photosDeleted: Web_Lib_SystemFormatters_Count = readNumericDetail(run['details']['photosDeleted']);
  const locationsDeleted: Web_Lib_SystemFormatters_Count = readNumericDetail(run['details']['locationsDeleted']);
  const refusedDeleted: Web_Lib_SystemFormatters_Count = readNumericDetail(run['details']['refusedDeleted']);
  const viewsDeleted: Web_Lib_SystemFormatters_Count = readNumericDetail(run['details']['viewsDeleted']);
  const sessionsDeleted: Web_Lib_SystemFormatters_Count = readNumericDetail(run['details']['sessionsDeleted']);
  const skippedByHold: Web_Lib_SystemFormatters_Count = readNumericDetail(run['details']['skippedByHold']);

  if (
    photosDeleted === undefined
    || locationsDeleted === undefined
    || refusedDeleted === undefined
    || viewsDeleted === undefined
    || sessionsDeleted === undefined
    || skippedByHold === undefined
  ) {
    return `${timestamp} · ${run['summary']}`;
  }

  const parts: Web_Lib_SystemFormatters_Parts = [];

  if (photosDeleted > 0) {
    const label: Web_Lib_SystemFormatters_Text = (photosDeleted === 1) ? 'photo' : 'photos';

    parts.push(`${String(photosDeleted)} ${label}`);
  }

  if (locationsDeleted > 0) {
    const label: Web_Lib_SystemFormatters_Text = (locationsDeleted === 1) ? 'location' : 'locations';

    parts.push(`${String(locationsDeleted)} ${label}`);
  }

  if (refusedDeleted > 0) {
    const label: Web_Lib_SystemFormatters_Text = (refusedDeleted === 1) ? 'refused punch' : 'refused punches';

    parts.push(`${String(refusedDeleted)} ${label}`);
  }

  if (viewsDeleted > 0) {
    const label: Web_Lib_SystemFormatters_Text = (viewsDeleted === 1) ? 'view log' : 'view logs';

    parts.push(`${String(viewsDeleted)} ${label}`);
  }

  if (sessionsDeleted > 0) {
    const label: Web_Lib_SystemFormatters_Text = (sessionsDeleted === 1) ? 'expired session' : 'expired sessions';

    parts.push(`${String(sessionsDeleted)} ${label}`);
  }

  const holdSuffix: Web_Lib_SystemFormatters_Text = (skippedByHold > 0) ? ` (${String(skippedByHold)} held)` : '';

  if (parts.length === 0) {
    return `${timestamp} · Nothing to remove${holdSuffix}`;
  }

  return `${timestamp} · Removed ${parts.join(', ')}${holdSuffix}`;
}
