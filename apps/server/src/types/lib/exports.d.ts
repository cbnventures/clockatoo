import type { readCompanyLogoFile } from '../../lib/branding.js';
import type { Runner as Database } from '../../lib/database.js';
import type { computePersonPeriodPayroll } from '../../lib/time-rules.js';
import type {
  Shared_ActorContext,
  Shared_AppSettings,
  Shared_AppSettings_ExportCsvDateFormat,
  Shared_AppSettings_ExportHoursFormat,
  Shared_AppSettings_ExportPreset,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_ExportDownloadResult,
  Shared_ExportFormat,
  Shared_ExportOverview,
  Shared_ExportOverview_ApprovedPeople,
  Shared_ExportOverview_MissingPayrollPeople,
  Shared_ExportOverview_PresetIssueList,
  Shared_ExportOverview_PresetIssues,
  Shared_ExportRecords,
  Shared_ExportRevisionDiff,
  Shared_ExportRevisionDiffRows,
  Shared_PayPeriodSummary,
  Shared_PdfTimesheetChange,
  Shared_PdfTimesheetChanges,
  Shared_PdfTimesheetDocument,
  Shared_PdfTimesheetRows,
  Shared_PdfTimesheetTotals,
  Shared_PdfTimesheetWeeks,
  Shared_PeriodPersonSignoff,
  Shared_PeriodRevisionRecord,
  Shared_PeriodRevisionRecords,
  Shared_PersonRole,
  Shared_PersonSummary,
  Shared_RuleSnapshot,
  Shared_TimeEntryRecord,
  Shared_TimesheetTotals,
} from '../shared.d.ts';
import type {
  Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Cell,
  Lib_Spreadsheet_Runner_RenderWorkbook_Sheets,
} from './spreadsheet.d.ts';

/**
 * Lib - Exports - Build Adp Run Csv.
 *
 * @since 1.0.0
 */
export type Lib_Exports_BuildAdpRunCsv_Period = Shared_PayPeriodSummary;

export type Lib_Exports_BuildAdpRunCsv_People = Lib_Exports_ExportPersonData[];

export type Lib_Exports_BuildAdpRunCsv_Settings = Shared_AppSettings;

export type Lib_Exports_BuildAdpRunCsv_Returns = string;

export type Lib_Exports_BuildAdpRunCsv_Rows = Lib_Exports_CsvRow[];

export type Lib_Exports_BuildAdpRunCsv_String = string;

export type Lib_Exports_BuildAdpRunCsv_Bucket = Lib_Exports_HourBucket;

export type Lib_Exports_BuildAdpRunCsv_Buckets = Lib_Exports_HourBucket[];

/**
 * Lib - Exports - Build Daily Rows.
 *
 * @since 1.0.0
 */
export type Lib_Exports_BuildDailyRows_Records = Database;

export type Lib_Exports_BuildDailyRows_Period = Shared_PayPeriodSummary;

export type Lib_Exports_BuildDailyRows_People = Lib_Exports_ExportPersonData[];

export type Lib_Exports_BuildDailyRows_TimeZone = string;

export type Lib_Exports_BuildDailyRows_Returns = Lib_Exports_DailyLineRow[];

export type Lib_Exports_BuildDailyRows_Rows = Lib_Exports_DailyLineRow[];

export type Lib_Exports_BuildDailyRows_EntryRows = Shared_DatabaseRows;

export type Lib_Exports_BuildDailyRows_EntryMap = Map<number, Shared_TimeEntryRecord>;

export type Lib_Exports_BuildDailyRows_FlagRows = Shared_DatabaseRows;

export type Lib_Exports_BuildDailyRows_FlagMap = Map<number, string[]>;

export type Lib_Exports_BuildDailyRows_EditRows = Shared_DatabaseRows;

export type Lib_Exports_BuildDailyRows_EditIdSet = Set<number>;

export type Lib_Exports_BuildDailyRows_ReasonMap = Map<number, string>;

export type Lib_Exports_BuildDailyRows_String = string;

export type Lib_Exports_BuildDailyRows_StringList = string[];

export type Lib_Exports_BuildDailyRows_Number = number;

export type Lib_Exports_BuildDailyRows_Bool = boolean;

export type Lib_Exports_BuildDailyRows_EntryMaybe = Shared_TimeEntryRecord | undefined;

export type Lib_Exports_BuildDailyRows_BreakdownMaybe = ReturnType<typeof computePersonPeriodPayroll>['entryBreakdowns'] extends Map<number, infer Value> ? Value | undefined : never;

export type Lib_Exports_BuildDailyRows_SeenKeys = Set<string>;

export type Lib_Exports_BuildDailyRows_Origin = Shared_TimeEntryRecord['origin'];

export type Lib_Exports_BuildDailyRows_Type = Shared_TimeEntryRecord['type'];

/**
 * Lib - Exports - Build Excel Workbook.
 *
 * @since 1.0.0
 */
export type Lib_Exports_BuildExcelWorkbook_Input_Changes = Lib_Exports_PeriodChangeRow[];

export type Lib_Exports_BuildExcelWorkbook_Input_DailyRows = Lib_Exports_DailyLineRow[];

export type Lib_Exports_BuildExcelWorkbook_Input_People = Lib_Exports_ExportPersonData[];

export type Lib_Exports_BuildExcelWorkbook_Input_Period = Shared_PayPeriodSummary;

export type Lib_Exports_BuildExcelWorkbook_Input_RevisionDiff = Shared_ExportRevisionDiff | null;

export type Lib_Exports_BuildExcelWorkbook_Input_Settings = Shared_AppSettings;

export type Lib_Exports_BuildExcelWorkbook_Input = {
  changes: Lib_Exports_BuildExcelWorkbook_Input_Changes;
  dailyRows: Lib_Exports_BuildExcelWorkbook_Input_DailyRows;
  people: Lib_Exports_BuildExcelWorkbook_Input_People;
  period: Lib_Exports_BuildExcelWorkbook_Input_Period;
  revisionDiff: Lib_Exports_BuildExcelWorkbook_Input_RevisionDiff;
  settings: Lib_Exports_BuildExcelWorkbook_Input_Settings;
};

export type Lib_Exports_BuildExcelWorkbook_Returns = Promise<Buffer>;

export type Lib_Exports_BuildExcelWorkbook_Bool = boolean;

export type Lib_Exports_BuildExcelWorkbook_HoursFormat = Shared_AppSettings_ExportHoursFormat;

export type Lib_Exports_BuildExcelWorkbook_Row = Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Cell[];

export type Lib_Exports_BuildExcelWorkbook_Rows = Lib_Exports_BuildExcelWorkbook_Row[];

export type Lib_Exports_BuildExcelWorkbook_Sheets = Lib_Spreadsheet_Runner_RenderWorkbook_Sheets;

export type Lib_Exports_BuildExcelWorkbook_Number = number;

/**
 * Lib - Exports - Build File Name.
 *
 * @since 1.0.0
 */
export type Lib_Exports_BuildFileName_Input_Format = Shared_ExportFormat;

export type Lib_Exports_BuildFileName_Input_IsDraft = boolean;

export type Lib_Exports_BuildFileName_Input_Period = Shared_PayPeriodSummary;

export type Lib_Exports_BuildFileName_Input_PersonId = number | undefined;

export type Lib_Exports_BuildFileName_Input_Preset = Shared_AppSettings_ExportPreset | undefined;

export type Lib_Exports_BuildFileName_Input = {
  format: Lib_Exports_BuildFileName_Input_Format;
  isDraft: Lib_Exports_BuildFileName_Input_IsDraft;
  period: Lib_Exports_BuildFileName_Input_Period;
  personId?: Lib_Exports_BuildFileName_Input_PersonId;
  preset?: Lib_Exports_BuildFileName_Input_Preset;
};

export type Lib_Exports_BuildFileName_Returns = string;

export type Lib_Exports_BuildFileName_String = string;

/**
 * Lib - Exports - Build Generic Daily Csv.
 *
 * @since 1.0.0
 */
export type Lib_Exports_BuildGenericDailyCsv_DailyRows = Lib_Exports_DailyLineRow[];

export type Lib_Exports_BuildGenericDailyCsv_DateFormat = Shared_AppSettings_ExportCsvDateFormat;

export type Lib_Exports_BuildGenericDailyCsv_Returns = string;

export type Lib_Exports_BuildGenericDailyCsv_Rows = Lib_Exports_CsvRow[];

/**
 * Lib - Exports - Build Generic Period Csv.
 *
 * @since 1.0.0
 */
export type Lib_Exports_BuildGenericPeriodCsv_Period = Shared_PayPeriodSummary;

export type Lib_Exports_BuildGenericPeriodCsv_People = Lib_Exports_ExportPersonData[];

export type Lib_Exports_BuildGenericPeriodCsv_DateFormat = Shared_AppSettings_ExportCsvDateFormat;

export type Lib_Exports_BuildGenericPeriodCsv_Returns = string;

export type Lib_Exports_BuildGenericPeriodCsv_Rows = Lib_Exports_CsvRow[];

export type Lib_Exports_BuildGenericPeriodCsv_String = string;

/**
 * Lib - Exports - Build Generic Workweek Csv.
 *
 * @since 1.0.0
 */
export type Lib_Exports_BuildGenericWorkweekCsv_Period = Shared_PayPeriodSummary;

export type Lib_Exports_BuildGenericWorkweekCsv_People = Lib_Exports_ExportPersonData[];

export type Lib_Exports_BuildGenericWorkweekCsv_DateFormat = Shared_AppSettings_ExportCsvDateFormat;

export type Lib_Exports_BuildGenericWorkweekCsv_Returns = string;

export type Lib_Exports_BuildGenericWorkweekCsv_Rows = Lib_Exports_CsvRow[];

export type Lib_Exports_BuildGenericWorkweekCsv_String = string;

/**
 * Lib - Exports - Build Paychex Flex Csv.
 *
 * @since 1.0.0
 */
export type Lib_Exports_BuildPaychexFlexCsv_Period = Shared_PayPeriodSummary;

export type Lib_Exports_BuildPaychexFlexCsv_People = Lib_Exports_ExportPersonData[];

export type Lib_Exports_BuildPaychexFlexCsv_Settings = Shared_AppSettings;

export type Lib_Exports_BuildPaychexFlexCsv_Returns = string;

export type Lib_Exports_BuildPaychexFlexCsv_Rows = Lib_Exports_CsvRow[];

export type Lib_Exports_BuildPaychexFlexCsv_String = string;

export type Lib_Exports_BuildPaychexFlexCsv_Buckets = Lib_Exports_HourBucket[];

export type Lib_Exports_BuildPaychexFlexCsv_Number = number;

/**
 * Lib - Exports - Build Pdf Document.
 *
 * @since 1.0.0
 */
export type Lib_Exports_BuildPdfDocument_Input_Changes = Lib_Exports_PeriodChangeRow[];

export type Lib_Exports_BuildPdfDocument_Input_DailyRows = Lib_Exports_DailyLineRow[];

export type Lib_Exports_BuildPdfDocument_Input_DocumentNumber = number;

export type Lib_Exports_BuildPdfDocument_Input_GeneratedAt = string;

export type Lib_Exports_BuildPdfDocument_Input_IsDraft = boolean;

export type Lib_Exports_BuildPdfDocument_Input_Period = Shared_PayPeriodSummary;

export type Lib_Exports_BuildPdfDocument_Input_PersonData = Lib_Exports_ExportPersonData;

export type Lib_Exports_BuildPdfDocument_Input_RevisionDiff = Shared_ExportRevisionDiff | null;

export type Lib_Exports_BuildPdfDocument_Input_Rules = Shared_RuleSnapshot;

export type Lib_Exports_BuildPdfDocument_Input_Settings = Shared_AppSettings;

export type Lib_Exports_BuildPdfDocument_Input_CompanyLogo = Buffer | null;

export type Lib_Exports_BuildPdfDocument_Input = {
  changes: Lib_Exports_BuildPdfDocument_Input_Changes;
  companyLogo?: Lib_Exports_BuildPdfDocument_Input_CompanyLogo;
  dailyRows: Lib_Exports_BuildPdfDocument_Input_DailyRows;
  documentNumber: Lib_Exports_BuildPdfDocument_Input_DocumentNumber;
  generatedAt: Lib_Exports_BuildPdfDocument_Input_GeneratedAt;
  isDraft: Lib_Exports_BuildPdfDocument_Input_IsDraft;
  period: Lib_Exports_BuildPdfDocument_Input_Period;
  personData: Lib_Exports_BuildPdfDocument_Input_PersonData;
  revisionDiff: Lib_Exports_BuildPdfDocument_Input_RevisionDiff;
  rules: Lib_Exports_BuildPdfDocument_Input_Rules;
  settings: Lib_Exports_BuildPdfDocument_Input_Settings;
};

export type Lib_Exports_BuildPdfDocument_Returns = Shared_PdfTimesheetDocument;

export type Lib_Exports_BuildPdfDocument_TimeZone = string;

export type Lib_Exports_BuildPdfDocument_HoursFormat = Shared_AppSettings_ExportHoursFormat;

export type Lib_Exports_BuildPdfDocument_Weeks = Shared_PdfTimesheetWeeks;

export type Lib_Exports_BuildPdfDocument_Rows = Shared_PdfTimesheetRows;

export type Lib_Exports_BuildPdfDocument_StringList = string[];

export type Lib_Exports_BuildPdfDocument_String = string;

export type Lib_Exports_BuildPdfDocument_Changes = Shared_PdfTimesheetChanges;

export type Lib_Exports_BuildPdfDocument_ChangeItem = Shared_PdfTimesheetChange;

/**
 * Lib - Exports - Build Quickbooks Csv.
 *
 * @since 1.0.0
 */
export type Lib_Exports_BuildQuickbooksCsv_Period = Shared_PayPeriodSummary;

export type Lib_Exports_BuildQuickbooksCsv_People = Lib_Exports_ExportPersonData[];

export type Lib_Exports_BuildQuickbooksCsv_Returns = string;

export type Lib_Exports_BuildQuickbooksCsv_Rows = Lib_Exports_CsvRow[];

export type Lib_Exports_BuildQuickbooksCsv_String = string;

/**
 * Lib - Exports - Collect Hour Buckets.
 *
 * @since 1.0.0
 */
export type Lib_Exports_CollectHourBuckets_Totals = Shared_TimesheetTotals;

export type Lib_Exports_CollectHourBuckets_Settings = Shared_AppSettings;

export type Lib_Exports_CollectHourBuckets_Returns = Lib_Exports_HourBucket[];

/**
 * Lib - Exports - Compute Preset Issues.
 *
 * @since 1.0.0
 */
export type Lib_Exports_ComputePresetIssues_People = Lib_Exports_ExportPersonData[];

export type Lib_Exports_ComputePresetIssues_Settings = Shared_AppSettings;

export type Lib_Exports_ComputePresetIssues_Returns = Shared_ExportOverview_PresetIssues;

export type Lib_Exports_ComputePresetIssues_Issues = Shared_ExportOverview_PresetIssueList;

export type Lib_Exports_ComputePresetIssues_StringSet = Set<string>;

export type Lib_Exports_ComputePresetIssues_Number = number;

export type Lib_Exports_ComputePresetIssues_CodeMaybe = string | null;

export type Lib_Exports_ComputePresetIssues_String = string;

/**
 * Lib - Exports - Compute Revision Changes.
 *
 * @since 1.0.0
 */
export type Lib_Exports_ComputeRevisionChanges_Records = Database;

export type Lib_Exports_ComputeRevisionChanges_PayPeriodId = number;

export type Lib_Exports_ComputeRevisionChanges_TargetRevision = number | undefined;

export type Lib_Exports_ComputeRevisionChanges_PersonId = number | undefined;

export type Lib_Exports_ComputeRevisionChanges_Returns = Shared_ExportRevisionDiff | null;

export type Lib_Exports_ComputeRevisionChanges_Revisions = Shared_PeriodRevisionRecords;

export type Lib_Exports_ComputeRevisionChanges_RevisionMaybe = Shared_PeriodRevisionRecord | undefined;

export type Lib_Exports_ComputeRevisionChanges_Number = number;

export type Lib_Exports_ComputeRevisionChanges_Snapshot = Lib_Exports_RevisionSnapshot;

export type Lib_Exports_ComputeRevisionChanges_WeekMap = Map<string, Lib_Exports_RevisionWeekEntry>;

export type Lib_Exports_ComputeRevisionChanges_KeySet = Set<string>;

export type Lib_Exports_ComputeRevisionChanges_PeopleMap = Map<number, Shared_PersonSummary>;

export type Lib_Exports_ComputeRevisionChanges_PeopleRows = Shared_DatabaseRows;

export type Lib_Exports_ComputeRevisionChanges_Rows = Shared_ExportRevisionDiffRows;

export type Lib_Exports_ComputeRevisionChanges_EntryMaybe = Lib_Exports_RevisionWeekEntry | undefined;

export type Lib_Exports_ComputeRevisionChanges_PersonMaybe = Shared_PersonSummary | undefined;

export type Lib_Exports_ComputeRevisionChanges_String = string;

export type Lib_Exports_ComputeRevisionChanges_StringList = string[];

/**
 * Lib - Exports - Csv Cell.
 *
 * @since 1.0.0
 */
export type Lib_Exports_CsvCell_Raw = boolean | undefined;

export type Lib_Exports_CsvCell_Value = string;

export type Lib_Exports_CsvCell = string | {
  raw?: Lib_Exports_CsvCell_Raw;
  value: Lib_Exports_CsvCell_Value;
};

export type Lib_Exports_CsvRow = Lib_Exports_CsvCell[];

/**
 * Lib - Exports - Daily Line Row.
 *
 * @since 1.0.0
 */
export type Lib_Exports_DailyLineRow_ChangedByManager = boolean;

export type Lib_Exports_DailyLineRow_ClockIn = string;

export type Lib_Exports_DailyLineRow_ClockOut = string;

export type Lib_Exports_DailyLineRow_Date = string;

export type Lib_Exports_DailyLineRow_FirstName = string;

export type Lib_Exports_DailyLineRow_HoursMinutes = number;

export type Lib_Exports_DailyLineRow_LastName = string;

export type Lib_Exports_DailyLineRow_MealDeductionMinutes = number;

export type Lib_Exports_DailyLineRow_Note = string;

export type Lib_Exports_DailyLineRow_OvertimeMinutes = number;

export type Lib_Exports_DailyLineRow_PaidBreakMinutes = number;

export type Lib_Exports_DailyLineRow_PayrollId = string;

export type Lib_Exports_DailyLineRow_PersonId = number;

export type Lib_Exports_DailyLineRow_RegularMinutes = number;

export type Lib_Exports_DailyLineRow_TypeLabel = string;

export type Lib_Exports_DailyLineRow_UnpaidBreakMinutes = number;

export type Lib_Exports_DailyLineRow_WorkweekStart = string;

export type Lib_Exports_DailyLineRow = {
  changedByManager: Lib_Exports_DailyLineRow_ChangedByManager;
  clockIn: Lib_Exports_DailyLineRow_ClockIn;
  clockOut: Lib_Exports_DailyLineRow_ClockOut;
  date: Lib_Exports_DailyLineRow_Date;
  firstName: Lib_Exports_DailyLineRow_FirstName;
  hoursMinutes: Lib_Exports_DailyLineRow_HoursMinutes;
  lastName: Lib_Exports_DailyLineRow_LastName;
  mealDeductionMinutes: Lib_Exports_DailyLineRow_MealDeductionMinutes;
  note: Lib_Exports_DailyLineRow_Note;
  overtimeMinutes: Lib_Exports_DailyLineRow_OvertimeMinutes;
  paidBreakMinutes: Lib_Exports_DailyLineRow_PaidBreakMinutes;
  payrollId: Lib_Exports_DailyLineRow_PayrollId;
  personId: Lib_Exports_DailyLineRow_PersonId;
  regularMinutes: Lib_Exports_DailyLineRow_RegularMinutes;
  typeLabel: Lib_Exports_DailyLineRow_TypeLabel;
  unpaidBreakMinutes: Lib_Exports_DailyLineRow_UnpaidBreakMinutes;
  workweekStart: Lib_Exports_DailyLineRow_WorkweekStart;
};

/**
 * Lib - Exports - Export Person Data.
 *
 * @since 1.0.0
 */
export type Lib_Exports_ExportPersonData_HasTimeInPeriod = boolean;

export type Lib_Exports_ExportPersonData_Payroll = ReturnType<typeof computePersonPeriodPayroll>;

export type Lib_Exports_ExportPersonData_Person = Shared_PersonSummary;

export type Lib_Exports_ExportPersonData_Signoff = Shared_PeriodPersonSignoff;

export type Lib_Exports_ExportPersonData = {
  hasTimeInPeriod: Lib_Exports_ExportPersonData_HasTimeInPeriod;
  payroll: Lib_Exports_ExportPersonData_Payroll;
  person: Lib_Exports_ExportPersonData_Person;
  signoff: Lib_Exports_ExportPersonData_Signoff;
};

/**
 * Lib - Exports - Format Audit Cell Value.
 *
 * @since 1.0.0
 */
export type Lib_Exports_FormatAuditCellValue_Value = string;

export type Lib_Exports_FormatAuditCellValue_FieldName = string;

export type Lib_Exports_FormatAuditCellValue_TimeZone = string;

export type Lib_Exports_FormatAuditCellValue_Returns = string;

/**
 * Lib - Exports - Format Date For Csv.
 *
 * @since 1.0.0
 */
export type Lib_Exports_FormatDateForCsv_IsoDate = string;

export type Lib_Exports_FormatDateForCsv_DateFormat = Shared_AppSettings_ExportCsvDateFormat;

export type Lib_Exports_FormatDateForCsv_Returns = string;

export type Lib_Exports_FormatDateForCsv_Parts = string[];

/**
 * Lib - Exports - Format Date Time Label.
 *
 * @since 1.0.0
 */
export type Lib_Exports_FormatDateTimeLabel_Iso = string;

export type Lib_Exports_FormatDateTimeLabel_TimeZone = string;

export type Lib_Exports_FormatDateTimeLabel_Returns = string;

/**
 * Lib - Exports - Format Hours Display.
 *
 * @since 1.0.0
 */
export type Lib_Exports_FormatHoursDisplay_Minutes = number;

export type Lib_Exports_FormatHoursDisplay_HoursFormat = Shared_AppSettings_ExportHoursFormat;

export type Lib_Exports_FormatHoursDisplay_Returns = string;

export type Lib_Exports_FormatHoursDisplay_AbsMinutes = number;

export type Lib_Exports_FormatHoursDisplay_Sign = string;

export type Lib_Exports_FormatHoursDisplay_Hours = number;

export type Lib_Exports_FormatHoursDisplay_Remainder = number;

/**
 * Lib - Exports - Format Hours Decimal.
 *
 * @since 1.0.0
 */
export type Lib_Exports_FormatHoursDecimal_Minutes = number;

export type Lib_Exports_FormatHoursDecimal_Returns = string;

/**
 * Lib - Exports - Format Local Time With Optional Zone.
 *
 * @since 1.0.0
 */
export type Lib_Exports_FormatLocalTimeWithOptionalZone_Iso = string;

export type Lib_Exports_FormatLocalTimeWithOptionalZone_TimeZone = string;

export type Lib_Exports_FormatLocalTimeWithOptionalZone_ShowZoneAbbr = boolean;

export type Lib_Exports_FormatLocalTimeWithOptionalZone_ZoneAbbr = string | null;

export type Lib_Exports_FormatLocalTimeWithOptionalZone_Returns = string;

export type Lib_Exports_FormatLocalTimeWithOptionalZone_Base = string;

/**
 * Lib - Exports - Format Pdf Totals.
 *
 * @since 1.0.0
 */
export type Lib_Exports_FormatPdfTotals_Totals = Shared_TimesheetTotals;

export type Lib_Exports_FormatPdfTotals_HoursFormat = Shared_AppSettings_ExportHoursFormat;

export type Lib_Exports_FormatPdfTotals_Returns = Shared_PdfTimesheetTotals;

export type Lib_Exports_FormatPdfTotals_Sign = string;

/**
 * Lib - Exports - Format Type Label.
 *
 * @since 1.0.0
 */
export type Lib_Exports_FormatTypeLabel_Type = string;

export type Lib_Exports_FormatTypeLabel_Returns = string;

/**
 * Lib - Exports - Format Weekday Short.
 *
 * @since 1.0.0
 */
export type Lib_Exports_FormatWeekdayShort_IsoDate = string;

export type Lib_Exports_FormatWeekdayShort_Returns = string;

export type Lib_Exports_FormatWeekdayShort_Parts = string[];

export type Lib_Exports_FormatWeekdayShort_Date = Date;

/**
 * Lib - Exports - Format Workweek Start Label.
 *
 * @since 1.0.0
 */
export type Lib_Exports_FormatWorkweekStartLabel_Day = number;

export type Lib_Exports_FormatWorkweekStartLabel_Hour = number;

export type Lib_Exports_FormatWorkweekStartLabel_Returns = string;

export type Lib_Exports_FormatWorkweekStartLabel_DayNames = string[];

export type Lib_Exports_FormatWorkweekStartLabel_DayName = string;

export type Lib_Exports_FormatWorkweekStartLabel_Suffix = string;

export type Lib_Exports_FormatWorkweekStartLabel_Hour12 = number;

/**
 * Lib - Exports - Generate Period Export.
 *
 * @since 1.0.0
 */
export type Lib_Exports_GeneratePeriodExport_Records = Database;

export type Lib_Exports_GeneratePeriodExport_Input_Format = Shared_ExportFormat;

export type Lib_Exports_GeneratePeriodExport_Input_PayPeriodId = number;

export type Lib_Exports_GeneratePeriodExport_Input_PersonId = number | undefined;

export type Lib_Exports_GeneratePeriodExport_Input_Preset = Shared_AppSettings_ExportPreset | undefined;

export type Lib_Exports_GeneratePeriodExport_Input = {
  format: Lib_Exports_GeneratePeriodExport_Input_Format;
  payPeriodId: Lib_Exports_GeneratePeriodExport_Input_PayPeriodId;
  personId?: Lib_Exports_GeneratePeriodExport_Input_PersonId;
  preset?: Lib_Exports_GeneratePeriodExport_Input_Preset;
};

export type Lib_Exports_GeneratePeriodExport_Context_ConfigDirectory = string;

export type Lib_Exports_GeneratePeriodExport_Context = Shared_ActorContext & {
  actorRole: Shared_PersonRole;
  configDirectory?: Lib_Exports_GeneratePeriodExport_Context_ConfigDirectory;
};

export type Lib_Exports_GeneratePeriodExport_CompanyLogo = Buffer | null;

export type Lib_Exports_GeneratePeriodExport_LogoFile = ReturnType<typeof readCompanyLogoFile>;

export type Lib_Exports_GeneratePeriodExport_Returns = Promise<Shared_ExportDownloadResult>;

export type Lib_Exports_GeneratePeriodExport_Clock = Shared_Clock;

export type Lib_Exports_GeneratePeriodExport_Now = Date;

export type Lib_Exports_GeneratePeriodExport_NowIso = string;

export type Lib_Exports_GeneratePeriodExport_Period = Shared_PayPeriodSummary | undefined;

export type Lib_Exports_GeneratePeriodExport_Settings = Shared_AppSettings;

export type Lib_Exports_GeneratePeriodExport_TimeZone = string;

export type Lib_Exports_GeneratePeriodExport_People = Lib_Exports_ExportPersonData[];

export type Lib_Exports_GeneratePeriodExport_PersonMaybe = Shared_PersonSummary | undefined;

export type Lib_Exports_GeneratePeriodExport_PersonStatus = {
  hasOpenShift: boolean;
  openFixRequestsCount: number;
  openFlagsCount: number;
  signoff: Shared_PeriodPersonSignoff;
};

export type Lib_Exports_GeneratePeriodExport_Bool = boolean;

export type Lib_Exports_GeneratePeriodExport_MissingNames = string[];

export type Lib_Exports_GeneratePeriodExport_PresetIssues = Shared_ExportOverview_PresetIssues;

export type Lib_Exports_GeneratePeriodExport_IssueList = Shared_ExportOverview_PresetIssueList;

export type Lib_Exports_GeneratePeriodExport_RevisionDiff = Shared_ExportRevisionDiff | null;

export type Lib_Exports_GeneratePeriodExport_DailyRows = Lib_Exports_DailyLineRow[];

export type Lib_Exports_GeneratePeriodExport_Changes = Lib_Exports_PeriodChangeRow[];

export type Lib_Exports_GeneratePeriodExport_TotalsJson = string;

export type Lib_Exports_GeneratePeriodExport_FileName = string;

export type Lib_Exports_GeneratePeriodExport_Content = Buffer;

export type Lib_Exports_GeneratePeriodExport_ContentType = string;

export type Lib_Exports_GeneratePeriodExport_Hash = string;

export type Lib_Exports_GeneratePeriodExport_Number = number;

export type Lib_Exports_GeneratePeriodExport_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Exports_GeneratePeriodExport_Rules = Shared_RuleSnapshot;

export type Lib_Exports_GeneratePeriodExport_PdfDoc = Shared_PdfTimesheetDocument;

export type Lib_Exports_GeneratePeriodExport_PersonDataMaybe = Lib_Exports_ExportPersonData | undefined;

export type Lib_Exports_GeneratePeriodExport_Summary = string;

/**
 * Lib - Exports - Get Period Export Overview.
 *
 * @since 1.0.0
 */
export type Lib_Exports_GetPeriodExportOverview_Records = Database;

export type Lib_Exports_GetPeriodExportOverview_PayPeriodId = number;

export type Lib_Exports_GetPeriodExportOverview_Viewer_Id = number;

export type Lib_Exports_GetPeriodExportOverview_Viewer_Role = Shared_PersonRole;

export type Lib_Exports_GetPeriodExportOverview_Viewer = {
  id: Lib_Exports_GetPeriodExportOverview_Viewer_Id;
  role: Lib_Exports_GetPeriodExportOverview_Viewer_Role;
};

export type Lib_Exports_GetPeriodExportOverview_Clock = Shared_Clock | undefined;

export type Lib_Exports_GetPeriodExportOverview_Returns = Shared_ExportOverview;

export type Lib_Exports_GetPeriodExportOverview_Now = Date;

export type Lib_Exports_GetPeriodExportOverview_Period = Shared_PayPeriodSummary | undefined;

export type Lib_Exports_GetPeriodExportOverview_Settings = Shared_AppSettings;

export type Lib_Exports_GetPeriodExportOverview_People = Lib_Exports_ExportPersonData[];

export type Lib_Exports_GetPeriodExportOverview_Missing = Shared_ExportOverview_MissingPayrollPeople;

export type Lib_Exports_GetPeriodExportOverview_Approved = Shared_ExportOverview_ApprovedPeople;

export type Lib_Exports_GetPeriodExportOverview_Status = {
  hasOpenShift: boolean;
  openFixRequestsCount: number;
  openFlagsCount: number;
  signoff: Shared_PeriodPersonSignoff;
};

export type Lib_Exports_GetPeriodExportOverview_Bool = boolean;

export type Lib_Exports_GetPeriodExportOverview_BlockReason = string | null;

export type Lib_Exports_GetPeriodExportOverview_PresetIssues = Shared_ExportOverview_PresetIssues;

export type Lib_Exports_GetPeriodExportOverview_RevisionDiff = Shared_ExportRevisionDiff | null;

export type Lib_Exports_GetPeriodExportOverview_RecentExports = Shared_ExportRecords;

/**
 * Lib - Exports - Hour Bucket.
 *
 * @since 1.0.0
 */
export type Lib_Exports_HourBucket_Code = string | null;

export type Lib_Exports_HourBucket_Key = 'double_time' | 'holiday' | 'overtime' | 'pto' | 'regular' | 'sick';

export type Lib_Exports_HourBucket_Label = string;

export type Lib_Exports_HourBucket_Minutes = number;

export type Lib_Exports_HourBucket = {
  code: Lib_Exports_HourBucket_Code;
  key: Lib_Exports_HourBucket_Key;
  label: Lib_Exports_HourBucket_Label;
  minutes: Lib_Exports_HourBucket_Minutes;
};

/**
 * Lib - Exports - Label Export Action.
 *
 * @since 1.0.0
 */
export type Lib_Exports_LabelExportAction_Format = Shared_ExportFormat;

export type Lib_Exports_LabelExportAction_Preset = Shared_AppSettings_ExportPreset | undefined;

export type Lib_Exports_LabelExportAction_IsDraft = boolean;

export type Lib_Exports_LabelExportAction_IsFinalPay = boolean;

export type Lib_Exports_LabelExportAction_Returns = string;

export type Lib_Exports_LabelExportAction_Base = string;

/**
 * Lib - Exports - List Period Changes.
 *
 * @since 1.0.0
 */
export type Lib_Exports_ListPeriodChanges_Records = Database;

export type Lib_Exports_ListPeriodChanges_PayPeriodId = number;

export type Lib_Exports_ListPeriodChanges_TimeZone = string;

export type Lib_Exports_ListPeriodChanges_PersonId = number | undefined;

export type Lib_Exports_ListPeriodChanges_Returns = Lib_Exports_PeriodChangeRow[];

export type Lib_Exports_ListPeriodChanges_Rows = Shared_DatabaseRows;

export type Lib_Exports_ListPeriodChanges_Result = Lib_Exports_PeriodChangeRow[];

export type Lib_Exports_ListPeriodChanges_String = string;

/**
 * Lib - Exports - List Period Exports.
 *
 * @since 1.0.0
 */
export type Lib_Exports_ListPeriodExports_Records = Database;

export type Lib_Exports_ListPeriodExports_PayPeriodId = number;

export type Lib_Exports_ListPeriodExports_Returns = Shared_ExportRecords;

export type Lib_Exports_ListPeriodExports_Rows = Shared_DatabaseRows;

export type Lib_Exports_ListPeriodExports_Format = Shared_ExportFormat;

export type Lib_Exports_ListPeriodExports_Preset = Shared_AppSettings_ExportPreset | null;

/**
 * Lib - Exports - Load Period Export People.
 *
 * @since 1.0.0
 */
export type Lib_Exports_LoadPeriodExportPeople_Records = Database;

export type Lib_Exports_LoadPeriodExportPeople_Period = Shared_PayPeriodSummary;

export type Lib_Exports_LoadPeriodExportPeople_Now = Date;

export type Lib_Exports_LoadPeriodExportPeople_PersonId = number | undefined;

export type Lib_Exports_LoadPeriodExportPeople_Returns = Lib_Exports_ExportPersonData[];

export type Lib_Exports_LoadPeriodExportPeople_Rows = Shared_DatabaseRows;

export type Lib_Exports_LoadPeriodExportPeople_Result = Lib_Exports_ExportPersonData[];

export type Lib_Exports_LoadPeriodExportPeople_Person = Shared_PersonSummary;

export type Lib_Exports_LoadPeriodExportPeople_Payroll = ReturnType<typeof computePersonPeriodPayroll>;

export type Lib_Exports_LoadPeriodExportPeople_Signoff = Shared_PeriodPersonSignoff;

export type Lib_Exports_LoadPeriodExportPeople_CountRow = Shared_DatabaseRow | undefined;

export type Lib_Exports_LoadPeriodExportPeople_Bool = boolean;

/**
 * Lib - Exports - Neutralize Spreadsheet Text.
 *
 * @since 1.0.0
 */
export type Lib_Exports_NeutralizeSpreadsheetText_Value = string;

export type Lib_Exports_NeutralizeSpreadsheetText_Returns = string;

export type Lib_Exports_NeutralizeSpreadsheetText_FirstChar = string;

export type Lib_Exports_NeutralizeSpreadsheetText_Trimmed = string;

export type Lib_Exports_NeutralizeSpreadsheetText_FirstVisible = string;

/**
 * Lib - Exports - Period Change Row.
 *
 * @since 1.0.0
 */
export type Lib_Exports_PeriodChangeRow_After = string;

export type Lib_Exports_PeriodChangeRow_Before = string;

export type Lib_Exports_PeriodChangeRow_ChangedAt = string;

export type Lib_Exports_PeriodChangeRow_ChangedBy = string;

export type Lib_Exports_PeriodChangeRow_Date = string;

export type Lib_Exports_PeriodChangeRow_Field = string;

export type Lib_Exports_PeriodChangeRow_PersonName = string;

export type Lib_Exports_PeriodChangeRow_Reason = string;

export type Lib_Exports_PeriodChangeRow = {
  after: Lib_Exports_PeriodChangeRow_After;
  before: Lib_Exports_PeriodChangeRow_Before;
  changedAt: Lib_Exports_PeriodChangeRow_ChangedAt;
  changedBy: Lib_Exports_PeriodChangeRow_ChangedBy;
  date: Lib_Exports_PeriodChangeRow_Date;
  field: Lib_Exports_PeriodChangeRow_Field;
  personName: Lib_Exports_PeriodChangeRow_PersonName;
  reason: Lib_Exports_PeriodChangeRow_Reason;
};

/**
 * Lib - Exports - Revision Snapshot.
 *
 * @since 1.0.0
 */
export type Lib_Exports_RevisionWeekEntry_DisplayName = string;

export type Lib_Exports_RevisionWeekEntry_PersonId = number;

export type Lib_Exports_RevisionWeekEntry_Totals = Shared_TimesheetTotals;

export type Lib_Exports_RevisionWeekEntry_WeekEndDate = string;

export type Lib_Exports_RevisionWeekEntry_WeekStartDate = string;

export type Lib_Exports_RevisionWeekEntry = {
  displayName: Lib_Exports_RevisionWeekEntry_DisplayName;
  personId: Lib_Exports_RevisionWeekEntry_PersonId;
  totals: Lib_Exports_RevisionWeekEntry_Totals;
  weekEndDate: Lib_Exports_RevisionWeekEntry_WeekEndDate;
  weekStartDate: Lib_Exports_RevisionWeekEntry_WeekStartDate;
};

export type Lib_Exports_RevisionSnapshot_Person_DisplayName = string;

export type Lib_Exports_RevisionSnapshot_Person_PersonId = number;

export type Lib_Exports_RevisionSnapshot_Person_Week_Totals = Shared_TimesheetTotals;

export type Lib_Exports_RevisionSnapshot_Person_Week_WeekEndDate = string;

export type Lib_Exports_RevisionSnapshot_Person_Week_WeekStartDate = string;

export type Lib_Exports_RevisionSnapshot_Person_Week = {
  totals: Lib_Exports_RevisionSnapshot_Person_Week_Totals;
  weekEndDate: Lib_Exports_RevisionSnapshot_Person_Week_WeekEndDate;
  weekStartDate: Lib_Exports_RevisionSnapshot_Person_Week_WeekStartDate;
};

export type Lib_Exports_RevisionSnapshot_Person_Weeks = Lib_Exports_RevisionSnapshot_Person_Week[];

export type Lib_Exports_RevisionSnapshot_Person = {
  displayName: Lib_Exports_RevisionSnapshot_Person_DisplayName;
  personId: Lib_Exports_RevisionSnapshot_Person_PersonId;
  weeks: Lib_Exports_RevisionSnapshot_Person_Weeks;
};

export type Lib_Exports_RevisionSnapshot_People = Lib_Exports_RevisionSnapshot_Person[];

export type Lib_Exports_RevisionSnapshot = {
  people: Lib_Exports_RevisionSnapshot_People;
};

/**
 * Lib - Exports - Serialize Csv.
 *
 * @since 1.0.0
 */
export type Lib_Exports_SerializeCsv_Rows = Lib_Exports_CsvRow[];

export type Lib_Exports_SerializeCsv_Returns = string;

export type Lib_Exports_SerializeCsv_Lines = string[];

export type Lib_Exports_SerializeCsv_EncodedCells = string[];

export type Lib_Exports_SerializeCsv_RawText = string;

export type Lib_Exports_SerializeCsv_SafeText = string;

export type Lib_Exports_SerializeCsv_NeedsQuotes = boolean;

/**
 * Lib - Exports - To Excel Date Cell.
 *
 * @since 1.0.0
 */
export type Lib_Exports_ToExcelDateCell_IsoDate = string;

export type Lib_Exports_ToExcelDateCell_Returns = Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Cell;

export type Lib_Exports_ToExcelDateCell_Parts = string[];

/**
 * Lib - Exports - To Excel Delta Cell.
 *
 * @since 1.0.0
 */
export type Lib_Exports_ToExcelDeltaCell_Minutes = number;

export type Lib_Exports_ToExcelDeltaCell_Returns = Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Cell;

/**
 * Lib - Exports - To Excel Header Cell.
 *
 * @since 1.0.0
 */
export type Lib_Exports_ToExcelHeaderCell_Label = string;

export type Lib_Exports_ToExcelHeaderCell_Returns = Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Cell;

/**
 * Lib - Exports - To Excel Hours Cell.
 *
 * @since 1.0.0
 */
export type Lib_Exports_ToExcelHoursCell_Minutes = number;

export type Lib_Exports_ToExcelHoursCell_HoursFormat = Shared_AppSettings_ExportHoursFormat;

export type Lib_Exports_ToExcelHoursCell_Returns = Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Cell;

/**
 * Lib - Exports - To Excel Text Cell.
 *
 * @since 1.0.0
 */
export type Lib_Exports_ToExcelTextCell_Value = string;

export type Lib_Exports_ToExcelTextCell_Returns = Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Cell;

/**
 * Lib - Exports - Weekly Overtime Disclaimer.
 *
 * @since 1.0.0
 */
export type Lib_Exports_WeeklyOvertimeDisclaimer = string;
