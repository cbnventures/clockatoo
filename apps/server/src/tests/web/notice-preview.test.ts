import {
  describe,
  expect,
  it,
} from 'vitest';

import { defaultNoticeTemplateMarkdown } from '@/lib/notice.js';
import {
  insertTemplateVariableToken,
  renderLiveNoticePreview,
  resolveNoticeTemplateVariables,
} from '@/web/lib/notice-preview.ts';

import type {
  Tests_Web_NoticePreview_InsertResult,
  Tests_Web_NoticePreview_Rendered,
  Tests_Web_NoticePreview_TokenMap,
  Tests_Web_NoticePreview_VariableList,
} from '@/types/tests/web/notice-preview.test.d.ts';

/**
 * Notice Preview - Render Live Notice Preview.
 *
 * Verifies that the browser live notice preview omits optional bullets when
 * blank and updates immediately as wizard fields change.
 *
 * @since 1.0.0
 */
describe('renderLiveNoticePreview', () => {
  it('omits optional device and proxy bullets when blank and renders live updates when filled', () => {
    const blankRendered: Tests_Web_NoticePreview_Rendered = renderLiveNoticePreview({
      awayClockInEnabled: false,
      backupOption: 'A',
      backupRollingDays: '',
      companyName: 'Acme Workshop',
      fallbackDeviceInfo: '',
      locationRetentionDays: 90,
      networkProvider: '',
      now: new Date('2026-12-28T14:00:00.000Z'),
      photoRetentionDays: 90,
      privacyContact: 'privacy@example.com',
      recordsRetentionYears: 4,
      refusedLogRetentionDays: 90,
      requireLocation: true,
      requirePhoto: true,
      reviewExtraDays: 0,
      templateMarkdown: defaultNoticeTemplateMarkdown,
      timesheetContact: 'payroll@example.com',
      timeZone: 'America/Chicago',
      viewLogRetentionDays: 365,
    });

    expect(blankRendered).toContain('# Acme Workshop');

    expect(blankRendered).toContain('privacy@example.com');

    expect(blankRendered).toContain('payroll@example.com');

    expect(blankRendered).not.toContain('Device option:');

    expect(blankRendered).not.toContain('Network provider:');

    expect(blankRendered).not.toContain('{{');

    const filledRendered: Tests_Web_NoticePreview_Rendered = renderLiveNoticePreview({
      awayClockInEnabled: false,
      backupOption: 'B',
      backupRollingDays: '30',
      companyName: 'Acme Workshop',
      fallbackDeviceInfo: 'Front-desk tablet available.',
      locationRetentionDays: 90,
      networkProvider: 'Cloudflare',
      now: new Date('2026-12-28T14:00:00.000Z'),
      photoRetentionDays: 90,
      privacyContact: 'privacy@example.com',
      recordsRetentionYears: 4,
      refusedLogRetentionDays: 90,
      requireLocation: true,
      requirePhoto: true,
      reviewExtraDays: 0,
      templateMarkdown: defaultNoticeTemplateMarkdown,
      timesheetContact: 'payroll@example.com',
      timeZone: 'America/Chicago',
      viewLogRetentionDays: 365,
    });

    expect(filledRendered).toContain('- **Device option:** Front-desk tablet available.');

    expect(filledRendered).toContain('through Cloudflare, a network service we use');

    expect(filledRendered).toContain('for up to 30 days');

    expect(filledRendered).toContain('For missed punches, time corrections, or pay-period questions, contact payroll@example.com.');

    expect(filledRendered).toContain('For privacy, data, retention, or accommodation questions, contact privacy@example.com.');

    expect(filledRendered).not.toContain('{{');

    return;
  });

  it('resolves all 22 active template variables with live values and empty strings for blank optionals', () => {
    const variables: Tests_Web_NoticePreview_VariableList = resolveNoticeTemplateVariables({
      awayClockInEnabled: false,
      backupOption: 'A',
      backupRollingDays: '',
      companyName: 'Acme Workshop',
      fallbackDeviceInfo: '',
      locationRetentionDays: 90,
      networkProvider: '',
      now: new Date('2026-12-28T14:00:00.000Z'),
      photoRetentionDays: 90,
      privacyContact: 'privacy@example.com',
      recordsRetentionYears: 4,
      refusedLogRetentionDays: 90,
      requireLocation: true,
      requirePhoto: true,
      reviewExtraDays: 0,
      timesheetContact: 'payroll@example.com',
      timeZone: 'America/Chicago',
      viewLogRetentionDays: 365,
    });
    const byToken: Tests_Web_NoticePreview_TokenMap = new Map(variables.map((entry) => [
      entry['token'],
      entry['value'],
    ]));

    expect(variables).toHaveLength(22);

    expect(byToken.get('{{COMPANY_NAME}}')).toBe('Acme Workshop');

    expect(byToken.get('{{EFFECTIVE_DATE}}')).toBe('December 28, 2026');

    expect(byToken.get('{{PRIVACY_CONTACT}}')).toBe('privacy@example.com');

    expect(byToken.get('{{TIMESHEET_CONTACT}}')).toBe('payroll@example.com');

    expect(byToken.get('{{FALLBACK_DEVICE_INFO}}')).toBe('');

    expect(byToken.get('{{NETWORK_PROVIDER}}')).toBe('');

    expect(byToken.get('{{BACKUP_ROLLING_PERIOD}}')).toBe('');

    expect(byToken.get('{{OPTIONAL_DEVICE_OPTION_LINE}}')).toBe('');

    expect(byToken.get('{{OPTIONAL_NETWORK_PROVIDER_LINE}}')).toBe('');

    expect(byToken.get('{{OPTIONAL_PHOTO_RETENTION_LINE}}')).toContain('90 days');

    expect(byToken.get('{{OPTIONAL_PHOTO_RETENTION_LINE}}')).not.toContain('{{');

    expect(byToken.get('{{LOCATION_OR_NETWORK_RETENTION_LINE}}')).toContain('90 days');

    expect(byToken.get('{{LOCATION_OR_NETWORK_RETENTION_LINE}}')).not.toContain('{{');

    expect(variables.some((entry) => entry['token'].includes('OFFICE_NETWORK'))).toBe(false);

    const updated: Tests_Web_NoticePreview_VariableList = resolveNoticeTemplateVariables({
      awayClockInEnabled: true,
      backupOption: 'B',
      backupRollingDays: '30',
      companyName: '',
      fallbackDeviceInfo: 'Front-desk tablet',
      locationRetentionDays: 30,
      networkProvider: 'Cloudflare',
      now: new Date('2026-12-28T14:00:00.000Z'),
      photoRetentionDays: 14,
      privacyContact: '',
      recordsRetentionYears: null,
      refusedLogRetentionDays: 14,
      requireLocation: false,
      requirePhoto: true,
      reviewExtraDays: 7,
      timesheetContact: '',
      timeZone: 'America/Chicago',
      viewLogRetentionDays: 730,
    });
    const updatedMap: Tests_Web_NoticePreview_TokenMap = new Map(updated.map((entry) => [
      entry['token'],
      entry['value'],
    ]));

    expect(updatedMap.get('{{COMPANY_NAME}}')).toBe('');

    expect(updatedMap.get('{{PRIVACY_CONTACT}}')).toBe('');

    expect(updatedMap.get('{{TIMESHEET_CONTACT}}')).toBe('');

    expect(updatedMap.get('{{BACKUP_ROLLING_PERIOD}}')).toBe('30 days');

    expect(updatedMap.get('{{BACKUP_RETENTION_NOTE}}')).toContain('30 days');

    expect(updatedMap.get('{{FALLBACK_DEVICE_INFO}}')).toBe('Front-desk tablet');

    expect(updatedMap.get('{{OPTIONAL_DEVICE_OPTION_LINE}}')).toBe('- **Device option:** Front-desk tablet');

    expect(updatedMap.get('{{NETWORK_PROVIDER}}')).toBe('Cloudflare');

    expect(updatedMap.get('{{OPTIONAL_NETWORK_PROVIDER_LINE}}')).toContain('through Cloudflare');

    expect(updatedMap.get('{{OPTIONAL_NETWORK_PROVIDER_LINE}}')).not.toContain('{{');

    expect(updatedMap.get('{{VIEW_LOG_PERIOD}}')).toBe('2 years');

    return;
  });

  it('inserts a variable token at the current selection or appends cleanly', () => {
    const insertedMiddle: Tests_Web_NoticePreview_InsertResult = insertTemplateVariableToken('Hello world', '{{COMPANY_NAME}}', 6, 6);

    expect(insertedMiddle).toEqual({
      nextCursor: 22,
      nextValue: 'Hello {{COMPANY_NAME}}world',
    });

    const replacedSelection: Tests_Web_NoticePreview_InsertResult = insertTemplateVariableToken('Contact HR today.', '{{PRIVACY_CONTACT}}', 8, 10);

    expect(replacedSelection).toEqual({
      nextCursor: 27,
      nextValue: 'Contact {{PRIVACY_CONTACT}} today.',
    });

    return;
  });

  return;
});
