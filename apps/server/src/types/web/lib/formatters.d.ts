import type {
  Web_Shared_EditReasonCode,
  Web_Shared_SelectOption,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';

/**
 * Formatters.
 *
 * @since 1.0.0
 */
export type Web_Lib_Formatters_EditReasonOptions = Web_Shared_SelectOptions;

export type Web_Lib_Formatters_EntryTypeOptions = Web_Shared_SelectOptions;

export type Web_Lib_Formatters_FixRequestTypeOptions = Web_Shared_SelectOptions;

export type Web_Lib_Formatters_FormatDecimalHours_Minutes = number;

export type Web_Lib_Formatters_FormatDecimalHours_Returns = string;

export type Web_Lib_Formatters_FormatHistoryDiff_FieldName = string | null;

export type Web_Lib_Formatters_FormatHistoryDiff_OldValue = string | null;

export type Web_Lib_Formatters_FormatHistoryDiff_NewValue = string | null;

export type Web_Lib_Formatters_FormatHistoryDiff_TimeZone = string | null;

export type Web_Lib_Formatters_FormatHistoryDiff_Returns = string;

export type Web_Lib_Formatters_FormatHistoryDiff_FieldLabels = Readonly<Record<string, string>>;

export type Web_Lib_Formatters_FormatHistoryDiff_FieldLabel = string;

export type Web_Lib_Formatters_FormatHistoryDiff_FormattedValue = string;

export type Web_Lib_Formatters_FormatHistoryActorLabel_Label = string;

export type Web_Lib_Formatters_FormatHistoryActorLabel_Returns = string;

export type Web_Lib_Formatters_FormatHistoryActorLabel_Index = number;

export type Web_Lib_Formatters_FormatHistoryActorLabel_Part = string;

export type Web_Lib_Formatters_FormatHistoryValue_Value = string | null;

export type Web_Lib_Formatters_FormatHistoryValue_FieldName = string | null;

export type Web_Lib_Formatters_FormatHistoryValue_TimeZone = string | null;

export type Web_Lib_Formatters_FormatHistoryValue_Returns = string;

export type Web_Lib_Formatters_FormatHistoryValue_IsIsoTimestamp = boolean;

export type Web_Lib_Formatters_FormatHistoryValue_Trimmed = string;

export type Web_Lib_Formatters_FormatHistoryValue_Parsed = unknown;

export type Web_Lib_Formatters_FormatHistoryValue_Cleaned = string;

export type Web_Lib_Formatters_FormatHistoryValue_MimeLabels = Readonly<Record<string, string>>;

export type Web_Lib_Formatters_FormatHistoryValue_MaybeLabel = string | undefined;

export type Web_Lib_Formatters_FormatHistoryValue_Index = number;

export type Web_Lib_Formatters_FormatHistoryValue_Bool = boolean;

export type Web_Lib_Formatters_FormatHistorySummary_Summary = string;

export type Web_Lib_Formatters_FormatHistorySummary_Returns = string;

export type Web_Lib_Formatters_FormatHistorySummary_SettingLabels = Readonly<Record<string, string>>;

export type Web_Lib_Formatters_FormatHistorySummary_Key = string;

export type Web_Lib_Formatters_FormatHistorySummary_Label = string;

export type Web_Lib_Formatters_FormatIsoDateToken_IsoDate = string;

export type Web_Lib_Formatters_FormatIsoDateToken_Returns = string;

export type Web_Lib_Formatters_LabelHistoryAction_Action = string;

export type Web_Lib_Formatters_LabelHistoryAction_Returns = string;

export type Web_Lib_Formatters_LabelHistoryAction_Map = Readonly<Record<string, string>>;

export type Web_Lib_Formatters_LabelHistoryAction_Spaced = string;

export type Web_Lib_Formatters_FormatDateTimeInZone_Iso = string;

export type Web_Lib_Formatters_FormatDateTimeInZone_TimeZone = string | null;

export type Web_Lib_Formatters_FormatDateTimeInZone_Returns = string;

export type Web_Lib_Formatters_FormatDateTimeInZone_Date = Date;

export type Web_Lib_Formatters_FormatLocalTime24_Iso = string;

export type Web_Lib_Formatters_FormatLocalTime24_TimeZone = string | null;

export type Web_Lib_Formatters_FormatLocalTime24_Returns = string;

export type Web_Lib_Formatters_FormatLocalTime24_Parts = Intl.DateTimeFormatPart[];

export type Web_Lib_Formatters_FormatLocalTime24_Hour = string;

export type Web_Lib_Formatters_FormatLocalTime24_Minute = string;

export type Web_Lib_Formatters_FormatWorkDateLabel_IsoDate = string;

export type Web_Lib_Formatters_FormatWorkDateLabel_Returns = string;

export type Web_Lib_Formatters_FormatWorkDateLabel_Parts = string[];

export type Web_Lib_Formatters_FormatWorkDateLabel_UtcDate = Date;

export type Web_Lib_Formatters_LabelEntryType_Type = string;

export type Web_Lib_Formatters_LabelEntryType_Returns = string;

export type Web_Lib_Formatters_LabelFlagKind_Kind = string;

export type Web_Lib_Formatters_LabelFlagKind_Returns = string;

export type Web_Lib_Formatters_LabelLocationResult_Result = string;

export type Web_Lib_Formatters_LabelLocationResult_Returns = string;

export type Web_Lib_Formatters_LabelReasonCode_Code = Web_Shared_EditReasonCode | string | null;

export type Web_Lib_Formatters_LabelReasonCode_Found = Web_Shared_SelectOption | undefined;

export type Web_Lib_Formatters_LabelReasonCode_Returns = string;

export type Web_Lib_Formatters_LabelRefusalReason_Reason = string;

export type Web_Lib_Formatters_LabelRefusalReason_Returns = string;

export type Web_Lib_Formatters_PayPeriodTypeOptions = Web_Shared_SelectOptions;

export type Web_Lib_Formatters_RoundingOptions = Web_Shared_SelectOptions;

export type Web_Lib_Formatters_WeekdayOptions = Web_Shared_SelectOptions;

export type Web_Lib_Formatters_WorkweekHourOptions = Web_Shared_SelectOptions;

export type Web_Lib_Formatters_FormatSignedMinutes_Minutes = number;

export type Web_Lib_Formatters_FormatSignedMinutes_Returns = string;

export type Web_Lib_Formatters_FormatTimeWithZone_Iso = string;

export type Web_Lib_Formatters_FormatTimeWithZone_TimeZone = string | null;

export type Web_Lib_Formatters_FormatTimeWithZone_ShowZoneAbbr = boolean | undefined;

export type Web_Lib_Formatters_FormatTimeWithZone_ZoneAbbr = string | null | undefined;

export type Web_Lib_Formatters_FormatTimeWithZone_Returns = string;

export type Web_Lib_Formatters_FormatTimeWithZone_Base = string;

export type Web_Lib_Formatters_LabelPeriodState_State = 'locked' | 'open';

export type Web_Lib_Formatters_LabelPeriodState_Revision = number;

export type Web_Lib_Formatters_LabelPeriodState_Returns = string;

export type Web_Lib_Formatters_LabelWeekday_Day = number;

export type Web_Lib_Formatters_LabelWeekday_Returns = string;

export type Web_Lib_Formatters_LabelWeekday_Found = Web_Shared_SelectOption | undefined;

export type Web_Lib_Formatters_LabelWorkweekHour_Hour = number;

export type Web_Lib_Formatters_LabelWorkweekHour_Returns = string;

export type Web_Lib_Formatters_LabelWorkweekHour_Found = Web_Shared_SelectOption | undefined;

export type Web_Lib_Formatters_FormatSignedDecimalHours_Minutes = number;

export type Web_Lib_Formatters_FormatSignedDecimalHours_Returns = string;

export type Web_Lib_Formatters_FormatSignedDecimalHours_AbsHours = string;

export type Web_Lib_Formatters_LabelExportFormat_Format = string;

export type Web_Lib_Formatters_LabelExportFormat_Preset = string | null;

export type Web_Lib_Formatters_LabelExportFormat_IsDraft = boolean;

export type Web_Lib_Formatters_LabelExportFormat_Returns = string;
