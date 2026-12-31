import { randomUUID } from 'node:crypto';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import { getPersonById } from './people.js';
import { getAllSettings } from './settings.js';

import type {
  Lib_Notice_AcknowledgeNotice_Clock,
  Lib_Notice_AcknowledgeNotice_Database,
  Lib_Notice_AcknowledgeNotice_DeviceId,
  Lib_Notice_AcknowledgeNotice_ExistingRow,
  Lib_Notice_AcknowledgeNotice_Input,
  Lib_Notice_AcknowledgeNotice_NowIso,
  Lib_Notice_AcknowledgeNotice_Person,
  Lib_Notice_AcknowledgeNotice_Returns,
  Lib_Notice_AcknowledgeNotice_VersionRow,
  Lib_Notice_AdminNotLegalAdviceBanner,
  Lib_Notice_DefaultNoticeTemplateMarkdown,
  Lib_Notice_FormatDaysPhrase_Days,
  Lib_Notice_FormatDaysPhrase_Returns,
  Lib_Notice_FormatEffectiveDate_Instant,
  Lib_Notice_FormatEffectiveDate_Returns,
  Lib_Notice_FormatEffectiveDate_TimeZone,
  Lib_Notice_FormatViewLogPhrase_Days,
  Lib_Notice_FormatViewLogPhrase_Returns,
  Lib_Notice_FormatViewLogPhrase_Years,
  Lib_Notice_GetLatestNoticeVersion_Database,
  Lib_Notice_GetLatestNoticeVersion_Returns,
  Lib_Notice_GetLatestNoticeVersion_Row,
  Lib_Notice_HasPersonAcknowledgedNotice_Database,
  Lib_Notice_HasPersonAcknowledgedNotice_PersonId,
  Lib_Notice_HasPersonAcknowledgedNotice_Returns,
  Lib_Notice_HasPersonAcknowledgedNotice_Row,
  Lib_Notice_HasPersonAcknowledgedNotice_Version,
  Lib_Notice_HasStoredEvidence_Column,
  Lib_Notice_HasStoredEvidence_Evidence,
  Lib_Notice_HasStoredEvidence_Returns,
  Lib_Notice_HasStoredEvidence_Row,
  Lib_Notice_ListNoticeAcknowledgments_Ack,
  Lib_Notice_ListNoticeAcknowledgments_AckRows,
  Lib_Notice_ListNoticeAcknowledgments_Database,
  Lib_Notice_ListNoticeAcknowledgments_Latest,
  Lib_Notice_ListNoticeAcknowledgments_LatestByPerson,
  Lib_Notice_ListNoticeAcknowledgments_PeopleRows,
  Lib_Notice_ListNoticeAcknowledgments_PersonId,
  Lib_Notice_ListNoticeAcknowledgments_Returns,
  Lib_Notice_ListNoticeAcknowledgments_Role,
  Lib_Notice_ListNoticeAcknowledgments_Version,
  Lib_Notice_ListNoticeVersions_Database,
  Lib_Notice_ListNoticeVersions_Returns,
  Lib_Notice_ListNoticeVersions_Rows,
  Lib_Notice_MapNoticeVersionRow_Returns,
  Lib_Notice_MapNoticeVersionRow_Row,
  Lib_Notice_PublishStaffNotice_Clock,
  Lib_Notice_PublishStaffNotice_Context,
  Lib_Notice_PublishStaffNotice_Evidence,
  Lib_Notice_PublishStaffNotice_NowIso,
  Lib_Notice_PublishStaffNotice_Preview,
  Lib_Notice_PublishStaffNotice_Records,
  Lib_Notice_PublishStaffNotice_Returns,
  Lib_Notice_PublishStaffNotice_Row,
  Lib_Notice_PublishStaffNotice_Version,
  Lib_Notice_RenderStaffNotice_AwayLine,
  Lib_Notice_RenderStaffNotice_BackupNote,
  Lib_Notice_RenderStaffNotice_BodyMarkdown,
  Lib_Notice_RenderStaffNotice_Clock,
  Lib_Notice_RenderStaffNotice_DeviceOptionLine,
  Lib_Notice_RenderStaffNotice_EffectiveTimesheetContact,
  Lib_Notice_RenderStaffNotice_Evidence,
  Lib_Notice_RenderStaffNotice_HasLocations,
  Lib_Notice_RenderStaffNotice_HasPhotos,
  Lib_Notice_RenderStaffNotice_Line,
  Lib_Notice_RenderStaffNotice_LocationLine,
  Lib_Notice_RenderStaffNotice_MapLinksLine,
  Lib_Notice_RenderStaffNotice_MissingFields,
  Lib_Notice_RenderStaffNotice_NextVersion,
  Lib_Notice_RenderStaffNotice_Options,
  Lib_Notice_RenderStaffNotice_PhotoLine,
  Lib_Notice_RenderStaffNotice_ProviderLine,
  Lib_Notice_RenderStaffNotice_Records,
  Lib_Notice_RenderStaffNotice_RecordsPhrase,
  Lib_Notice_RenderStaffNotice_RenderedLines,
  Lib_Notice_RenderStaffNotice_Replacements,
  Lib_Notice_RenderStaffNotice_Returns,
  Lib_Notice_RenderStaffNotice_ReviewHoldPeriod,
  Lib_Notice_RenderStaffNotice_ReviewLine,
  Lib_Notice_RenderStaffNotice_RollingPeriod,
  Lib_Notice_RenderStaffNotice_Settings,
  Lib_Notice_RenderStaffNotice_Template,
  Lib_Notice_RenderStaffNotice_Unresolved,
  Lib_Notice_RepublishNoticeIfPublished_Clock,
  Lib_Notice_RepublishNoticeIfPublished_Context,
  Lib_Notice_RepublishNoticeIfPublished_Evidence,
  Lib_Notice_RepublishNoticeIfPublished_Latest,
  Lib_Notice_RepublishNoticeIfPublished_NowIso,
  Lib_Notice_RepublishNoticeIfPublished_Preview,
  Lib_Notice_RepublishNoticeIfPublished_Records,
  Lib_Notice_RepublishNoticeIfPublished_Returns,
  Lib_Notice_RepublishNoticeIfPublished_Row,
  Lib_Notice_RepublishNoticeIfPublished_Version,
} from '../types/lib/notice.d.ts';

/**
 * Lib - Notice - Admin Not Legal Advice Banner.
 *
 * Plain disclaimer shown in the Staff notice console and kept out of the
 * staff-facing published notice body.
 *
 * @since 1.0.0
 */
export const adminNotLegalAdviceBanner: Lib_Notice_AdminNotLegalAdviceBanner = [
  'This notice template is provided under the MIT License by CBN Ventures LLC as a plain-language starting point only. It is not legal advice.',
  'Retention, privacy, electronic monitoring, and wage-and-hour laws vary by state and country. You are solely responsible for your settings and for having qualified legal counsel review this notice for every place your employees work.',
].join('\n\n');

/**
 * Lib - Notice - Default Notice Template Markdown.
 *
 * Open-source public staff notice template combining sections 1 to 4, 6 and 7
 * with the dynamic phrase-rendered section 5 and optional feature bullets.
 *
 * @since 1.0.0
 */
export const defaultNoticeTemplateMarkdown: Lib_Notice_DefaultNoticeTemplateMarkdown = [
  '# {{COMPANY_NAME}}',
  '## Employee Time Clock Notice & Acknowledgment',
  '',
  '**Effective Date:** {{EFFECTIVE_DATE}}',
  '**Notice Version:** {{NOTICE_VERSION}}',
  '',
  '### 1. Why We Use This Time Clock',
  '{{COMPANY_NAME}} uses a self-hosted web time clock to record work hours accurately and support payroll compliance.',
  '',
  '### 2. What Information Is Collected at Clock-In and Clock-Out',
  'When you actively submit a **Clock In** or **Clock Out**, the system records:',
  '- **Server timestamp:** The official punch time recorded by our server.',
  '- **Live punch photo (if enabled):** One live browser camera photo captured at the moment of the punch for human visual review only. No photo-library uploads and no audio recording.',
  '- **Point-in-time location check (if enabled):** Your browser\'s location at the moment of the punch.',
  '{{OPTIONAL_AWAY_DAYS_LINE}}',
  '',
  '### 3. What This System Does NOT Do',
  '- **No biometrics or facial recognition:** This software does not perform facial recognition, extract face geometry, run liveness detection, or send photos to AI/vision services.',
  '- **No off-clock or background tracking:** Location and camera permissions are used only when you actively tap Clock In or Clock Out.',
  '- **No access to personal phone data:** The web app cannot view your saved photos, messages, contacts, or other apps.',
  '',
  '### 4. Device Choice & Accommodations',
  '{{OPTIONAL_DEVICE_OPTION_LINE}}',
  '- **Accommodations:** To request a photo-exempt or alternative clock-in method for medical, religious, or device reasons, contact {{PRIVACY_CONTACT}}.',
  '',
  '### 5. How Long We Keep Records',
  '{{OPTIONAL_PHOTO_RETENTION_LINE}}',
  '{{LOCATION_OR_NETWORK_RETENTION_LINE}}',
  '- **Refused clock-in attempts:** The time, device and reason for a refused attempt are kept for {{REFUSED_LOG_PERIOD}}. The network address seen is deleted then, or after {{LOCATION_RETENTION_PERIOD}} if that comes first.',
  '- **Hours and time records:** Your clock-in and clock-out times, hours, time entries, approvals and the change history (including notice acknowledgments) are kept {{RECORDS_RETENTION_PHRASE}}. Wage-and-hour and tax recordkeeping laws set a minimum period for these records, and we cannot delete them before that minimum ends, even on request.',
  '- **Who viewed your photos and locations:** The log of which managers and administrators viewed your punch photos or locations is kept for {{VIEW_LOG_PERIOD}}.',
  '- **Backups:** {{BACKUP_RETENTION_NOTE}} While a legal hold applies, a separate protected copy of only the held items may be kept, and it is deleted when the hold ends.',
  '{{OPTIONAL_NETWORK_PROVIDER_LINE}}',
  '- **Legal holds:** If there is a pay dispute, an audit, a government complaint or a lawsuit, or one is reasonably expected, we may place a legal hold. A hold pauses automatic deletion of the records it covers, and those records cannot be deleted, even on request, until the hold is lifted. When it is lifted, the normal schedule resumes and anything past its period is deleted at the next nightly cleanup.',
  '- **If these periods change:** We publish an updated notice first. A longer period applies only to information collected after the updated notice. A shorter period applies to everything at the next nightly cleanup.',
  '{{OPTIONAL_REVIEW_HOLD_LINE}}',
  '',
  '### 6. Access, Auditability & Questions',
  '- Access to verification photos and location checks is restricted to authorized managers and administrators, and views are audit-logged.',
  '- You can review your own hours and any logged edits (including the reason for any edit). For missed punches, time corrections, or pay-period questions, contact {{TIMESHEET_CONTACT}}.',
  '- For privacy, data, retention, or accommodation questions, contact {{PRIVACY_CONTACT}}.',
  '{{OPTIONAL_MAP_LINKS_LINE}}',
  '',
  '### 7. Employee Acknowledgment',
  'I acknowledge that I received and read this notice before using the time clock.',
].join('\n');

/**
 * Lib - Notice - Acknowledge Notice.
 *
 * Records one immutable staff notice acknowledgment row and appends a History
 * entry, returning the existing record idempotently if already acknowledged.
 *
 * @param {Lib_Notice_AcknowledgeNotice_Database} database - Database.
 * @param {Lib_Notice_AcknowledgeNotice_Input}    input    - Input.
 * @param {Lib_Notice_AcknowledgeNotice_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Notice_AcknowledgeNotice_Returns}
 *
 * @since 1.0.0
 */
export function acknowledgeNotice(database: Lib_Notice_AcknowledgeNotice_Database, input: Lib_Notice_AcknowledgeNotice_Input, clock: Lib_Notice_AcknowledgeNotice_Clock = systemClock): Lib_Notice_AcknowledgeNotice_Returns {
  return database.transaction(() => {
    const versionRow: Lib_Notice_AcknowledgeNotice_VersionRow = database.get(
      'SELECT version FROM notice_versions WHERE version = ?;',
      [input['version']],
    );

    if (versionRow === undefined) {
      throw new Error('Notice version not found.');
    }

    const existingRow: Lib_Notice_AcknowledgeNotice_ExistingRow = database.get(
      'SELECT person_id, version, acknowledged_at, device_id FROM notice_acknowledgments WHERE person_id = ? AND version = ?;',
      [
        input['personId'],
        input['version'],
      ],
    );

    if (existingRow !== undefined) {
      return {
        acknowledgedAt: String(existingRow['acknowledged_at']),
        deviceId: (typeof existingRow['device_id'] === 'number') ? existingRow['device_id'] : null,
        personId: Number(existingRow['person_id']),
        version: String(existingRow['version']),
      };
    }

    const person: Lib_Notice_AcknowledgeNotice_Person = getPersonById(database, input['personId']);

    if (person === undefined || person['status'] !== 'active') {
      throw new Error('This person is no longer active.');
    }

    const nowIso: Lib_Notice_AcknowledgeNotice_NowIso = clock.now().toISOString();
    const deviceId: Lib_Notice_AcknowledgeNotice_DeviceId = input['deviceId'] ?? null;

    database.run(
      'INSERT INTO notice_acknowledgments (person_id, version, acknowledged_at, device_id) VALUES (?, ?, ?, ?);',
      [
        input['personId'],
        input['version'],
        nowIso,
        deviceId,
      ],
    );

    appendHistory(database, {
      action: 'notice_acknowledge',
      actorId: person['id'],
      actorLabel: `${person['displayName']} (employee)`,
      actorType: 'person',
      entityId: String(input['version']),
      entityType: 'notice_acknowledgment',
      newValue: String(input['version']),
      occurredAt: nowIso,
      summary: `${person['displayName']} acknowledged staff notice version ${String(input['version'])}.`,
    });

    return {
      acknowledgedAt: nowIso,
      deviceId,
      personId: input['personId'],
      version: input['version'],
    };
  });
}

/**
 * Lib - Notice - Get Latest Notice Version.
 *
 * Returns the most recently published notice version or null when no notice
 * has been published yet.
 *
 * @param {Lib_Notice_GetLatestNoticeVersion_Database} database - Database.
 *
 * @returns {Lib_Notice_GetLatestNoticeVersion_Returns}
 *
 * @since 1.0.0
 */
export function getLatestNoticeVersion(database: Lib_Notice_GetLatestNoticeVersion_Database): Lib_Notice_GetLatestNoticeVersion_Returns {
  const row: Lib_Notice_GetLatestNoticeVersion_Row = database.get(
    'SELECT version, body_markdown, published_at, published_by FROM notice_versions ORDER BY published_at DESC, rowid DESC LIMIT 1;',
    [],
  );

  return (row === undefined) ? null : mapNoticeVersionRow(row);
}

/**
 * Lib - Notice - Has Person Acknowledged Notice.
 *
 * Checks whether a person has an acknowledgment recorded for a specific
 * published notice version.
 *
 * @param {Lib_Notice_HasPersonAcknowledgedNotice_Database} database - Database.
 * @param {Lib_Notice_HasPersonAcknowledgedNotice_PersonId} personId - Person id.
 * @param {Lib_Notice_HasPersonAcknowledgedNotice_Version}  version  - Version.
 *
 * @returns {Lib_Notice_HasPersonAcknowledgedNotice_Returns}
 *
 * @since 1.0.0
 */
export function hasPersonAcknowledgedNotice(database: Lib_Notice_HasPersonAcknowledgedNotice_Database, personId: Lib_Notice_HasPersonAcknowledgedNotice_PersonId, version: Lib_Notice_HasPersonAcknowledgedNotice_Version): Lib_Notice_HasPersonAcknowledgedNotice_Returns {
  const row: Lib_Notice_HasPersonAcknowledgedNotice_Row = database.get(
    'SELECT 1 AS present FROM notice_acknowledgments WHERE person_id = ? AND version = ?;',
    [
      personId,
      version,
    ],
  );

  return row !== undefined;
}

/**
 * Lib - Notice - List Notice Acknowledgments.
 *
 * Lists every active person along with the most recent staff notice version
 * they have acknowledged and whether they are current with the latest version.
 *
 * @param {Lib_Notice_ListNoticeAcknowledgments_Database} database - Database.
 *
 * @returns {Lib_Notice_ListNoticeAcknowledgments_Returns}
 *
 * @since 1.0.0
 */
export function listNoticeAcknowledgments(database: Lib_Notice_ListNoticeAcknowledgments_Database): Lib_Notice_ListNoticeAcknowledgments_Returns {
  const latest: Lib_Notice_ListNoticeAcknowledgments_Latest = getLatestNoticeVersion(database);
  const peopleRows: Lib_Notice_ListNoticeAcknowledgments_PeopleRows = database.all(
    'SELECT id, display_name FROM people WHERE status = \'active\' ORDER BY display_name COLLATE NOCASE ASC;',
    [],
  );
  const ackRows: Lib_Notice_ListNoticeAcknowledgments_AckRows = database.all(
    'SELECT a.person_id, a.version, a.acknowledged_at FROM notice_acknowledgments AS a INNER JOIN notice_versions AS v ON v.version = a.version ORDER BY v.published_at DESC, v.rowid DESC;',
    [],
  );
  const latestByPerson: Lib_Notice_ListNoticeAcknowledgments_LatestByPerson = new Map();

  for (const row of ackRows) {
    const personId: Lib_Notice_ListNoticeAcknowledgments_PersonId = Number(row['person_id']);

    if (latestByPerson.has(personId) === false) {
      latestByPerson.set(personId, row);
    }
  }

  return peopleRows.map((personRow) => {
    const personId: Lib_Notice_ListNoticeAcknowledgments_PersonId = Number(personRow['id']);
    const ack: Lib_Notice_ListNoticeAcknowledgments_Ack = latestByPerson.get(personId);
    const version: Lib_Notice_ListNoticeAcknowledgments_Version = (ack === undefined) ? null : String(ack['version']);
    const role: Lib_Notice_ListNoticeAcknowledgments_Role = 'employee';

    return {
      acknowledgedAt: (ack === undefined) ? null : String(ack['acknowledged_at']),
      acknowledgedVersion: version,
      current: latest !== null && version === latest['version'],
      displayName: String(personRow['display_name']),
      personId,
      role,
    };
  });
}

/**
 * Lib - Notice - List Notice Versions.
 *
 * Returns all published staff notice versions newest first for administrator
 * reference in Settings -> Staff notice.
 *
 * @param {Lib_Notice_ListNoticeVersions_Database} database - Database.
 *
 * @returns {Lib_Notice_ListNoticeVersions_Returns}
 *
 * @since 1.0.0
 */
export function listNoticeVersions(database: Lib_Notice_ListNoticeVersions_Database): Lib_Notice_ListNoticeVersions_Returns {
  const rows: Lib_Notice_ListNoticeVersions_Rows = database.all(
    'SELECT version, body_markdown, published_at, published_by FROM notice_versions ORDER BY published_at DESC, rowid DESC;',
    [],
  );

  return rows.map((row) => mapNoticeVersionRow(row));
}

/**
 * Lib - Notice - Publish Staff Notice.
 *
 * Validates that every required placeholder and backup option is configured,
 * writes a new immutable notice_versions row, and logs notice_publish.
 *
 * @param {Lib_Notice_PublishStaffNotice_Records}  records  - Records.
 * @param {Lib_Notice_PublishStaffNotice_Evidence} evidence - Evidence.
 * @param {Lib_Notice_PublishStaffNotice_Context}  context  - Context.
 *
 * @returns {Lib_Notice_PublishStaffNotice_Returns}
 *
 * @since 1.0.0
 */
export function publishStaffNotice(records: Lib_Notice_PublishStaffNotice_Records, evidence: Lib_Notice_PublishStaffNotice_Evidence, context: Lib_Notice_PublishStaffNotice_Context): Lib_Notice_PublishStaffNotice_Returns {
  const clock: Lib_Notice_PublishStaffNotice_Clock = context['clock'] ?? systemClock;

  return records.transaction(() => {
    const version: Lib_Notice_PublishStaffNotice_Version = randomUUID();
    const preview: Lib_Notice_PublishStaffNotice_Preview = renderStaffNotice(records, evidence, {
      clock,
      versionOverride: version,
    });

    if (preview['canPublish'] === false) {
      throw new Error(`Fill in ${preview['missingFields'].join(', ')} before publishing the staff notice.`);
    }

    const nowIso: Lib_Notice_PublishStaffNotice_NowIso = clock.now().toISOString();

    records.run(
      'INSERT INTO notice_versions (version, body_markdown, published_at, published_by) VALUES (?, ?, ?, ?);',
      [
        version,
        preview['bodyMarkdown'],
        nowIso,
        context['actorId'],
      ],
    );

    appendHistory(records, {
      action: 'notice_publish',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      entityId: version,
      entityType: 'notice_version',
      newValue: version,
      occurredAt: nowIso,
      summary: `Published staff notice version ${version}.`,
    });

    const row: Lib_Notice_PublishStaffNotice_Row = records.get(
      'SELECT version, body_markdown, published_at, published_by FROM notice_versions WHERE version = ?;',
      [version],
    );

    if (row === undefined) {
      throw new Error('Could not read published staff notice.');
    }

    return mapNoticeVersionRow(row);
  });
}

/**
 * Lib - Notice - Render Staff Notice.
 *
 * Renders the staff notice template against current settings and stored
 * evidence using full phrases with units, listing any blanks blocking publish.
 *
 * @param {Lib_Notice_RenderStaffNotice_Records}   records   - Records.
 * @param {Lib_Notice_RenderStaffNotice_Evidence}  evidence  - Evidence.
 * @param {Lib_Notice_RenderStaffNotice_Options}   [options] - Options.
 *
 * @returns {Lib_Notice_RenderStaffNotice_Returns}
 *
 * @since 1.0.0
 */
export function renderStaffNotice(records: Lib_Notice_RenderStaffNotice_Records, evidence: Lib_Notice_RenderStaffNotice_Evidence, options?: Lib_Notice_RenderStaffNotice_Options): Lib_Notice_RenderStaffNotice_Returns {
  const clock: Lib_Notice_RenderStaffNotice_Clock = (options !== undefined && options['clock'] !== undefined) ? options['clock'] : systemClock;
  const settings: Lib_Notice_RenderStaffNotice_Settings = getAllSettings(records);
  const nextVersion: Lib_Notice_RenderStaffNotice_NextVersion = (options !== undefined && options['versionOverride'] !== undefined) ? options['versionOverride'] : 'Assigned on publish';
  const missingFields: Lib_Notice_RenderStaffNotice_MissingFields = [];

  if (settings['company_name'] === null) {
    missingFields.push('company name');
  }

  const effectiveTimesheetContact: Lib_Notice_RenderStaffNotice_EffectiveTimesheetContact = settings['timesheet_contact'] ?? settings['privacy_contact'];

  if (settings['privacy_contact'] === null) {
    missingFields.push('privacy contact');
  }

  if (effectiveTimesheetContact === null) {
    missingFields.push('timesheet contact');
  }

  if (settings['notice_backup_option'] === null) {
    missingFields.push('backup note (option A or B)');
  }

  if (
    settings['notice_backup_option'] === 'B'
    && settings['notice_backup_rolling_days'] === null
  ) {
    missingFields.push('backup rolling days');
  }

  const template: Lib_Notice_RenderStaffNotice_Template = (
    options !== undefined
    && options['templateOverride'] !== undefined
    && options['templateOverride'].trim() !== ''
  ) ? options['templateOverride'] : (settings['notice_template_markdown'] ?? defaultNoticeTemplateMarkdown);
  const hasPhotos: Lib_Notice_RenderStaffNotice_HasPhotos = settings['require_photo'] === true || hasStoredEvidence(evidence, 'photo_jpeg') === true;
  const hasLocations: Lib_Notice_RenderStaffNotice_HasLocations = settings['require_location'] === true || hasStoredEvidence(evidence, 'latitude') === true;
  const rollingPeriod: Lib_Notice_RenderStaffNotice_RollingPeriod = (settings['notice_backup_rolling_days'] === null) ? '{{BACKUP_ROLLING_PERIOD}}' : formatDaysPhrase(settings['notice_backup_rolling_days']);
  let backupNote: Lib_Notice_RenderStaffNotice_BackupNote = '{{BACKUP_RETENTION_NOTE}}';

  if (settings['notice_backup_option'] === 'A') {
    backupNote = 'Punch photos, exact locations and network addresses are stored separately and are not copied into our long-term backups, so once they are deleted from the time clock, no backup keeps them.';
  } else if (settings['notice_backup_option'] === 'B') {
    backupNote = `Our backups may contain punch photos, exact locations and network addresses. Backups are encrypted and overwritten on a rolling basis, so a deleted item can remain in a backup for up to ${rollingPeriod} after it is deleted from the time clock.`;
  }

  const recordsPhrase: Lib_Notice_RenderStaffNotice_RecordsPhrase = (settings['records_retention_years'] === null) ? 'with no planned deletion date' : `for at least ${String(settings['records_retention_years'])} years`;
  const reviewHoldPeriod: Lib_Notice_RenderStaffNotice_ReviewHoldPeriod = (settings['review_extra_days'] === 1) ? '1 more day' : `${String(settings['review_extra_days'])} more days`;
  const photoLine: Lib_Notice_RenderStaffNotice_PhotoLine = (hasPhotos === true) ? '- **Punch photos:** Deleted automatically at the first nightly cleanup after {{PHOTO_RETENTION_PERIOD}}. After that, we keep only whether a photo was taken.' : '';
  const locationLine: Lib_Notice_RenderStaffNotice_LocationLine = (hasLocations === true) ? '- **Exact locations and network addresses:** Your exact location reading (map coordinates and accuracy) and the network address (IP address) your device used are deleted automatically at the first nightly cleanup after {{LOCATION_RETENTION_PERIOD}}. After that, we keep only the result of the location check, such as "inside office area", never the location or the address itself.' : '- **Network addresses:** The network address (IP address) your device used is deleted automatically at the first nightly cleanup after {{LOCATION_RETENTION_PERIOD}}. After that, the address itself is not kept.';
  const awayLine: Lib_Notice_RenderStaffNotice_AwayLine = (settings['away_clock_in_enabled'] === true) ? '- **Approved away days:** On a day a manager approves ahead of time for work away from the office, you can clock in and out from where you are working. The same live photo and location check apply, so the location saved is wherever you are when you tap, for example a client site or your home.' : '';
  const deviceOptionLine: Lib_Notice_RenderStaffNotice_DeviceOptionLine = (settings['notice_fallback_device_info'] !== null) ? '- **Device option:** {{FALLBACK_DEVICE_INFO}}' : '';
  const providerLine: Lib_Notice_RenderStaffNotice_ProviderLine = (settings['notice_network_provider'] !== null) ? '- **Network provider:** Your device reaches our server through {{NETWORK_PROVIDER}}, a network service we use. The connection is encrypted in transit but is not end-to-end encrypted: {{NETWORK_PROVIDER}} decrypts it briefly to pass it along. The app tells {{NETWORK_PROVIDER}} not to store anything that contains photos, locations or other personal data. {{NETWORK_PROVIDER}} may keep your network address and basic request details, such as the time, the page requested and your browser type, in its own logs for a limited time under its own terms, separate from the periods above.' : '';
  const reviewLine: Lib_Notice_RenderStaffNotice_ReviewLine = (settings['review_extra_days'] > 0) ? '- **Open timesheet questions:** If a punch is linked to an open question on your timesheet, such as a missing clock-out or a fix request, the photo, exact location and network address collected with it (if any) may be kept up to {{REVIEW_HOLD_PERIOD}} after the normal period so the question can be settled. They are deleted at the next nightly cleanup once the question is closed or that time runs out.' : '';
  const mapLinksLine: Lib_Notice_RenderStaffNotice_MapLinksLine = (hasLocations === true) ? '- **Map links:** If a manager opens a punch location in a map service, that location is sent to that map service.' : '';
  const replacements: Lib_Notice_RenderStaffNotice_Replacements = {
    '{{BACKUP_RETENTION_NOTE}}': backupNote,
    '{{BACKUP_ROLLING_PERIOD}}': rollingPeriod,
    '{{COMPANY_NAME}}': settings['company_name'] ?? '{{COMPANY_NAME}}',
    '{{EFFECTIVE_DATE}}': formatEffectiveDate(clock.now(), settings['time_zone']),
    '{{FALLBACK_DEVICE_INFO}}': settings['notice_fallback_device_info'] ?? '',
    '{{LOCATION_OR_NETWORK_RETENTION_LINE}}': locationLine,
    '{{LOCATION_RETENTION_PERIOD}}': formatDaysPhrase(settings['location_retention_days']),
    '{{NETWORK_PROVIDER}}': settings['notice_network_provider'] ?? '',
    '{{NOTICE_VERSION}}': String(nextVersion),
    '{{OPTIONAL_AWAY_DAYS_LINE}}': awayLine,
    '{{OPTIONAL_DEVICE_OPTION_LINE}}': deviceOptionLine,
    '{{OPTIONAL_MAP_LINKS_LINE}}': mapLinksLine,
    '{{OPTIONAL_NETWORK_PROVIDER_LINE}}': providerLine,
    '{{OPTIONAL_PHOTO_RETENTION_LINE}}': photoLine,
    '{{OPTIONAL_REVIEW_HOLD_LINE}}': reviewLine,
    '{{PHOTO_RETENTION_PERIOD}}': formatDaysPhrase(settings['photo_retention_days']),
    '{{PRIVACY_CONTACT}}': settings['privacy_contact'] ?? '{{PRIVACY_CONTACT}}',
    '{{RECORDS_RETENTION_PHRASE}}': recordsPhrase,
    '{{REFUSED_LOG_PERIOD}}': formatDaysPhrase(settings['refused_log_retention_days']),
    '{{REVIEW_HOLD_PERIOD}}': reviewHoldPeriod,
    '{{TIMESHEET_CONTACT}}': effectiveTimesheetContact ?? '{{TIMESHEET_CONTACT}}',
    '{{VIEW_LOG_PERIOD}}': formatViewLogPhrase(settings['view_log_retention_days']),
  };
  const renderedLines: Lib_Notice_RenderStaffNotice_RenderedLines = [];

  for (const rawLine of template.split('\n')) {
    let line: Lib_Notice_RenderStaffNotice_Line = rawLine;

    // Expand optional line placeholders first so inner placeholders inside them also resolve.
    line = line
      .replaceAll('{{OPTIONAL_AWAY_DAYS_LINE}}', replacements['{{OPTIONAL_AWAY_DAYS_LINE}}'] ?? '')
      .replaceAll('{{OPTIONAL_DEVICE_OPTION_LINE}}', replacements['{{OPTIONAL_DEVICE_OPTION_LINE}}'] ?? '')
      .replaceAll('{{OPTIONAL_PHOTO_RETENTION_LINE}}', replacements['{{OPTIONAL_PHOTO_RETENTION_LINE}}'] ?? '')
      .replaceAll('{{LOCATION_OR_NETWORK_RETENTION_LINE}}', replacements['{{LOCATION_OR_NETWORK_RETENTION_LINE}}'] ?? '')
      .replaceAll('{{OPTIONAL_NETWORK_PROVIDER_LINE}}', replacements['{{OPTIONAL_NETWORK_PROVIDER_LINE}}'] ?? '')
      .replaceAll('{{OPTIONAL_REVIEW_HOLD_LINE}}', replacements['{{OPTIONAL_REVIEW_HOLD_LINE}}'] ?? '')
      .replaceAll('{{OPTIONAL_MAP_LINKS_LINE}}', replacements['{{OPTIONAL_MAP_LINKS_LINE}}'] ?? '');

    // Drop omitted optional bullet lines instead of leaving empty gaps.
    if (
      rawLine.trim().startsWith('{{OPTIONAL_') === true
      && line.trim() === ''
    ) {
      continue;
    }

    for (const entry of Object.entries(replacements)) {
      line = line.replaceAll(entry[0], entry[1]);
    }

    renderedLines.push(line);
  }

  const bodyMarkdown: Lib_Notice_RenderStaffNotice_BodyMarkdown = renderedLines.join('\n').trim();
  const unresolved: Lib_Notice_RenderStaffNotice_Unresolved = bodyMarkdown.includes('{{') === true && bodyMarkdown.includes('}}') === true;

  if (unresolved === true && missingFields.length === 0) {
    missingFields.push('unresolved placeholder in template');
  }

  return {
    adminBanner: adminNotLegalAdviceBanner,
    bodyMarkdown,
    canPublish: missingFields.length === 0 && unresolved === false,
    missingFields,
    nextVersion,
    templateVariables: Object.keys(replacements),
  };
}

/**
 * Lib - Notice - Republish Notice If Published.
 *
 * Publishes an updated staff notice inside an existing settings transaction
 * whenever a notice has already been published and a notice-affecting setting
 * changes, ensuring staff always see up-to-date retention terms.
 *
 * @param {Lib_Notice_RepublishNoticeIfPublished_Records}  records  - Records.
 * @param {Lib_Notice_RepublishNoticeIfPublished_Evidence} evidence - Evidence.
 * @param {Lib_Notice_RepublishNoticeIfPublished_Context}  context  - Context.
 *
 * @returns {Lib_Notice_RepublishNoticeIfPublished_Returns}
 *
 * @since 1.0.0
 */
export function republishNoticeIfPublished(records: Lib_Notice_RepublishNoticeIfPublished_Records, evidence: Lib_Notice_RepublishNoticeIfPublished_Evidence, context: Lib_Notice_RepublishNoticeIfPublished_Context): Lib_Notice_RepublishNoticeIfPublished_Returns {
  const latest: Lib_Notice_RepublishNoticeIfPublished_Latest = getLatestNoticeVersion(records);

  if (latest === null) {
    return undefined;
  }

  const clock: Lib_Notice_RepublishNoticeIfPublished_Clock = context['clock'] ?? systemClock;
  const version: Lib_Notice_RepublishNoticeIfPublished_Version = randomUUID();
  const preview: Lib_Notice_RepublishNoticeIfPublished_Preview = renderStaffNotice(records, evidence, {
    clock,
    versionOverride: version,
  });

  if (preview['canPublish'] === false) {
    throw new Error(`Fill in ${preview['missingFields'].join(', ')} so the updated staff notice can be published.`);
  }

  const nowIso: Lib_Notice_RepublishNoticeIfPublished_NowIso = clock.now().toISOString();

  records.run(
    'INSERT INTO notice_versions (version, body_markdown, published_at, published_by) VALUES (?, ?, ?, ?);',
    [
      version,
      preview['bodyMarkdown'],
      nowIso,
      context['actorId'],
    ],
  );

  appendHistory(records, {
    action: 'notice_publish',
    actorId: context['actorId'],
    actorLabel: context['actorLabel'],
    actorType: 'user',
    entityId: version,
    entityType: 'notice_version',
    newValue: version,
    occurredAt: nowIso,
    summary: `Published updated staff notice version ${version} after settings change.`,
  });

  const row: Lib_Notice_RepublishNoticeIfPublished_Row = records.get(
    'SELECT version, body_markdown, published_at, published_by FROM notice_versions WHERE version = ?;',
    [version],
  );

  return (row === undefined) ? undefined : mapNoticeVersionRow(row);
}

/**
 * Lib - Notice - Format Days Phrase.
 *
 * Formats a positive day count as "1 day" or "N days" so rendered notices
 * never contain bare numbers or ungrammatical "1 days".
 *
 * @param {Lib_Notice_FormatDaysPhrase_Days} days - Days.
 *
 * @returns {Lib_Notice_FormatDaysPhrase_Returns}
 *
 * @since 1.0.0
 */
function formatDaysPhrase(days: Lib_Notice_FormatDaysPhrase_Days): Lib_Notice_FormatDaysPhrase_Returns {
  return (days === 1) ? '1 day' : `${String(days)} days`;
}

/**
 * Lib - Notice - Format Effective Date.
 *
 * Formats the notice effective date in the company's configured time zone
 * (falling back to UTC before setup finishes).
 *
 * @param {Lib_Notice_FormatEffectiveDate_Instant}  instant  - Instant.
 * @param {Lib_Notice_FormatEffectiveDate_TimeZone} timeZone - Time zone.
 *
 * @returns {Lib_Notice_FormatEffectiveDate_Returns}
 *
 * @since 1.0.0
 */
function formatEffectiveDate(instant: Lib_Notice_FormatEffectiveDate_Instant, timeZone: Lib_Notice_FormatEffectiveDate_TimeZone): Lib_Notice_FormatEffectiveDate_Returns {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    timeZone: timeZone ?? 'UTC',
    year: 'numeric',
  }).format(instant);
}

/**
 * Lib - Notice - Format View Log Phrase.
 *
 * Formats the view-log retention setting in whole years when divisible by 365
 * ("1 year", "4 years") and in days otherwise ("90 days").
 *
 * @param {Lib_Notice_FormatViewLogPhrase_Days} days - Days.
 *
 * @returns {Lib_Notice_FormatViewLogPhrase_Returns}
 *
 * @since 1.0.0
 */
function formatViewLogPhrase(days: Lib_Notice_FormatViewLogPhrase_Days): Lib_Notice_FormatViewLogPhrase_Returns {
  if (days % 365 === 0) {
    const years: Lib_Notice_FormatViewLogPhrase_Years = days / 365;

    return (years === 1) ? '1 year' : `${String(years)} years`;
  }

  return formatDaysPhrase(days);
}

/**
 * Lib - Notice - Has Stored Evidence.
 *
 * Checks whether any row in evidence.sqlite currently holds a non-null photo
 * or coordinate so section 5 keeps disclosing it until cleanup finishes.
 *
 * @param {Lib_Notice_HasStoredEvidence_Evidence} evidence - Evidence.
 * @param {Lib_Notice_HasStoredEvidence_Column}   column   - Column.
 *
 * @returns {Lib_Notice_HasStoredEvidence_Returns}
 *
 * @since 1.0.0
 */
function hasStoredEvidence(evidence: Lib_Notice_HasStoredEvidence_Evidence, column: Lib_Notice_HasStoredEvidence_Column): Lib_Notice_HasStoredEvidence_Returns {
  if (evidence === undefined) {
    return false;
  }

  const row: Lib_Notice_HasStoredEvidence_Row = (column === 'photo_jpeg') ? evidence.get('SELECT 1 AS present FROM punch_evidence WHERE photo_jpeg IS NOT NULL LIMIT 1;', []) : evidence.get('SELECT 1 AS present FROM punch_evidence WHERE latitude IS NOT NULL LIMIT 1;', []);

  return row !== undefined;
}

/**
 * Lib - Notice - Map Notice Version Row.
 *
 * Converts a raw notice_versions database row into a typed Shared_NoticeVersion
 * object with normalized numeric and text fields.
 *
 * @param {Lib_Notice_MapNoticeVersionRow_Row} row - Row.
 *
 * @returns {Lib_Notice_MapNoticeVersionRow_Returns}
 *
 * @since 1.0.0
 */
function mapNoticeVersionRow(row: Lib_Notice_MapNoticeVersionRow_Row): Lib_Notice_MapNoticeVersionRow_Returns {
  return {
    bodyMarkdown: String(row['body_markdown']),
    publishedAt: String(row['published_at']),
    publishedBy: Number(row['published_by']),
    version: String(row['version']),
  };
}
