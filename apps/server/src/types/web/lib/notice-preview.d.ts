/**
 * Notice Preview.
 *
 * @since 1.0.0
 */
export type Web_Lib_NoticePreview_FormatDaysPhrase_Days = number;

export type Web_Lib_NoticePreview_FormatDaysPhrase_Returns = string;

export type Web_Lib_NoticePreview_FormatEffectiveDate_Instant = Date;

export type Web_Lib_NoticePreview_FormatEffectiveDate_TimeZone = string;

export type Web_Lib_NoticePreview_FormatEffectiveDate_Returns = string;

export type Web_Lib_NoticePreview_FormatEffectiveDate_Trimmed = string;

export type Web_Lib_NoticePreview_FormatViewLogPhrase_Days = number;

export type Web_Lib_NoticePreview_FormatViewLogPhrase_Returns = string;

export type Web_Lib_NoticePreview_FormatViewLogPhrase_Years = number;

export type Web_Lib_NoticePreview_NoticeVariableValuesInput = {
  awayClockInEnabled: boolean;
  backupOption: string;
  backupRollingDays: string;
  companyName: string;
  fallbackDeviceInfo: string;
  locationRetentionDays: number;
  networkProvider: string;
  now?: Date;
  photoRetentionDays: number;
  privacyContact: string;
  recordsRetentionYears: number | null;
  refusedLogRetentionDays: number;
  requireLocation: boolean;
  requirePhoto: boolean;
  reviewExtraDays: number;
  timesheetContact: string;
  timeZone: string;
  viewLogRetentionDays: number;
};

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_Input = Web_Lib_NoticePreview_NoticeVariableValuesInput & {
  templateMarkdown: string;
};

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_Returns = string;

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_Now = Date;

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed = string;

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_RollingNumber = number | null;

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_RollingPeriod = string;

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_BackupNote = string;

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_RecordsPhrase = string;

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_ReviewHoldPeriod = string;

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = string;

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_Replacements = Record<string, string>;

export type Web_Lib_NoticePreview_RenderLiveNoticePreview_RenderedLines = string[];

export type Web_Lib_NoticePreview_ResolvedTemplateVariable = {
  token: string;
  value: string;
};

export type Web_Lib_NoticePreview_ResolveNoticeTemplateVariables_Input = Web_Lib_NoticePreview_NoticeVariableValuesInput;

export type Web_Lib_NoticePreview_ResolveNoticeTemplateVariables_Returns = Web_Lib_NoticePreview_ResolvedTemplateVariable[];

export type Web_Lib_NoticePreview_InsertTemplateVariableToken_CurrentValue = string;

export type Web_Lib_NoticePreview_InsertTemplateVariableToken_Token = string;

export type Web_Lib_NoticePreview_InsertTemplateVariableToken_SelectionStart = number | null;

export type Web_Lib_NoticePreview_InsertTemplateVariableToken_SelectionEnd = number | null;

export type Web_Lib_NoticePreview_InsertTemplateVariableToken_Index = number;

export type Web_Lib_NoticePreview_InsertTemplateVariableToken_Returns = {
  nextCursor: number;
  nextValue: string;
};

export type Web_Lib_NoticePreview_BuildNoticeReplacements_Bool = boolean;
