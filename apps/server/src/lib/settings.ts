import { randomUUID } from 'node:crypto';
import {
  existsSync,
  readFileSync,
} from 'node:fs';

import { z } from 'zod';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import { normalizePublicUrl } from './public-url.js';
import {
  getOrCreatePayPeriodForDate,
  getWorkdayDateForInstant,
} from './time-utils.js';

import type {
  Lib_Settings_Database,
  Lib_Settings_DefaultAppSettings,
  Lib_Settings_FormatFriendlyTimeZone_Instant,
  Lib_Settings_FormatFriendlyTimeZone_LongName,
  Lib_Settings_FormatFriendlyTimeZone_LongPart,
  Lib_Settings_FormatFriendlyTimeZone_LongParts,
  Lib_Settings_FormatFriendlyTimeZone_Returns,
  Lib_Settings_FormatFriendlyTimeZone_ShortName,
  Lib_Settings_FormatFriendlyTimeZone_ShortPart,
  Lib_Settings_FormatFriendlyTimeZone_ShortParts,
  Lib_Settings_FormatFriendlyTimeZone_TimeZone,
  Lib_Settings_GetAllSettings_Database,
  Lib_Settings_GetAllSettings_Key,
  Lib_Settings_GetAllSettings_Returns,
  Lib_Settings_GetAllSettings_Rows,
  Lib_Settings_GetAllSettings_Stored,
  Lib_Settings_GetPublicBaseUrl_Returns,
  Lib_Settings_GetSetupChecklist_CompanyAndTimeZone,
  Lib_Settings_GetSetupChecklist_Database,
  Lib_Settings_GetSetupChecklist_LocationRow,
  Lib_Settings_GetSetupChecklist_NoticeRow,
  Lib_Settings_GetSetupChecklist_OfficeLocation,
  Lib_Settings_GetSetupChecklist_PayPeriod,
  Lib_Settings_GetSetupChecklist_Returns,
  Lib_Settings_GetSetupChecklist_Settings,
  Lib_Settings_GetSetupChecklist_StaffNotice,
  Lib_Settings_InitializeSettings_Database,
  Lib_Settings_InitializeSettings_ExistingKeys,
  Lib_Settings_InitializeSettings_ExistingRows,
  Lib_Settings_InitializeSettings_OfficeCountRow,
  Lib_Settings_InitializeSettings_Options,
  Lib_Settings_InitializeSettings_ParsedSeed,
  Lib_Settings_InitializeSettings_PrivacyContactRow,
  Lib_Settings_InitializeSettings_RawSeed,
  Lib_Settings_InitializeSettings_Returns,
  Lib_Settings_InitializeSettings_SeedValues,
  Lib_Settings_InitializeSettings_ValidatedSeed,
  Lib_Settings_InitializeSettings_Value,
  Lib_Settings_IsIsoDate_Check,
  Lib_Settings_IsIsoDate_Day,
  Lib_Settings_IsIsoDate_Month,
  Lib_Settings_IsIsoDate_Parts,
  Lib_Settings_IsIsoDate_Returns,
  Lib_Settings_IsIsoDate_Value,
  Lib_Settings_IsIsoDate_Year,
  Lib_Settings_IsValidTimeZone_Returns,
  Lib_Settings_IsValidTimeZone_Value,
  Lib_Settings_NoticeAffectingKeys,
  Lib_Settings_Origin,
  Lib_Settings_Result,
  Lib_Settings_Row,
  Lib_Settings_SettingSchemas,
  Lib_Settings_UpdateSettings_Bool,
  Lib_Settings_UpdateSettings_ChangedKeys,
  Lib_Settings_UpdateSettings_Clock,
  Lib_Settings_UpdateSettings_Context,
  Lib_Settings_UpdateSettings_CorrelationId,
  Lib_Settings_UpdateSettings_CountRow,
  Lib_Settings_UpdateSettings_Current,
  Lib_Settings_UpdateSettings_Database,
  Lib_Settings_UpdateSettings_Merged,
  Lib_Settings_UpdateSettings_NextJson,
  Lib_Settings_UpdateSettings_NoticeAffected,
  Lib_Settings_UpdateSettings_OccurredAt,
  Lib_Settings_UpdateSettings_Patch,
  Lib_Settings_UpdateSettings_PreviousJson,
  Lib_Settings_UpdateSettings_Returns,
  Lib_Settings_UpdateSettings_TodayDate,
} from '../types/lib/settings.d.ts';

/**
 * Lib - Settings - Default App Settings.
 *
 * Open-source defaults matching every policy setting in the specification.
 * Seeded once on a fresh database; upgrades never overwrite saved admin edits.
 *
 * @since 1.0.0
 */
export const defaultAppSettings: Lib_Settings_DefaultAppSettings = {
  away_clock_in_enabled: false,
  blocked_capture_action: 'refuse',
  company_name: null,
  public_base_url: null,
  double_tap_guard_seconds: 60,
  employee_confirmation_required: false,
  export_adp_company_code: null,
  export_adp_pay_frequency: null,
  export_adp_rate_code: 'BASE',
  export_code_double_time: null,
  export_code_holiday: null,
  export_code_overtime: null,
  export_code_pto: null,
  export_code_regular: null,
  export_code_sick: null,
  export_csv_date_format: 'YYYY-MM-DD',
  export_hours_format: 'decimal',
  export_paychex_client_id: null,
  export_pdf_signature_lines: true,
  export_presets: [],
  failed_capture_action: 'accept_and_flag',
  flag_location_unclear_enabled: true,
  flag_long_shift_enabled: true,
  flag_no_location_enabled: true,
  flag_no_photo_enabled: true,
  flag_outside_area_enabled: true,
  flag_short_shift_enabled: true,
  location_retention_days: 90,
  location_unclear_accuracy_m: 100,
  meal_deduction_enabled: false,
  meal_deduction_minutes: 30,
  meal_deduction_threshold_hours: 6,
  missing_clock_out_hours: 12,
  near_overtime_hours: 36,
  notice_ack_required: true,
  notice_backup_option: null,
  notice_backup_rolling_days: null,
  notice_fallback_device_info: null,
  notice_network_provider: null,
  notice_template_markdown: null,
  office_qr_mode: 'static',
  outside_area_action: 'accept_and_flag',
  paid_short_break_minutes: 20,
  pay_period_anchor_date: null,
  pay_period_type: 'biweekly',
  phone_session_days: 180,
  photo_retention_days: 90,
  privacy_contact: null,
  records_retention_years: 4,
  refused_log_retention_days: 90,
  require_location: true,
  require_photo: true,
  review_extra_days: 0,
  rounding_minutes: 0,
  shared_office_devices_enabled: false,
  short_meal_break_upper_minutes: 30,
  short_shift_minutes: 15,
  staff_idle_timeout_minutes: 720,
  time_zone: null,
  timesheet_contact: null,
  view_log_retention_days: 365,
  weekly_overtime_hours: 40,
  workweek_start_day: 0,
  workweek_start_hour: 0,
};

/**
 * Lib - Settings - Notice Affecting Keys.
 *
 * Lists every setting reflected in the staff notice so updating any of them
 * triggers an updated published notice version in the same transaction.
 *
 * @since 1.0.0
 */
export const noticeAffectingKeys: Lib_Settings_NoticeAffectingKeys = [
  'away_clock_in_enabled',
  'company_name',
  'location_retention_days',
  'notice_backup_option',
  'notice_backup_rolling_days',
  'notice_fallback_device_info',
  'notice_network_provider',
  'photo_retention_days',
  'privacy_contact',
  'records_retention_years',
  'refused_log_retention_days',
  'require_location',
  'require_photo',
  'review_extra_days',
  'shared_office_devices_enabled',
  'timesheet_contact',
  'view_log_retention_days',
];

/**
 * Lib - Settings - Setting Schemas.
 *
 * Zod validation schemas for every app setting, enforcing the exact legal,
 * privacy, and safety ranges from the specification.
 *
 * @since 1.0.0
 */
export const settingSchemas: Lib_Settings_SettingSchemas = z.object({
  away_clock_in_enabled: z.boolean(),
  blocked_capture_action: z.enum([
    'refuse',
    'accept_and_flag',
  ]),
  company_name: z.string().trim().min(1).max(120).nullable(),
  public_base_url: z.string().trim().nullable().transform((value, context) => {
    if (value === null || value === '') {
      return null;
    }

    const origin: Lib_Settings_Origin = normalizePublicUrl(value);

    if (origin === null) {
      context.addIssue({
        code: 'custom',
        message: 'Enter an HTTP or HTTPS origin without credentials, a path, query, or fragment.',
      });

      return z.NEVER;
    }

    return origin;
  }),
  double_tap_guard_seconds: z.number().int().min(0).max(600),
  employee_confirmation_required: z.boolean(),
  export_adp_company_code: z.string().trim().min(1).max(10).nullable(),
  export_adp_pay_frequency: z.enum([
    'W',
    'B',
    'S',
    'M',
    'Q',
  ]).nullable(),
  export_adp_rate_code: z.string().trim().min(1).max(10).nullable(),
  export_code_double_time: z.string().trim().min(1).max(40).nullable(),
  export_code_holiday: z.string().trim().min(1).max(40).nullable(),
  export_code_overtime: z.string().trim().min(1).max(40).nullable(),
  export_code_pto: z.string().trim().min(1).max(40).nullable(),
  export_code_regular: z.string().trim().min(1).max(40).nullable(),
  export_code_sick: z.string().trim().min(1).max(40).nullable(),
  export_csv_date_format: z.enum([
    'YYYY-MM-DD',
    'MM/DD/YYYY',
  ]),
  export_hours_format: z.enum([
    'decimal',
    'hours_minutes',
  ]),
  export_paychex_client_id: z.string().trim().min(1).max(8).nullable(),
  export_pdf_signature_lines: z.boolean(),
  export_presets: z.array(z.enum([
    'quickbooks_payroll',
    'adp_run',
    'paychex_flex',
  ])),
  failed_capture_action: z.enum([
    'accept_and_flag',
    'refuse',
  ]),
  flag_location_unclear_enabled: z.boolean(),
  flag_long_shift_enabled: z.boolean(),
  flag_no_location_enabled: z.boolean(),
  flag_no_photo_enabled: z.boolean(),
  flag_outside_area_enabled: z.boolean(),
  flag_short_shift_enabled: z.boolean(),
  location_retention_days: z.number().int().min(1).max(365),
  location_unclear_accuracy_m: z.number().int().min(10).max(1000),
  meal_deduction_enabled: z.boolean(),
  meal_deduction_minutes: z.number().int().min(30).max(60),
  meal_deduction_threshold_hours: z.number().int().min(4).max(12),
  missing_clock_out_hours: z.number().int().min(4).max(24),
  near_overtime_hours: z.number().int().min(1).max(40),
  notice_ack_required: z.boolean(),
  notice_backup_option: z.enum([
    'A',
    'B',
  ]).nullable(),
  notice_backup_rolling_days: z.number().int().min(1).max(365).nullable(),
  notice_fallback_device_info: z.string().trim().max(500).nullable().transform((value) => ((value === null || value === '') ? null : value)),
  notice_network_provider: z.string().trim().max(120).nullable().transform((value) => ((value === null || value === '') ? null : value)),
  notice_template_markdown: z.string().trim().min(1).max(20000).nullable(),
  office_qr_mode: z.enum([
    'static',
    'rotating',
  ]),
  outside_area_action: z.enum([
    'accept_and_flag',
    'refuse',
  ]),
  paid_short_break_minutes: z.number().int().min(20).max(60),
  pay_period_anchor_date: z.string().refine(isIsoDate, 'Use YYYY-MM-DD format.').nullable(),
  pay_period_type: z.enum([
    'weekly',
    'biweekly',
    'semimonthly',
    'monthly',
  ]),
  phone_session_days: z.number().int().min(1).max(180),
  photo_retention_days: z.number().int().min(1).max(365),
  privacy_contact: z.string().trim().min(1).max(200).nullable(),
  records_retention_years: z.number().int().min(4).max(10).nullable(),
  refused_log_retention_days: z.number().int().min(30).max(365),
  require_location: z.boolean(),
  require_photo: z.boolean(),
  review_extra_days: z.number().int().min(0).max(90),
  rounding_minutes: z.union([
    z.literal(0),
    z.literal(5),
    z.literal(6),
    z.literal(15),
  ]),
  shared_office_devices_enabled: z.boolean(),
  short_meal_break_upper_minutes: z.number().int().min(30).max(60),
  short_shift_minutes: z.number().int().min(1).max(60),
  staff_idle_timeout_minutes: z.number().int().min(15).max(720),
  time_zone: z.string().trim().min(1).refine(isValidTimeZone, 'Choose a valid time zone.').nullable(),
  timesheet_contact: z.string().trim().min(1).max(200).nullable(),
  view_log_retention_days: z.number().int().min(90).max(1460),
  weekly_overtime_hours: z.number().int().min(1).max(40),
  workweek_start_day: z.number().int().min(0).max(6),
  workweek_start_hour: z.number().int().min(0).max(23),
}).strict();

/**
 * Lib - Settings - Format Friendly Time Zone.
 *
 * Formats an IANA zone into a plain label like "Central Time (CT)" so screens
 * and timesheets never show raw zone identifiers.
 *
 * @param {Lib_Settings_FormatFriendlyTimeZone_TimeZone} timeZone  - Time zone.
 * @param {Lib_Settings_FormatFriendlyTimeZone_Instant}  [instant] - Instant.
 *
 * @returns {Lib_Settings_FormatFriendlyTimeZone_Returns}
 *
 * @since 1.0.0
 */
export function formatFriendlyTimeZone(timeZone: Lib_Settings_FormatFriendlyTimeZone_TimeZone, instant: Lib_Settings_FormatFriendlyTimeZone_Instant = new Date()): Lib_Settings_FormatFriendlyTimeZone_Returns {
  try {
    const longParts: Lib_Settings_FormatFriendlyTimeZone_LongParts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'longGeneric',
    }).formatToParts(instant);
    const shortParts: Lib_Settings_FormatFriendlyTimeZone_ShortParts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortGeneric',
    }).formatToParts(instant);
    const longPart: Lib_Settings_FormatFriendlyTimeZone_LongPart = longParts.find((part) => part['type'] === 'timeZoneName');
    const shortPart: Lib_Settings_FormatFriendlyTimeZone_ShortPart = shortParts.find((part) => part['type'] === 'timeZoneName');
    const longName: Lib_Settings_FormatFriendlyTimeZone_LongName = (longPart === undefined) ? undefined : longPart['value'];
    const shortName: Lib_Settings_FormatFriendlyTimeZone_ShortName = (shortPart === undefined) ? undefined : shortPart['value'];

    if (
      longName !== undefined
      && shortName !== undefined
      && longName !== shortName
    ) {
      return `${longName} (${shortName})`;
    }

    if (longName !== undefined) {
      return longName;
    }
  } catch {
    // Fall back to the stored identifier only if Intl cannot resolve it.
  }

  return timeZone;
}

/**
 * Lib - Settings - Get All Settings.
 *
 * Reads every stored setting from records.sqlite, fills any missing key from
 * defaults, and validates the combined object through the Zod schema.
 *
 * @param {Lib_Settings_GetAllSettings_Database} database - Database.
 *
 * @returns {Lib_Settings_GetAllSettings_Returns}
 *
 * @since 1.0.0
 */
export function getAllSettings(database: Lib_Settings_GetAllSettings_Database): Lib_Settings_GetAllSettings_Returns {
  const rows: Lib_Settings_GetAllSettings_Rows = database.all('SELECT key, value_json FROM settings;', []);
  const stored: Lib_Settings_GetAllSettings_Stored = { ...defaultAppSettings };

  for (const row of rows) {
    const key: Lib_Settings_GetAllSettings_Key = String(row['key']);

    if (Object.hasOwn(defaultAppSettings, key) === true) {
      Reflect.set(stored, key, JSON.parse(String(row['value_json'])));
    }
  }

  return settingSchemas.parse(stored);
}

/**
 * Lib - Settings - Get Public Base URL.
 *
 * Reads the saved origin without loading
 * unrelated application settings.
 *
 * @returns {Lib_Settings_GetPublicBaseUrl_Returns}
 *
 * @since 1.0.0
 */
export function getPublicBaseUrl(database: Lib_Settings_Database): Lib_Settings_GetPublicBaseUrl_Returns {
  if (database === undefined) {
    return undefined;
  }

  const row: Lib_Settings_Row = database.get('SELECT value_json FROM settings WHERE key = ?;', ['public_base_url']);

  if (row === undefined || typeof row['value_json'] !== 'string') {
    return undefined;
  }

  const result: Lib_Settings_Result = settingSchemas.shape['public_base_url'].safeParse(JSON.parse(row['value_json']));

  return (result.success === true) ? result.data ?? undefined : undefined;
}

/**
 * Lib - Settings - Get Setup Checklist.
 *
 * Computes the five Finish setup gates that control whether punching is live:
 * company and time zone, pay period, office network, location, and staff notice.
 *
 * @param {Lib_Settings_GetSetupChecklist_Database} database - Database.
 *
 * @returns {Lib_Settings_GetSetupChecklist_Returns}
 *
 * @since 1.0.0
 */
export function getSetupChecklist(database: Lib_Settings_GetSetupChecklist_Database): Lib_Settings_GetSetupChecklist_Returns {
  const settings: Lib_Settings_GetSetupChecklist_Settings = getAllSettings(database);
  const companyAndTimeZone: Lib_Settings_GetSetupChecklist_CompanyAndTimeZone = settings['company_name'] !== null && settings['time_zone'] !== null;
  const payPeriod: Lib_Settings_GetSetupChecklist_PayPeriod = (
    settings['pay_period_type'] === 'semimonthly'
    || settings['pay_period_type'] === 'monthly'
    || settings['pay_period_anchor_date'] !== null
  );
  let officeLocation: Lib_Settings_GetSetupChecklist_OfficeLocation = true;

  if (settings['require_location'] === true) {
    const locationRow: Lib_Settings_GetSetupChecklist_LocationRow = database.get(
      'SELECT COUNT(*) AS count FROM offices WHERE status = \'active\' AND latitude IS NOT NULL AND longitude IS NOT NULL;',
      [],
    );

    officeLocation = locationRow !== undefined && Number(locationRow['count']) > 0;
  }

  let staffNotice: Lib_Settings_GetSetupChecklist_StaffNotice = true;

  if (settings['notice_ack_required'] === true) {
    const noticeRow: Lib_Settings_GetSetupChecklist_NoticeRow = database.get('SELECT COUNT(*) AS count FROM notice_versions;', []);

    staffNotice = noticeRow !== undefined && Number(noticeRow['count']) > 0;
  }

  return {
    companyAndTimeZone,
    officeLocation,
    payPeriod,
    ready: (
      companyAndTimeZone === true
      && payPeriod === true
      && officeLocation === true
      && staffNotice === true
    ),
    staffNotice,
  };
}

/**
 * Lib - Settings - Initialize Settings.
 *
 * Seeds missing settings from an optional first-start seed file and open-source
 * defaults without ever overwriting existing rows saved by an administrator.
 *
 * @param {Lib_Settings_InitializeSettings_Database} database  - Database.
 * @param {Lib_Settings_InitializeSettings_Options}  [options] - Options.
 *
 * @returns {Lib_Settings_InitializeSettings_Returns}
 *
 * @since 1.0.0
 */
export function initializeSettings(database: Lib_Settings_InitializeSettings_Database, options?: Lib_Settings_InitializeSettings_Options): Lib_Settings_InitializeSettings_Returns {
  let seedValues: Lib_Settings_InitializeSettings_SeedValues = {};

  if (
    options !== undefined
    && options['seedFile'] !== undefined
    && existsSync(options['seedFile']) === true
  ) {
    const rawSeed: Lib_Settings_InitializeSettings_RawSeed = readFileSync(options['seedFile'], 'utf8');
    const parsedSeed: Lib_Settings_InitializeSettings_ParsedSeed = JSON.parse(rawSeed);
    const validatedSeed: Lib_Settings_InitializeSettings_ValidatedSeed = settingSchemas.partial().parse(parsedSeed);

    seedValues = validatedSeed;
  }

  database.transaction(() => {
    const existingRows: Lib_Settings_InitializeSettings_ExistingRows = database.all('SELECT key FROM settings;', []);
    const existingKeys: Lib_Settings_InitializeSettings_ExistingKeys = new Set(existingRows.map((row) => String(row['key'])));
    const existingPrivacyRow: Lib_Settings_InitializeSettings_PrivacyContactRow = (existingKeys.has('privacy_contact') === true && existingKeys.has('timesheet_contact') === false) ? database.get('SELECT value_json FROM settings WHERE key = ?;', ['privacy_contact']) : undefined;
    const legacyPrivacyContact: Lib_Settings_InitializeSettings_Value = (existingPrivacyRow !== undefined && typeof existingPrivacyRow['value_json'] === 'string') ? JSON.parse(existingPrivacyRow['value_json']) : null;

    for (const key of Object.keys(defaultAppSettings)) {
      if (existingKeys.has(key) === true) {
        continue;
      }

      let value: Lib_Settings_InitializeSettings_Value = (Object.hasOwn(seedValues, key) === true) ? Reflect.get(seedValues, key) : Reflect.get(defaultAppSettings, key);

      if (
        key === 'timesheet_contact'
        && Object.hasOwn(seedValues, key) === false
        && typeof legacyPrivacyContact === 'string'
        && legacyPrivacyContact.trim() !== ''
      ) {
        value = legacyPrivacyContact;
      }

      database.run('INSERT INTO settings (key, value_json) VALUES (?, ?);', [
        key,
        JSON.stringify(value),
      ]);
    }

    if (options !== undefined && options['developmentDefaults'] === true) {
      const officeCountRow: Lib_Settings_InitializeSettings_OfficeCountRow = database.get('SELECT COUNT(*) AS count FROM offices;', []);

      if (officeCountRow !== undefined && Number(officeCountRow['count']) === 0) {
        database.run('INSERT INTO offices (name, radius_m) VALUES (?, ?);', [
          'Office',
          150,
        ]);
      }
    }

    return;
  });

  return;
}

/**
 * Lib - Settings - Is Valid Time Zone.
 *
 * Checks whether the runtime's Intl database recognizes a time zone string so
 * invalid zone names fail validation before saving.
 *
 * @param {Lib_Settings_IsValidTimeZone_Value} value - Value.
 *
 * @returns {Lib_Settings_IsValidTimeZone_Returns}
 *
 * @since 1.0.0
 */
export function isValidTimeZone(value: Lib_Settings_IsValidTimeZone_Value): Lib_Settings_IsValidTimeZone_Returns {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: value }).resolvedOptions();

    return true;
  } catch {
    return false;
  }
}

/**
 * Lib - Settings - Update Settings.
 *
 * Validates a partial settings update, enforces cross-field policy bounds,
 * saves changed keys with correlated History rows, and runs the notice hook.
 *
 * @param {Lib_Settings_UpdateSettings_Database} database - Database.
 * @param {Lib_Settings_UpdateSettings_Patch}    patch    - Patch.
 * @param {Lib_Settings_UpdateSettings_Context}  context  - Context.
 *
 * @returns {Lib_Settings_UpdateSettings_Returns}
 *
 * @since 1.0.0
 */
export function updateSettings(database: Lib_Settings_UpdateSettings_Database, patch: Lib_Settings_UpdateSettings_Patch, context: Lib_Settings_UpdateSettings_Context): Lib_Settings_UpdateSettings_Returns {
  const clock: Lib_Settings_UpdateSettings_Clock = context['clock'] ?? systemClock;

  return database.transaction(() => {
    const current: Lib_Settings_UpdateSettings_Current = getAllSettings(database);
    const merged: Lib_Settings_UpdateSettings_Merged = settingSchemas.parse({
      ...current,
      ...patch,
    });

    if (merged['near_overtime_hours'] > merged['weekly_overtime_hours']) {
      throw new Error('Near-overtime threshold cannot exceed the weekly overtime threshold.');
    }

    if (merged['short_meal_break_upper_minutes'] < merged['paid_short_break_minutes']) {
      throw new Error('Short meal break upper limit cannot be lower than paid short breaks.');
    }

    // Pay period schedule changes apply starting from the next period without rewriting the current one.
    const payPeriodChanged: Lib_Settings_UpdateSettings_Bool = (
      merged['pay_period_type'] !== current['pay_period_type']
      || merged['pay_period_anchor_date'] !== current['pay_period_anchor_date']
    );

    if (payPeriodChanged === true && current['time_zone'] !== null) {
      const existingPeriodsRow: Lib_Settings_UpdateSettings_CountRow = database.get('SELECT COUNT(*) AS count FROM pay_periods;', []);
      const hasExistingPeriods: Lib_Settings_UpdateSettings_Bool = existingPeriodsRow !== undefined && Number(existingPeriodsRow['count']) > 0;

      if (hasExistingPeriods === true) {
        const todayDate: Lib_Settings_UpdateSettings_TodayDate = getWorkdayDateForInstant(clock.now(), current['workweek_start_hour'], current['time_zone']);

        getOrCreatePayPeriodForDate(database, todayDate, current);
      }
    }

    const correlationId: Lib_Settings_UpdateSettings_CorrelationId = randomUUID();
    const occurredAt: Lib_Settings_UpdateSettings_OccurredAt = clock.now().toISOString();
    const changedKeys: Lib_Settings_UpdateSettings_ChangedKeys = [];

    for (const key of Object.keys(patch)) {
      if (Object.hasOwn(defaultAppSettings, key) === false) {
        continue;
      }

      const previousJson: Lib_Settings_UpdateSettings_PreviousJson = JSON.stringify(Reflect.get(current, key));
      const nextJson: Lib_Settings_UpdateSettings_NextJson = JSON.stringify(Reflect.get(merged, key));

      if (previousJson === nextJson) {
        continue;
      }

      database.run('INSERT OR REPLACE INTO settings (key, value_json) VALUES (?, ?);', [
        key,
        nextJson,
      ]);

      appendHistory(database, {
        action: 'setting_change',
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        actorType: 'person',
        correlationId,
        entityId: key,
        entityType: 'setting',
        fieldName: key,
        newValue: nextJson,
        occurredAt,
        oldValue: previousJson,
        summary: `Updated setting ${key}.`,
      });

      changedKeys.push(key);
    }

    const noticeAffected: Lib_Settings_UpdateSettings_NoticeAffected = changedKeys.some((key) => noticeAffectingKeys.some((noticeKey) => noticeKey === key));

    if (noticeAffected === true && context['onNoticeSettingsChanged'] !== undefined) {
      context.onNoticeSettingsChanged(merged);
    }

    return merged;
  });
}

/**
 * Lib - Settings - Is Iso Date.
 *
 * Validates that a string is a real calendar date in YYYY-MM-DD format so pay
 * period anchor dates never store invalid days like February 30.
 *
 * @param {Lib_Settings_IsIsoDate_Value} value - Value.
 *
 * @returns {Lib_Settings_IsIsoDate_Returns}
 *
 * @since 1.0.0
 */
function isIsoDate(value: Lib_Settings_IsIsoDate_Value): Lib_Settings_IsIsoDate_Returns {
  if (
    value.length !== 10
    || value[4] !== '-'
    || value[7] !== '-'
  ) {
    return false;
  }

  const parts: Lib_Settings_IsIsoDate_Parts = value.split('-');

  if (parts.length !== 3) {
    return false;
  }

  const year: Lib_Settings_IsIsoDate_Year = Number(parts[0]);
  const month: Lib_Settings_IsIsoDate_Month = Number(parts[1]);
  const day: Lib_Settings_IsIsoDate_Day = Number(parts[2]);

  if (
    Number.isInteger(year) === false
    || Number.isInteger(month) === false
    || Number.isInteger(day) === false
    || month < 1
    || month > 12
    || day < 1
    || day > 31
  ) {
    return false;
  }

  const check: Lib_Settings_IsIsoDate_Check = new Date(Date.UTC(year, month - 1, day));

  return (
    check.getUTCFullYear() === year
    && check.getUTCMonth() === month - 1
    && check.getUTCDate() === day
  );
}
