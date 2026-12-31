import { createHash } from 'node:crypto';

import { readCompanyLogoFile } from './branding.js';
import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import { Runner as Pdf } from './pdf.js';
import {
  getPersonById,
  mapPersonRow,
} from './people.js';
import {
  getPeriodById,
  getPersonPeriodSignoff,
  getPersonPeriodStatus,
  listPeriodRevisions,
} from './periods.js';
import {
  formatFriendlyTimeZone,
  getAllSettings,
} from './settings.js';
import { Runner as Spreadsheet } from './spreadsheet.js';
import {
  entryTypeSummaryLabels,
  flagKindSummaryLabels,
  timeEntryFieldLabels,
} from './time-entries.js';
import {
  computePersonPeriodPayroll,
  getEffectiveRulesAt,
  syncOpenShiftFlags,
  syncShortMealBreakFlags,
} from './time-rules.js';
import {
  formatLocalTime24,
  getLocalDateParts,
  localDateTimeToUtcIso,
} from './time-utils.js';

import type {
  Lib_Exports_BuildAdpRunCsv_Buckets,
  Lib_Exports_BuildAdpRunCsv_People,
  Lib_Exports_BuildAdpRunCsv_Period,
  Lib_Exports_BuildAdpRunCsv_Returns,
  Lib_Exports_BuildAdpRunCsv_Rows,
  Lib_Exports_BuildAdpRunCsv_Settings,
  Lib_Exports_BuildAdpRunCsv_String,
  Lib_Exports_BuildDailyRows_Bool,
  Lib_Exports_BuildDailyRows_BreakdownMaybe,
  Lib_Exports_BuildDailyRows_EditIdSet,
  Lib_Exports_BuildDailyRows_EditRows,
  Lib_Exports_BuildDailyRows_EntryMap,
  Lib_Exports_BuildDailyRows_EntryMaybe,
  Lib_Exports_BuildDailyRows_EntryRows,
  Lib_Exports_BuildDailyRows_FlagMap,
  Lib_Exports_BuildDailyRows_FlagRows,
  Lib_Exports_BuildDailyRows_Number,
  Lib_Exports_BuildDailyRows_Origin,
  Lib_Exports_BuildDailyRows_People,
  Lib_Exports_BuildDailyRows_Period,
  Lib_Exports_BuildDailyRows_ReasonMap,
  Lib_Exports_BuildDailyRows_Records,
  Lib_Exports_BuildDailyRows_Returns,
  Lib_Exports_BuildDailyRows_Rows,
  Lib_Exports_BuildDailyRows_SeenKeys,
  Lib_Exports_BuildDailyRows_String,
  Lib_Exports_BuildDailyRows_StringList,
  Lib_Exports_BuildDailyRows_TimeZone,
  Lib_Exports_BuildDailyRows_Type,
  Lib_Exports_BuildExcelWorkbook_Bool,
  Lib_Exports_BuildExcelWorkbook_HoursFormat,
  Lib_Exports_BuildExcelWorkbook_Input,
  Lib_Exports_BuildExcelWorkbook_Returns,
  Lib_Exports_BuildExcelWorkbook_Row,
  Lib_Exports_BuildExcelWorkbook_Rows,
  Lib_Exports_BuildExcelWorkbook_Sheets,
  Lib_Exports_BuildFileName_Input,
  Lib_Exports_BuildFileName_Returns,
  Lib_Exports_BuildFileName_String,
  Lib_Exports_BuildGenericDailyCsv_DailyRows,
  Lib_Exports_BuildGenericDailyCsv_DateFormat,
  Lib_Exports_BuildGenericDailyCsv_Returns,
  Lib_Exports_BuildGenericDailyCsv_Rows,
  Lib_Exports_BuildGenericPeriodCsv_DateFormat,
  Lib_Exports_BuildGenericPeriodCsv_People,
  Lib_Exports_BuildGenericPeriodCsv_Period,
  Lib_Exports_BuildGenericPeriodCsv_Returns,
  Lib_Exports_BuildGenericPeriodCsv_Rows,
  Lib_Exports_BuildGenericPeriodCsv_String,
  Lib_Exports_BuildGenericWorkweekCsv_DateFormat,
  Lib_Exports_BuildGenericWorkweekCsv_People,
  Lib_Exports_BuildGenericWorkweekCsv_Period,
  Lib_Exports_BuildGenericWorkweekCsv_Returns,
  Lib_Exports_BuildGenericWorkweekCsv_Rows,
  Lib_Exports_BuildGenericWorkweekCsv_String,
  Lib_Exports_BuildPaychexFlexCsv_Buckets,
  Lib_Exports_BuildPaychexFlexCsv_Number,
  Lib_Exports_BuildPaychexFlexCsv_People,
  Lib_Exports_BuildPaychexFlexCsv_Period,
  Lib_Exports_BuildPaychexFlexCsv_Returns,
  Lib_Exports_BuildPaychexFlexCsv_Rows,
  Lib_Exports_BuildPaychexFlexCsv_Settings,
  Lib_Exports_BuildPaychexFlexCsv_String,
  Lib_Exports_BuildPdfDocument_Changes,
  Lib_Exports_BuildPdfDocument_HoursFormat,
  Lib_Exports_BuildPdfDocument_Input,
  Lib_Exports_BuildPdfDocument_Returns,
  Lib_Exports_BuildPdfDocument_Rows,
  Lib_Exports_BuildPdfDocument_String,
  Lib_Exports_BuildPdfDocument_StringList,
  Lib_Exports_BuildPdfDocument_TimeZone,
  Lib_Exports_BuildPdfDocument_Weeks,
  Lib_Exports_BuildQuickbooksCsv_People,
  Lib_Exports_BuildQuickbooksCsv_Period,
  Lib_Exports_BuildQuickbooksCsv_Returns,
  Lib_Exports_BuildQuickbooksCsv_Rows,
  Lib_Exports_BuildQuickbooksCsv_String,
  Lib_Exports_CollectHourBuckets_Returns,
  Lib_Exports_CollectHourBuckets_Settings,
  Lib_Exports_CollectHourBuckets_Totals,
  Lib_Exports_ComputePresetIssues_CodeMaybe,
  Lib_Exports_ComputePresetIssues_Issues,
  Lib_Exports_ComputePresetIssues_Number,
  Lib_Exports_ComputePresetIssues_People,
  Lib_Exports_ComputePresetIssues_Returns,
  Lib_Exports_ComputePresetIssues_Settings,
  Lib_Exports_ComputePresetIssues_String,
  Lib_Exports_ComputePresetIssues_StringSet,
  Lib_Exports_ComputeRevisionChanges_EntryMaybe,
  Lib_Exports_ComputeRevisionChanges_KeySet,
  Lib_Exports_ComputeRevisionChanges_Number,
  Lib_Exports_ComputeRevisionChanges_PayPeriodId,
  Lib_Exports_ComputeRevisionChanges_PeopleMap,
  Lib_Exports_ComputeRevisionChanges_PeopleRows,
  Lib_Exports_ComputeRevisionChanges_PersonId,
  Lib_Exports_ComputeRevisionChanges_PersonMaybe,
  Lib_Exports_ComputeRevisionChanges_Records,
  Lib_Exports_ComputeRevisionChanges_Returns,
  Lib_Exports_ComputeRevisionChanges_RevisionMaybe,
  Lib_Exports_ComputeRevisionChanges_Revisions,
  Lib_Exports_ComputeRevisionChanges_Rows,
  Lib_Exports_ComputeRevisionChanges_Snapshot,
  Lib_Exports_ComputeRevisionChanges_String,
  Lib_Exports_ComputeRevisionChanges_StringList,
  Lib_Exports_ComputeRevisionChanges_TargetRevision,
  Lib_Exports_ComputeRevisionChanges_WeekMap,
  Lib_Exports_FormatAuditCellValue_FieldName,
  Lib_Exports_FormatAuditCellValue_Returns,
  Lib_Exports_FormatAuditCellValue_TimeZone,
  Lib_Exports_FormatAuditCellValue_Value,
  Lib_Exports_FormatDateForCsv_DateFormat,
  Lib_Exports_FormatDateForCsv_IsoDate,
  Lib_Exports_FormatDateForCsv_Parts,
  Lib_Exports_FormatDateForCsv_Returns,
  Lib_Exports_FormatDateTimeLabel_Iso,
  Lib_Exports_FormatDateTimeLabel_Returns,
  Lib_Exports_FormatDateTimeLabel_TimeZone,
  Lib_Exports_FormatHoursDecimal_Minutes,
  Lib_Exports_FormatHoursDecimal_Returns,
  Lib_Exports_FormatHoursDisplay_AbsMinutes,
  Lib_Exports_FormatHoursDisplay_Hours,
  Lib_Exports_FormatHoursDisplay_HoursFormat,
  Lib_Exports_FormatHoursDisplay_Minutes,
  Lib_Exports_FormatHoursDisplay_Remainder,
  Lib_Exports_FormatHoursDisplay_Returns,
  Lib_Exports_FormatHoursDisplay_Sign,
  Lib_Exports_FormatLocalTimeWithOptionalZone_Base,
  Lib_Exports_FormatLocalTimeWithOptionalZone_Iso,
  Lib_Exports_FormatLocalTimeWithOptionalZone_Returns,
  Lib_Exports_FormatLocalTimeWithOptionalZone_ShowZoneAbbr,
  Lib_Exports_FormatLocalTimeWithOptionalZone_TimeZone,
  Lib_Exports_FormatLocalTimeWithOptionalZone_ZoneAbbr,
  Lib_Exports_FormatPdfTotals_HoursFormat,
  Lib_Exports_FormatPdfTotals_Returns,
  Lib_Exports_FormatPdfTotals_Sign,
  Lib_Exports_FormatPdfTotals_Totals,
  Lib_Exports_FormatTypeLabel_Returns,
  Lib_Exports_FormatTypeLabel_Type,
  Lib_Exports_FormatWeekdayShort_Date,
  Lib_Exports_FormatWeekdayShort_IsoDate,
  Lib_Exports_FormatWeekdayShort_Parts,
  Lib_Exports_FormatWeekdayShort_Returns,
  Lib_Exports_FormatWorkweekStartLabel_Day,
  Lib_Exports_FormatWorkweekStartLabel_DayName,
  Lib_Exports_FormatWorkweekStartLabel_DayNames,
  Lib_Exports_FormatWorkweekStartLabel_Hour,
  Lib_Exports_FormatWorkweekStartLabel_Hour12,
  Lib_Exports_FormatWorkweekStartLabel_Returns,
  Lib_Exports_FormatWorkweekStartLabel_Suffix,
  Lib_Exports_GeneratePeriodExport_Bool,
  Lib_Exports_GeneratePeriodExport_Changes,
  Lib_Exports_GeneratePeriodExport_Clock,
  Lib_Exports_GeneratePeriodExport_CompanyLogo,
  Lib_Exports_GeneratePeriodExport_Content,
  Lib_Exports_GeneratePeriodExport_ContentType,
  Lib_Exports_GeneratePeriodExport_Context,
  Lib_Exports_GeneratePeriodExport_DailyRows,
  Lib_Exports_GeneratePeriodExport_FileName,
  Lib_Exports_GeneratePeriodExport_Hash,
  Lib_Exports_GeneratePeriodExport_Input,
  Lib_Exports_GeneratePeriodExport_Inserted,
  Lib_Exports_GeneratePeriodExport_IssueList,
  Lib_Exports_GeneratePeriodExport_LogoFile,
  Lib_Exports_GeneratePeriodExport_MissingNames,
  Lib_Exports_GeneratePeriodExport_Now,
  Lib_Exports_GeneratePeriodExport_NowIso,
  Lib_Exports_GeneratePeriodExport_Number,
  Lib_Exports_GeneratePeriodExport_PdfDoc,
  Lib_Exports_GeneratePeriodExport_People,
  Lib_Exports_GeneratePeriodExport_Period,
  Lib_Exports_GeneratePeriodExport_PersonDataMaybe,
  Lib_Exports_GeneratePeriodExport_PersonMaybe,
  Lib_Exports_GeneratePeriodExport_PersonStatus,
  Lib_Exports_GeneratePeriodExport_PresetIssues,
  Lib_Exports_GeneratePeriodExport_Records,
  Lib_Exports_GeneratePeriodExport_Returns,
  Lib_Exports_GeneratePeriodExport_RevisionDiff,
  Lib_Exports_GeneratePeriodExport_Rules,
  Lib_Exports_GeneratePeriodExport_Settings,
  Lib_Exports_GeneratePeriodExport_Summary,
  Lib_Exports_GeneratePeriodExport_TimeZone,
  Lib_Exports_GeneratePeriodExport_TotalsJson,
  Lib_Exports_GetPeriodExportOverview_Approved,
  Lib_Exports_GetPeriodExportOverview_BlockReason,
  Lib_Exports_GetPeriodExportOverview_Bool,
  Lib_Exports_GetPeriodExportOverview_Clock,
  Lib_Exports_GetPeriodExportOverview_Missing,
  Lib_Exports_GetPeriodExportOverview_Now,
  Lib_Exports_GetPeriodExportOverview_PayPeriodId,
  Lib_Exports_GetPeriodExportOverview_People,
  Lib_Exports_GetPeriodExportOverview_Period,
  Lib_Exports_GetPeriodExportOverview_PresetIssues,
  Lib_Exports_GetPeriodExportOverview_RecentExports,
  Lib_Exports_GetPeriodExportOverview_Records,
  Lib_Exports_GetPeriodExportOverview_Returns,
  Lib_Exports_GetPeriodExportOverview_RevisionDiff,
  Lib_Exports_GetPeriodExportOverview_Settings,
  Lib_Exports_GetPeriodExportOverview_Status,
  Lib_Exports_GetPeriodExportOverview_Viewer,
  Lib_Exports_LabelExportAction_Base,
  Lib_Exports_LabelExportAction_Format,
  Lib_Exports_LabelExportAction_IsDraft,
  Lib_Exports_LabelExportAction_IsFinalPay,
  Lib_Exports_LabelExportAction_Preset,
  Lib_Exports_LabelExportAction_Returns,
  Lib_Exports_ListPeriodChanges_PayPeriodId,
  Lib_Exports_ListPeriodChanges_PersonId,
  Lib_Exports_ListPeriodChanges_Records,
  Lib_Exports_ListPeriodChanges_Result,
  Lib_Exports_ListPeriodChanges_Returns,
  Lib_Exports_ListPeriodChanges_Rows,
  Lib_Exports_ListPeriodChanges_String,
  Lib_Exports_ListPeriodChanges_TimeZone,
  Lib_Exports_ListPeriodExports_Format,
  Lib_Exports_ListPeriodExports_PayPeriodId,
  Lib_Exports_ListPeriodExports_Preset,
  Lib_Exports_ListPeriodExports_Records,
  Lib_Exports_ListPeriodExports_Returns,
  Lib_Exports_ListPeriodExports_Rows,
  Lib_Exports_LoadPeriodExportPeople_Bool,
  Lib_Exports_LoadPeriodExportPeople_CountRow,
  Lib_Exports_LoadPeriodExportPeople_Now,
  Lib_Exports_LoadPeriodExportPeople_Payroll,
  Lib_Exports_LoadPeriodExportPeople_Period,
  Lib_Exports_LoadPeriodExportPeople_Person,
  Lib_Exports_LoadPeriodExportPeople_PersonId,
  Lib_Exports_LoadPeriodExportPeople_Records,
  Lib_Exports_LoadPeriodExportPeople_Result,
  Lib_Exports_LoadPeriodExportPeople_Returns,
  Lib_Exports_LoadPeriodExportPeople_Rows,
  Lib_Exports_LoadPeriodExportPeople_Signoff,
  Lib_Exports_NeutralizeSpreadsheetText_FirstChar,
  Lib_Exports_NeutralizeSpreadsheetText_FirstVisible,
  Lib_Exports_NeutralizeSpreadsheetText_Returns,
  Lib_Exports_NeutralizeSpreadsheetText_Trimmed,
  Lib_Exports_NeutralizeSpreadsheetText_Value,
  Lib_Exports_SerializeCsv_EncodedCells,
  Lib_Exports_SerializeCsv_Lines,
  Lib_Exports_SerializeCsv_NeedsQuotes,
  Lib_Exports_SerializeCsv_RawText,
  Lib_Exports_SerializeCsv_Returns,
  Lib_Exports_SerializeCsv_Rows,
  Lib_Exports_SerializeCsv_SafeText,
  Lib_Exports_ToExcelDateCell_IsoDate,
  Lib_Exports_ToExcelDateCell_Parts,
  Lib_Exports_ToExcelDateCell_Returns,
  Lib_Exports_ToExcelDeltaCell_Minutes,
  Lib_Exports_ToExcelDeltaCell_Returns,
  Lib_Exports_ToExcelHeaderCell_Label,
  Lib_Exports_ToExcelHeaderCell_Returns,
  Lib_Exports_ToExcelHoursCell_HoursFormat,
  Lib_Exports_ToExcelHoursCell_Minutes,
  Lib_Exports_ToExcelHoursCell_Returns,
  Lib_Exports_ToExcelTextCell_Returns,
  Lib_Exports_ToExcelTextCell_Value,
  Lib_Exports_WeeklyOvertimeDisclaimer,
} from '../types/lib/exports.d.ts';

/**
 * Lib - Exports - Weekly Overtime Disclaimer.
 *
 * Standing legal disclosure printed on Excel workbooks and PDF timesheets to
 * confirm only weekly overtime is computed in v1.
 *
 * @since 1.0.0
 */
const weeklyOvertimeDisclaimer: Lib_Exports_WeeklyOvertimeDisclaimer = 'Weekly overtime counts hours worked past the weekly limit. Daily overtime, double time, and 7th-day premiums aren\'t calculated. Use the daily lines export if your state requires daily overtime.';

/**
 * Lib - Exports - Compute Revision Changes.
 *
 * Compares two consecutive locked period_revisions snapshots to compute every
 * per-person, per-workweek hour delta for "Changes since revision N".
 *
 * @param {Lib_Exports_ComputeRevisionChanges_Records}        records          - Records.
 * @param {Lib_Exports_ComputeRevisionChanges_PayPeriodId}    payPeriodId      - Pay period id.
 * @param {Lib_Exports_ComputeRevisionChanges_TargetRevision} [targetRevision] - Target revision.
 * @param {Lib_Exports_ComputeRevisionChanges_PersonId}       [personId]       - Person id.
 *
 * @returns {Lib_Exports_ComputeRevisionChanges_Returns}
 *
 * @since 1.0.0
 */
export function computeRevisionChanges(records: Lib_Exports_ComputeRevisionChanges_Records, payPeriodId: Lib_Exports_ComputeRevisionChanges_PayPeriodId, targetRevision?: Lib_Exports_ComputeRevisionChanges_TargetRevision, personId?: Lib_Exports_ComputeRevisionChanges_PersonId): Lib_Exports_ComputeRevisionChanges_Returns {
  const revisions: Lib_Exports_ComputeRevisionChanges_Revisions = listPeriodRevisions(records, payPeriodId);

  if (revisions.length < 2) {
    return null;
  }

  let currentRevRecord: Lib_Exports_ComputeRevisionChanges_RevisionMaybe = revisions[revisions.length - 1];

  if (targetRevision !== undefined) {
    currentRevRecord = revisions.find((item) => item['revision'] === targetRevision);
  }

  if (currentRevRecord === undefined || currentRevRecord['revision'] < 2) {
    return null;
  }

  const prevNumber: Lib_Exports_ComputeRevisionChanges_Number = currentRevRecord['revision'] - 1;
  const previousRevRecord: Lib_Exports_ComputeRevisionChanges_RevisionMaybe = revisions.find((item) => item['revision'] === prevNumber);

  if (previousRevRecord === undefined) {
    return null;
  }

  const prevSnapshot: Lib_Exports_ComputeRevisionChanges_Snapshot = JSON.parse(previousRevRecord['totalsJson']) as Lib_Exports_ComputeRevisionChanges_Snapshot;
  const currSnapshot: Lib_Exports_ComputeRevisionChanges_Snapshot = JSON.parse(currentRevRecord['totalsJson']) as Lib_Exports_ComputeRevisionChanges_Snapshot;
  const prevMap: Lib_Exports_ComputeRevisionChanges_WeekMap = new Map();
  const currMap: Lib_Exports_ComputeRevisionChanges_WeekMap = new Map();
  const keys: Lib_Exports_ComputeRevisionChanges_KeySet = new Set();

  for (const person of prevSnapshot['people']) {
    if (personId !== undefined && person['personId'] !== personId) {
      continue;
    }

    for (const week of person['weeks']) {
      const key: Lib_Exports_ComputeRevisionChanges_String = `${String(person['personId'])}:${week['weekStartDate']}`;

      prevMap.set(key, {
        displayName: person['displayName'],
        personId: person['personId'],
        totals: week['totals'],
        weekEndDate: week['weekEndDate'],
        weekStartDate: week['weekStartDate'],
      });

      keys.add(key);
    }
  }

  for (const person of currSnapshot['people']) {
    if (personId !== undefined && person['personId'] !== personId) {
      continue;
    }

    for (const week of person['weeks']) {
      const key: Lib_Exports_ComputeRevisionChanges_String = `${String(person['personId'])}:${week['weekStartDate']}`;

      currMap.set(key, {
        displayName: person['displayName'],
        personId: person['personId'],
        totals: week['totals'],
        weekEndDate: week['weekEndDate'],
        weekStartDate: week['weekStartDate'],
      });

      keys.add(key);
    }
  }

  const peopleRows: Lib_Exports_ComputeRevisionChanges_PeopleRows = records.all(
    'SELECT id, first_name, last_name, display_name, checkin_name, payroll_id, overtime_eligible, photo_exempt, location_exempt, status, device_pin_hash FROM people;',
    [],
  );
  const peopleMap: Lib_Exports_ComputeRevisionChanges_PeopleMap = new Map();

  for (const row of peopleRows) {
    peopleMap.set(Number(row['id']), mapPersonRow(row));
  }

  const diffRows: Lib_Exports_ComputeRevisionChanges_Rows = [];

  for (const key of keys) {
    const prevEntry: Lib_Exports_ComputeRevisionChanges_EntryMaybe = prevMap.get(key);
    const currEntry: Lib_Exports_ComputeRevisionChanges_EntryMaybe = currMap.get(key);
    const sample: Lib_Exports_ComputeRevisionChanges_EntryMaybe = currEntry ?? prevEntry;

    if (sample === undefined) {
      continue;
    }

    const regularDeltaMinutes: Lib_Exports_ComputeRevisionChanges_Number = ((currEntry !== undefined) ? currEntry['totals']['regularMinutes'] : 0) - ((prevEntry !== undefined) ? prevEntry['totals']['regularMinutes'] : 0);
    const weeklyOvertimeDeltaMinutes: Lib_Exports_ComputeRevisionChanges_Number = ((currEntry !== undefined) ? currEntry['totals']['weeklyOvertimeMinutes'] : 0) - ((prevEntry !== undefined) ? prevEntry['totals']['weeklyOvertimeMinutes'] : 0);
    const ptoDeltaMinutes: Lib_Exports_ComputeRevisionChanges_Number = ((currEntry !== undefined) ? currEntry['totals']['ptoMinutes'] : 0) - ((prevEntry !== undefined) ? prevEntry['totals']['ptoMinutes'] : 0);
    const sickDeltaMinutes: Lib_Exports_ComputeRevisionChanges_Number = ((currEntry !== undefined) ? currEntry['totals']['sickMinutes'] : 0) - ((prevEntry !== undefined) ? prevEntry['totals']['sickMinutes'] : 0);
    const holidayDeltaMinutes: Lib_Exports_ComputeRevisionChanges_Number = ((currEntry !== undefined) ? currEntry['totals']['holidayMinutes'] : 0) - ((prevEntry !== undefined) ? prevEntry['totals']['holidayMinutes'] : 0);
    const totalDeltaMinutes: Lib_Exports_ComputeRevisionChanges_Number = ((currEntry !== undefined) ? currEntry['totals']['totalMinutes'] : 0) - ((prevEntry !== undefined) ? prevEntry['totals']['totalMinutes'] : 0);

    if (
      regularDeltaMinutes === 0
      && weeklyOvertimeDeltaMinutes === 0
      && ptoDeltaMinutes === 0
      && sickDeltaMinutes === 0
      && holidayDeltaMinutes === 0
      && totalDeltaMinutes === 0
    ) {
      continue;
    }

    const person: Lib_Exports_ComputeRevisionChanges_PersonMaybe = peopleMap.get(sample['personId']);
    const displayName: Lib_Exports_ComputeRevisionChanges_String = (person !== undefined) ? person['displayName'] : sample['displayName'];
    const parts: Lib_Exports_ComputeRevisionChanges_StringList = [];

    if (regularDeltaMinutes !== 0) {
      const sign: Lib_Exports_ComputeRevisionChanges_String = (regularDeltaMinutes > 0) ? '+' : '';

      parts.push(`Regular ${sign}${formatHoursDecimal(regularDeltaMinutes)}`);
    }

    if (weeklyOvertimeDeltaMinutes !== 0) {
      const sign: Lib_Exports_ComputeRevisionChanges_String = (weeklyOvertimeDeltaMinutes > 0) ? '+' : '';

      parts.push(`Weekly overtime ${sign}${formatHoursDecimal(weeklyOvertimeDeltaMinutes)}`);
    }

    if (ptoDeltaMinutes !== 0) {
      const sign: Lib_Exports_ComputeRevisionChanges_String = (ptoDeltaMinutes > 0) ? '+' : '';

      parts.push(`PTO ${sign}${formatHoursDecimal(ptoDeltaMinutes)}`);
    }

    if (sickDeltaMinutes !== 0) {
      const sign: Lib_Exports_ComputeRevisionChanges_String = (sickDeltaMinutes > 0) ? '+' : '';

      parts.push(`Sick ${sign}${formatHoursDecimal(sickDeltaMinutes)}`);
    }

    if (holidayDeltaMinutes !== 0) {
      const sign: Lib_Exports_ComputeRevisionChanges_String = (holidayDeltaMinutes > 0) ? '+' : '';

      parts.push(`Holiday ${sign}${formatHoursDecimal(holidayDeltaMinutes)}`);
    }

    diffRows.push({
      displayName,
      doubleTimeDeltaMinutes: 0,
      firstName: (person !== undefined) ? person['firstName'] : displayName,
      holidayDeltaMinutes,
      lastName: (person !== undefined) ? person['lastName'] : '',
      payrollId: (person !== undefined) ? person['payrollId'] : null,
      personId: sample['personId'],
      ptoDeltaMinutes,
      regularDeltaMinutes,
      sickDeltaMinutes,
      summary: `${displayName}, week of ${sample['weekStartDate']}: ${parts.join(', ')}`,
      totalDeltaMinutes,
      weekEndDate: sample['weekEndDate'],
      weekStartDate: sample['weekStartDate'],
      weeklyOvertimeDeltaMinutes,
    });
  }

  diffRows.sort((left, right) => {
    if (left['weekStartDate'] !== right['weekStartDate']) {
      return left['weekStartDate'].localeCompare(right['weekStartDate']);
    }

    return left['displayName'].localeCompare(right['displayName']);
  });

  return {
    currentRevision: currentRevRecord['revision'],
    previousRevision: previousRevRecord['revision'],
    rows: diffRows,
  };
}

/**
 * Lib - Exports - Generate Period Export.
 *
 * Enforces role, lock, final-pay, Payroll ID, and payroll-preset rules,
 * builds CSV, Excel, PDF, or payroll preset files with formula neutralization,
 * records the SHA-256 checksum in exports, and appends an audit History row.
 *
 * @param {Lib_Exports_GeneratePeriodExport_Records} records - Records.
 * @param {Lib_Exports_GeneratePeriodExport_Input}   input   - Input.
 * @param {Lib_Exports_GeneratePeriodExport_Context} context - Context.
 *
 * @returns {Lib_Exports_GeneratePeriodExport_Returns}
 *
 * @since 1.0.0
 */
export async function generatePeriodExport(records: Lib_Exports_GeneratePeriodExport_Records, input: Lib_Exports_GeneratePeriodExport_Input, context: Lib_Exports_GeneratePeriodExport_Context): Lib_Exports_GeneratePeriodExport_Returns {
  if (context['actorRole'] !== 'admin' && context['actorRole'] !== 'manager') {
    throw new Error('Your role cannot export payroll files.');
  }

  const clock: Lib_Exports_GeneratePeriodExport_Clock = context['clock'] ?? systemClock;
  const now: Lib_Exports_GeneratePeriodExport_Now = clock.now();
  const nowIso: Lib_Exports_GeneratePeriodExport_NowIso = now.toISOString();

  syncOpenShiftFlags(records, clock);

  syncShortMealBreakFlags(records, clock);

  const period: Lib_Exports_GeneratePeriodExport_Period = getPeriodById(records, input['payPeriodId'], clock);

  if (period === undefined) {
    throw new Error('Pay period not found.');
  }

  if (input['format'] === 'preset' && input['preset'] === undefined) {
    throw new Error('Choose a payroll preset to export.');
  }

  if (input['format'] === 'pdf' && input['personId'] === undefined) {
    throw new Error('Choose a person for the PDF timesheet.');
  }

  const settings: Lib_Exports_GeneratePeriodExport_Settings = getAllSettings(records);
  const timeZone: Lib_Exports_GeneratePeriodExport_TimeZone = settings['time_zone'] ?? 'UTC';
  const isPdf: Lib_Exports_GeneratePeriodExport_Bool = input['format'] === 'pdf';
  const isFinalPay: Lib_Exports_GeneratePeriodExport_Bool = isPdf === false && input['personId'] !== undefined;

  if (input['personId'] !== undefined) {
    const targetPerson: Lib_Exports_GeneratePeriodExport_PersonMaybe = getPersonById(records, input['personId']);

    if (targetPerson === undefined) {
      throw new Error('Person not found.');
    }

    if (isPdf === false && period['state'] !== 'locked') {
      const personStatus: Lib_Exports_GeneratePeriodExport_PersonStatus = getPersonPeriodStatus(records, period, targetPerson['id'], {
        id: context['actorId'],
        role: context['actorRole'],
      }, settings);

      if (
        personStatus['signoff']['approvedAt'] === null
        || personStatus['hasOpenShift'] === true
        || personStatus['openFlagsCount'] > 0
        || personStatus['openFixRequestsCount'] > 0
      ) {
        throw new Error('Approve this person\'s timesheet before exporting final pay.');
      }
    }
  } else if (period['state'] !== 'locked') {
    throw new Error('Lock this pay period before exporting payroll files, or export one approved person for final pay.');
  }

  const people: Lib_Exports_GeneratePeriodExport_People = loadPeriodExportPeople(records, period, now, input['personId']);

  if (isPdf === false) {
    const missingNames: Lib_Exports_GeneratePeriodExport_MissingNames = [];

    for (const item of people) {
      if (
        item['payroll']['totals']['totalMinutes'] > 0
        && (
          item['person']['payrollId'] === null
          || item['person']['payrollId'].trim() === ''
        )
      ) {
        missingNames.push(item['person']['displayName']);
      }
    }

    if (missingNames.length > 0) {
      throw new Error(`Add a Payroll ID in Settings \u2192 People before exporting: ${missingNames.join(', ')}.`);
    }

    if (input['format'] === 'preset' && input['preset'] !== undefined) {
      if (settings['export_presets'].includes(input['preset']) === false) {
        throw new Error('Turn on this payroll preset in Settings \u2192 Exports before exporting.');
      }

      const presetIssues: Lib_Exports_GeneratePeriodExport_PresetIssues = computePresetIssues(people, settings);
      const issues: Lib_Exports_GeneratePeriodExport_IssueList = presetIssues[input['preset']];

      if (issues.length > 0) {
        throw new Error(issues[0] ?? 'Complete preset details in Settings \u2192 Exports before exporting.');
      }
    }
  }

  const isDraft: Lib_Exports_GeneratePeriodExport_Bool = isPdf === true && period['state'] !== 'locked';
  const revision: Lib_Exports_GeneratePeriodExport_Number = period['revision'];
  const fileName: Lib_Exports_GeneratePeriodExport_FileName = buildFileName({
    format: input['format'],
    isDraft,
    period,
    personId: input['personId'],
    preset: input['preset'],
  });
  const revisionDiff: Lib_Exports_GeneratePeriodExport_RevisionDiff = (period['revision'] >= 2) ? computeRevisionChanges(records, period['id'], period['revision'], input['personId']) : null;
  const dailyRows: Lib_Exports_GeneratePeriodExport_DailyRows = buildDailyRows(records, period, people, timeZone);
  const changes: Lib_Exports_GeneratePeriodExport_Changes = listPeriodChanges(records, period['id'], timeZone, input['personId']);
  const totalsJson: Lib_Exports_GeneratePeriodExport_TotalsJson = JSON.stringify({
    endDate: period['endDate'],
    isDraft,
    payPeriodId: period['id'],
    people: people.map((item) => ({
      displayName: item['person']['displayName'],
      payrollId: item['person']['payrollId'],
      personId: item['person']['id'],
      totals: item['payroll']['totals'],
      weeks: item['payroll']['weeks'].map((week) => ({
        totals: week['totals'],
        weekEndDate: week['weekEndDate'],
        weekStartDate: week['weekStartDate'],
        weekStillOpen: week['weekStillOpen'],
        workweekChanged: week['workweekChanged'],
      })),
    })),
    revision,
    startDate: period['startDate'],
  });

  if (isPdf === true) {
    const personData: Lib_Exports_GeneratePeriodExport_PersonDataMaybe = people[0];

    if (personData === undefined) {
      throw new Error('Person not found.');
    }

    const inserted: Lib_Exports_GeneratePeriodExport_Inserted = records.run(
      'INSERT INTO exports (pay_period_id, person_id, format, preset, revision, is_draft, file_name, file_sha256, generated_at, generated_by, totals_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
      [
        period['id'],
        personData['person']['id'],
        'pdf',
        null,
        revision,
        (isDraft === true) ? 1 : 0,
        fileName,
        'pending',
        nowIso,
        context['actorId'],
        totalsJson,
      ],
    );
    const exportId: Lib_Exports_GeneratePeriodExport_Number = Number(inserted['lastInsertRowid']);
    const rules: Lib_Exports_GeneratePeriodExport_Rules = getEffectiveRulesAt(records, localDateTimeToUtcIso(period['startDate'], '12:00', timeZone), settings);
    let companyLogo: Lib_Exports_GeneratePeriodExport_CompanyLogo = null;

    if (context['configDirectory'] !== undefined) {
      const logoFile: Lib_Exports_GeneratePeriodExport_LogoFile = readCompanyLogoFile(records, context['configDirectory']);

      if (
        logoFile !== null
        && (
          logoFile['mimeType'] === 'image/png'
          || logoFile['mimeType'] === 'image/jpeg'
        )
      ) {
        companyLogo = logoFile['buffer'];
      }
    }

    let content: Lib_Exports_GeneratePeriodExport_Content = Buffer.alloc(0);

    try {
      const pdfDoc: Lib_Exports_GeneratePeriodExport_PdfDoc = buildPdfDocument({
        changes,
        companyLogo,
        dailyRows,
        documentNumber: exportId,
        generatedAt: nowIso,
        isDraft,
        period,
        personData,
        revisionDiff,
        rules,
        settings,
      });

      content = await Pdf.renderTimesheet(pdfDoc);
    } catch (error) {
      records.run('DELETE FROM exports WHERE id = ?;', [exportId]);

      throw error;
    }

    const fileSha256: Lib_Exports_GeneratePeriodExport_Hash = createHash('sha256').update(content).digest('hex');
    const summary: Lib_Exports_GeneratePeriodExport_Summary = `Exported ${labelExportAction('pdf', undefined, isDraft, false)} for ${personData['person']['displayName']} (${period['startDate']} to ${period['endDate']}).`;

    records.transaction(() => {
      records.run('UPDATE exports SET file_sha256 = ? WHERE id = ?;', [
        fileSha256,
        exportId,
      ]);

      appendHistory(records, {
        action: 'export',
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        actorType: 'person',
        entityId: String(exportId),
        entityType: 'export',
        metadataJson: JSON.stringify({
          exportId,
          fileName,
          fileSha256,
          format: 'pdf',
          isDraft,
          payPeriodId: period['id'],
          personId: personData['person']['id'],
          preset: null,
          revision,
        }),
        occurredAt: nowIso,
        summary,
      });

      return;
    });

    return {
      content,
      contentType: 'application/pdf',
      exportId,
      fileName,
      fileSha256,
      isDraft,
      revision,
    };
  }

  let content: Lib_Exports_GeneratePeriodExport_Content = Buffer.alloc(0);
  let contentType: Lib_Exports_GeneratePeriodExport_ContentType = 'text/csv; charset=utf-8';

  if (input['format'] === 'csv_period') {
    content = Buffer.from(buildGenericPeriodCsv(period, people, settings['export_csv_date_format']), 'utf8');
  } else if (input['format'] === 'csv_workweek') {
    content = Buffer.from(buildGenericWorkweekCsv(period, people, settings['export_csv_date_format']), 'utf8');
  } else if (input['format'] === 'csv_daily') {
    content = Buffer.from(buildGenericDailyCsv(dailyRows, settings['export_csv_date_format']), 'utf8');
  } else if (input['format'] === 'xlsx') {
    content = await buildExcelWorkbook({
      changes,
      dailyRows,
      people,
      period,
      revisionDiff,
      settings,
    });
    contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  } else if (input['preset'] === 'quickbooks_payroll') {
    content = Buffer.from(buildQuickbooksCsv(period, people), 'utf8');
  } else if (input['preset'] === 'adp_run') {
    content = Buffer.from(buildAdpRunCsv(period, people, settings), 'utf8');
  } else {
    content = Buffer.from(buildPaychexFlexCsv(period, people, settings), 'utf8');
  }

  const fileSha256: Lib_Exports_GeneratePeriodExport_Hash = createHash('sha256').update(content).digest('hex');
  const exportLabel: Lib_Exports_GeneratePeriodExport_Summary = labelExportAction(input['format'], input['preset'], false, isFinalPay);
  let summary: Lib_Exports_GeneratePeriodExport_Summary = `Exported ${exportLabel} for ${period['startDate']} to ${period['endDate']} (Revision ${String(revision)}).`;

  if (isFinalPay === true && people[0] !== undefined) {
    summary = `Exported ${exportLabel} for ${people[0]['person']['displayName']} (${period['startDate']} to ${period['endDate']}).`;
  }

  const exportId: Lib_Exports_GeneratePeriodExport_Number = records.transaction(() => {
    const inserted: Lib_Exports_GeneratePeriodExport_Inserted = records.run(
      'INSERT INTO exports (pay_period_id, person_id, format, preset, revision, is_draft, file_name, file_sha256, generated_at, generated_by, totals_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
      [
        period['id'],
        input['personId'] ?? null,
        input['format'],
        (input['format'] === 'preset') ? (input['preset'] ?? null) : null,
        revision,
        0,
        fileName,
        fileSha256,
        nowIso,
        context['actorId'],
        totalsJson,
      ],
    );
    const createdId: Lib_Exports_GeneratePeriodExport_Number = Number(inserted['lastInsertRowid']);

    appendHistory(records, {
      action: 'export',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      entityId: String(createdId),
      entityType: 'export',
      metadataJson: JSON.stringify({
        exportId: createdId,
        fileName,
        fileSha256,
        format: input['format'],
        isDraft: false,
        payPeriodId: period['id'],
        personId: input['personId'] ?? null,
        preset: (input['format'] === 'preset') ? (input['preset'] ?? null) : null,
        revision,
      }),
      occurredAt: nowIso,
      summary,
    });

    return createdId;
  });

  return {
    content,
    contentType,
    exportId,
    fileName,
    fileSha256,
    isDraft: false,
    revision,
  };
}

/**
 * Lib - Exports - Get Period Export Overview.
 *
 * Returns pay-period lock status, missing Payroll IDs, final-pay eligible
 * approved people, preset readiness checks, Revision 2+ diffs, and export log.
 *
 * @param {Lib_Exports_GetPeriodExportOverview_Records}     records     - Records.
 * @param {Lib_Exports_GetPeriodExportOverview_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_Exports_GetPeriodExportOverview_Viewer}      viewer      - Viewer.
 * @param {Lib_Exports_GetPeriodExportOverview_Clock}       [clock]     - Clock.
 *
 * @returns {Lib_Exports_GetPeriodExportOverview_Returns}
 *
 * @since 1.0.0
 */
export function getPeriodExportOverview(records: Lib_Exports_GetPeriodExportOverview_Records, payPeriodId: Lib_Exports_GetPeriodExportOverview_PayPeriodId, viewer: Lib_Exports_GetPeriodExportOverview_Viewer, clock: Lib_Exports_GetPeriodExportOverview_Clock = systemClock): Lib_Exports_GetPeriodExportOverview_Returns {
  syncOpenShiftFlags(records, clock);

  syncShortMealBreakFlags(records, clock);

  const now: Lib_Exports_GetPeriodExportOverview_Now = clock.now();
  const period: Lib_Exports_GetPeriodExportOverview_Period = getPeriodById(records, payPeriodId, clock);

  if (period === undefined) {
    throw new Error('Pay period not found.');
  }

  const settings: Lib_Exports_GetPeriodExportOverview_Settings = getAllSettings(records);
  const people: Lib_Exports_GetPeriodExportOverview_People = loadPeriodExportPeople(records, period, now);
  const missingPayrollIds: Lib_Exports_GetPeriodExportOverview_Missing = [];
  const approvedPeopleForFinalPay: Lib_Exports_GetPeriodExportOverview_Approved = [];

  for (const item of people) {
    const hasPayrollId: Lib_Exports_GetPeriodExportOverview_Bool = item['person']['payrollId'] !== null && item['person']['payrollId'].trim() !== '';

    if (item['payroll']['totals']['totalMinutes'] > 0 && hasPayrollId === false) {
      missingPayrollIds.push({
        displayName: item['person']['displayName'],
        personId: item['person']['id'],
      });
    }

    const status: Lib_Exports_GetPeriodExportOverview_Status = getPersonPeriodStatus(records, period, item['person']['id'], viewer, settings);

    if (
      status['signoff']['approvedAt'] !== null
      && status['hasOpenShift'] === false
      && status['openFlagsCount'] === 0
      && status['openFixRequestsCount'] === 0
    ) {
      approvedPeopleForFinalPay.push({
        displayName: item['person']['displayName'],
        hasPayrollId,
        payrollId: item['person']['payrollId'],
        personId: item['person']['id'],
      });
    }
  }

  let fullPeriodBlockReason: Lib_Exports_GetPeriodExportOverview_BlockReason = null;

  if (period['state'] !== 'locked') {
    fullPeriodBlockReason = 'Lock this pay period to export full payroll files.';
  } else if (missingPayrollIds.length > 0) {
    fullPeriodBlockReason = `Add a Payroll ID in Settings \u2192 People before exporting: ${missingPayrollIds.map((person) => person['displayName']).join(', ')}.`;
  }

  const presetIssues: Lib_Exports_GetPeriodExportOverview_PresetIssues = computePresetIssues(people, settings);
  const revisionDiff: Lib_Exports_GetPeriodExportOverview_RevisionDiff = (period['revision'] >= 2) ? computeRevisionChanges(records, period['id'], period['revision']) : null;
  const recentExports: Lib_Exports_GetPeriodExportOverview_RecentExports = listPeriodExports(records, period['id']);

  return {
    approvedPeopleForFinalPay,
    canExportFullPeriod: fullPeriodBlockReason === null,
    enabledPresets: settings['export_presets'],
    fullPeriodBlockReason,
    missingPayrollIds,
    period,
    presetIssues,
    recentExports,
    revisionDiff,
    settings: {
      export_csv_date_format: settings['export_csv_date_format'],
      export_hours_format: settings['export_hours_format'],
      export_pdf_signature_lines: settings['export_pdf_signature_lines'],
      export_presets: settings['export_presets'],
    },
  };
}

/**
 * Lib - Exports - Neutralize Spreadsheet Text.
 *
 * Prefixes a leading single quote on text cells starting with spreadsheet
 * formula characters (=, +, -, @, tab, or carriage return) to prevent CSV and
 * Excel formula injection when opened in spreadsheet software.
 *
 * @param {Lib_Exports_NeutralizeSpreadsheetText_Value} value - Value.
 *
 * @returns {Lib_Exports_NeutralizeSpreadsheetText_Returns}
 *
 * @since 1.0.0
 */
export function neutralizeSpreadsheetText(value: Lib_Exports_NeutralizeSpreadsheetText_Value): Lib_Exports_NeutralizeSpreadsheetText_Returns {
  if (value === '') {
    return '';
  }

  const firstChar: Lib_Exports_NeutralizeSpreadsheetText_FirstChar = value.charAt(0);

  if (
    firstChar === '='
    || firstChar === '+'
    || firstChar === '-'
    || firstChar === '@'
    || firstChar === '\t'
    || firstChar === '\r'
  ) {
    return `'${value}`;
  }

  const trimmed: Lib_Exports_NeutralizeSpreadsheetText_Trimmed = value.trimStart();
  const firstVisible: Lib_Exports_NeutralizeSpreadsheetText_FirstVisible = trimmed.charAt(0);

  if (
    firstVisible === '='
    || firstVisible === '+'
    || firstVisible === '-'
    || firstVisible === '@'
  ) {
    return `'${value}`;
  }

  return value;
}

/**
 * Lib - Exports - Build Adp Run Csv.
 *
 * Renders the official RUN Powered by ADP Time Sheet Import CSV (##GENERIC##
 * V1.0 header, 11 required columns, MM/DD/YYYY dates, one row per earnings code).
 *
 * @param {Lib_Exports_BuildAdpRunCsv_Period}   period   - Period.
 * @param {Lib_Exports_BuildAdpRunCsv_People}   people   - People.
 * @param {Lib_Exports_BuildAdpRunCsv_Settings} settings - Settings.
 *
 * @returns {Lib_Exports_BuildAdpRunCsv_Returns}
 *
 * @since 1.0.0
 */
function buildAdpRunCsv(period: Lib_Exports_BuildAdpRunCsv_Period, people: Lib_Exports_BuildAdpRunCsv_People, settings: Lib_Exports_BuildAdpRunCsv_Settings): Lib_Exports_BuildAdpRunCsv_Returns {
  const startLabel: Lib_Exports_BuildAdpRunCsv_String = formatDateForCsv(period['startDate'], 'MM/DD/YYYY');
  const endLabel: Lib_Exports_BuildAdpRunCsv_String = formatDateForCsv(period['endDate'], 'MM/DD/YYYY');
  const companyCode: Lib_Exports_BuildAdpRunCsv_String = settings['export_adp_company_code'] ?? '';
  const payFrequency: Lib_Exports_BuildAdpRunCsv_String = settings['export_adp_pay_frequency'] ?? '';
  const rateCode: Lib_Exports_BuildAdpRunCsv_String = settings['export_adp_rate_code'] ?? 'BASE';
  const rows: Lib_Exports_BuildAdpRunCsv_Rows = [
    [{
      raw: true,
      value: '##GENERIC## V1.0',
    }],
    [
      'IID',
      'Pay Frequency',
      'Pay Period Start Date',
      'Pay Period End Date',
      'Employee ID',
      'Earnings Code',
      'Pay Hours',
      'Dollars',
      'Separate Check',
      'Worked In Dept',
      'Rate Code',
    ],
  ];

  for (const item of people) {
    const buckets: Lib_Exports_BuildAdpRunCsv_Buckets = collectHourBuckets(item['payroll']['totals'], settings);

    for (const bucket of buckets) {
      if (bucket['minutes'] <= 0) {
        continue;
      }

      rows.push([
        companyCode,
        {
          raw: true,
          value: payFrequency,
        },
        {
          raw: true,
          value: startLabel,
        },
        {
          raw: true,
          value: endLabel,
        },
        item['person']['payrollId'] ?? '',
        bucket['code'] ?? '',
        {
          raw: true,
          value: formatHoursDecimal(bucket['minutes']),
        },
        {
          raw: true,
          value: '',
        },
        {
          raw: true,
          value: '0',
        },
        {
          raw: true,
          value: '',
        },
        rateCode,
      ]);
    }
  }

  return serializeCsv(rows);
}

/**
 * Lib - Exports - Build Daily Rows.
 *
 * Constructs one chronological row per time entry and workday across exported
 * people using exact workday-split overtime allocations and clean manager notes.
 *
 * @param {Lib_Exports_BuildDailyRows_Records}  records  - Records.
 * @param {Lib_Exports_BuildDailyRows_Period}   period   - Period.
 * @param {Lib_Exports_BuildDailyRows_People}   people   - People.
 * @param {Lib_Exports_BuildDailyRows_TimeZone} timeZone - Time zone.
 *
 * @returns {Lib_Exports_BuildDailyRows_Returns}
 *
 * @since 1.0.0
 */
function buildDailyRows(records: Lib_Exports_BuildDailyRows_Records, period: Lib_Exports_BuildDailyRows_Period, people: Lib_Exports_BuildDailyRows_People, timeZone: Lib_Exports_BuildDailyRows_TimeZone): Lib_Exports_BuildDailyRows_Returns {
  const rows: Lib_Exports_BuildDailyRows_Rows = [];

  for (const item of people) {
    const entryRows: Lib_Exports_BuildDailyRows_EntryRows = records.all(
      'SELECT id, person_id, pay_period_id, type, work_date, start_at, end_at, minutes, start_punch_id, end_punch_id, missed_meal_break, site_name, note, origin, status FROM time_entries WHERE person_id = ? AND status = \'active\' AND work_date >= date(?, \'-7 days\') AND work_date <= date(?, \'+7 days\') ORDER BY work_date ASC, COALESCE(start_at, \'\') ASC, id ASC;',
      [
        item['person']['id'],
        period['startDate'],
        period['endDate'],
      ],
    );
    const entryMap: Lib_Exports_BuildDailyRows_EntryMap = new Map();

    for (const row of entryRows) {
      const id: Lib_Exports_BuildDailyRows_Number = Number(row['id']);

      entryMap.set(id, {
        endAt: (typeof row['end_at'] === 'string') ? row['end_at'] : null,
        endPunchId: (typeof row['end_punch_id'] === 'number') ? row['end_punch_id'] : null,
        id,
        minutes: (typeof row['minutes'] === 'number') ? row['minutes'] : null,
        missedMealBreak: Number(row['missed_meal_break']) === 1,
        note: (typeof row['note'] === 'string') ? row['note'] : null,
        origin: String(row['origin']) as Lib_Exports_BuildDailyRows_Origin,
        payPeriodId: Number(row['pay_period_id']),
        personId: Number(row['person_id']),
        siteName: (typeof row['site_name'] === 'string') ? row['site_name'] : null,
        startAt: (typeof row['start_at'] === 'string') ? row['start_at'] : null,
        startPunchId: (typeof row['start_punch_id'] === 'number') ? row['start_punch_id'] : null,
        status: 'active',
        type: String(row['type']) as Lib_Exports_BuildDailyRows_Type,
        workDate: String(row['work_date']),
      });
    }

    const flagRows: Lib_Exports_BuildDailyRows_FlagRows = records.all(
      'SELECT time_entry_id, kind, state, break_decision FROM review_items WHERE person_id = ? AND time_entry_id IS NOT NULL AND kind != \'fix_request\' AND state = \'accepted\';',
      [item['person']['id']],
    );
    const flagMap: Lib_Exports_BuildDailyRows_FlagMap = new Map();

    for (const flagRow of flagRows) {
      const entryId: Lib_Exports_BuildDailyRows_Number = Number(flagRow['time_entry_id']);
      const list: Lib_Exports_BuildDailyRows_StringList = flagMap.get(entryId) ?? [];
      const kind: Lib_Exports_BuildDailyRows_String = String(flagRow['kind']);
      const label: Lib_Exports_BuildDailyRows_String = flagKindSummaryLabels[kind] ?? kind.replaceAll('_', ' ');

      if (kind === 'short_meal_break' && flagRow['break_decision'] === 'keep_unpaid') {
        list.push('Short meal break kept unpaid');
      } else {
        list.push(`Accepted: ${label}`);
      }

      flagMap.set(entryId, list);
    }

    const editRows: Lib_Exports_BuildDailyRows_EditRows = (entryMap.size === 0) ? [] : records.all(
      [
        'SELECT h.entity_id, h.reason_code, h.reason_note',
        'FROM history AS h',
        'INNER JOIN time_entries AS te ON h.entity_type = \'time_entry\' AND CAST(h.entity_id AS INTEGER) = te.id',
        'WHERE te.person_id = ? AND te.status = \'active\' AND te.work_date >= date(?, \'-7 days\') AND te.work_date <= date(?, \'+7 days\')',
        'AND h.action = \'edit\' AND h.actor_type = \'person\'',
        'ORDER BY h.id DESC;',
      ].join(' '),
      [
        item['person']['id'],
        period['startDate'],
        period['endDate'],
      ],
    );
    const editedIds: Lib_Exports_BuildDailyRows_EditIdSet = new Set();
    const editReasons: Lib_Exports_BuildDailyRows_ReasonMap = new Map();

    for (const editRow of editRows) {
      const entryId: Lib_Exports_BuildDailyRows_Number = Number(editRow['entity_id']);

      if (Number.isInteger(entryId) === true && entryMap.has(entryId) === true) {
        editedIds.add(entryId);

        if (editReasons.has(entryId) === false) {
          const reasonNote: Lib_Exports_BuildDailyRows_String = (typeof editRow['reason_note'] === 'string') ? editRow['reason_note'] : '';
          const reasonCode: Lib_Exports_BuildDailyRows_String = (typeof editRow['reason_code'] === 'string') ? editRow['reason_code'].replaceAll('_', ' ') : '';

          if (reasonNote !== '') {
            editReasons.set(entryId, reasonNote);
          } else if (reasonCode !== '') {
            editReasons.set(entryId, reasonCode);
          }
        }
      }
    }

    const seenWorkedEntries: Lib_Exports_BuildDailyRows_SeenKeys = new Set();

    for (const alloc of item['payroll']['dailyAllocations']) {
      const entry: Lib_Exports_BuildDailyRows_EntryMaybe = entryMap.get(alloc['entryId']);

      if (entry === undefined) {
        continue;
      }

      const breakdown: Lib_Exports_BuildDailyRows_BreakdownMaybe = item['payroll']['entryBreakdowns'].get(entry['id']);
      const isFirstSlice: Lib_Exports_BuildDailyRows_Bool = seenWorkedEntries.has(String(entry['id'])) === false;

      seenWorkedEntries.add(String(entry['id']));

      const clockIn: Lib_Exports_BuildDailyRows_String = (entry['startAt'] !== null) ? formatLocalTimeWithOptionalZone(
        entry['startAt'],
        timeZone,
        (breakdown !== undefined) ? breakdown['showTimeZoneAbbr'] : false,
        (breakdown !== undefined) ? breakdown['startZoneAbbr'] : null,
      ) : '';
      const clockOut: Lib_Exports_BuildDailyRows_String = (entry['endAt'] !== null) ? formatLocalTimeWithOptionalZone(
        entry['endAt'],
        timeZone,
        (breakdown !== undefined) ? breakdown['showTimeZoneAbbr'] : false,
        (breakdown !== undefined) ? breakdown['endZoneAbbr'] : null,
      ) : '';
      const changedByManager: Lib_Exports_BuildDailyRows_Bool = entry['origin'] !== 'punch' || editedIds.has(entry['id']) === true;
      const noteParts: Lib_Exports_BuildDailyRows_StringList = [];

      if (entry['siteName'] !== null && entry['siteName'] !== '') {
        noteParts.push(`Client site: ${entry['siteName']}`);
      }

      if (entry['note'] !== null && entry['note'] !== '') {
        noteParts.push(entry['note']);
      }

      if (breakdown !== undefined && breakdown['mealDeductionCancelled'] === true) {
        noteParts.push('Full break missed (deduction cancelled)');
      }

      if (changedByManager === true) {
        const editReason: Lib_Exports_BuildDailyRows_String = editReasons.get(entry['id']) ?? '';

        if (editReason !== '') {
          noteParts.push(`Changed by manager (${editReason})`);
        } else {
          noteParts.push('Changed by manager');
        }
      }

      const acceptedFlags: Lib_Exports_BuildDailyRows_StringList = flagMap.get(entry['id']) ?? [];

      for (const flagNote of acceptedFlags) {
        noteParts.push(flagNote);
      }

      rows.push({
        changedByManager,
        clockIn,
        clockOut,
        date: alloc['workdayDate'],
        firstName: item['person']['firstName'],
        hoursMinutes: alloc['regularMinutes'] + alloc['overtimeMinutes'],
        lastName: item['person']['lastName'],
        mealDeductionMinutes: (isFirstSlice === true && breakdown !== undefined) ? breakdown['mealDeductionMinutes'] : 0,
        note: noteParts.join('; '),
        overtimeMinutes: alloc['overtimeMinutes'],
        paidBreakMinutes: (isFirstSlice === true && breakdown !== undefined) ? breakdown['paidBreakBeforeMinutes'] : 0,
        payrollId: item['person']['payrollId'] ?? '',
        personId: item['person']['id'],
        regularMinutes: alloc['regularMinutes'],
        typeLabel: formatTypeLabel(entry['type']),
        unpaidBreakMinutes: (isFirstSlice === true && breakdown !== undefined) ? breakdown['unpaidBreakBeforeMinutes'] : 0,
        workweekStart: alloc['weekStartDate'],
      });
    }

    for (const week of item['payroll']['weeks']) {
      for (const entryId of week['entryIds']) {
        const entry: Lib_Exports_BuildDailyRows_EntryMaybe = entryMap.get(entryId);

        if (
          entry === undefined
          || (
            entry['type'] !== 'pto'
            && entry['type'] !== 'sick'
            && entry['type'] !== 'holiday'
          )
        ) {
          continue;
        }

        if (entry['workDate'] < period['startDate'] || entry['workDate'] > period['endDate']) {
          continue;
        }

        const noteParts: Lib_Exports_BuildDailyRows_StringList = [];

        if (entry['note'] !== null && entry['note'] !== '') {
          noteParts.push(entry['note']);
        }

        rows.push({
          changedByManager: true,
          clockIn: '',
          clockOut: '',
          date: entry['workDate'],
          firstName: item['person']['firstName'],
          hoursMinutes: Math.max(0, entry['minutes'] ?? 0),
          lastName: item['person']['lastName'],
          mealDeductionMinutes: 0,
          note: noteParts.join('; '),
          overtimeMinutes: 0,
          paidBreakMinutes: 0,
          payrollId: item['person']['payrollId'] ?? '',
          personId: item['person']['id'],
          regularMinutes: 0,
          typeLabel: formatTypeLabel(entry['type']),
          unpaidBreakMinutes: 0,
          workweekStart: week['weekStartDate'],
        });
      }
    }
  }

  rows.sort((left, right) => {
    if (left['date'] !== right['date']) {
      return left['date'].localeCompare(right['date']);
    }

    if (left['lastName'] !== right['lastName']) {
      return left['lastName'].localeCompare(right['lastName']);
    }

    if (left['firstName'] !== right['firstName']) {
      return left['firstName'].localeCompare(right['firstName']);
    }

    return left['clockIn'].localeCompare(right['clockIn']);
  });

  return rows;
}

/**
 * Lib - Exports - Build Excel Workbook.
 *
 * Builds the multi-sheet .xlsx workbook (Summary, Weekly, Daily, Changes, and
 * Changes since revision N for Revision 2+) with real date/number cells and
 * frozen header rows via the spreadsheet adapter.
 *
 * @param {Lib_Exports_BuildExcelWorkbook_Input} input - Input.
 *
 * @returns {Lib_Exports_BuildExcelWorkbook_Returns}
 *
 * @since 1.0.0
 */
async function buildExcelWorkbook(input: Lib_Exports_BuildExcelWorkbook_Input): Lib_Exports_BuildExcelWorkbook_Returns {
  const hoursFormat: Lib_Exports_BuildExcelWorkbook_HoursFormat = input['settings']['export_hours_format'];
  const includeRounding: Lib_Exports_BuildExcelWorkbook_Bool = (
    input['settings']['rounding_minutes'] > 0
    || input['people'].some((item) => item['payroll']['totals']['roundingDiffMinutes'] !== 0)
  );
  const summaryHeader: Lib_Exports_BuildExcelWorkbook_Row = [
    toExcelHeaderCell('Period start'),
    toExcelHeaderCell('Period end'),
    toExcelHeaderCell('Payroll ID'),
    toExcelHeaderCell('Last name'),
    toExcelHeaderCell('First name'),
    toExcelHeaderCell('Regular hours'),
    toExcelHeaderCell('Weekly overtime hours'),
    toExcelHeaderCell('Double-time hours'),
    toExcelHeaderCell('PTO hours'),
    toExcelHeaderCell('Sick hours'),
    toExcelHeaderCell('Holiday hours'),
    toExcelHeaderCell('Total paid hours'),
  ];

  if (includeRounding === true) {
    summaryHeader.push(toExcelHeaderCell('Rounding difference (h)'));
  }

  summaryHeader.push(toExcelHeaderCell('Revision'));

  const summaryRows: Lib_Exports_BuildExcelWorkbook_Rows = [summaryHeader];

  for (const item of input['people']) {
    const row: Lib_Exports_BuildExcelWorkbook_Row = [
      toExcelDateCell(input['period']['startDate']),
      toExcelDateCell(input['period']['endDate']),
      toExcelTextCell(item['person']['payrollId'] ?? ''),
      toExcelTextCell(item['person']['lastName']),
      toExcelTextCell(item['person']['firstName']),
      toExcelHoursCell(item['payroll']['totals']['regularMinutes'], hoursFormat),
      toExcelHoursCell(item['payroll']['totals']['weeklyOvertimeMinutes'], hoursFormat),
      toExcelHoursCell(0, hoursFormat),
      toExcelHoursCell(item['payroll']['totals']['ptoMinutes'], hoursFormat),
      toExcelHoursCell(item['payroll']['totals']['sickMinutes'], hoursFormat),
      toExcelHoursCell(item['payroll']['totals']['holidayMinutes'], hoursFormat),
      toExcelHoursCell(item['payroll']['totals']['totalMinutes'], hoursFormat),
    ];

    if (includeRounding === true) {
      row.push(toExcelDeltaCell(item['payroll']['totals']['roundingDiffMinutes']));
    }

    row.push({
      type: Number,
      value: input['period']['revision'],
    });

    summaryRows.push(row);
  }

  summaryRows.push([]);

  summaryRows.push([toExcelTextCell(weeklyOvertimeDisclaimer)]);

  const weeklyRows: Lib_Exports_BuildExcelWorkbook_Rows = [[
    toExcelHeaderCell('Workweek start'),
    toExcelHeaderCell('Workweek end'),
    toExcelHeaderCell('Payroll ID'),
    toExcelHeaderCell('Last name'),
    toExcelHeaderCell('First name'),
    toExcelHeaderCell('Regular hours'),
    toExcelHeaderCell('Weekly overtime hours'),
    toExcelHeaderCell('Double-time hours'),
    toExcelHeaderCell('PTO hours'),
    toExcelHeaderCell('Sick hours'),
    toExcelHeaderCell('Holiday hours'),
    toExcelHeaderCell('Total paid hours'),
    toExcelHeaderCell('Week complete'),
    toExcelHeaderCell('Workweek changed'),
    toExcelHeaderCell('Revision'),
  ]];

  for (const item of input['people']) {
    for (const week of item['payroll']['weeks']) {
      weeklyRows.push([
        toExcelDateCell(week['weekStartDate']),
        toExcelDateCell(week['weekEndDate']),
        toExcelTextCell(item['person']['payrollId'] ?? ''),
        toExcelTextCell(item['person']['lastName']),
        toExcelTextCell(item['person']['firstName']),
        toExcelHoursCell(week['totals']['regularMinutes'], hoursFormat),
        toExcelHoursCell(week['totals']['weeklyOvertimeMinutes'], hoursFormat),
        toExcelHoursCell(0, hoursFormat),
        toExcelHoursCell(week['totals']['ptoMinutes'], hoursFormat),
        toExcelHoursCell(week['totals']['sickMinutes'], hoursFormat),
        toExcelHoursCell(week['totals']['holidayMinutes'], hoursFormat),
        toExcelHoursCell(week['totals']['totalMinutes'], hoursFormat),
        toExcelTextCell((week['weekStillOpen'] === true) ? 'No' : 'Yes'),
        toExcelTextCell((week['workweekChanged'] === true) ? 'Yes' : 'No'),
        {
          type: Number,
          value: input['period']['revision'],
        },
      ]);
    }
  }

  const dailySheetRows: Lib_Exports_BuildExcelWorkbook_Rows = [[
    toExcelHeaderCell('Date'),
    toExcelHeaderCell('Payroll ID'),
    toExcelHeaderCell('Last name'),
    toExcelHeaderCell('First name'),
    toExcelHeaderCell('Type'),
    toExcelHeaderCell('Clock in'),
    toExcelHeaderCell('Clock out'),
    toExcelHeaderCell('Paid break (min)'),
    toExcelHeaderCell('Meal deduction (min)'),
    toExcelHeaderCell('Hours'),
    toExcelHeaderCell('Regular hours'),
    toExcelHeaderCell('Weekly overtime hours'),
    toExcelHeaderCell('Workweek start'),
    toExcelHeaderCell('Changed by manager'),
    toExcelHeaderCell('Note'),
  ]];

  for (const row of input['dailyRows']) {
    dailySheetRows.push([
      toExcelDateCell(row['date']),
      toExcelTextCell(row['payrollId']),
      toExcelTextCell(row['lastName']),
      toExcelTextCell(row['firstName']),
      toExcelTextCell(row['typeLabel']),
      toExcelTextCell(row['clockIn']),
      toExcelTextCell(row['clockOut']),
      {
        type: Number,
        value: row['paidBreakMinutes'],
      },
      {
        type: Number,
        value: row['mealDeductionMinutes'],
      },
      toExcelHoursCell(row['hoursMinutes'], hoursFormat),
      toExcelHoursCell(row['regularMinutes'], hoursFormat),
      toExcelHoursCell(row['overtimeMinutes'], hoursFormat),
      toExcelDateCell(row['workweekStart']),
      toExcelTextCell((row['changedByManager'] === true) ? 'Yes' : 'No'),
      toExcelTextCell(row['note']),
    ]);
  }

  const changesSheetRows: Lib_Exports_BuildExcelWorkbook_Rows = [[
    toExcelHeaderCell('Date'),
    toExcelHeaderCell('Person'),
    toExcelHeaderCell('Field'),
    toExcelHeaderCell('Before'),
    toExcelHeaderCell('After'),
    toExcelHeaderCell('Reason'),
    toExcelHeaderCell('Changed by'),
    toExcelHeaderCell('Changed at'),
  ]];

  for (const change of input['changes']) {
    changesSheetRows.push([
      toExcelTextCell(change['date']),
      toExcelTextCell(change['personName']),
      toExcelTextCell(change['field']),
      toExcelTextCell(change['before']),
      toExcelTextCell(change['after']),
      toExcelTextCell(change['reason']),
      toExcelTextCell(change['changedBy']),
      toExcelTextCell(change['changedAt']),
    ]);
  }

  const sheets: Lib_Exports_BuildExcelWorkbook_Sheets = [
    {
      columns: [
        { width: 13 },
        { width: 13 },
        { width: 13 },
        { width: 16 },
        { width: 16 },
        { width: 14 },
        { width: 20 },
        { width: 17 },
        { width: 11 },
        { width: 11 },
        { width: 13 },
        { width: 16 },
        ...((includeRounding === true) ? [{ width: 22 }] : []),
        { width: 10 },
      ],
      name: 'Summary',
      rows: summaryRows,
    },
    {
      columns: [
        { width: 15 },
        { width: 15 },
        { width: 13 },
        { width: 16 },
        { width: 16 },
        { width: 14 },
        { width: 20 },
        { width: 17 },
        { width: 11 },
        { width: 11 },
        { width: 13 },
        { width: 16 },
        { width: 14 },
        { width: 18 },
        { width: 10 },
      ],
      name: 'Weekly',
      rows: weeklyRows,
    },
    {
      columns: [
        { width: 12 },
        { width: 12 },
        { width: 16 },
        { width: 16 },
        { width: 13 },
        { width: 12 },
        { width: 12 },
        { width: 16 },
        { width: 19 },
        { width: 11 },
        { width: 14 },
        { width: 20 },
        { width: 15 },
        { width: 18 },
        { width: 32 },
      ],
      name: 'Daily',
      rows: dailySheetRows,
    },
    {
      columns: [
        { width: 12 },
        { width: 18 },
        { width: 16 },
        { width: 20 },
        { width: 20 },
        { width: 28 },
        { width: 22 },
        { width: 22 },
      ],
      name: 'Changes',
      rows: changesSheetRows,
    },
  ];

  if (input['revisionDiff'] !== null) {
    const diffSheetRows: Lib_Exports_BuildExcelWorkbook_Rows = [[
      toExcelHeaderCell('Payroll ID'),
      toExcelHeaderCell('Last name'),
      toExcelHeaderCell('First name'),
      toExcelHeaderCell('Workweek start'),
      toExcelHeaderCell('Workweek end'),
      toExcelHeaderCell('Regular delta (h)'),
      toExcelHeaderCell('Weekly overtime delta (h)'),
      toExcelHeaderCell('Double-time delta (h)'),
      toExcelHeaderCell('PTO delta (h)'),
      toExcelHeaderCell('Sick delta (h)'),
      toExcelHeaderCell('Holiday delta (h)'),
      toExcelHeaderCell('Total paid delta (h)'),
      toExcelHeaderCell('Summary'),
    ]];

    if (input['revisionDiff']['rows'].length === 0) {
      diffSheetRows.push([toExcelTextCell(`No hour differences since revision ${String(input['revisionDiff']['previousRevision'])}.`)]);
    } else {
      for (const diffRow of input['revisionDiff']['rows']) {
        diffSheetRows.push([
          toExcelTextCell(diffRow['payrollId'] ?? ''),
          toExcelTextCell(diffRow['lastName']),
          toExcelTextCell(diffRow['firstName']),
          toExcelDateCell(diffRow['weekStartDate']),
          toExcelDateCell(diffRow['weekEndDate']),
          toExcelDeltaCell(diffRow['regularDeltaMinutes']),
          toExcelDeltaCell(diffRow['weeklyOvertimeDeltaMinutes']),
          toExcelDeltaCell(diffRow['doubleTimeDeltaMinutes']),
          toExcelDeltaCell(diffRow['ptoDeltaMinutes']),
          toExcelDeltaCell(diffRow['sickDeltaMinutes']),
          toExcelDeltaCell(diffRow['holidayDeltaMinutes']),
          toExcelDeltaCell(diffRow['totalDeltaMinutes']),
          toExcelTextCell(diffRow['summary']),
        ]);
      }
    }

    sheets.push({
      columns: [
        { width: 13 },
        { width: 16 },
        { width: 16 },
        { width: 15 },
        { width: 15 },
        { width: 16 },
        { width: 23 },
        { width: 20 },
        { width: 14 },
        { width: 14 },
        { width: 16 },
        { width: 18 },
        { width: 42 },
      ],
      name: `Changes since revision ${String(input['revisionDiff']['previousRevision'])}`.slice(0, 31),
      rows: diffSheetRows,
    });
  }

  return Spreadsheet.renderWorkbook(sheets);
}

/**
 * Lib - Exports - Build File Name.
 *
 * Produces an ASCII-safe download filename containing only opaque IDs, dates,
 * format tokens, and revision or draft suffixes with no personal names.
 *
 * @param {Lib_Exports_BuildFileName_Input} input - Input.
 *
 * @returns {Lib_Exports_BuildFileName_Returns}
 *
 * @since 1.0.0
 */
function buildFileName(input: Lib_Exports_BuildFileName_Input): Lib_Exports_BuildFileName_Returns {
  const startDate: Lib_Exports_BuildFileName_String = input['period']['startDate'];
  const endDate: Lib_Exports_BuildFileName_String = input['period']['endDate'];
  let revTag: Lib_Exports_BuildFileName_String = `rev${String(input['period']['revision'])}`;

  if (input['isDraft'] === true) {
    revTag = 'draft';
  } else if (input['period']['state'] !== 'locked') {
    revTag = 'open';
  }

  if (input['format'] === 'pdf') {
    return `timesheet_person_${String(input['personId'] ?? 0)}_${startDate}_${endDate}_${revTag}.pdf`;
  }

  const scopePrefix: Lib_Exports_BuildFileName_String = (input['personId'] !== undefined) ? `final_pay_person_${String(input['personId'])}_` : '';

  if (input['format'] === 'csv_period') {
    return `timesheets_${scopePrefix}${startDate}_${endDate}_${revTag}.csv`;
  }

  if (input['format'] === 'csv_workweek') {
    return `timesheets_workweek_${scopePrefix}${startDate}_${endDate}_${revTag}.csv`;
  }

  if (input['format'] === 'csv_daily') {
    return `timesheets_daily_${scopePrefix}${startDate}_${endDate}_${revTag}.csv`;
  }

  if (input['format'] === 'xlsx') {
    return `timesheets_${scopePrefix}${startDate}_${endDate}_${revTag}.xlsx`;
  }

  return `timesheets_${input['preset'] ?? 'preset'}_${scopePrefix}${startDate}_${endDate}_${revTag}.csv`;
}

/**
 * Lib - Exports - Build Generic Daily Csv.
 *
 * Renders the 15-column generic daily-lines CSV with formula neutralization,
 * two-decimal hours, and the configured standard CSV date format.
 *
 * @param {Lib_Exports_BuildGenericDailyCsv_DailyRows}  dailyRows  - Daily rows.
 * @param {Lib_Exports_BuildGenericDailyCsv_DateFormat} dateFormat - Date format.
 *
 * @returns {Lib_Exports_BuildGenericDailyCsv_Returns}
 *
 * @since 1.0.0
 */
function buildGenericDailyCsv(dailyRows: Lib_Exports_BuildGenericDailyCsv_DailyRows, dateFormat: Lib_Exports_BuildGenericDailyCsv_DateFormat): Lib_Exports_BuildGenericDailyCsv_Returns {
  const rows: Lib_Exports_BuildGenericDailyCsv_Rows = [[
    'Date',
    'Payroll ID',
    'Last name',
    'First name',
    'Type',
    'Clock in',
    'Clock out',
    'Paid break (min)',
    'Meal deduction (min)',
    'Hours',
    'Regular hours',
    'Weekly overtime hours',
    'Workweek start',
    'Changed by manager',
    'Note',
  ]];

  for (const row of dailyRows) {
    rows.push([
      {
        raw: true,
        value: formatDateForCsv(row['date'], dateFormat),
      },
      row['payrollId'],
      row['lastName'],
      row['firstName'],
      row['typeLabel'],
      {
        raw: true,
        value: row['clockIn'],
      },
      {
        raw: true,
        value: row['clockOut'],
      },
      {
        raw: true,
        value: String(row['paidBreakMinutes']),
      },
      {
        raw: true,
        value: String(row['mealDeductionMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(row['hoursMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(row['regularMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(row['overtimeMinutes']),
      },
      {
        raw: true,
        value: formatDateForCsv(row['workweekStart'], dateFormat),
      },
      {
        raw: true,
        value: (row['changedByManager'] === true) ? 'Yes' : 'No',
      },
      row['note'],
    ]);
  }

  return serializeCsv(rows);
}

/**
 * Lib - Exports - Build Generic Period Csv.
 *
 * Renders the 13-column generic pay-period totals CSV (one row per person)
 * with decimal hours and the configured standard CSV date format.
 *
 * @param {Lib_Exports_BuildGenericPeriodCsv_Period}     period     - Period.
 * @param {Lib_Exports_BuildGenericPeriodCsv_People}     people     - People.
 * @param {Lib_Exports_BuildGenericPeriodCsv_DateFormat} dateFormat - Date format.
 *
 * @returns {Lib_Exports_BuildGenericPeriodCsv_Returns}
 *
 * @since 1.0.0
 */
function buildGenericPeriodCsv(period: Lib_Exports_BuildGenericPeriodCsv_Period, people: Lib_Exports_BuildGenericPeriodCsv_People, dateFormat: Lib_Exports_BuildGenericPeriodCsv_DateFormat): Lib_Exports_BuildGenericPeriodCsv_Returns {
  const startLabel: Lib_Exports_BuildGenericPeriodCsv_String = formatDateForCsv(period['startDate'], dateFormat);
  const endLabel: Lib_Exports_BuildGenericPeriodCsv_String = formatDateForCsv(period['endDate'], dateFormat);
  const rows: Lib_Exports_BuildGenericPeriodCsv_Rows = [[
    'Period start',
    'Period end',
    'Payroll ID',
    'Last name',
    'First name',
    'Regular hours',
    'Weekly overtime hours',
    'Double-time hours',
    'PTO hours',
    'Sick hours',
    'Holiday hours',
    'Total paid hours',
    'Revision',
  ]];

  for (const item of people) {
    rows.push([
      {
        raw: true,
        value: startLabel,
      },
      {
        raw: true,
        value: endLabel,
      },
      item['person']['payrollId'] ?? '',
      item['person']['lastName'],
      item['person']['firstName'],
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['regularMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['weeklyOvertimeMinutes']),
      },
      {
        raw: true,
        value: '0.00',
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['ptoMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['sickMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['holidayMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['totalMinutes']),
      },
      {
        raw: true,
        value: String(period['revision']),
      },
    ]);
  }

  return serializeCsv(rows);
}

/**
 * Lib - Exports - Build Generic Workweek Csv.
 *
 * Renders the generic workweek totals CSV (one row per person per workweek)
 * with Week complete and Workweek changed flags.
 *
 * @param {Lib_Exports_BuildGenericWorkweekCsv_Period}     period     - Period.
 * @param {Lib_Exports_BuildGenericWorkweekCsv_People}     people     - People.
 * @param {Lib_Exports_BuildGenericWorkweekCsv_DateFormat} dateFormat - Date format.
 *
 * @returns {Lib_Exports_BuildGenericWorkweekCsv_Returns}
 *
 * @since 1.0.0
 */
function buildGenericWorkweekCsv(period: Lib_Exports_BuildGenericWorkweekCsv_Period, people: Lib_Exports_BuildGenericWorkweekCsv_People, dateFormat: Lib_Exports_BuildGenericWorkweekCsv_DateFormat): Lib_Exports_BuildGenericWorkweekCsv_Returns {
  const rows: Lib_Exports_BuildGenericWorkweekCsv_Rows = [[
    'Workweek start',
    'Workweek end',
    'Payroll ID',
    'Last name',
    'First name',
    'Regular hours',
    'Weekly overtime hours',
    'Double-time hours',
    'PTO hours',
    'Sick hours',
    'Holiday hours',
    'Total paid hours',
    'Week complete',
    'Workweek changed',
    'Revision',
  ]];

  for (const item of people) {
    for (const week of item['payroll']['weeks']) {
      const weekStart: Lib_Exports_BuildGenericWorkweekCsv_String = formatDateForCsv(week['weekStartDate'], dateFormat);
      const weekEnd: Lib_Exports_BuildGenericWorkweekCsv_String = formatDateForCsv(week['weekEndDate'], dateFormat);

      rows.push([
        {
          raw: true,
          value: weekStart,
        },
        {
          raw: true,
          value: weekEnd,
        },
        item['person']['payrollId'] ?? '',
        item['person']['lastName'],
        item['person']['firstName'],
        {
          raw: true,
          value: formatHoursDecimal(week['totals']['regularMinutes']),
        },
        {
          raw: true,
          value: formatHoursDecimal(week['totals']['weeklyOvertimeMinutes']),
        },
        {
          raw: true,
          value: '0.00',
        },
        {
          raw: true,
          value: formatHoursDecimal(week['totals']['ptoMinutes']),
        },
        {
          raw: true,
          value: formatHoursDecimal(week['totals']['sickMinutes']),
        },
        {
          raw: true,
          value: formatHoursDecimal(week['totals']['holidayMinutes']),
        },
        {
          raw: true,
          value: formatHoursDecimal(week['totals']['totalMinutes']),
        },
        {
          raw: true,
          value: (week['weekStillOpen'] === true) ? 'No' : 'Yes',
        },
        {
          raw: true,
          value: (week['workweekChanged'] === true) ? 'Yes' : 'No',
        },
        {
          raw: true,
          value: String(period['revision']),
        },
      ]);
    }
  }

  return serializeCsv(rows);
}

/**
 * Lib - Exports - Build Paychex Flex Csv.
 *
 * Renders the 17-column (A-Q) Paychex Flex Standard Payroll Import CSV with
 * Client ID, Worker ID, Pay Component, decimal hours, Line Date, and Check Seq.
 *
 * @param {Lib_Exports_BuildPaychexFlexCsv_Period}   period   - Period.
 * @param {Lib_Exports_BuildPaychexFlexCsv_People}   people   - People.
 * @param {Lib_Exports_BuildPaychexFlexCsv_Settings} settings - Settings.
 *
 * @returns {Lib_Exports_BuildPaychexFlexCsv_Returns}
 *
 * @since 1.0.0
 */
function buildPaychexFlexCsv(period: Lib_Exports_BuildPaychexFlexCsv_Period, people: Lib_Exports_BuildPaychexFlexCsv_People, settings: Lib_Exports_BuildPaychexFlexCsv_Settings): Lib_Exports_BuildPaychexFlexCsv_Returns {
  const clientId: Lib_Exports_BuildPaychexFlexCsv_String = settings['export_paychex_client_id'] ?? '';
  const lineDate: Lib_Exports_BuildPaychexFlexCsv_String = formatDateForCsv(period['endDate'], 'MM/DD/YYYY');
  const rows: Lib_Exports_BuildPaychexFlexCsv_Rows = [[
    'Client ID',
    'Worker ID',
    'Org',
    'Job Number',
    'Pay Component',
    'Rate',
    'Rate Number',
    'Hours',
    'Units',
    'Line Date',
    'Amount',
    'Check Seq Number',
    'Override State',
    'Override Local',
    'Override Local Jurisdiction',
    'Labor Assignment',
    'Check Template',
  ]];

  for (const item of people) {
    const buckets: Lib_Exports_BuildPaychexFlexCsv_Buckets = collectHourBuckets(item['payroll']['totals'], settings);

    for (const bucket of buckets) {
      if (bucket['minutes'] <= 0) {
        continue;
      }

      const decimalHours: Lib_Exports_BuildPaychexFlexCsv_Number = Math.round((bucket['minutes'] / 60) * 100) / 100;

      if (decimalHours < -999.99 || decimalHours > 999.99) {
        throw new Error(`Hours for ${item['person']['displayName']} exceed Paychex Flex's 999.99-hour row limit.`);
      }

      rows.push([
        clientId,
        item['person']['payrollId'] ?? '',
        {
          raw: true,
          value: '',
        },
        {
          raw: true,
          value: '',
        },
        bucket['code'] ?? '',
        {
          raw: true,
          value: '',
        },
        {
          raw: true,
          value: '',
        },
        {
          raw: true,
          value: formatHoursDecimal(bucket['minutes']),
        },
        {
          raw: true,
          value: '',
        },
        {
          raw: true,
          value: lineDate,
        },
        {
          raw: true,
          value: '',
        },
        {
          raw: true,
          value: '1',
        },
        {
          raw: true,
          value: '',
        },
        {
          raw: true,
          value: '',
        },
        {
          raw: true,
          value: '',
        },
        {
          raw: true,
          value: '',
        },
        {
          raw: true,
          value: '',
        },
      ]);
    }
  }

  return serializeCsv(rows);
}

/**
 * Lib - Exports - Build Pdf Document.
 *
 * Transforms one person's computed pay-period payroll, daily lines, changes,
 * and approvals into the structured document rendered by Pdf.renderTimesheet.
 *
 * @param {Lib_Exports_BuildPdfDocument_Input} input - Input.
 *
 * @returns {Lib_Exports_BuildPdfDocument_Returns}
 *
 * @since 1.0.0
 */
function buildPdfDocument(input: Lib_Exports_BuildPdfDocument_Input): Lib_Exports_BuildPdfDocument_Returns {
  const timeZone: Lib_Exports_BuildPdfDocument_TimeZone = input['settings']['time_zone'] ?? 'UTC';
  const hoursFormat: Lib_Exports_BuildPdfDocument_HoursFormat = input['settings']['export_hours_format'];
  const weeks: Lib_Exports_BuildPdfDocument_Weeks = [];

  for (const week of input['personData']['payroll']['weeks']) {
    const badges: Lib_Exports_BuildPdfDocument_StringList = [];

    if (week['weekStillOpen'] === true) {
      badges.push('Week still open');
    }

    if (week['workweekChanged'] === true) {
      badges.push('Workweek changed');
    }

    if (week['dstWeekHours'] !== null) {
      badges.push(`${String(week['dstWeekHours'])}-hour DST week`);
    }

    const weekRows: Lib_Exports_BuildPdfDocument_Rows = input['dailyRows']
      .filter((row) => row['workweekStart'] === week['weekStartDate'])
      .map((row) => {
        const breakParts: Lib_Exports_BuildPdfDocument_StringList = [];

        if (row['paidBreakMinutes'] > 0) {
          breakParts.push(`${String(row['paidBreakMinutes'])}m paid`);
        }

        if (row['unpaidBreakMinutes'] > 0) {
          breakParts.push(`${String(row['unpaidBreakMinutes'])}m unpaid`);
        }

        if (row['mealDeductionMinutes'] > 0) {
          breakParts.push(`-${String(row['mealDeductionMinutes'])}m meal`);
        }

        return {
          breaks: (breakParts.length > 0) ? breakParts.join(', ') : '-',
          clockIn: (row['clockIn'] !== '') ? row['clockIn'] : '-',
          clockOut: (row['clockOut'] !== '') ? row['clockOut'] : '-',
          date: row['date'],
          day: formatWeekdayShort(row['date']),
          hours: formatHoursDisplay(row['hoursMinutes'], hoursFormat),
          notes: (row['note'] !== '') ? row['note'] : '-',
          type: row['typeLabel'],
        };
      });

    weeks.push({
      badges,
      rows: weekRows,
      title: `Week of ${week['weekStartDate']} to ${week['weekEndDate']}`,
      totals: formatPdfTotals(week['totals'], hoursFormat),
    });
  }

  const confirmedLine: Lib_Exports_BuildPdfDocument_String = (input['personData']['signoff']['confirmedAt'] !== null) ? `Confirmed by ${input['personData']['person']['displayName']} on ${formatDateTimeLabel(input['personData']['signoff']['confirmedAt'], timeZone)}` : 'Not confirmed';
  let approvedLine: Lib_Exports_BuildPdfDocument_String = 'Not yet approved';

  if (input['personData']['signoff']['approvedAt'] !== null) {
    const approverName: Lib_Exports_BuildPdfDocument_String = input['personData']['signoff']['approvedByName'] ?? 'Manager';
    const ownTag: Lib_Exports_BuildPdfDocument_String = (input['personData']['signoff']['ownTimesheet'] === true) ? ' (own timesheet)' : '';

    approvedLine = `Approved by ${approverName}${ownTag} on ${formatDateTimeLabel(input['personData']['signoff']['approvedAt'], timeZone)}`;
  }

  let lockedLine: Lib_Exports_BuildPdfDocument_String = 'Open (not locked)';

  if (
    input['period']['state'] === 'locked'
    && input['period']['lockedAt'] !== undefined
    && input['period']['lockedAt'] !== null
  ) {
    const locker: Lib_Exports_BuildPdfDocument_String = (input['period']['lockedByName'] !== undefined && input['period']['lockedByName'] !== null) ? ` by ${input['period']['lockedByName']}` : '';

    lockedLine = `Locked on ${formatDateTimeLabel(input['period']['lockedAt'], timeZone)}${locker} (Revision ${String(input['period']['revision'])})`;
  }

  const pdfChanges: Lib_Exports_BuildPdfDocument_Changes = input['changes'].map((change) => ({
    after: change['after'],
    before: change['before'],
    changedAt: change['changedAt'],
    changedBy: change['changedBy'],
    date: change['date'],
    field: change['field'],
    reason: change['reason'],
  }));
  const revisionChanges: Lib_Exports_BuildPdfDocument_StringList = (input['revisionDiff'] !== null) ? input['revisionDiff']['rows'].map((row) => row['summary']) : [];

  return {
    approval: {
      approvedLine,
      confirmedLine,
      lockedLine,
    },
    changes: pdfChanges,
    companyLogo: input['companyLogo'] ?? null,
    companyName: input['settings']['company_name'] ?? 'Clockatoo',
    disclaimer: weeklyOvertimeDisclaimer,
    documentNumber: input['documentNumber'],
    employeeName: input['personData']['person']['displayName'],
    generatedAtLabel: formatDateTimeLabel(input['generatedAt'], timeZone),
    isDraft: input['isDraft'],
    payPeriodLabel: `${input['period']['startDate']} to ${input['period']['endDate']}`,
    payrollId: input['personData']['person']['payrollId'] ?? 'Not set',
    periodTotals: formatPdfTotals(input['personData']['payroll']['totals'], hoursFormat),
    revisionChanges,
    revisionLabel: (input['isDraft'] === true) ? 'Draft' : `Revision ${String(input['period']['revision'])}`,
    showSignatureLines: input['settings']['export_pdf_signature_lines'],
    timeZoneLabel: formatFriendlyTimeZone(timeZone, new Date(input['generatedAt'])),
    weeks,
    workweekStartLabel: formatWorkweekStartLabel(input['rules']['workweek_start_day'], input['rules']['workweek_start_hour']),
  };
}

/**
 * Lib - Exports - Build Quickbooks Csv.
 *
 * Renders the QuickBooks Online Payroll ("Add from file") wide-format CSV with
 * employee names, Payroll IDs, MM/DD/YYYY pay-period dates, and decimal hours.
 *
 * @param {Lib_Exports_BuildQuickbooksCsv_Period} period - Period.
 * @param {Lib_Exports_BuildQuickbooksCsv_People} people - People.
 *
 * @returns {Lib_Exports_BuildQuickbooksCsv_Returns}
 *
 * @since 1.0.0
 */
function buildQuickbooksCsv(period: Lib_Exports_BuildQuickbooksCsv_Period, people: Lib_Exports_BuildQuickbooksCsv_People): Lib_Exports_BuildQuickbooksCsv_Returns {
  const startLabel: Lib_Exports_BuildQuickbooksCsv_String = formatDateForCsv(period['startDate'], 'MM/DD/YYYY');
  const endLabel: Lib_Exports_BuildQuickbooksCsv_String = formatDateForCsv(period['endDate'], 'MM/DD/YYYY');
  const rows: Lib_Exports_BuildQuickbooksCsv_Rows = [[
    'Employee Name',
    'Payroll ID',
    'Pay Period Start',
    'Pay Period End',
    'Regular Hours',
    'Weekly Overtime Hours',
    'Double Time Hours',
    'PTO Hours',
    'Sick Hours',
    'Holiday Hours',
    'Total Hours',
  ]];

  for (const item of people) {
    const fullName: Lib_Exports_BuildQuickbooksCsv_String = `${item['person']['firstName']} ${item['person']['lastName']}`.trim();

    rows.push([
      fullName,
      item['person']['payrollId'] ?? '',
      {
        raw: true,
        value: startLabel,
      },
      {
        raw: true,
        value: endLabel,
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['regularMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['weeklyOvertimeMinutes']),
      },
      {
        raw: true,
        value: '0.00',
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['ptoMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['sickMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['holidayMinutes']),
      },
      {
        raw: true,
        value: formatHoursDecimal(item['payroll']['totals']['totalMinutes']),
      },
    ]);
  }

  return serializeCsv(rows);
}

/**
 * Lib - Exports - Collect Hour Buckets.
 *
 * Pairs each payable hour category's minute total with its configured payroll
 * earnings or pay-component code for long-format payroll exports.
 *
 * @param {Lib_Exports_CollectHourBuckets_Totals}   totals   - Totals.
 * @param {Lib_Exports_CollectHourBuckets_Settings} settings - Settings.
 *
 * @returns {Lib_Exports_CollectHourBuckets_Returns}
 *
 * @since 1.0.0
 */
function collectHourBuckets(totals: Lib_Exports_CollectHourBuckets_Totals, settings: Lib_Exports_CollectHourBuckets_Settings): Lib_Exports_CollectHourBuckets_Returns {
  return [
    {
      code: settings['export_code_regular'],
      key: 'regular',
      label: 'Regular',
      minutes: totals['regularMinutes'],
    },
    {
      code: settings['export_code_overtime'],
      key: 'overtime',
      label: 'Weekly overtime',
      minutes: totals['weeklyOvertimeMinutes'],
    },
    {
      code: settings['export_code_double_time'],
      key: 'double_time',
      label: 'Double-time',
      minutes: 0,
    },
    {
      code: settings['export_code_pto'],
      key: 'pto',
      label: 'PTO',
      minutes: totals['ptoMinutes'],
    },
    {
      code: settings['export_code_sick'],
      key: 'sick',
      label: 'Sick',
      minutes: totals['sickMinutes'],
    },
    {
      code: settings['export_code_holiday'],
      key: 'holiday',
      label: 'Holiday',
      minutes: totals['holidayMinutes'],
    },
  ];
}

/**
 * Lib - Exports - Compute Preset Issues.
 *
 * Inspects required account details, Payroll ID length bounds, and hour-type
 * codes across the people in this export for all three payroll presets.
 *
 * @param {Lib_Exports_ComputePresetIssues_People}   people   - People.
 * @param {Lib_Exports_ComputePresetIssues_Settings} settings - Settings.
 *
 * @returns {Lib_Exports_ComputePresetIssues_Returns}
 *
 * @since 1.0.0
 */
function computePresetIssues(people: Lib_Exports_ComputePresetIssues_People, settings: Lib_Exports_ComputePresetIssues_Settings): Lib_Exports_ComputePresetIssues_Returns {
  const adpIssues: Lib_Exports_ComputePresetIssues_Issues = [];
  const paychexIssues: Lib_Exports_ComputePresetIssues_Issues = [];
  const qbIssues: Lib_Exports_ComputePresetIssues_Issues = [];

  if (settings['export_adp_company_code'] === null || settings['export_adp_company_code'].trim() === '') {
    adpIssues.push('Enter your RUN Powered by ADP company code (IID) in Settings \u2192 Exports.');
  }

  if (settings['export_adp_pay_frequency'] === null) {
    adpIssues.push('Choose your RUN Powered by ADP pay frequency in Settings \u2192 Exports.');
  }

  if (settings['export_paychex_client_id'] === null || settings['export_paychex_client_id'].trim() === '') {
    paychexIssues.push('Enter your Paychex Flex Client ID in Settings \u2192 Exports.');
  }

  const missingCodeLabels: Lib_Exports_ComputePresetIssues_StringSet = new Set();
  const longAdpCodes: Lib_Exports_ComputePresetIssues_StringSet = new Set();

  for (const item of people) {
    const payrollId: Lib_Exports_ComputePresetIssues_CodeMaybe = item['person']['payrollId'];

    if (payrollId !== null && item['payroll']['totals']['totalMinutes'] > 0) {
      if (payrollId.length > 15) {
        adpIssues.push(`Payroll ID for ${item['person']['displayName']} exceeds ADP RUN's 15-character limit.`);
      }

      if (payrollId.length > 10) {
        paychexIssues.push(`Payroll ID for ${item['person']['displayName']} exceeds Paychex Flex's 10-character limit.`);
      }
    }

    for (const bucket of collectHourBuckets(item['payroll']['totals'], settings)) {
      if (bucket['minutes'] <= 0) {
        continue;
      }

      if (bucket['code'] === null || bucket['code'].trim() === '') {
        missingCodeLabels.add(bucket['label']);
      } else if (bucket['code'].length > 10) {
        longAdpCodes.add(bucket['label']);
      }

      const decimalHours: Lib_Exports_ComputePresetIssues_Number = Math.round((bucket['minutes'] / 60) * 100) / 100;

      if (decimalHours > 999.99) {
        paychexIssues.push(`${bucket['label']} hours for ${item['person']['displayName']} exceed Paychex Flex's 999.99-hour row limit.`);
      }
    }
  }

  if (missingCodeLabels.size > 0) {
    const missingText: Lib_Exports_ComputePresetIssues_String = [...missingCodeLabels].join(', ');

    adpIssues.push(`Add earnings codes in Settings \u2192 Exports for: ${missingText}.`);

    paychexIssues.push(`Add pay component names in Settings \u2192 Exports for: ${missingText}.`);
  }

  if (longAdpCodes.size > 0) {
    adpIssues.push(`ADP RUN earnings codes must be 10 characters or fewer: ${[...longAdpCodes].join(', ')}.`);
  }

  return {
    adp_run: adpIssues,
    paychex_flex: paychexIssues,
    quickbooks_payroll: qbIssues,
  };
}

/**
 * Lib - Exports - Format Date For Csv.
 *
 * Converts a YYYY-MM-DD company date into YYYY-MM-DD or MM/DD/YYYY for CSV
 * exports and payroll service presets.
 *
 * @param {Lib_Exports_FormatDateForCsv_IsoDate}    isoDate    - Iso date.
 * @param {Lib_Exports_FormatDateForCsv_DateFormat} dateFormat - Date format.
 *
 * @returns {Lib_Exports_FormatDateForCsv_Returns}
 *
 * @since 1.0.0
 */
function formatDateForCsv(isoDate: Lib_Exports_FormatDateForCsv_IsoDate, dateFormat: Lib_Exports_FormatDateForCsv_DateFormat): Lib_Exports_FormatDateForCsv_Returns {
  if (dateFormat === 'YYYY-MM-DD') {
    return isoDate;
  }

  const parts: Lib_Exports_FormatDateForCsv_Parts = isoDate.split('-');

  if (parts.length !== 3) {
    return isoDate;
  }

  return `${parts[1] ?? '01'}/${parts[2] ?? '01'}/${parts[0] ?? '2026'}`;
}

/**
 * Lib - Exports - Format Date Time Label.
 *
 * Formats a UTC ISO timestamp into a concise company-timezone date and time
 * string for PDF approval lines, edit trails, and footers.
 *
 * @param {Lib_Exports_FormatDateTimeLabel_Iso}      iso      - Iso.
 * @param {Lib_Exports_FormatDateTimeLabel_TimeZone} timeZone - Time zone.
 *
 * @returns {Lib_Exports_FormatDateTimeLabel_Returns}
 *
 * @since 1.0.0
 */
function formatDateTimeLabel(iso: Lib_Exports_FormatDateTimeLabel_Iso, timeZone: Lib_Exports_FormatDateTimeLabel_TimeZone): Lib_Exports_FormatDateTimeLabel_Returns {
  try {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      month: 'short',
      timeZone,
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/**
 * Lib - Exports - Format Hours Decimal.
 *
 * Formats whole minutes as a two-decimal hour string rounded once at the end
 * (for example 495 -> "8.25").
 *
 * @param {Lib_Exports_FormatHoursDecimal_Minutes} minutes - Minutes.
 *
 * @returns {Lib_Exports_FormatHoursDecimal_Returns}
 *
 * @since 1.0.0
 */
function formatHoursDecimal(minutes: Lib_Exports_FormatHoursDecimal_Minutes): Lib_Exports_FormatHoursDecimal_Returns {
  return (minutes / 60).toFixed(2);
}

/**
 * Lib - Exports - Format Hours Display.
 *
 * Formats whole minutes as either decimal hours ("8.25") or hours and minutes
 * ("8:15") according to the export_hours_format setting.
 *
 * @param {Lib_Exports_FormatHoursDisplay_Minutes}     minutes     - Minutes.
 * @param {Lib_Exports_FormatHoursDisplay_HoursFormat} hoursFormat - Hours format.
 *
 * @returns {Lib_Exports_FormatHoursDisplay_Returns}
 *
 * @since 1.0.0
 */
function formatHoursDisplay(minutes: Lib_Exports_FormatHoursDisplay_Minutes, hoursFormat: Lib_Exports_FormatHoursDisplay_HoursFormat): Lib_Exports_FormatHoursDisplay_Returns {
  if (hoursFormat === 'decimal') {
    return formatHoursDecimal(minutes);
  }

  const sign: Lib_Exports_FormatHoursDisplay_Sign = (minutes < 0) ? '-' : '';
  const absMinutes: Lib_Exports_FormatHoursDisplay_AbsMinutes = Math.abs(Math.round(minutes));
  const hours: Lib_Exports_FormatHoursDisplay_Hours = Math.floor(absMinutes / 60);
  const remainder: Lib_Exports_FormatHoursDisplay_Remainder = absMinutes % 60;

  return `${sign}${String(hours)}:${String(remainder).padStart(2, '0')}`;
}

/**
 * Lib - Exports - Format Local Time With Optional Zone.
 *
 * Formats a UTC instant in 24-hour HH:MM company time, appending the short
 * zone abbreviation on DST change nights for unambiguous audit records.
 *
 * @param {Lib_Exports_FormatLocalTimeWithOptionalZone_Iso}          iso          - Iso.
 * @param {Lib_Exports_FormatLocalTimeWithOptionalZone_TimeZone}     timeZone     - Time zone.
 * @param {Lib_Exports_FormatLocalTimeWithOptionalZone_ShowZoneAbbr} showZoneAbbr - Show zone abbr.
 * @param {Lib_Exports_FormatLocalTimeWithOptionalZone_ZoneAbbr}     zoneAbbr     - Zone abbr.
 *
 * @returns {Lib_Exports_FormatLocalTimeWithOptionalZone_Returns}
 *
 * @since 1.0.0
 */
function formatLocalTimeWithOptionalZone(iso: Lib_Exports_FormatLocalTimeWithOptionalZone_Iso, timeZone: Lib_Exports_FormatLocalTimeWithOptionalZone_TimeZone, showZoneAbbr: Lib_Exports_FormatLocalTimeWithOptionalZone_ShowZoneAbbr, zoneAbbr: Lib_Exports_FormatLocalTimeWithOptionalZone_ZoneAbbr): Lib_Exports_FormatLocalTimeWithOptionalZone_Returns {
  const base: Lib_Exports_FormatLocalTimeWithOptionalZone_Base = formatLocalTime24(iso, timeZone);

  if (
    showZoneAbbr === true
    && zoneAbbr !== null
    && zoneAbbr !== ''
  ) {
    return `${base} ${zoneAbbr}`;
  }

  return base;
}

/**
 * Lib - Exports - Format Pdf Totals.
 *
 * Formats a workweek or period totals object into display strings matching the
 * configured PDF hours format.
 *
 * @param {Lib_Exports_FormatPdfTotals_Totals}      totals      - Totals.
 * @param {Lib_Exports_FormatPdfTotals_HoursFormat} hoursFormat - Hours format.
 *
 * @returns {Lib_Exports_FormatPdfTotals_Returns}
 *
 * @since 1.0.0
 */
function formatPdfTotals(totals: Lib_Exports_FormatPdfTotals_Totals, hoursFormat: Lib_Exports_FormatPdfTotals_HoursFormat): Lib_Exports_FormatPdfTotals_Returns {
  const sign: Lib_Exports_FormatPdfTotals_Sign = (totals['roundingDiffMinutes'] > 0) ? '+' : '';

  return {
    holiday: formatHoursDisplay(totals['holidayMinutes'], hoursFormat),
    pto: formatHoursDisplay(totals['ptoMinutes'], hoursFormat),
    regular: formatHoursDisplay(totals['regularMinutes'], hoursFormat),
    roundingDiff: (totals['roundingDiffMinutes'] !== 0) ? `${sign}${String(totals['roundingDiffMinutes'])} min` : null,
    sick: formatHoursDisplay(totals['sickMinutes'], hoursFormat),
    total: formatHoursDisplay(totals['totalMinutes'], hoursFormat),
    weeklyOvertime: formatHoursDisplay(totals['weeklyOvertimeMinutes'], hoursFormat),
  };
}

/**
 * Lib - Exports - Format Type Label.
 *
 * Maps a time_entries type code into its title-cased export label (Worked,
 * Client site, Remote, PTO, Sick, or Holiday).
 *
 * @param {Lib_Exports_FormatTypeLabel_Type} type - Type.
 *
 * @returns {Lib_Exports_FormatTypeLabel_Returns}
 *
 * @since 1.0.0
 */
function formatTypeLabel(type: Lib_Exports_FormatTypeLabel_Type): Lib_Exports_FormatTypeLabel_Returns {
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
 * Lib - Exports - Format Weekday Short.
 *
 * Formats the short English weekday name (Mon, Tue, ...) for a YYYY-MM-DD
 * calendar date without local-machine timezone drift.
 *
 * @param {Lib_Exports_FormatWeekdayShort_IsoDate} isoDate - Iso date.
 *
 * @returns {Lib_Exports_FormatWeekdayShort_Returns}
 *
 * @since 1.0.0
 */
function formatWeekdayShort(isoDate: Lib_Exports_FormatWeekdayShort_IsoDate): Lib_Exports_FormatWeekdayShort_Returns {
  const parts: Lib_Exports_FormatWeekdayShort_Parts = isoDate.split('-');

  if (parts.length !== 3) {
    return '';
  }

  const date: Lib_Exports_FormatWeekdayShort_Date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0));

  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
  }).format(date);
}

/**
 * Lib - Exports - Format Workweek Start Label.
 *
 * Renders the workweek start day and hour as a readable phrase such as
 * "Sunday at 12:00 AM" for PDF timesheet headers.
 *
 * @param {Lib_Exports_FormatWorkweekStartLabel_Day}  day  - Day.
 * @param {Lib_Exports_FormatWorkweekStartLabel_Hour} hour - Hour.
 *
 * @returns {Lib_Exports_FormatWorkweekStartLabel_Returns}
 *
 * @since 1.0.0
 */
function formatWorkweekStartLabel(day: Lib_Exports_FormatWorkweekStartLabel_Day, hour: Lib_Exports_FormatWorkweekStartLabel_Hour): Lib_Exports_FormatWorkweekStartLabel_Returns {
  const dayNames: Lib_Exports_FormatWorkweekStartLabel_DayNames = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const dayName: Lib_Exports_FormatWorkweekStartLabel_DayName = dayNames[day] ?? 'Sunday';
  const suffix: Lib_Exports_FormatWorkweekStartLabel_Suffix = (hour < 12) ? 'AM' : 'PM';
  const hour12: Lib_Exports_FormatWorkweekStartLabel_Hour12 = (hour % 12 === 0) ? 12 : (hour % 12);

  return `${dayName} at ${String(hour12)}:00 ${suffix}`;
}

/**
 * Lib - Exports - Label Export Action.
 *
 * Returns a plain-language label describing an export file type for append-only
 * History summary entries.
 *
 * @param {Lib_Exports_LabelExportAction_Format}     format     - Format.
 * @param {Lib_Exports_LabelExportAction_Preset}     preset     - Preset.
 * @param {Lib_Exports_LabelExportAction_IsDraft}    isDraft    - Is draft.
 * @param {Lib_Exports_LabelExportAction_IsFinalPay} isFinalPay - Is final pay.
 *
 * @returns {Lib_Exports_LabelExportAction_Returns}
 *
 * @since 1.0.0
 */
function labelExportAction(format: Lib_Exports_LabelExportAction_Format, preset: Lib_Exports_LabelExportAction_Preset, isDraft: Lib_Exports_LabelExportAction_IsDraft, isFinalPay: Lib_Exports_LabelExportAction_IsFinalPay): Lib_Exports_LabelExportAction_Returns {
  let base: Lib_Exports_LabelExportAction_Base = 'Pay-period CSV';

  if (format === 'csv_workweek') {
    base = 'Workweek CSV';
  } else if (format === 'csv_daily') {
    base = 'Daily lines CSV';
  } else if (format === 'xlsx') {
    base = 'Excel workbook';
  } else if (format === 'pdf') {
    base = (isDraft === true) ? 'Draft PDF timesheet' : 'PDF timesheet';
  } else if (format === 'preset') {
    if (preset === 'quickbooks_payroll') {
      base = 'QuickBooks Payroll CSV';
    } else if (preset === 'adp_run') {
      base = 'RUN Powered by ADP CSV';
    } else {
      base = 'Paychex Flex CSV';
    }
  }

  if (isFinalPay === true) {
    return `final-pay ${base}`;
  }

  return base;
}

/**
 * Lib - Exports - List Period Changes.
 *
 * Collects every manager time-entry and review-item edit recorded in History
 * for a pay period (optionally scoped to one person) for Excel and PDF trails.
 *
 * @param {Lib_Exports_ListPeriodChanges_Records}     records     - Records.
 * @param {Lib_Exports_ListPeriodChanges_PayPeriodId} payPeriodId - Pay period id.
 * @param {Lib_Exports_ListPeriodChanges_TimeZone}    timeZone    - Time zone.
 * @param {Lib_Exports_ListPeriodChanges_PersonId}    [personId]  - Person id.
 *
 * @returns {Lib_Exports_ListPeriodChanges_Returns}
 *
 * @since 1.0.0
 */
function listPeriodChanges(records: Lib_Exports_ListPeriodChanges_Records, payPeriodId: Lib_Exports_ListPeriodChanges_PayPeriodId, timeZone: Lib_Exports_ListPeriodChanges_TimeZone, personId?: Lib_Exports_ListPeriodChanges_PersonId): Lib_Exports_ListPeriodChanges_Returns {
  let rows: Lib_Exports_ListPeriodChanges_Rows = [];

  if (personId === undefined) {
    rows = records.all(
      [
        'SELECT h.occurred_at, h.action, h.field_name, h.old_value, h.new_value, h.actor_label, h.reason_code, h.reason_note, h.summary,',
        'COALESCE(te.work_date, substr(h.occurred_at, 1, 10)) AS work_date, COALESCE(p.display_name, \'\') AS person_name',
        'FROM history AS h',
        'INNER JOIN time_entries AS te ON h.entity_type = \'time_entry\' AND CAST(h.entity_id AS INTEGER) = te.id',
        'INNER JOIN people AS p ON p.id = te.person_id',
        'WHERE te.pay_period_id = ? AND h.action IN (\'create\', \'edit\', \'void\') AND h.actor_type = \'person\'',
        'ORDER BY h.occurred_at ASC, h.id ASC;',
      ].join(' '),
      [payPeriodId],
    );
  } else {
    rows = records.all(
      [
        'SELECT h.occurred_at, h.action, h.field_name, h.old_value, h.new_value, h.actor_label, h.reason_code, h.reason_note, h.summary,',
        'COALESCE(te.work_date, substr(h.occurred_at, 1, 10)) AS work_date, COALESCE(p.display_name, \'\') AS person_name',
        'FROM history AS h',
        'INNER JOIN time_entries AS te ON h.entity_type = \'time_entry\' AND CAST(h.entity_id AS INTEGER) = te.id',
        'INNER JOIN people AS p ON p.id = te.person_id',
        'WHERE te.pay_period_id = ? AND te.person_id = ? AND h.action IN (\'create\', \'edit\', \'void\') AND h.actor_type = \'person\'',
        'ORDER BY h.occurred_at ASC, h.id ASC;',
      ].join(' '),
      [
        payPeriodId,
        personId,
      ],
    );
  }
  const result: Lib_Exports_ListPeriodChanges_Result = [];

  for (const row of rows) {
    const rawField: Lib_Exports_ListPeriodChanges_String = (typeof row['field_name'] === 'string') ? row['field_name'] : '';
    const fieldLabel: Lib_Exports_ListPeriodChanges_String = (rawField !== '') ? (timeEntryFieldLabels[rawField] ?? rawField.replaceAll('_', ' ')) : String(row['action']);
    const rawBefore: Lib_Exports_ListPeriodChanges_String = (typeof row['old_value'] === 'string') ? row['old_value'] : '';
    const rawAfter: Lib_Exports_ListPeriodChanges_String = (typeof row['new_value'] === 'string') ? row['new_value'] : '';
    const before: Lib_Exports_ListPeriodChanges_String = (rawBefore.startsWith('{') === true || rawBefore === '') ? '(none)' : formatAuditCellValue(rawBefore, rawField, timeZone);
    const after: Lib_Exports_ListPeriodChanges_String = (rawAfter.startsWith('{') === true) ? String(row['summary']) : formatAuditCellValue(rawAfter, rawField, timeZone);
    const reasonCode: Lib_Exports_ListPeriodChanges_String = (typeof row['reason_code'] === 'string') ? row['reason_code'].replaceAll('_', ' ') : '';
    const reasonNote: Lib_Exports_ListPeriodChanges_String = (typeof row['reason_note'] === 'string') ? row['reason_note'] : '';
    let reason: Lib_Exports_ListPeriodChanges_String = reasonCode;

    if (reasonCode !== '' && reasonNote !== '') {
      reason = `${reasonCode}: ${reasonNote}`;
    } else if (reasonNote !== '') {
      reason = reasonNote;
    } else if (reason === '') {
      reason = '-';
    }

    const workDate: Lib_Exports_ListPeriodChanges_String = (typeof row['work_date'] === 'string') ? row['work_date'] : getLocalDateParts(new Date(String(row['occurred_at'])), timeZone)['isoDate'];

    result.push({
      after,
      before,
      changedAt: formatDateTimeLabel(String(row['occurred_at']), timeZone),
      changedBy: String(row['actor_label']),
      date: workDate,
      field: fieldLabel,
      personName: String(row['person_name']),
      reason,
    });
  }

  return result;
}

/**
 * Lib - Exports - Format Audit Cell Value.
 *
 * Converts stored ISO timestamps or entry types inside History edit rows into
 * readable company-timezone strings for Excel and PDF Changes listings.
 *
 * @param {Lib_Exports_FormatAuditCellValue_Value}     value     - Value.
 * @param {Lib_Exports_FormatAuditCellValue_FieldName} fieldName - Field name.
 * @param {Lib_Exports_FormatAuditCellValue_TimeZone}  timeZone  - Time zone.
 *
 * @returns {Lib_Exports_FormatAuditCellValue_Returns}
 *
 * @since 1.0.0
 */
function formatAuditCellValue(value: Lib_Exports_FormatAuditCellValue_Value, fieldName: Lib_Exports_FormatAuditCellValue_FieldName, timeZone: Lib_Exports_FormatAuditCellValue_TimeZone): Lib_Exports_FormatAuditCellValue_Returns {
  if (value === '' || value === 'null') {
    return '(none)';
  }

  if (fieldName === 'type') {
    return entryTypeSummaryLabels[value] ?? value;
  }

  if (
    value.length >= 20
    && value.includes('T') === true
    && value.endsWith('Z') === true
    && Number.isNaN(Date.parse(value)) === false
  ) {
    return formatDateTimeLabel(value, timeZone);
  }

  return value;
}

/**
 * Lib - Exports - List Period Exports.
 *
 * Returns past exports generated for one pay period newest first, including
 * file checksums, document IDs, and who generated each file.
 *
 * @param {Lib_Exports_ListPeriodExports_Records}     records     - Records.
 * @param {Lib_Exports_ListPeriodExports_PayPeriodId} payPeriodId - Pay period id.
 *
 * @returns {Lib_Exports_ListPeriodExports_Returns}
 *
 * @since 1.0.0
 */
function listPeriodExports(records: Lib_Exports_ListPeriodExports_Records, payPeriodId: Lib_Exports_ListPeriodExports_PayPeriodId): Lib_Exports_ListPeriodExports_Returns {
  const rows: Lib_Exports_ListPeriodExports_Rows = records.all(
    [
      'SELECT e.id, e.pay_period_id, e.person_id, tp.display_name AS person_display_name, e.format, e.preset, e.revision, e.is_draft, e.file_name, e.file_sha256, e.generated_at, e.generated_by, gp.display_name AS generated_by_name',
      'FROM exports AS e',
      'INNER JOIN users AS gp ON gp.id = e.generated_by',
      'LEFT JOIN people AS tp ON tp.id = e.person_id',
      'WHERE e.pay_period_id = ? AND e.file_sha256 != \'pending\'',
      'ORDER BY e.generated_at DESC, e.id DESC;',
    ].join(' '),
    [payPeriodId],
  );

  return rows.map((row) => {
    const format: Lib_Exports_ListPeriodExports_Format = String(row['format']) as Lib_Exports_ListPeriodExports_Format;
    const preset: Lib_Exports_ListPeriodExports_Preset = (typeof row['preset'] === 'string') ? (row['preset'] as Lib_Exports_ListPeriodExports_Preset) : null;

    return {
      fileName: String(row['file_name']),
      fileSha256: String(row['file_sha256']),
      format,
      generatedAt: String(row['generated_at']),
      generatedBy: Number(row['generated_by']),
      generatedByName: String(row['generated_by_name']),
      id: Number(row['id']),
      isDraft: Number(row['is_draft']) === 1,
      payPeriodId: Number(row['pay_period_id']),
      personDisplayName: (typeof row['person_display_name'] === 'string') ? row['person_display_name'] : null,
      personId: (typeof row['person_id'] === 'number') ? row['person_id'] : null,
      preset,
      revision: Number(row['revision']),
    };
  });
}

/**
 * Lib - Exports - Load Period Export People.
 *
 * Loads all people participating in a pay period (or one target person) with
 * their computed payroll totals, workweeks, daily allocations, and signoffs.
 *
 * @param {Lib_Exports_LoadPeriodExportPeople_Records}  records    - Records.
 * @param {Lib_Exports_LoadPeriodExportPeople_Period}   period     - Period.
 * @param {Lib_Exports_LoadPeriodExportPeople_Now}      now        - Now.
 * @param {Lib_Exports_LoadPeriodExportPeople_PersonId} [personId] - Person id.
 *
 * @returns {Lib_Exports_LoadPeriodExportPeople_Returns}
 *
 * @since 1.0.0
 */
function loadPeriodExportPeople(records: Lib_Exports_LoadPeriodExportPeople_Records, period: Lib_Exports_LoadPeriodExportPeople_Period, now: Lib_Exports_LoadPeriodExportPeople_Now, personId?: Lib_Exports_LoadPeriodExportPeople_PersonId): Lib_Exports_LoadPeriodExportPeople_Returns {
  let rows: Lib_Exports_LoadPeriodExportPeople_Rows = [];

  if (personId !== undefined) {
    rows = records.all(
      'SELECT id, first_name, last_name, display_name, checkin_name, payroll_id, overtime_eligible, photo_exempt, location_exempt, status, device_pin_hash FROM people WHERE id = ?;',
      [personId],
    );
  } else {
    rows = records.all(
      [
        'SELECT DISTINCT p.id, p.first_name, p.last_name, p.display_name, p.checkin_name, p.payroll_id, p.overtime_eligible, p.photo_exempt, p.location_exempt, p.status, p.device_pin_hash',
        'FROM people AS p',
        'LEFT JOIN time_entries AS te ON te.person_id = p.id AND te.pay_period_id = ? AND te.status = \'active\'',
        'LEFT JOIN period_people AS pp ON pp.person_id = p.id AND pp.pay_period_id = ?',
        'WHERE te.id IS NOT NULL OR pp.approved_at IS NOT NULL',
        'ORDER BY p.last_name COLLATE NOCASE ASC, p.first_name COLLATE NOCASE ASC, p.id ASC;',
      ].join(' '),
      [
        period['id'],
        period['id'],
      ],
    );
  }
  const result: Lib_Exports_LoadPeriodExportPeople_Result = [];

  for (const row of rows) {
    const person: Lib_Exports_LoadPeriodExportPeople_Person = mapPersonRow(row);
    const payroll: Lib_Exports_LoadPeriodExportPeople_Payroll = computePersonPeriodPayroll(records, {
      endDate: period['endDate'],
      now,
      overtimeEligible: person['overtimeEligible'],
      payPeriodId: period['id'],
      personId: person['id'],
      startDate: period['startDate'],
    });
    const signoff: Lib_Exports_LoadPeriodExportPeople_Signoff = getPersonPeriodSignoff(records, period['id'], person['id']);
    const countRow: Lib_Exports_LoadPeriodExportPeople_CountRow = records.get(
      'SELECT COUNT(*) AS count FROM time_entries WHERE person_id = ? AND pay_period_id = ? AND status = \'active\';',
      [
        person['id'],
        period['id'],
      ],
    );
    const hasTimeInPeriod: Lib_Exports_LoadPeriodExportPeople_Bool = (
      (
        countRow !== undefined
        && Number(countRow['count']) > 0
      )
      || payroll['totals']['totalMinutes'] > 0
    );

    result.push({
      hasTimeInPeriod,
      payroll,
      person,
      signoff,
    });
  }

  return result;
}

/**
 * Lib - Exports - Serialize Csv.
 *
 * Encodes rows into RFC 4180 UTF-8 CSV with CRLF line endings, neutralizing
 * spreadsheet formula prefixes on every non-raw text cell.
 *
 * @param {Lib_Exports_SerializeCsv_Rows} rows - Rows.
 *
 * @returns {Lib_Exports_SerializeCsv_Returns}
 *
 * @since 1.0.0
 */
function serializeCsv(rows: Lib_Exports_SerializeCsv_Rows): Lib_Exports_SerializeCsv_Returns {
  const lines: Lib_Exports_SerializeCsv_Lines = [];

  for (const row of rows) {
    const encoded: Lib_Exports_SerializeCsv_EncodedCells = [];

    for (const cell of row) {
      const rawText: Lib_Exports_SerializeCsv_RawText = (typeof cell === 'string') ? cell : cell['value'];
      const isRaw: Lib_Exports_SerializeCsv_NeedsQuotes = typeof cell !== 'string' && cell['raw'] === true;
      const safeText: Lib_Exports_SerializeCsv_SafeText = (isRaw === true) ? rawText : neutralizeSpreadsheetText(rawText);
      const needsQuotes: Lib_Exports_SerializeCsv_NeedsQuotes = (
        safeText.includes(',') === true
        || safeText.includes('"') === true
        || safeText.includes('\n') === true
        || safeText.includes('\r') === true
      );

      if (needsQuotes === true) {
        encoded.push(`"${safeText.replaceAll('"', '""')}"`);
      } else {
        encoded.push(safeText);
      }
    }

    lines.push(encoded.join(','));
  }

  return `${lines.join('\r\n')}\r\n`;
}

/**
 * Lib - Exports - To Excel Date Cell.
 *
 * Builds a real UTC Date cell for write-excel-file from a YYYY-MM-DD company
 * date string so Excel formats and sorts it natively.
 *
 * @param {Lib_Exports_ToExcelDateCell_IsoDate} isoDate - Iso date.
 *
 * @returns {Lib_Exports_ToExcelDateCell_Returns}
 *
 * @since 1.0.0
 */
function toExcelDateCell(isoDate: Lib_Exports_ToExcelDateCell_IsoDate): Lib_Exports_ToExcelDateCell_Returns {
  const parts: Lib_Exports_ToExcelDateCell_Parts = isoDate.split('-');

  if (parts.length !== 3) {
    return toExcelTextCell(isoDate);
  }

  return {
    type: Date,
    value: new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))),
  };
}

/**
 * Lib - Exports - To Excel Delta Cell.
 *
 * Builds a signed numeric decimal-hour Excel cell formatted with an explicit
 * plus or minus sign for rounding differences and Revision 2+ deltas.
 *
 * @param {Lib_Exports_ToExcelDeltaCell_Minutes} minutes - Minutes.
 *
 * @returns {Lib_Exports_ToExcelDeltaCell_Returns}
 *
 * @since 1.0.0
 */
function toExcelDeltaCell(minutes: Lib_Exports_ToExcelDeltaCell_Minutes): Lib_Exports_ToExcelDeltaCell_Returns {
  return {
    format: '+0.00;-0.00;0.00',
    type: Number,
    value: Math.round((minutes / 60) * 100) / 100,
  };
}

/**
 * Lib - Exports - To Excel Header Cell.
 *
 * Builds a bold string header cell for frozen Excel sheet headings so every
 * exported tab clearly distinguishes column titles from data rows.
 *
 * @param {Lib_Exports_ToExcelHeaderCell_Label} label - Label.
 *
 * @returns {Lib_Exports_ToExcelHeaderCell_Returns}
 *
 * @since 1.0.0
 */
function toExcelHeaderCell(label: Lib_Exports_ToExcelHeaderCell_Label): Lib_Exports_ToExcelHeaderCell_Returns {
  return {
    fontWeight: 'bold',
    type: String,
    value: label,
  };
}

/**
 * Lib - Exports - To Excel Hours Cell.
 *
 * Builds a real numeric Excel cell formatted as two-decimal hours (0.00) or
 * elapsed hours and minutes ([h]:mm) per export_hours_format.
 *
 * @param {Lib_Exports_ToExcelHoursCell_Minutes}     minutes     - Minutes.
 * @param {Lib_Exports_ToExcelHoursCell_HoursFormat} hoursFormat - Hours format.
 *
 * @returns {Lib_Exports_ToExcelHoursCell_Returns}
 *
 * @since 1.0.0
 */
function toExcelHoursCell(minutes: Lib_Exports_ToExcelHoursCell_Minutes, hoursFormat: Lib_Exports_ToExcelHoursCell_HoursFormat): Lib_Exports_ToExcelHoursCell_Returns {
  if (hoursFormat === 'hours_minutes') {
    return {
      format: '[h]:mm',
      type: Number,
      value: Math.max(0, minutes) / 1440,
    };
  }

  return {
    format: '0.00',
    type: Number,
    value: Math.round((Math.max(0, minutes) / 60) * 100) / 100,
  };
}

/**
 * Lib - Exports - To Excel Text Cell.
 *
 * Builds a string Excel cell after applying spreadsheet formula neutralization
 * so untrusted text can never execute as a formula.
 *
 * @param {Lib_Exports_ToExcelTextCell_Value} value - Value.
 *
 * @returns {Lib_Exports_ToExcelTextCell_Returns}
 *
 * @since 1.0.0
 */
function toExcelTextCell(value: Lib_Exports_ToExcelTextCell_Value): Lib_Exports_ToExcelTextCell_Returns {
  return {
    type: String,
    value: neutralizeSpreadsheetText(value),
  };
}
