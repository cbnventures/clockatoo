import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  describe,
  expect,
  it,
} from 'vitest';
import { z } from 'zod';

import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import {
  acknowledgeNotice,
  adminNotLegalAdviceBanner,
  getLatestNoticeVersion,
  hasPersonAcknowledgedNotice,
  publishStaffNotice,
  renderStaffNotice,
  republishNoticeIfPublished,
} from '../../lib/notice.js';
import { createPerson } from '../../lib/people.js';
import {
  migrateEvidenceDatabase,
  migrateRecordsDatabase,
} from '../../lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../../lib/settings.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_Notice_StaffNotice_Ack,
  Tests_Lib_Notice_StaffNotice_AckStatus,
  Tests_Lib_Notice_StaffNotice_Admin,
  Tests_Lib_Notice_StaffNotice_Clock,
  Tests_Lib_Notice_StaffNotice_Directory,
  Tests_Lib_Notice_StaffNotice_DisclaimerParagraphs,
  Tests_Lib_Notice_StaffNotice_Employee,
  Tests_Lib_Notice_StaffNotice_Evidence,
  Tests_Lib_Notice_StaffNotice_Preview,
  Tests_Lib_Notice_StaffNotice_Records,
  Tests_Lib_Notice_StaffNotice_Version,
} from '../../types/tests/lib/notice.test.d.ts';

/**
 * Tests - Lib - Notice - Staff Notice.
 *
 * Verifies placeholder phrase rendering, optional bullets, publish blocking
 * on missing fields, auto-republishing on notice settings changes, and staff
 * acknowledgments without exposing the Admin-only legal disclaimer to staff.
 *
 * @since 1.0.0
 */
describe('staffNotice', () => {
  it('blocks incomplete publish, renders exact phrases, auto-republishes on change, and records acknowledgments', async () => {
    const directory: Tests_Lib_Notice_StaffNotice_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-notice-test-'));

    try {
      const clock: Tests_Lib_Notice_StaffNotice_Clock = createFakeClock('2026-12-25T17:00:00.000Z');
      const records: Tests_Lib_Notice_StaffNotice_Records = new Database(join(directory, 'records.sqlite'));
      const evidence: Tests_Lib_Notice_StaffNotice_Evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

      migrateRecordsDatabase(records, clock);

      migrateEvidenceDatabase(evidence, clock);

      initializeSettings(records);

      const admin: Tests_Lib_Notice_StaffNotice_Admin = createUser(records, {
        displayName: 'Ada Lovelace',
        role: 'admin',
        username: 'ada',
      }, {
        actorId: 1,
        actorLabel: 'System',
        clock,
      });
      const employee: Tests_Lib_Notice_StaffNotice_Employee = createPerson(records, {
        checkinName: 'Jane Doe',
        firstName: 'Jane',
        lastName: 'Doe',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      // Publishing is blocked until required placeholders and backup option are filled.
      const blockedPreview: Tests_Lib_Notice_StaffNotice_Preview = renderStaffNotice(records, evidence, { clock });

      expect(blockedPreview['canPublish']).toBe(false);

      expect(blockedPreview['missingFields'].length).toBeGreaterThan(0);

      expect(() => publishStaffNotice(records, evidence, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      })).toThrow('before publishing');

      // Fill required settings with singular edge values (1 day, Keep forever, option B 1 day, review hold 1 more day, network provider).
      updateSettings(records, {
        away_clock_in_enabled: true,
        company_name: 'Acme Workshop',
        location_retention_days: 1,
        notice_backup_option: 'B',
        notice_backup_rolling_days: 1,
        notice_fallback_device_info: 'A shared company tablet is available at the front desk at no cost.',
        notice_network_provider: 'Example Proxy',
        photo_retention_days: 1,
        privacy_contact: 'HR Desk (hr@example.com)',
        records_retention_years: null,
        review_extra_days: 1,
        time_zone: 'America/Chicago',
        view_log_retention_days: 365,
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      const v1: Tests_Lib_Notice_StaffNotice_Version = publishStaffNotice(records, evidence, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      expect(z.string().uuid().safeParse(v1['version'])['success']).toBe(true);

      expect(v1['bodyMarkdown']).toContain(`**Notice Version:** ${v1['version']}`);

      expect(v1['bodyMarkdown']).toContain('after 1 day.');

      expect(v1['bodyMarkdown']).not.toContain('1 days');

      expect(v1['bodyMarkdown']).toContain('for up to 1 day');

      expect(v1['bodyMarkdown']).toContain('up to 1 more day after the normal period');

      expect(v1['bodyMarkdown']).toContain('are kept with no planned deletion date.');

      expect(v1['bodyMarkdown']).toContain('for 1 year.');

      expect(v1['bodyMarkdown']).toContain('through Example Proxy, a network service we use');

      expect(v1['bodyMarkdown']).toContain('Approved away days:');

      // Staff-facing published notice must never carry the Admin-only disclaimer banner.
      expect(v1['bodyMarkdown']).not.toContain('Not Legal Advice');

      expect(v1['bodyMarkdown']).not.toContain('It is not legal advice.');

      // Admin disclaimer banner uses two clean paragraphs without a redundant prefix.
      const disclaimerParagraphs: Tests_Lib_Notice_StaffNotice_DisclaimerParagraphs = adminNotLegalAdviceBanner.split('\n\n');

      expect(disclaimerParagraphs).toEqual([
        'This notice template is provided under the MIT License by CBN Ventures LLC as a plain-language starting point only. It is not legal advice.',
        'Retention, privacy, electronic monitoring, and wage-and-hour laws vary by state and country. You are solely responsible for your settings and for having qualified legal counsel review this notice for every place your employees work.',
      ]);

      expect(adminNotLegalAdviceBanner).not.toContain('Not Legal Advice:');

      // No unresolved {{...}} placeholders remain.
      expect(v1['bodyMarkdown']).not.toContain('{{');

      // Employee acknowledges v1.
      const ack: Tests_Lib_Notice_StaffNotice_Ack = acknowledgeNotice(records, {
        personId: employee['id'],
        version: v1['version'],
      }, clock);

      expect(ack['version']).toBe(v1['version']);

      const ackedV1: Tests_Lib_Notice_StaffNotice_AckStatus = hasPersonAcknowledgedNotice(records, employee['id'], v1['version']);

      expect(ackedV1).toBe(true);

      // Updating a notice-affecting setting republishes v2 in the same transaction.
      updateSettings(records, {
        away_clock_in_enabled: false,
        notice_backup_option: 'A',
        notice_network_provider: null,
        photo_retention_days: 90,
        records_retention_years: 4,
        review_extra_days: 0,
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
        onNoticeSettingsChanged: () => {
          republishNoticeIfPublished(records, evidence, {
            actorId: admin['id'],
            actorLabel: 'Ada Lovelace (admin)',
            clock,
          });

          return;
        },
      });

      const v2Row: Tests_Lib_Notice_StaffNotice_Preview = renderStaffNotice(records, evidence, { clock });

      expect(v2Row['nextVersion']).toBe('Assigned on publish');

      expect(v2Row['bodyMarkdown']).toContain('**Notice Version:** Assigned on publish');

      expect(v2Row['bodyMarkdown']).toContain('after 90 days.');

      expect(v2Row['bodyMarkdown']).toContain('for at least 4 years.');

      expect(v2Row['bodyMarkdown']).not.toContain('Open timesheet questions:');

      expect(v2Row['bodyMarkdown']).not.toContain('Approved away days:');

      expect(v2Row['bodyMarkdown']).not.toContain('Network provider:');

      // Employee now needs to acknowledge the republished v2 UUID.
      const v2Version: Tests_Lib_Notice_StaffNotice_Directory = (getLatestNoticeVersion(records) ?? { version: '' })['version'];

      expect(z.string().uuid().safeParse(v2Version)['success']).toBe(true);

      expect(v2Version).not.toBe(v1['version']);

      const ackedV2: Tests_Lib_Notice_StaffNotice_AckStatus = hasPersonAcknowledgedNotice(records, employee['id'], v2Version);

      expect(ackedV2).toBe(false);

      records.close();

      evidence.close();
    } finally {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  it('allows publishing without notice_fallback_device_info, omits the default device line, and keeps FALLBACK_DEVICE_INFO compatible', async () => {
    const directory: Tests_Lib_Notice_StaffNotice_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-notice-optional-device-'));

    try {
      const clock: Tests_Lib_Notice_StaffNotice_Clock = createFakeClock('2026-12-25T17:00:00.000Z');
      const records: Tests_Lib_Notice_StaffNotice_Records = new Database(join(directory, 'records.sqlite'));
      const evidence: Tests_Lib_Notice_StaffNotice_Evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

      migrateRecordsDatabase(records, clock);

      migrateEvidenceDatabase(evidence, clock);

      initializeSettings(records);

      const admin: Tests_Lib_Notice_StaffNotice_Admin = createUser(records, {
        displayName: 'Ada Lovelace',
        role: 'admin',
        username: 'ada',
      }, {
        actorId: 1,
        actorLabel: 'System',
        clock,
      });

      updateSettings(records, {
        company_name: 'Acme Workshop',
        notice_backup_option: 'A',
        notice_fallback_device_info: null,
        privacy_contact: 'HR Desk (hr@example.com)',
        time_zone: 'America/Chicago',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      const blankPreview: Tests_Lib_Notice_StaffNotice_Preview = renderStaffNotice(records, evidence, { clock });

      expect(blankPreview['canPublish']).toBe(true);

      expect(blankPreview['missingFields']).toEqual([]);

      expect(blankPreview['templateVariables']).toContain('{{OPTIONAL_DEVICE_OPTION_LINE}}');

      expect(blankPreview['templateVariables']).toContain('{{FALLBACK_DEVICE_INFO}}');

      expect(blankPreview['bodyMarkdown']).not.toContain('Device option:');

      expect(blankPreview['bodyMarkdown']).not.toContain('{{');

      expect(blankPreview['bodyMarkdown']).toContain('Accommodations:');

      const publishedBlank: Tests_Lib_Notice_StaffNotice_Version = publishStaffNotice(records, evidence, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      expect(publishedBlank['bodyMarkdown']).not.toContain('Device option:');

      // Custom template using {{FALLBACK_DEVICE_INFO}} directly still resolves without blocking.
      const customBlankPreview: Tests_Lib_Notice_StaffNotice_Preview = renderStaffNotice(records, evidence, {
        clock,
        templateOverride: 'Alt: {{FALLBACK_DEVICE_INFO}} ({{PRIVACY_CONTACT}})',
      });

      expect(customBlankPreview['canPublish']).toBe(true);

      expect(customBlankPreview['bodyMarkdown']).toBe('Alt:  (HR Desk (hr@example.com))');

      // When filled, the default template includes the Device option bullet and custom templates still resolve {{FALLBACK_DEVICE_INFO}}.
      updateSettings(records, {
        notice_fallback_device_info: 'Use the front-desk tablet.',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      const filledPreview: Tests_Lib_Notice_StaffNotice_Preview = renderStaffNotice(records, evidence, { clock });

      expect(filledPreview['bodyMarkdown']).toContain('- **Device option:** Use the front-desk tablet.');

      const customFilledPreview: Tests_Lib_Notice_StaffNotice_Preview = renderStaffNotice(records, evidence, {
        clock,
        templateOverride: 'Alt: {{FALLBACK_DEVICE_INFO}}',
      });

      expect(customFilledPreview['bodyMarkdown']).toBe('Alt: Use the front-desk tablet.');

      records.close();

      evidence.close();
    } finally {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  it('renders separate privacy and timesheet contacts and falls back for existing databases without timesheet_contact', async () => {
    const directory: Tests_Lib_Notice_StaffNotice_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-notice-split-contacts-'));

    try {
      const clock: Tests_Lib_Notice_StaffNotice_Clock = createFakeClock('2026-12-25T17:00:00.000Z');
      const records: Tests_Lib_Notice_StaffNotice_Records = new Database(join(directory, 'records.sqlite'));
      const evidence: Tests_Lib_Notice_StaffNotice_Evidence = new Database(join(directory, 'evidence.sqlite'), { secureDelete: true });

      migrateRecordsDatabase(records, clock);

      migrateEvidenceDatabase(evidence, clock);

      initializeSettings(records);

      const admin: Tests_Lib_Notice_StaffNotice_Admin = createUser(records, {
        displayName: 'Ada Lovelace',
        role: 'admin',
        username: 'ada',
      }, {
        actorId: 1,
        actorLabel: 'System',
        clock,
      });

      const emptyPreview: Tests_Lib_Notice_StaffNotice_Preview = renderStaffNotice(records, evidence, { clock });

      expect(emptyPreview['missingFields']).toContain('privacy contact');

      expect(emptyPreview['missingFields']).toContain('timesheet contact');

      // Existing install with only privacy_contact saved still renders and publishes without breaking.
      updateSettings(records, {
        company_name: 'Acme Workshop',
        notice_backup_option: 'A',
        privacy_contact: 'privacy@example.com',
        time_zone: 'America/Chicago',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      const legacyPreview: Tests_Lib_Notice_StaffNotice_Preview = renderStaffNotice(records, evidence, { clock });

      expect(legacyPreview['canPublish']).toBe(true);

      expect(legacyPreview['templateVariables']).toContain('{{PRIVACY_CONTACT}}');

      expect(legacyPreview['templateVariables']).toContain('{{TIMESHEET_CONTACT}}');

      expect(legacyPreview['bodyMarkdown']).toContain('For missed punches, time corrections, or pay-period questions, contact privacy@example.com.');

      expect(legacyPreview['bodyMarkdown']).toContain('For privacy, data, retention, or accommodation questions, contact privacy@example.com.');

      expect(legacyPreview['bodyMarkdown']).not.toContain('{{');

      // Simulate an existing DB missing the timesheet_contact row and re-running initializeSettings.
      records.run('DELETE FROM settings WHERE key = ?;', ['timesheet_contact']);

      initializeSettings(records);

      const seededPreview: Tests_Lib_Notice_StaffNotice_Preview = renderStaffNotice(records, evidence, { clock });

      expect(seededPreview['canPublish']).toBe(true);

      expect(seededPreview['bodyMarkdown']).toContain('For missed punches, time corrections, or pay-period questions, contact privacy@example.com.');

      // Setting a distinct timesheet_contact updates {{TIMESHEET_CONTACT}} independently from {{PRIVACY_CONTACT}}.
      updateSettings(records, {
        timesheet_contact: 'payroll@example.com',
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        clock,
      });

      const splitPreview: Tests_Lib_Notice_StaffNotice_Preview = renderStaffNotice(records, evidence, { clock });

      expect(splitPreview['canPublish']).toBe(true);

      expect(splitPreview['bodyMarkdown']).toContain('contact privacy@example.com.');

      expect(splitPreview['bodyMarkdown']).toContain('For missed punches, time corrections, or pay-period questions, contact payroll@example.com.');

      expect(splitPreview['bodyMarkdown']).toContain('For privacy, data, retention, or accommodation questions, contact privacy@example.com.');

      expect(splitPreview['bodyMarkdown']).not.toContain('{{');

      records.close();

      evidence.close();
    } finally {
      await rm(directory, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  return;
});
