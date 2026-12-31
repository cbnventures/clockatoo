import { formatTimeInZone } from './api.js';

import type {
  Web_Lib_Formatters_EditReasonOptions,
  Web_Lib_Formatters_EntryTypeOptions,
  Web_Lib_Formatters_FixRequestTypeOptions,
  Web_Lib_Formatters_FormatDateTimeInZone_Date,
  Web_Lib_Formatters_FormatDateTimeInZone_Iso,
  Web_Lib_Formatters_FormatDateTimeInZone_Returns,
  Web_Lib_Formatters_FormatDateTimeInZone_TimeZone,
  Web_Lib_Formatters_FormatDecimalHours_Minutes,
  Web_Lib_Formatters_FormatDecimalHours_Returns,
  Web_Lib_Formatters_FormatHistoryActorLabel_Index,
  Web_Lib_Formatters_FormatHistoryActorLabel_Label,
  Web_Lib_Formatters_FormatHistoryActorLabel_Part,
  Web_Lib_Formatters_FormatHistoryActorLabel_Returns,
  Web_Lib_Formatters_FormatHistoryDiff_FieldLabel,
  Web_Lib_Formatters_FormatHistoryDiff_FieldLabels,
  Web_Lib_Formatters_FormatHistoryDiff_FieldName,
  Web_Lib_Formatters_FormatHistoryDiff_FormattedValue,
  Web_Lib_Formatters_FormatHistoryDiff_NewValue,
  Web_Lib_Formatters_FormatHistoryDiff_OldValue,
  Web_Lib_Formatters_FormatHistoryDiff_Returns,
  Web_Lib_Formatters_FormatHistoryDiff_TimeZone,
  Web_Lib_Formatters_FormatHistorySummary_Key,
  Web_Lib_Formatters_FormatHistorySummary_Label,
  Web_Lib_Formatters_FormatHistorySummary_Returns,
  Web_Lib_Formatters_FormatHistorySummary_SettingLabels,
  Web_Lib_Formatters_FormatHistorySummary_Summary,
  Web_Lib_Formatters_FormatHistoryValue_Bool,
  Web_Lib_Formatters_FormatHistoryValue_Cleaned,
  Web_Lib_Formatters_FormatHistoryValue_FieldName,
  Web_Lib_Formatters_FormatHistoryValue_Index,
  Web_Lib_Formatters_FormatHistoryValue_IsIsoTimestamp,
  Web_Lib_Formatters_FormatHistoryValue_MaybeLabel,
  Web_Lib_Formatters_FormatHistoryValue_MimeLabels,
  Web_Lib_Formatters_FormatHistoryValue_Parsed,
  Web_Lib_Formatters_FormatHistoryValue_Returns,
  Web_Lib_Formatters_FormatHistoryValue_TimeZone,
  Web_Lib_Formatters_FormatHistoryValue_Trimmed,
  Web_Lib_Formatters_FormatHistoryValue_Value,
  Web_Lib_Formatters_FormatIsoDateToken_IsoDate,
  Web_Lib_Formatters_FormatIsoDateToken_Returns,
  Web_Lib_Formatters_FormatLocalTime24_Hour,
  Web_Lib_Formatters_FormatLocalTime24_Iso,
  Web_Lib_Formatters_FormatLocalTime24_Minute,
  Web_Lib_Formatters_FormatLocalTime24_Parts,
  Web_Lib_Formatters_FormatLocalTime24_Returns,
  Web_Lib_Formatters_FormatLocalTime24_TimeZone,
  Web_Lib_Formatters_FormatSignedDecimalHours_AbsHours,
  Web_Lib_Formatters_FormatSignedDecimalHours_Minutes,
  Web_Lib_Formatters_FormatSignedDecimalHours_Returns,
  Web_Lib_Formatters_FormatSignedMinutes_Minutes,
  Web_Lib_Formatters_FormatSignedMinutes_Returns,
  Web_Lib_Formatters_FormatTimeWithZone_Base,
  Web_Lib_Formatters_FormatTimeWithZone_Iso,
  Web_Lib_Formatters_FormatTimeWithZone_Returns,
  Web_Lib_Formatters_FormatTimeWithZone_ShowZoneAbbr,
  Web_Lib_Formatters_FormatTimeWithZone_TimeZone,
  Web_Lib_Formatters_FormatTimeWithZone_ZoneAbbr,
  Web_Lib_Formatters_FormatWorkDateLabel_IsoDate,
  Web_Lib_Formatters_FormatWorkDateLabel_Parts,
  Web_Lib_Formatters_FormatWorkDateLabel_Returns,
  Web_Lib_Formatters_FormatWorkDateLabel_UtcDate,
  Web_Lib_Formatters_LabelEntryType_Returns,
  Web_Lib_Formatters_LabelEntryType_Type,
  Web_Lib_Formatters_LabelExportFormat_Format,
  Web_Lib_Formatters_LabelExportFormat_IsDraft,
  Web_Lib_Formatters_LabelExportFormat_Preset,
  Web_Lib_Formatters_LabelExportFormat_Returns,
  Web_Lib_Formatters_LabelFlagKind_Kind,
  Web_Lib_Formatters_LabelFlagKind_Returns,
  Web_Lib_Formatters_LabelHistoryAction_Action,
  Web_Lib_Formatters_LabelHistoryAction_Map,
  Web_Lib_Formatters_LabelHistoryAction_Returns,
  Web_Lib_Formatters_LabelHistoryAction_Spaced,
  Web_Lib_Formatters_LabelLocationResult_Result,
  Web_Lib_Formatters_LabelLocationResult_Returns,
  Web_Lib_Formatters_LabelPeriodState_Returns,
  Web_Lib_Formatters_LabelPeriodState_Revision,
  Web_Lib_Formatters_LabelPeriodState_State,
  Web_Lib_Formatters_LabelReasonCode_Code,
  Web_Lib_Formatters_LabelReasonCode_Found,
  Web_Lib_Formatters_LabelReasonCode_Returns,
  Web_Lib_Formatters_LabelRefusalReason_Reason,
  Web_Lib_Formatters_LabelRefusalReason_Returns,
  Web_Lib_Formatters_LabelWeekday_Day,
  Web_Lib_Formatters_LabelWeekday_Found,
  Web_Lib_Formatters_LabelWeekday_Returns,
  Web_Lib_Formatters_LabelWorkweekHour_Found,
  Web_Lib_Formatters_LabelWorkweekHour_Hour,
  Web_Lib_Formatters_LabelWorkweekHour_Returns,
  Web_Lib_Formatters_PayPeriodTypeOptions,
  Web_Lib_Formatters_RoundingOptions,
  Web_Lib_Formatters_WeekdayOptions,
  Web_Lib_Formatters_WorkweekHourOptions,
} from '@/types/web/lib/formatters.d.ts';

/**
 * Formatters - Edit Reason Options.
 *
 * Canonical v1 reason options required on every manager time edit, addition,
 * void, and manual clock-out.
 *
 * @since 1.0.0
 */
export const editReasonOptions: Web_Lib_Formatters_EditReasonOptions = [
  {
    label: 'Forgot to clock in',
    value: 'forgot_clock_in',
  },
  {
    label: 'Forgot to clock out',
    value: 'forgot_clock_out',
  },
  {
    label: 'Clocked in or out by mistake',
    value: 'mistake_punch',
  },
  {
    label: 'Worked at a client site',
    value: 'client_site',
  },
  {
    label: 'Worked remotely',
    value: 'remote_work',
  },
  {
    label: 'Paid time off',
    value: 'paid_time_off',
  },
  {
    label: 'Employee request',
    value: 'employee_request',
  },
  {
    label: 'Other',
    value: 'other',
  },
];

/**
 * Formatters - Entry Type Options.
 *
 * All six manager-selectable time entry types covering worked hours and paid
 * time off categories.
 *
 * @since 1.0.0
 */
export const entryTypeOptions: Web_Lib_Formatters_EntryTypeOptions = [
  {
    label: 'Worked',
    value: 'worked',
  },
  {
    label: 'Client site',
    value: 'client_site',
  },
  {
    label: 'Remote',
    value: 'remote',
  },
  {
    label: 'PTO',
    value: 'pto',
  },
  {
    label: 'Sick',
    value: 'sick',
  },
  {
    label: 'Holiday',
    value: 'holiday',
  },
];

/**
 * Formatters - Fix Request Type Options.
 *
 * The three worked time types employees can submit through Request a fix on
 * My time.
 *
 * @since 1.0.0
 */
export const fixRequestTypeOptions: Web_Lib_Formatters_FixRequestTypeOptions = [
  {
    label: 'Worked',
    value: 'worked',
  },
  {
    label: 'Client site',
    value: 'client_site',
  },
  {
    label: 'Remote',
    value: 'remote',
  },
];

/**
 * Formatters - Format Date Time In Zone.
 *
 * Renders an ISO UTC timestamp as short month, day, year, and time in the
 * company's configured time zone.
 *
 * @param {Web_Lib_Formatters_FormatDateTimeInZone_Iso}      iso      - Iso.
 * @param {Web_Lib_Formatters_FormatDateTimeInZone_TimeZone} timeZone - Time zone.
 *
 * @returns {Web_Lib_Formatters_FormatDateTimeInZone_Returns}
 *
 * @since 1.0.0
 */
export function formatDateTimeInZone(iso: Web_Lib_Formatters_FormatDateTimeInZone_Iso, timeZone: Web_Lib_Formatters_FormatDateTimeInZone_TimeZone): Web_Lib_Formatters_FormatDateTimeInZone_Returns {
  const date: Web_Lib_Formatters_FormatDateTimeInZone_Date = new Date(iso);

  try {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      month: 'short',
      timeZone: timeZone ?? undefined,
      year: 'numeric',
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  }
}

/**
 * Formatters - Format Decimal Hours.
 *
 * Formats whole minutes into two-decimal hours (such as "8.25 h") matching the
 * default hours display across Today, Timesheets, and My time.
 *
 * @param {Web_Lib_Formatters_FormatDecimalHours_Minutes} minutes - Minutes.
 *
 * @returns {Web_Lib_Formatters_FormatDecimalHours_Returns}
 *
 * @since 1.0.0
 */
export function formatDecimalHours(minutes: Web_Lib_Formatters_FormatDecimalHours_Minutes): Web_Lib_Formatters_FormatDecimalHours_Returns {
  return `${(Math.max(0, minutes) / 60).toFixed(2)}\u00A0h`;
}

/**
 * Formatters - Format History Diff.
 *
 * Formats a History old-to-new field change using plain-language labels,
 * company-timezone timestamps, and a clean arrow while omitting raw JSON blobs.
 *
 * @param {Web_Lib_Formatters_FormatHistoryDiff_FieldName} fieldName - Field name.
 * @param {Web_Lib_Formatters_FormatHistoryDiff_OldValue}  oldValue  - Old value.
 * @param {Web_Lib_Formatters_FormatHistoryDiff_NewValue}  newValue  - New value.
 * @param {Web_Lib_Formatters_FormatHistoryDiff_TimeZone}  timeZone  - Time zone.
 *
 * @returns {Web_Lib_Formatters_FormatHistoryDiff_Returns}
 *
 * @since 1.0.0
 */
export function formatHistoryDiff(fieldName: Web_Lib_Formatters_FormatHistoryDiff_FieldName, oldValue: Web_Lib_Formatters_FormatHistoryDiff_OldValue, newValue: Web_Lib_Formatters_FormatHistoryDiff_NewValue, timeZone: Web_Lib_Formatters_FormatHistoryDiff_TimeZone): Web_Lib_Formatters_FormatHistoryDiff_Returns {
  if (oldValue === null && newValue === null) {
    return '';
  }

  if (fieldName === 'notice_template_markdown') {
    return 'Staff notice text updated';
  }

  if (oldValue !== null) {
    const trimmedOld: Web_Lib_Formatters_FormatHistoryDiff_FormattedValue = oldValue.trim();

    if (trimmedOld.startsWith('{') === true || trimmedOld.startsWith('[') === true) {
      return '';
    }
  }

  if (newValue !== null) {
    const trimmedNew: Web_Lib_Formatters_FormatHistoryDiff_FormattedValue = newValue.trim();

    if (trimmedNew.startsWith('{') === true || trimmedNew.startsWith('[') === true) {
      return '';
    }
  }

  const fieldLabels: Web_Lib_Formatters_FormatHistoryDiff_FieldLabels = {
    approved_at: 'Manager approval',
    blocked_capture_action: 'Camera or location blocked',
    break_decision: 'Short meal break decision',
    company_name: 'Company name',
    confirmed_at: 'Employee confirmation',
    double_tap_guard_seconds: 'Double-tap guard',
    employee_confirmation_required: 'Employee confirmation',
    end_at: 'End time',
    export_adp_company_code: 'ADP company code (IID)',
    export_adp_pay_frequency: 'ADP pay frequency',
    export_adp_rate_code: 'ADP rate code',
    export_code_double_time: 'Double-time hour code',
    export_code_holiday: 'Holiday hour code',
    export_code_overtime: 'Weekly overtime hour code',
    export_code_pto: 'PTO hour code',
    export_code_regular: 'Regular hour code',
    export_code_sick: 'Sick hour code',
    export_csv_date_format: 'CSV date format',
    export_hours_format: 'Excel and PDF hours format',
    export_paychex_client_id: 'Paychex Flex client ID',
    export_pdf_signature_lines: 'PDF signature lines',
    export_presets: 'Payroll presets',
    failed_capture_action: 'Camera or location failed',
    flag_location_unclear_enabled: 'Location unclear flag',
    flag_long_shift_enabled: 'Long shift flag',
    flag_no_location_enabled: 'No location flag',
    flag_no_photo_enabled: 'No photo flag',
    flag_outside_area_enabled: 'Outside office area flag',
    flag_short_shift_enabled: 'Short shift flag',
    location_unclear_accuracy_m: 'Location unclear threshold',
    meal_deduction_enabled: 'Automatic meal deduction',
    meal_deduction_minutes: 'Meal deduction length',
    meal_deduction_threshold_hours: 'Meal deduction shift threshold',
    minutes: 'Hours',
    missed_meal_break: 'Missed meal break',
    missing_clock_out_hours: 'Missing clock-out threshold',
    near_overtime_hours: 'Near-overtime threshold',
    note: 'Note',
    notice_backup_option: 'Backup setting',
    notice_fallback_device_info: 'Fallback clock-in instructions',
    outside_area_action: 'Outside office area action',
    paid_short_break_minutes: 'Paid short break limit',
    pay_period_anchor_date: 'Pay period start date',
    pay_period_type: 'Pay period schedule',
    privacy_contact: 'Privacy contact',
    rounding_minutes: 'Rounding',
    short_meal_break_upper_minutes: 'Short meal break review limit',
    short_shift_minutes: 'Short shift threshold',
    site_name: 'Site name',
    start_at: 'Start time',
    state: 'State',
    status: 'Status',
    time_zone: 'Time zone',
    timesheet_contact: 'Timesheet contact',
    type: 'Entry type',
    weekly_overtime_hours: 'Weekly overtime limit',
    work_date: 'Work date',
    workweek_start_day: 'Workweek start day',
    workweek_start_hour: 'Workweek start hour',
  };
  const fieldLabel: Web_Lib_Formatters_FormatHistoryDiff_FieldLabel = (fieldName !== null) ? (fieldLabels[fieldName] ?? fieldName.replaceAll('_', ' ')) : 'Value';
  const formattedOld: Web_Lib_Formatters_FormatHistoryDiff_FormattedValue = formatHistoryValue(oldValue, fieldName, timeZone);
  const formattedNew: Web_Lib_Formatters_FormatHistoryDiff_FormattedValue = formatHistoryValue(newValue, fieldName, timeZone);

  return `${fieldLabel}: ${formattedOld} \u2192 ${formattedNew}`;
}

/**
 * Formatters - Format History Summary.
 *
 * Replaces raw snake_case setting keys in stored History summary lines with
 * readable plain-language setting labels for display.
 *
 * @param {Web_Lib_Formatters_FormatHistorySummary_Summary} summary - Summary.
 *
 * @returns {Web_Lib_Formatters_FormatHistorySummary_Returns}
 *
 * @since 1.0.0
 */
export function formatHistorySummary(summary: Web_Lib_Formatters_FormatHistorySummary_Summary): Web_Lib_Formatters_FormatHistorySummary_Returns {
  if (summary.startsWith('Updated setting ') === false) {
    return summary;
  }

  const settingLabels: Web_Lib_Formatters_FormatHistorySummary_SettingLabels = {
    blocked_capture_action: 'camera or location blocked action',
    company_name: 'company name',
    double_tap_guard_seconds: 'double-tap guard',
    employee_confirmation_required: 'employee confirmation requirement',
    export_adp_company_code: 'ADP company code (IID)',
    export_adp_pay_frequency: 'ADP pay frequency',
    export_adp_rate_code: 'ADP rate code',
    export_code_double_time: 'double-time hour code',
    export_code_holiday: 'holiday hour code',
    export_code_overtime: 'weekly overtime hour code',
    export_code_pto: 'PTO hour code',
    export_code_regular: 'regular hour code',
    export_code_sick: 'sick hour code',
    export_csv_date_format: 'CSV date format',
    export_hours_format: 'Excel and PDF hours format',
    export_paychex_client_id: 'Paychex Flex client ID',
    export_pdf_signature_lines: 'PDF signature lines',
    export_presets: 'payroll presets',
    failed_capture_action: 'camera or location failed action',
    flag_location_unclear_enabled: 'location unclear flag',
    flag_long_shift_enabled: 'long shift flag',
    flag_no_location_enabled: 'no location flag',
    flag_no_photo_enabled: 'no photo flag',
    flag_outside_area_enabled: 'outside office area flag',
    flag_short_shift_enabled: 'short shift flag',
    location_unclear_accuracy_m: 'location unclear threshold',
    meal_deduction_enabled: 'automatic meal deduction',
    meal_deduction_minutes: 'meal deduction length',
    meal_deduction_threshold_hours: 'meal deduction shift threshold',
    missing_clock_out_hours: 'missing clock-out threshold',
    near_overtime_hours: 'near-overtime threshold',
    notice_backup_option: 'backup setting',
    notice_fallback_device_info: 'fallback clock-in instructions',
    notice_template_markdown: 'staff notice text',
    outside_area_action: 'outside office area action',
    paid_short_break_minutes: 'paid short break limit',
    pay_period_anchor_date: 'pay period start date',
    pay_period_type: 'pay period schedule',
    privacy_contact: 'privacy contact',
    rounding_minutes: 'rounding',
    short_meal_break_upper_minutes: 'short meal break review limit',
    short_shift_minutes: 'short shift threshold',
    time_zone: 'time zone',
    timesheet_contact: 'timesheet contact',
    weekly_overtime_hours: 'weekly overtime limit',
    workweek_start_day: 'workweek start day',
    workweek_start_hour: 'workweek start hour',
  };
  const rawTail: Web_Lib_Formatters_FormatHistorySummary_Key = summary.slice('Updated setting '.length);
  const rawKey: Web_Lib_Formatters_FormatHistorySummary_Key = (rawTail.endsWith('.') === true) ? rawTail.slice(0, -1) : rawTail;
  const label: Web_Lib_Formatters_FormatHistorySummary_Label = settingLabels[rawKey] ?? rawKey.replaceAll('_', ' ');

  return `Updated ${label}.`;
}

/**
 * Formatters - Format Iso Date Token.
 *
 * Replaces ASCII hyphens in YYYY-MM-DD dates with non-breaking hyphens so
 * date ranges never break mid-date on narrow phone screens.
 *
 * @param {Web_Lib_Formatters_FormatIsoDateToken_IsoDate} isoDate - Iso date.
 *
 * @returns {Web_Lib_Formatters_FormatIsoDateToken_Returns}
 *
 * @since 1.0.0
 */
export function formatIsoDateToken(isoDate: Web_Lib_Formatters_FormatIsoDateToken_IsoDate): Web_Lib_Formatters_FormatIsoDateToken_Returns {
  return isoDate.replaceAll('-', '\u2011');
}

/**
 * Formatters - Format History Actor Label.
 *
 * Collapses redundant parenthetical usernames such as "admin (admin)" into a
 * single label while preserving distinct display names and usernames.
 *
 * @param {Web_Lib_Formatters_FormatHistoryActorLabel_Label} label - Label.
 *
 * @returns {Web_Lib_Formatters_FormatHistoryActorLabel_Returns}
 *
 * @since 1.0.0
 */
export function formatHistoryActorLabel(label: Web_Lib_Formatters_FormatHistoryActorLabel_Label): Web_Lib_Formatters_FormatHistoryActorLabel_Returns {
  const trimmed: Web_Lib_Formatters_FormatHistoryActorLabel_Part = label.trim();

  if (trimmed.endsWith(')') === false) {
    return trimmed;
  }

  const openIndex: Web_Lib_Formatters_FormatHistoryActorLabel_Index = trimmed.lastIndexOf(' (');

  if (openIndex <= 0) {
    return trimmed;
  }

  const displayPart: Web_Lib_Formatters_FormatHistoryActorLabel_Part = trimmed.slice(0, openIndex).trim();
  const parenPart: Web_Lib_Formatters_FormatHistoryActorLabel_Part = trimmed.slice(openIndex + 2, -1).trim();

  if (
    displayPart !== ''
    && displayPart.toLowerCase() === parenPart.toLowerCase()
  ) {
    return displayPart;
  }

  return trimmed;
}

/**
 * Formatters - Format History Value.
 *
 * Converts one raw History field value into a readable display string,
 * unwrapping JSON scalar strings, formatting ISO UTC timestamps, and truncating
 * long strings cleanly.
 *
 * @param {Web_Lib_Formatters_FormatHistoryValue_Value}     value     - Value.
 * @param {Web_Lib_Formatters_FormatHistoryValue_FieldName} fieldName - Field name.
 * @param {Web_Lib_Formatters_FormatHistoryValue_TimeZone}  timeZone  - Time zone.
 *
 * @returns {Web_Lib_Formatters_FormatHistoryValue_Returns}
 *
 * @since 1.0.0
 */
function formatHistoryValue(value: Web_Lib_Formatters_FormatHistoryValue_Value, fieldName: Web_Lib_Formatters_FormatHistoryValue_FieldName, timeZone: Web_Lib_Formatters_FormatHistoryValue_TimeZone): Web_Lib_Formatters_FormatHistoryValue_Returns {
  if (
    value === null
    || value === ''
    || value.trim() === 'null'
  ) {
    return '(none)';
  }

  let trimmed: Web_Lib_Formatters_FormatHistoryValue_Trimmed = value.trim();

  if (trimmed.startsWith('"') === true && trimmed.endsWith('"') === true) {
    try {
      const parsed: Web_Lib_Formatters_FormatHistoryValue_Parsed = JSON.parse(trimmed);

      if (typeof parsed === 'string') {
        trimmed = parsed;
      }
    } catch {
      // Keep raw value when not valid JSON string literal.
    }
  }

  if (fieldName === 'type') {
    return labelEntryType(trimmed);
  }

  const isIsoTimestamp: Web_Lib_Formatters_FormatHistoryValue_IsIsoTimestamp = (
    trimmed.length >= 20
    && trimmed.includes('T') === true
    && trimmed.endsWith('Z') === true
    && Number.isNaN(Date.parse(trimmed)) === false
  );

  if (isIsoTimestamp === true) {
    return formatDateTimeInZone(trimmed, timeZone);
  }

  let candidate: Web_Lib_Formatters_FormatHistoryValue_Trimmed = trimmed;

  if (candidate.endsWith(')') === true) {
    const openIdx: Web_Lib_Formatters_FormatHistoryValue_Index = candidate.lastIndexOf(' (');

    if (openIdx > 0) {
      const parenToken: Web_Lib_Formatters_FormatHistoryValue_Trimmed = candidate.slice(openIdx + 2, -1).trim();
      const isHexHash: Web_Lib_Formatters_FormatHistoryValue_Bool = (
        parenToken.length >= 8
        && Array.from(parenToken).every((ch) => '0123456789abcdefABCDEF'.includes(ch))
      );

      if (isHexHash === true) {
        candidate = candidate.slice(0, openIdx).trim();
      }
    }
  }

  const logoMimeLabels: Web_Lib_Formatters_FormatHistoryValue_MimeLabels = {
    'image/jpeg': 'JPEG image',
    'image/png': 'PNG image',
    'image/svg+xml': 'SVG image',
    'image/webp': 'WebP image',
  };
  const mimeLabel: Web_Lib_Formatters_FormatHistoryValue_MaybeLabel = logoMimeLabels[candidate.toLowerCase()];

  if (mimeLabel !== undefined) {
    return mimeLabel;
  }

  const cleaned: Web_Lib_Formatters_FormatHistoryValue_Cleaned = candidate.replaceAll('\r', ' ').replaceAll('\n', ' ').trim();

  if (cleaned.length > 80) {
    return `${cleaned.slice(0, 77)}...`;
  }

  return cleaned;
}

/**
 * Formatters - Label History Action.
 *
 * Maps stored History action codes into readable sentence-case labels for the
 * History filter dropdown, desktop table, and mobile cards.
 *
 * @param {Web_Lib_Formatters_LabelHistoryAction_Action} action - Action.
 *
 * @returns {Web_Lib_Formatters_LabelHistoryAction_Returns}
 *
 * @since 1.0.0
 */
export function labelHistoryAction(action: Web_Lib_Formatters_LabelHistoryAction_Action): Web_Lib_Formatters_LabelHistoryAction_Returns {
  const labels: Web_Lib_Formatters_LabelHistoryAction_Map = {
    accept: 'Accepted',
    approve: 'Approved',
    confirm: 'Confirmed hours',
    create: 'Created',
    decline: 'Declined',
    device_sign_in: 'Device signed in',
    edit: 'Edited',
    export: 'Exported',
    lock: 'Locked period',
    notice_acknowledge: 'Notice acknowledged',
    notice_publish: 'Notice published',
    reopen: 'Reopened period',
    resolve: 'Resolved',
    rule_change: 'Time rules updated',
    setting_change: 'Setting change',
    sign_in: 'Signed in',
    sign_out: 'Signed out',
    void: 'Voided',
  };

  if (labels[action] !== undefined) {
    return labels[action];
  }

  const spaced: Web_Lib_Formatters_LabelHistoryAction_Spaced = action.replaceAll('_', ' ');

  return (spaced.length > 0) ? `${spaced.charAt(0).toUpperCase()}${spaced.slice(1)}` : action;
}

/**
 * Formatters - Format Local Time24.
 *
 * Formats an ISO UTC instant as 24-hour HH:MM in the company time zone to
 * prefill edit and clock-out inputs accurately.
 *
 * @param {Web_Lib_Formatters_FormatLocalTime24_Iso}      iso      - Iso.
 * @param {Web_Lib_Formatters_FormatLocalTime24_TimeZone} timeZone - Time zone.
 *
 * @returns {Web_Lib_Formatters_FormatLocalTime24_Returns}
 *
 * @since 1.0.0
 */
export function formatLocalTime24(iso: Web_Lib_Formatters_FormatLocalTime24_Iso, timeZone: Web_Lib_Formatters_FormatLocalTime24_TimeZone): Web_Lib_Formatters_FormatLocalTime24_Returns {
  try {
    const parts: Web_Lib_Formatters_FormatLocalTime24_Parts = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      hourCycle: 'h23',
      minute: '2-digit',
      timeZone: timeZone ?? undefined,
    }).formatToParts(new Date(iso));
    const hour: Web_Lib_Formatters_FormatLocalTime24_Hour = (parts.find((part) => part['type'] === 'hour') ?? { value: '00' })['value'];
    const minute: Web_Lib_Formatters_FormatLocalTime24_Minute = (parts.find((part) => part['type'] === 'minute') ?? { value: '00' })['value'];
    const normalizedHour: Web_Lib_Formatters_FormatLocalTime24_Hour = (hour === '24') ? '00' : hour;

    return `${normalizedHour}:${minute}`;
  } catch {
    return '08:00';
  }
}

/**
 * Formatters - Format Work Date Label.
 *
 * Formats a YYYY-MM-DD company date with its short weekday (for example
 * "Fri, Dec 25, 2026") without browser-local timezone shifts.
 *
 * @param {Web_Lib_Formatters_FormatWorkDateLabel_IsoDate} isoDate - Iso date.
 *
 * @returns {Web_Lib_Formatters_FormatWorkDateLabel_Returns}
 *
 * @since 1.0.0
 */
export function formatWorkDateLabel(isoDate: Web_Lib_Formatters_FormatWorkDateLabel_IsoDate): Web_Lib_Formatters_FormatWorkDateLabel_Returns {
  const parts: Web_Lib_Formatters_FormatWorkDateLabel_Parts = isoDate.split('-');

  if (parts.length !== 3) {
    return isoDate;
  }

  const utcDate: Web_Lib_Formatters_FormatWorkDateLabel_UtcDate = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0));

  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
    weekday: 'short',
    year: 'numeric',
  }).format(utcDate);
}

/**
 * Formatters - Label Entry Type.
 *
 * Maps a stored time_entries type code into its plain-language display label
 * across Today, Review, Person timesheet, and My time.
 *
 * @param {Web_Lib_Formatters_LabelEntryType_Type} type - Type.
 *
 * @returns {Web_Lib_Formatters_LabelEntryType_Returns}
 *
 * @since 1.0.0
 */
export function labelEntryType(type: Web_Lib_Formatters_LabelEntryType_Type): Web_Lib_Formatters_LabelEntryType_Returns {
  if (type === 'client_site') {
    return 'Client site';
  }

  if (type === 'remote') {
    return 'Remote';
  }

  if (type === 'pto') {
    return 'PTO';
  }

  if (type === 'sick') {
    return 'Sick';
  }

  if (type === 'holiday') {
    return 'Holiday';
  }

  return 'Worked';
}

/**
 * Formatters - Label Flag Kind.
 *
 * Maps a stored review_items kind code into everyday plain wording shown on
 * Today, Review, Person timesheet, and My time.
 *
 * @param {Web_Lib_Formatters_LabelFlagKind_Kind} kind - Kind.
 *
 * @returns {Web_Lib_Formatters_LabelFlagKind_Returns}
 *
 * @since 1.0.0
 */
export function labelFlagKind(kind: Web_Lib_Formatters_LabelFlagKind_Kind): Web_Lib_Formatters_LabelFlagKind_Returns {
  if (kind === 'missing_clock_out') {
    return 'Missing clock-out';
  }

  if (kind === 'outside_area') {
    return 'Outside the office area';
  }

  if (kind === 'location_unclear') {
    return 'Location unclear';
  }

  if (kind === 'no_location') {
    return 'No location';
  }

  if (kind === 'no_photo') {
    return 'No photo';
  }

  if (kind === 'short_shift') {
    return 'Short shift';
  }

  if (kind === 'long_shift') {
    return 'Long shift';
  }

  if (kind === 'short_meal_break') {
    return 'Short meal break';
  }

  if (kind === 'notice_not_acknowledged') {
    return 'Notice not acknowledged';
  }

  if (kind === 'fix_request') {
    return 'Fix request';
  }

  return kind;
}

/**
 * Formatters - Label Location Result.
 *
 * Maps a stored punch location_result code into plain words when coordinates
 * are unavailable or expired.
 *
 * @param {Web_Lib_Formatters_LabelLocationResult_Result} result - Result.
 *
 * @returns {Web_Lib_Formatters_LabelLocationResult_Returns}
 *
 * @since 1.0.0
 */
export function labelLocationResult(result: Web_Lib_Formatters_LabelLocationResult_Result): Web_Lib_Formatters_LabelLocationResult_Returns {
  if (result === 'inside') {
    return 'Inside office area';
  }

  if (result === 'outside') {
    return 'Outside office area';
  }

  if (result === 'unclear') {
    return 'Location unclear';
  }

  if (result === 'exempt') {
    return 'Location exempt';
  }

  if (result === 'notice_pending') {
    return 'Notice pending (no location captured)';
  }

  if (result === 'shared_device') {
    return 'Shared office device';
  }

  if (result === 'away') {
    return 'Approved away day';
  }

  return 'No location recorded';
}

/**
 * Formatters - Label Reason Code.
 *
 * Maps an edit or void reason code into its plain-language label for History
 * and employee edit trails.
 *
 * @param {Web_Lib_Formatters_LabelReasonCode_Code} code - Code.
 *
 * @returns {Web_Lib_Formatters_LabelReasonCode_Returns}
 *
 * @since 1.0.0
 */
export function labelReasonCode(code: Web_Lib_Formatters_LabelReasonCode_Code): Web_Lib_Formatters_LabelReasonCode_Returns {
  if (code === null || code === '') {
    return '';
  }

  const found: Web_Lib_Formatters_LabelReasonCode_Found = editReasonOptions.find((option) => option['value'] === code);

  return (found !== undefined) ? found['label'] : code;
}

/**
 * Formatters - Label Refusal Reason.
 *
 * Maps a refused_punches reason code into plain words for the info-only
 * refused punches list in Review.
 *
 * @param {Web_Lib_Formatters_LabelRefusalReason_Reason} reason - Reason.
 *
 * @returns {Web_Lib_Formatters_LabelRefusalReason_Returns}
 *
 * @since 1.0.0
 */
export function labelRefusalReason(reason: Web_Lib_Formatters_LabelRefusalReason_Reason): Web_Lib_Formatters_LabelRefusalReason_Returns {
  if (reason === 'off_network') {
    return 'Not on the office network';
  }

  if (reason === 'signed_out') {
    return 'Phone signed out';
  }

  if (reason === 'device_revoked') {
    return 'Phone access revoked';
  }

  if (reason === 'camera_blocked') {
    return 'Camera blocked';
  }

  if (reason === 'location_blocked') {
    return 'Location blocked';
  }

  if (reason === 'pin_locked') {
    return 'PIN locked';
  }

  if (reason === 'rate_limited') {
    return 'Too many attempts';
  }

  return reason;
}

/**
 * Formatters - Pay Period Type Options.
 *
 * All four v1 pay period schedules selectable in Settings -> Rules: weekly,
 * every 2 weeks, twice a month, and monthly.
 *
 * @since 1.0.0
 */
export const payPeriodTypeOptions: Web_Lib_Formatters_PayPeriodTypeOptions = [
  {
    label: 'Weekly',
    value: 'weekly',
  },
  {
    label: 'Every 2 weeks',
    value: 'biweekly',
  },
  {
    label: 'Twice a month (1st to 15th, 16th to month end)',
    value: 'semimonthly',
  },
  {
    label: 'Monthly',
    value: 'monthly',
  },
];

/**
 * Formatters - Rounding Options.
 *
 * Neutral nearest-minute rounding choices offered in Settings -> Rules for
 * outer workday punches only (off, 5, 6, or 15 minutes).
 *
 * @since 1.0.0
 */
export const roundingOptions: Web_Lib_Formatters_RoundingOptions = [
  {
    label: 'Off (exact minutes)',
    value: '0',
  },
  {
    label: 'Nearest 5 minutes',
    value: '5',
  },
  {
    label: 'Nearest 6 minutes',
    value: '6',
  },
  {
    label: 'Nearest 15 minutes',
    value: '15',
  },
];

/**
 * Formatters - Weekday Options.
 *
 * Days of the week indexed 0 (Sunday) through 6 (Saturday) for workweek start
 * selection in Settings -> Rules.
 *
 * @since 1.0.0
 */
export const weekdayOptions: Web_Lib_Formatters_WeekdayOptions = [
  {
    label: 'Sunday',
    value: '0',
  },
  {
    label: 'Monday',
    value: '1',
  },
  {
    label: 'Tuesday',
    value: '2',
  },
  {
    label: 'Wednesday',
    value: '3',
  },
  {
    label: 'Thursday',
    value: '4',
  },
  {
    label: 'Friday',
    value: '5',
  },
  {
    label: 'Saturday',
    value: '6',
  },
];

/**
 * Formatters - Workweek Hour Options.
 *
 * Twenty-four local wall-clock start hours (12:00 AM through 11:00 PM) for
 * workweek start configuration in Settings -> Rules.
 *
 * @since 1.0.0
 */
export const workweekHourOptions: Web_Lib_Formatters_WorkweekHourOptions = [
  {
    label: '12:00 AM',
    value: '0',
  },
  {
    label: '1:00 AM',
    value: '1',
  },
  {
    label: '2:00 AM',
    value: '2',
  },
  {
    label: '3:00 AM',
    value: '3',
  },
  {
    label: '4:00 AM',
    value: '4',
  },
  {
    label: '5:00 AM',
    value: '5',
  },
  {
    label: '6:00 AM',
    value: '6',
  },
  {
    label: '7:00 AM',
    value: '7',
  },
  {
    label: '8:00 AM',
    value: '8',
  },
  {
    label: '9:00 AM',
    value: '9',
  },
  {
    label: '10:00 AM',
    value: '10',
  },
  {
    label: '11:00 AM',
    value: '11',
  },
  {
    label: '12:00 PM',
    value: '12',
  },
  {
    label: '1:00 PM',
    value: '13',
  },
  {
    label: '2:00 PM',
    value: '14',
  },
  {
    label: '3:00 PM',
    value: '15',
  },
  {
    label: '4:00 PM',
    value: '16',
  },
  {
    label: '5:00 PM',
    value: '17',
  },
  {
    label: '6:00 PM',
    value: '18',
  },
  {
    label: '7:00 PM',
    value: '19',
  },
  {
    label: '8:00 PM',
    value: '20',
  },
  {
    label: '9:00 PM',
    value: '21',
  },
  {
    label: '10:00 PM',
    value: '22',
  },
  {
    label: '11:00 PM',
    value: '23',
  },
];

/**
 * Formatters - Format Signed Minutes.
 *
 * Formats a non-zero rounding difference in minutes with an explicit plus or
 * minus sign so rounded timesheets stay transparent.
 *
 * @param {Web_Lib_Formatters_FormatSignedMinutes_Minutes} minutes - Minutes.
 *
 * @returns {Web_Lib_Formatters_FormatSignedMinutes_Returns}
 *
 * @since 1.0.0
 */
export function formatSignedMinutes(minutes: Web_Lib_Formatters_FormatSignedMinutes_Minutes): Web_Lib_Formatters_FormatSignedMinutes_Returns {
  if (minutes > 0) {
    return `+${String(minutes)} min`;
  }

  return `${String(minutes)} min`;
}

/**
 * Formatters - Format Time With Zone.
 *
 * Formats a punch or entry timestamp in the company time zone and appends the
 * time zone abbreviation (such as CDT or CST) on daylight saving change nights.
 *
 * @param {Web_Lib_Formatters_FormatTimeWithZone_Iso}          iso          - Iso.
 * @param {Web_Lib_Formatters_FormatTimeWithZone_TimeZone}     timeZone     - Time zone.
 * @param {Web_Lib_Formatters_FormatTimeWithZone_ShowZoneAbbr} showZoneAbbr - Show zone abbr.
 * @param {Web_Lib_Formatters_FormatTimeWithZone_ZoneAbbr}     zoneAbbr     - Zone abbr.
 *
 * @returns {Web_Lib_Formatters_FormatTimeWithZone_Returns}
 *
 * @since 1.0.0
 */
export function formatTimeWithZone(iso: Web_Lib_Formatters_FormatTimeWithZone_Iso, timeZone: Web_Lib_Formatters_FormatTimeWithZone_TimeZone, showZoneAbbr?: Web_Lib_Formatters_FormatTimeWithZone_ShowZoneAbbr, zoneAbbr?: Web_Lib_Formatters_FormatTimeWithZone_ZoneAbbr): Web_Lib_Formatters_FormatTimeWithZone_Returns {
  const base: Web_Lib_Formatters_FormatTimeWithZone_Base = formatTimeInZone(iso, timeZone);

  if (
    showZoneAbbr === true
    && zoneAbbr !== undefined
    && zoneAbbr !== null
    && zoneAbbr !== ''
  ) {
    return `${base} ${zoneAbbr}`;
  }

  return base;
}

/**
 * Formatters - Label Period State.
 *
 * Formats a pay period's open or locked status alongside its revision number
 * once locked at least once.
 *
 * @param {Web_Lib_Formatters_LabelPeriodState_State}    state    - State.
 * @param {Web_Lib_Formatters_LabelPeriodState_Revision} revision - Revision.
 *
 * @returns {Web_Lib_Formatters_LabelPeriodState_Returns}
 *
 * @since 1.0.0
 */
export function labelPeriodState(state: Web_Lib_Formatters_LabelPeriodState_State, revision: Web_Lib_Formatters_LabelPeriodState_Revision): Web_Lib_Formatters_LabelPeriodState_Returns {
  if (state === 'locked') {
    return `Locked · Revision ${String(revision)}`;
  }

  if (revision > 0) {
    return `Reopened · Revision ${String(revision)}`;
  }

  return 'Open';
}

/**
 * Formatters - Label Weekday.
 *
 * Maps a numeric weekday index (0 for Sunday through 6 for Saturday) into its
 * full English day name for Settings -> Rules display.
 *
 * @param {Web_Lib_Formatters_LabelWeekday_Day} day - Day.
 *
 * @returns {Web_Lib_Formatters_LabelWeekday_Returns}
 *
 * @since 1.0.0
 */
export function labelWeekday(day: Web_Lib_Formatters_LabelWeekday_Day): Web_Lib_Formatters_LabelWeekday_Returns {
  const found: Web_Lib_Formatters_LabelWeekday_Found = weekdayOptions.find((option) => option['value'] === String(day));

  return (found !== undefined) ? found['label'] : 'Sunday';
}

/**
 * Formatters - Label Workweek Hour.
 *
 * Maps a 24-hour workweek start hour (0 through 23) into its 12-hour clock
 * label (such as 12:00 AM or 6:00 AM) for Settings -> Rules display.
 *
 * @param {Web_Lib_Formatters_LabelWorkweekHour_Hour} hour - Hour.
 *
 * @returns {Web_Lib_Formatters_LabelWorkweekHour_Returns}
 *
 * @since 1.0.0
 */
export function labelWorkweekHour(hour: Web_Lib_Formatters_LabelWorkweekHour_Hour): Web_Lib_Formatters_LabelWorkweekHour_Returns {
  const found: Web_Lib_Formatters_LabelWorkweekHour_Found = workweekHourOptions.find((option) => option['value'] === String(hour));

  return (found !== undefined) ? found['label'] : '12:00 AM';
}

/**
 * Formatters - Format Signed Decimal Hours.
 *
 * Formats a positive, negative, or zero minute delta as signed two-decimal
 * hours (for example "+0.50 h" or "-1.25 h") for Revision 2+ change tables.
 *
 * @param {Web_Lib_Formatters_FormatSignedDecimalHours_Minutes} minutes - Minutes.
 *
 * @returns {Web_Lib_Formatters_FormatSignedDecimalHours_Returns}
 *
 * @since 1.0.0
 */
export function formatSignedDecimalHours(minutes: Web_Lib_Formatters_FormatSignedDecimalHours_Minutes): Web_Lib_Formatters_FormatSignedDecimalHours_Returns {
  const absHours: Web_Lib_Formatters_FormatSignedDecimalHours_AbsHours = (Math.abs(minutes) / 60).toFixed(2);

  if (minutes > 0) {
    return `+${absHours}\u00A0h`;
  }

  if (minutes < 0) {
    return `-${absHours}\u00A0h`;
  }

  return '0.00\u00A0h';
}

/**
 * Formatters - Label Export Format.
 *
 * Maps stored export format and payroll preset keys into plain-language labels
 * for the recent exports list on Timesheets.
 *
 * @param {Web_Lib_Formatters_LabelExportFormat_Format}  format  - Format.
 * @param {Web_Lib_Formatters_LabelExportFormat_Preset}  preset  - Preset.
 * @param {Web_Lib_Formatters_LabelExportFormat_IsDraft} isDraft - Is draft.
 *
 * @returns {Web_Lib_Formatters_LabelExportFormat_Returns}
 *
 * @since 1.0.0
 */
export function labelExportFormat(format: Web_Lib_Formatters_LabelExportFormat_Format, preset: Web_Lib_Formatters_LabelExportFormat_Preset, isDraft: Web_Lib_Formatters_LabelExportFormat_IsDraft): Web_Lib_Formatters_LabelExportFormat_Returns {
  if (format === 'pdf') {
    return (isDraft === true) ? 'Draft PDF timesheet' : 'PDF timesheet';
  }

  if (format === 'csv_period') {
    return 'Period totals CSV';
  }

  if (format === 'csv_workweek') {
    return 'Workweek totals CSV';
  }

  if (format === 'csv_daily') {
    return 'Daily lines CSV';
  }

  if (format === 'xlsx') {
    return 'Excel workbook (.xlsx)';
  }

  if (preset === 'quickbooks_payroll') {
    return 'QuickBooks Payroll CSV';
  }

  if (preset === 'adp_run') {
    return 'RUN Powered by ADP CSV';
  }

  if (preset === 'paychex_flex') {
    return 'Paychex Flex CSV';
  }

  return format;
}
