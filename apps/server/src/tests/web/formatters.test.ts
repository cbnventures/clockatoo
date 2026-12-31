import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  formatDateTimeInZone,
  formatDecimalHours,
  formatHistoryActorLabel,
  formatHistoryDiff,
  formatHistorySummary,
  formatIsoDateToken,
  formatLocalTime24,
  formatSignedDecimalHours,
  formatSignedMinutes,
  formatTimeWithZone,
  formatWorkDateLabel,
  labelEntryType,
  labelExportFormat,
  labelFlagKind,
  labelHistoryAction,
  labelLocationResult,
  labelPeriodState,
  labelReasonCode,
  labelRefusalReason,
  labelWeekday,
  labelWorkweekHour,
} from '@/web/lib/formatters.ts';

/**
 * Formatters - Web Formatters.
 *
 * Exercises pure web formatting and label helper functions across normal,
 * edge, and fallback branches without requiring a browser DOM.
 *
 * @since 1.0.0
 */
describe('webFormatters', () => {
  it('formats dates, times, zones, and decimal hours', () => {
    expect(formatDateTimeInZone('2026-12-29T14:30:00.000Z', 'America/Chicago')).toContain('2026');

    expect(formatDateTimeInZone('2026-12-29T14:30:00.000Z', null)).toContain('2026');

    expect(formatDateTimeInZone('2026-12-29T14:30:00.000Z', 'Invalid/Zone')).toContain('2026');

    expect(formatDecimalHours(90)).toBe('1.50\u00A0h');

    expect(formatIsoDateToken('2026-12-29')).toBe('2026\u201112\u201129');

    expect(formatLocalTime24('2026-12-29T14:05:00.000Z', 'America/Chicago')).toBe('08:05');

    expect(formatLocalTime24('2026-12-29T00:05:00.000Z', 'UTC')).toBe('00:05');

    expect(formatLocalTime24('not-a-date', 'Invalid/Zone')).toBe('08:00');

    expect(formatWorkDateLabel('2026-12-25')).toContain('Dec 25, 2026');

    expect(formatWorkDateLabel('invalid')).toBe('invalid');

    expect(formatSignedMinutes(15)).toBe('+15 min');

    expect(formatSignedMinutes(0)).toBe('0 min');

    expect(formatSignedMinutes(-10)).toBe('-10 min');

    expect(formatSignedDecimalHours(30)).toBe('+0.50\u00A0h');

    expect(formatSignedDecimalHours(-75)).toBe('-1.25\u00A0h');

    expect(formatSignedDecimalHours(0)).toBe('0.00\u00A0h');

    expect(formatTimeWithZone('2026-12-29T14:00:00.000Z', 'America/Chicago', true, 'CST')).toContain('CST');

    expect(formatTimeWithZone('2026-12-29T14:00:00.000Z', 'America/Chicago', false, 'CST')).not.toContain('CST');

    expect(formatTimeWithZone('2026-12-29T14:00:00.000Z', 'America/Chicago')).not.toContain('CST');

    return;
  });

  it('formats history diffs, summaries, and actor labels', () => {
    expect(formatHistoryDiff('company_name', null, null, 'America/Chicago')).toBe('');

    expect(formatHistoryDiff('notice_template_markdown', 'old', 'new', 'America/Chicago')).toBe('Staff notice text updated');

    expect(formatHistoryDiff('export_presets', '{"a":1}', 'new', 'America/Chicago')).toBe('');

    expect(formatHistoryDiff('export_presets', 'old', '[1,2]', 'America/Chicago')).toBe('');

    expect(formatHistoryDiff('company_name', 'Old Co', 'New Co', 'America/Chicago')).toBe('Company name: Old Co \u2192 New Co');

    expect(formatHistoryDiff('custom_field', 'a', 'b', 'America/Chicago')).toBe('custom field: a \u2192 b');

    expect(formatHistoryDiff(null, 'a', 'b', 'America/Chicago')).toBe('Value: a \u2192 b');

    expect(formatHistoryDiff('start_at', '2026-12-29T14:00:00.000Z', '2026-12-29T15:00:00.000Z', 'America/Chicago')).toContain('Start time:');

    expect(formatHistoryDiff('minutes', '60', '90', 'America/Chicago')).toContain('Hours:');

    expect(formatHistoryDiff('flag_no_photo_enabled', 'true', 'false', 'America/Chicago')).toContain('No photo flag:');

    expect(formatHistorySummary('Manual entry created')).toBe('Manual entry created');

    expect(formatHistorySummary('Updated setting company_name.')).toBe('Updated company name.');

    expect(formatHistorySummary('Updated setting unknown_key')).toBe('Updated unknown key.');

    expect(formatHistoryActorLabel('Ada')).toBe('Ada');

    expect(formatHistoryActorLabel('(admin)')).toBe('(admin)');

    expect(formatHistoryActorLabel('admin (admin)')).toBe('admin');

    expect(formatHistoryActorLabel('Ada Lovelace (ada)')).toBe('Ada Lovelace (ada)');

    return;
  });

  it('maps entry types, flag kinds, locations, reasons, and refusals', () => {
    expect(labelEntryType('worked')).toBe('Worked');

    expect(labelEntryType('client_site')).toBe('Client site');

    expect(labelEntryType('remote')).toBe('Remote');

    expect(labelEntryType('pto')).toBe('PTO');

    expect(labelEntryType('sick')).toBe('Sick');

    expect(labelEntryType('holiday')).toBe('Holiday');

    expect(labelFlagKind('missing_clock_out')).toBe('Missing clock-out');

    expect(labelFlagKind('outside_area')).toBe('Outside the office area');

    expect(labelFlagKind('location_unclear')).toBe('Location unclear');

    expect(labelFlagKind('no_location')).toBe('No location');

    expect(labelFlagKind('no_photo')).toBe('No photo');

    expect(labelFlagKind('short_shift')).toBe('Short shift');

    expect(labelFlagKind('long_shift')).toBe('Long shift');

    expect(labelFlagKind('short_meal_break')).toBe('Short meal break');

    expect(labelFlagKind('notice_not_acknowledged')).toBe('Notice not acknowledged');

    expect(labelFlagKind('fix_request')).toBe('Fix request');

    expect(labelLocationResult('inside')).toBe('Inside office area');

    expect(labelLocationResult('outside')).toBe('Outside office area');

    expect(labelLocationResult('unclear')).toBe('Location unclear');

    expect(labelLocationResult('exempt')).toBe('Location exempt');

    expect(labelLocationResult('notice_pending')).toBe('Notice pending (no location captured)');

    expect(labelLocationResult('shared_device')).toBe('Shared office device');

    expect(labelLocationResult('away')).toBe('Approved away day');

    expect(labelLocationResult('none')).toBe('No location recorded');

    expect(labelReasonCode(null)).toBe('');

    expect(labelReasonCode('')).toBe('');

    expect(labelReasonCode('forgot_punch')).not.toBe('');

    expect(labelReasonCode('custom_code')).toBe('custom_code');

    expect(labelRefusalReason('off_network')).toBe('Not on the office network');

    expect(labelRefusalReason('signed_out')).toBe('Phone signed out');

    expect(labelRefusalReason('device_revoked')).toBe('Phone access revoked');

    expect(labelRefusalReason('camera_blocked')).toBe('Camera blocked');

    expect(labelRefusalReason('location_blocked')).toBe('Location blocked');

    expect(labelRefusalReason('pin_locked')).toBe('PIN locked');

    expect(labelRefusalReason('rate_limited')).toBe('Too many attempts');

    expect(labelRefusalReason('other_reason')).toBe('other_reason');

    return;
  });

  it('maps period states, weekdays, workweek hours, actions, and export formats', () => {
    expect(labelHistoryAction('approve')).toBe('Approved');

    expect(labelHistoryAction('custom_action')).toBe('Custom action');

    expect(labelHistoryAction('')).toBe('');

    expect(labelPeriodState('locked', 2)).toBe('Locked · Revision 2');

    expect(labelPeriodState('open', 1)).toBe('Reopened · Revision 1');

    expect(labelPeriodState('open', 0)).toBe('Open');

    expect(labelWeekday(1)).toBe('Monday');

    expect(labelWeekday(99)).toBe('Sunday');

    expect(labelWorkweekHour(6)).toBe('6:00 AM');

    expect(labelWorkweekHour(99)).toBe('12:00 AM');

    expect(labelExportFormat('pdf', null, true)).toBe('Draft PDF timesheet');

    expect(labelExportFormat('pdf', null, false)).toBe('PDF timesheet');

    expect(labelExportFormat('csv_period', null, false)).toBe('Period totals CSV');

    expect(labelExportFormat('csv_workweek', null, false)).toBe('Workweek totals CSV');

    expect(labelExportFormat('csv_daily', null, false)).toBe('Daily lines CSV');

    expect(labelExportFormat('xlsx', null, false)).toBe('Excel workbook (.xlsx)');

    expect(labelExportFormat('payroll_csv', 'quickbooks_payroll', false)).toBe('QuickBooks Payroll CSV');

    expect(labelExportFormat('payroll_csv', 'adp_run', false)).toBe('RUN Powered by ADP CSV');

    expect(labelExportFormat('payroll_csv', 'paychex_flex', false)).toContain('Paychex');

    expect(labelExportFormat('payroll_csv', 'gusto', false)).toBe('payroll_csv');

    expect(labelExportFormat('payroll_csv', null, false)).not.toBe('');

    return;
  });

  return;
});
