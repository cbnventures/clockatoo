/**
 * Shared - Access Link Issued.
 *
 * @since 1.0.0
 */
export type Shared_AccessLinkIssued_ExpiresAt = string;

export type Shared_AccessLinkIssued_Token = string;

export type Shared_AccessLinkIssued = {
  expiresAt: Shared_AccessLinkIssued_ExpiresAt;
  token: Shared_AccessLinkIssued_Token;
};

/**
 * Shared - Actor Context.
 *
 * @since 1.0.0
 */
export type Shared_ActorContext_ActorId = number;

export type Shared_ActorContext_ActorLabel = string;

export type Shared_ActorContext_Clock = Shared_Clock | undefined;

export type Shared_ActorContext = {
  actorId: Shared_ActorContext_ActorId;
  actorLabel: Shared_ActorContext_ActorLabel;
  clock?: Shared_ActorContext_Clock;
};

/**
 * Shared - Address Change Banner.
 *
 * @since 1.0.0
 */
export type Shared_AddressChangeBanner_DistinctDevices = number;

export type Shared_AddressChangeBanner_RefusedCount = number;

export type Shared_AddressChangeBanner_SuggestedAddress = string;

export type Shared_AddressChangeBanner_SuggestedCidr = string;

export type Shared_AddressChangeBanner = {
  distinctDevices: Shared_AddressChangeBanner_DistinctDevices;
  refusedCount: Shared_AddressChangeBanner_RefusedCount;
  suggestedAddress: Shared_AddressChangeBanner_SuggestedAddress;
  suggestedCidr: Shared_AddressChangeBanner_SuggestedCidr;
};

/**
 * Shared - App Settings.
 *
 * @since 1.0.0
 */
export type Shared_AppSettings_AwayClockInEnabled = boolean;

export type Shared_AppSettings_BlockedCaptureAction = 'accept_and_flag' | 'refuse';

export type Shared_AppSettings_CompanyName = string | null;

export type Shared_AppSettings_DoubleTapGuardSeconds = number;

export type Shared_AppSettings_EmployeeConfirmationRequired = boolean;

export type Shared_AppSettings_ExportAdpCompanyCode = string | null;

export type Shared_AppSettings_ExportAdpPayFrequency = 'B' | 'M' | 'Q' | 'S' | 'W' | null;

export type Shared_AppSettings_ExportAdpRateCode = string | null;

export type Shared_AppSettings_ExportCodeDoubleTime = string | null;

export type Shared_AppSettings_ExportCodeHoliday = string | null;

export type Shared_AppSettings_ExportCodeOvertime = string | null;

export type Shared_AppSettings_ExportCodePto = string | null;

export type Shared_AppSettings_ExportCodeRegular = string | null;

export type Shared_AppSettings_ExportCodeSick = string | null;

export type Shared_AppSettings_ExportCsvDateFormat = 'MM/DD/YYYY' | 'YYYY-MM-DD';

export type Shared_AppSettings_ExportHoursFormat = 'decimal' | 'hours_minutes';

export type Shared_AppSettings_ExportPaychexClientId = string | null;

export type Shared_AppSettings_ExportPdfSignatureLines = boolean;

export type Shared_AppSettings_ExportPreset = 'adp_run' | 'paychex_flex' | 'quickbooks_payroll';

export type Shared_AppSettings_ExportPresets = Shared_AppSettings_ExportPreset[];

export type Shared_AppSettings_FailedCaptureAction = 'accept_and_flag' | 'refuse';

export type Shared_AppSettings_FlagLocationUnclearEnabled = boolean;

export type Shared_AppSettings_FlagLongShiftEnabled = boolean;

export type Shared_AppSettings_FlagNoLocationEnabled = boolean;

export type Shared_AppSettings_FlagNoPhotoEnabled = boolean;

export type Shared_AppSettings_FlagOutsideAreaEnabled = boolean;

export type Shared_AppSettings_FlagShortShiftEnabled = boolean;

export type Shared_AppSettings_LocationRetentionDays = number;

export type Shared_AppSettings_LocationUnclearAccuracyM = number;

export type Shared_AppSettings_MealDeductionEnabled = boolean;

export type Shared_AppSettings_MealDeductionMinutes = number;

export type Shared_AppSettings_MealDeductionThresholdHours = number;

export type Shared_AppSettings_MissingClockOutHours = number;

export type Shared_AppSettings_NearOvertimeHours = number;

export type Shared_AppSettings_NoticeAckRequired = boolean;

export type Shared_AppSettings_NoticeBackupOption = 'A' | 'B' | null;

export type Shared_AppSettings_NoticeBackupRollingDays = number | null;

export type Shared_AppSettings_NoticeFallbackDeviceInfo = string | null;

export type Shared_AppSettings_NoticeNetworkProvider = string | null;

export type Shared_AppSettings_NoticeTemplateMarkdown = string | null;

export type Shared_AppSettings_OfficeQrMode = 'rotating' | 'static';

export type Shared_AppSettings_OutsideAreaAction = 'accept_and_flag' | 'refuse';

export type Shared_AppSettings_PaidShortBreakMinutes = number;

export type Shared_AppSettings_PayPeriodAnchorDate = string | null;

export type Shared_AppSettings_PayPeriodType = 'biweekly' | 'monthly' | 'semimonthly' | 'weekly';

export type Shared_AppSettings_PhoneSessionDays = number;

export type Shared_AppSettings_PhotoRetentionDays = number;

export type Shared_AppSettings_PrivacyContact = string | null;

export type Shared_AppSettings_TimesheetContact = string | null;

export type Shared_AppSettings_RecordsRetentionYears = number | null;

export type Shared_AppSettings_RefusedLogRetentionDays = number;

export type Shared_AppSettings_RequireLocation = boolean;

export type Shared_AppSettings_RequirePhoto = boolean;

export type Shared_AppSettings_ReviewExtraDays = number;

export type Shared_AppSettings_RoundingMinutes = 0 | 5 | 6 | 15;

export type Shared_AppSettings_SharedOfficeDevicesEnabled = boolean;

export type Shared_AppSettings_ShortMealBreakUpperMinutes = number;

export type Shared_AppSettings_ShortShiftMinutes = number;

export type Shared_AppSettings_StaffIdleTimeoutMinutes = number;

export type Shared_AppSettings_TimeZone = string | null;

export type Shared_AppSettings_ViewLogRetentionDays = number;

export type Shared_AppSettings_WeeklyOvertimeHours = number;

export type Shared_AppSettings_WorkweekStartDay = number;

export type Shared_AppSettings_WorkweekStartHour = number;

export type Shared_AppSettings = {
  public_base_url: string | null;
  away_clock_in_enabled: Shared_AppSettings_AwayClockInEnabled;
  blocked_capture_action: Shared_AppSettings_BlockedCaptureAction;
  company_name: Shared_AppSettings_CompanyName;
  double_tap_guard_seconds: Shared_AppSettings_DoubleTapGuardSeconds;
  employee_confirmation_required: Shared_AppSettings_EmployeeConfirmationRequired;
  export_adp_company_code: Shared_AppSettings_ExportAdpCompanyCode;
  export_adp_pay_frequency: Shared_AppSettings_ExportAdpPayFrequency;
  export_adp_rate_code: Shared_AppSettings_ExportAdpRateCode;
  export_code_double_time: Shared_AppSettings_ExportCodeDoubleTime;
  export_code_holiday: Shared_AppSettings_ExportCodeHoliday;
  export_code_overtime: Shared_AppSettings_ExportCodeOvertime;
  export_code_pto: Shared_AppSettings_ExportCodePto;
  export_code_regular: Shared_AppSettings_ExportCodeRegular;
  export_code_sick: Shared_AppSettings_ExportCodeSick;
  export_csv_date_format: Shared_AppSettings_ExportCsvDateFormat;
  export_hours_format: Shared_AppSettings_ExportHoursFormat;
  export_paychex_client_id: Shared_AppSettings_ExportPaychexClientId;
  export_pdf_signature_lines: Shared_AppSettings_ExportPdfSignatureLines;
  export_presets: Shared_AppSettings_ExportPresets;
  failed_capture_action: Shared_AppSettings_FailedCaptureAction;
  flag_location_unclear_enabled: Shared_AppSettings_FlagLocationUnclearEnabled;
  flag_long_shift_enabled: Shared_AppSettings_FlagLongShiftEnabled;
  flag_no_location_enabled: Shared_AppSettings_FlagNoLocationEnabled;
  flag_no_photo_enabled: Shared_AppSettings_FlagNoPhotoEnabled;
  flag_outside_area_enabled: Shared_AppSettings_FlagOutsideAreaEnabled;
  flag_short_shift_enabled: Shared_AppSettings_FlagShortShiftEnabled;
  location_retention_days: Shared_AppSettings_LocationRetentionDays;
  location_unclear_accuracy_m: Shared_AppSettings_LocationUnclearAccuracyM;
  meal_deduction_enabled: Shared_AppSettings_MealDeductionEnabled;
  meal_deduction_minutes: Shared_AppSettings_MealDeductionMinutes;
  meal_deduction_threshold_hours: Shared_AppSettings_MealDeductionThresholdHours;
  missing_clock_out_hours: Shared_AppSettings_MissingClockOutHours;
  near_overtime_hours: Shared_AppSettings_NearOvertimeHours;
  notice_ack_required: Shared_AppSettings_NoticeAckRequired;
  notice_backup_option: Shared_AppSettings_NoticeBackupOption;
  notice_backup_rolling_days: Shared_AppSettings_NoticeBackupRollingDays;
  notice_fallback_device_info: Shared_AppSettings_NoticeFallbackDeviceInfo;
  notice_network_provider: Shared_AppSettings_NoticeNetworkProvider;
  notice_template_markdown: Shared_AppSettings_NoticeTemplateMarkdown;
  office_qr_mode: Shared_AppSettings_OfficeQrMode;
  outside_area_action: Shared_AppSettings_OutsideAreaAction;
  paid_short_break_minutes: Shared_AppSettings_PaidShortBreakMinutes;
  pay_period_anchor_date: Shared_AppSettings_PayPeriodAnchorDate;
  pay_period_type: Shared_AppSettings_PayPeriodType;
  phone_session_days: Shared_AppSettings_PhoneSessionDays;
  photo_retention_days: Shared_AppSettings_PhotoRetentionDays;
  privacy_contact: Shared_AppSettings_PrivacyContact;
  records_retention_years: Shared_AppSettings_RecordsRetentionYears;
  refused_log_retention_days: Shared_AppSettings_RefusedLogRetentionDays;
  require_location: Shared_AppSettings_RequireLocation;
  require_photo: Shared_AppSettings_RequirePhoto;
  review_extra_days: Shared_AppSettings_ReviewExtraDays;
  rounding_minutes: Shared_AppSettings_RoundingMinutes;
  shared_office_devices_enabled: Shared_AppSettings_SharedOfficeDevicesEnabled;
  short_meal_break_upper_minutes: Shared_AppSettings_ShortMealBreakUpperMinutes;
  short_shift_minutes: Shared_AppSettings_ShortShiftMinutes;
  staff_idle_timeout_minutes: Shared_AppSettings_StaffIdleTimeoutMinutes;
  time_zone: Shared_AppSettings_TimeZone;
  timesheet_contact: Shared_AppSettings_TimesheetContact;
  view_log_retention_days: Shared_AppSettings_ViewLogRetentionDays;
  weekly_overtime_hours: Shared_AppSettings_WeeklyOvertimeHours;
  workweek_start_day: Shared_AppSettings_WorkweekStartDay;
  workweek_start_hour: Shared_AppSettings_WorkweekStartHour;
};

/**
 * Shared - Authenticated Device.
 *
 * @since 1.0.0
 */
export type Shared_AuthenticatedDevice_DeviceId = number;

export type Shared_AuthenticatedDevice_ExpiresAt = string;

export type Shared_AuthenticatedDevice_Label = string;

export type Shared_AuthenticatedDevice_Person = Shared_PersonSummary;

export type Shared_AuthenticatedDevice = {
  deviceId: Shared_AuthenticatedDevice_DeviceId;
  expiresAt: Shared_AuthenticatedDevice_ExpiresAt;
  label: Shared_AuthenticatedDevice_Label;
  person: Shared_AuthenticatedDevice_Person;
};

export type Shared_UserRole = 'admin' | 'manager';

export type Shared_UserStatus = 'active' | 'archived';

export type Shared_UserSummary = {
  createdAt: string;
  displayName: string;
  hasPassword: boolean;
  id: number;
  lastSignInAt: string | null;
  role: Shared_UserRole;
  signInName: string;
  status: Shared_UserStatus;
  username: string;
};

/**
 * Shared - Authenticated Staff.
 *
 * @since 1.0.0
 */
export type Shared_AuthenticatedStaff_Person = Shared_UserSummary;

export type Shared_AuthenticatedStaff_SessionId = number;

export type Shared_AuthenticatedStaff = {
  person: Shared_AuthenticatedStaff_Person;
  sessionId: Shared_AuthenticatedStaff_SessionId;
  user: Shared_UserSummary;
};

/**
 * Shared - Bind Address.
 *
 * @since 1.0.0
 */
export type Shared_BindAddress = '0.0.0.0' | '127.0.0.1';

/**
 * Shared - Cidr Result.
 *
 * @since 1.0.0
 */
export type Shared_CidrResultInvalid_Reason = 'invalid' | 'too_broad';

export type Shared_CidrResultInvalid_Valid = false;

export type Shared_CidrResultInvalid = {
  reason: Shared_CidrResultInvalid_Reason;
  valid: Shared_CidrResultInvalid_Valid;
};

export type Shared_CidrResultValid_Cidr = string;

export type Shared_CidrResultValid_Valid = true;

export type Shared_CidrResultValid = {
  cidr: Shared_CidrResultValid_Cidr;
  valid: Shared_CidrResultValid_Valid;
};

export type Shared_CidrResult = Shared_CidrResultInvalid | Shared_CidrResultValid;

/**
 * Shared - Cli Command Result.
 *
 * @since 1.0.0
 */
export type Shared_CliCommandResult_ExitCode = number;

export type Shared_CliCommandResult_Output = string;

export type Shared_CliCommandResult = {
  exitCode: Shared_CliCommandResult_ExitCode;
  output: Shared_CliCommandResult_Output;
};

/**
 * Shared - Client Address Mode.
 *
 * @since 1.0.0
 */
export type Shared_ClientAddressMode = 'direct' | 'trusted_proxy' | 'tunnel';

/**
 * Shared - Client Ip Header.
 *
 * @since 1.0.0
 */
export type Shared_ClientIpHeader = 'cf-connecting-ip' | 'x-forwarded-for';

/**
 * Shared - Clock.
 *
 * @since 1.0.0
 */
export type Shared_Clock_Now = () => Date;

export type Shared_Clock = {
  now: Shared_Clock_Now;
};

/**
 * Shared - Exemption Reason.
 *
 * @since 1.0.0
 */
export type Shared_ExemptionReason = 'accommodation' | 'device_limitation' | 'other';

/**
 * Shared - Fake Clock.
 *
 * @since 1.0.0
 */
export type Shared_FakeClock_AdvanceMilliseconds_Milliseconds = number;

export type Shared_FakeClock_AdvanceMilliseconds = (milliseconds: Shared_FakeClock_AdvanceMilliseconds_Milliseconds) => void;

export type Shared_FakeClock_Set_Instant = Date | string;

export type Shared_FakeClock_Set = (instant: Shared_FakeClock_Set_Instant) => void;

export type Shared_FakeClock = Shared_Clock & {
  advanceMilliseconds: Shared_FakeClock_AdvanceMilliseconds;
  set: Shared_FakeClock_Set;
};

/**
 * Shared - Shared Address Warning.
 *
 * @since 1.0.0
 */
export type Shared_SharedAddressWarning_Address = string;

export type Shared_SharedAddressWarning_DistinctClients = number;

export type Shared_SharedAddressWarning_RequestCount = number;

export type Shared_SharedAddressWarning_Shared = true;

export type Shared_SharedAddressWarning = {
  address: Shared_SharedAddressWarning_Address;
  distinctClients: Shared_SharedAddressWarning_DistinctClients;
  requestCount: Shared_SharedAddressWarning_RequestCount;
  shared: Shared_SharedAddressWarning_Shared;
};

/**
 * Shared - Clock Status.
 *
 * @since 1.0.0
 */
export type Shared_ClockStatus_ClockedInSince = string | null;

export type Shared_ClockStatus_LocationExempt = boolean;

export type Shared_ClockStatus_MatchedNetwork = Shared_MatchedOfficeNetwork | null;

export type Shared_ClockStatus_MinutesToday = number;

export type Shared_ClockStatus_NextKind = 'in' | 'out';

export type Shared_ClockStatus_OnOfficeNetwork = boolean;

export type Shared_ClockStatus_PendingNotice_BodyMarkdown = string;

export type Shared_ClockStatus_PendingNotice_PublishedAt = string;

export type Shared_ClockStatus_PendingNotice_Version = string;

export type Shared_ClockStatus_PendingNotice = {
  bodyMarkdown: Shared_ClockStatus_PendingNotice_BodyMarkdown;
  publishedAt: Shared_ClockStatus_PendingNotice_PublishedAt;
  version: Shared_ClockStatus_PendingNotice_Version;
} | null;

export type Shared_ClockStatus_PhotoExempt = boolean;

export type Shared_ClockStatus_Ready = boolean;

export type Shared_ClockStatus_RequireLocation = boolean;

export type Shared_ClockStatus_RequirePhoto = boolean;

export type Shared_ClockStatus_ShowMissedMealBreakCheckbox = boolean;

export type Shared_ClockStatus_YesterdayOpenShift_EntryId = number;

export type Shared_ClockStatus_YesterdayOpenShift_Message = string;

export type Shared_ClockStatus_YesterdayOpenShift_StartAt = string;

export type Shared_ClockStatus_YesterdayOpenShift_WorkDate = string;

export type Shared_ClockStatus_YesterdayOpenShift = {
  entryId: Shared_ClockStatus_YesterdayOpenShift_EntryId;
  message: Shared_ClockStatus_YesterdayOpenShift_Message;
  startAt: Shared_ClockStatus_YesterdayOpenShift_StartAt;
  workDate: Shared_ClockStatus_YesterdayOpenShift_WorkDate;
} | null;

export type Shared_ClockStatus = {
  clockedInSince: Shared_ClockStatus_ClockedInSince;
  locationExempt: Shared_ClockStatus_LocationExempt;
  minutesToday: Shared_ClockStatus_MinutesToday;
  nextKind: Shared_ClockStatus_NextKind;
  pendingNotice: Shared_ClockStatus_PendingNotice;
  photoExempt: Shared_ClockStatus_PhotoExempt;
  ready: Shared_ClockStatus_Ready;
  requireLocation: Shared_ClockStatus_RequireLocation;
  requirePhoto: Shared_ClockStatus_RequirePhoto;
  showMissedMealBreakCheckbox: Shared_ClockStatus_ShowMissedMealBreakCheckbox;
  yesterdayOpenShift: Shared_ClockStatus_YesterdayOpenShift;
};

/**
 * Shared - Database Column Value.
 *
 * @since 1.0.0
 */
export type Shared_DatabaseColumnValue = bigint | number | string | Uint8Array | null;

/**
 * Shared - Database Input Value.
 *
 * @since 1.0.0
 */
export type Shared_DatabaseInputValue = bigint | number | string | Uint8Array | null;

/**
 * Shared - Database Options.
 *
 * @since 1.0.0
 */
export type Shared_DatabaseOptions_SecureDelete = boolean | undefined;

export type Shared_DatabaseOptions = {
  secureDelete?: Shared_DatabaseOptions_SecureDelete;
};

/**
 * Shared - Database Row.
 *
 * @since 1.0.0
 */
export type Shared_DatabaseRow_Value = Shared_DatabaseColumnValue;

export type Shared_DatabaseRow = Record<string, Shared_DatabaseRow_Value>;

export type Shared_DatabaseRows = Shared_DatabaseRow[];

/**
 * Shared - History Actor Type.
 *
 * @since 1.0.0
 */
export type Shared_HistoryActorType = 'person' | 'system' | 'user';

/**
 * Shared - History Entry.
 *
 * @since 1.0.0
 */
export type Shared_HistoryEntry_Action = string;

export type Shared_HistoryEntry_ActorId = number | undefined;

export type Shared_HistoryEntry_ActorLabel = string;

export type Shared_HistoryEntry_ActorType = Shared_HistoryActorType;

export type Shared_HistoryEntry_CorrelationId = string | undefined;

export type Shared_HistoryEntry_EntityId = string | undefined;

export type Shared_HistoryEntry_EntityType = string;

export type Shared_HistoryEntry_FieldName = string | undefined;

export type Shared_HistoryEntry_MetadataJson = string | undefined;

export type Shared_HistoryEntry_NewValue = string | undefined;

export type Shared_HistoryEntry_OccurredAt = string;

export type Shared_HistoryEntry_OldValue = string | undefined;

export type Shared_HistoryEntry_Origin = string | undefined;

export type Shared_HistoryEntry_ReasonCode = string | undefined;

export type Shared_HistoryEntry_ReasonNote = string | undefined;

export type Shared_HistoryEntry_Summary = string;

export type Shared_HistoryEntry = {
  action: Shared_HistoryEntry_Action;
  actorId?: Shared_HistoryEntry_ActorId;
  actorLabel: Shared_HistoryEntry_ActorLabel;
  actorType: Shared_HistoryEntry_ActorType;
  correlationId?: Shared_HistoryEntry_CorrelationId;
  entityId?: Shared_HistoryEntry_EntityId;
  entityType: Shared_HistoryEntry_EntityType;
  fieldName?: Shared_HistoryEntry_FieldName;
  metadataJson?: Shared_HistoryEntry_MetadataJson;
  newValue?: Shared_HistoryEntry_NewValue;
  occurredAt: Shared_HistoryEntry_OccurredAt;
  oldValue?: Shared_HistoryEntry_OldValue;
  origin?: Shared_HistoryEntry_Origin;
  reasonCode?: Shared_HistoryEntry_ReasonCode;
  reasonNote?: Shared_HistoryEntry_ReasonNote;
  summary: Shared_HistoryEntry_Summary;
};

/**
 * Shared - History Verification.
 *
 * @since 1.0.0
 */
export type Shared_HistoryVerification_BrokenId = number | undefined;

export type Shared_HistoryVerification_CheckedCount = number;

export type Shared_HistoryVerification_Reason = string | undefined;

export type Shared_HistoryVerification_Valid = boolean;

export type Shared_HistoryVerification = {
  brokenId?: Shared_HistoryVerification_BrokenId;
  checkedCount: Shared_HistoryVerification_CheckedCount;
  reason?: Shared_HistoryVerification_Reason;
  valid: Shared_HistoryVerification_Valid;
};

/**
 * Shared - Ip Family.
 *
 * @since 1.0.0
 */
export type Shared_IpFamily = 4 | 6;

/**
 * Shared - Jpeg Layout.
 *
 * @since 1.0.0
 */
export type Shared_JpegLayout_Baseline = boolean;

export type Shared_JpegLayout_Height = number;

export type Shared_JpegLayout_ScanOffset = number;

export type Shared_JpegLayout_Scans = number;

export type Shared_JpegLayout_Width = number;

export type Shared_JpegLayout = {
  baseline: Shared_JpegLayout_Baseline;
  height: Shared_JpegLayout_Height;
  scanOffset: Shared_JpegLayout_ScanOffset;
  scans: Shared_JpegLayout_Scans;
  width: Shared_JpegLayout_Width;
};

/**
 * Shared - Matched Office Network.
 *
 * @since 1.0.0
 */
export type Shared_MatchedOfficeNetwork_Cidr = string;

export type Shared_MatchedOfficeNetwork_NetworkId = number;

export type Shared_MatchedOfficeNetwork_NetworkName = string;

export type Shared_MatchedOfficeNetwork_OfficeId = number;

export type Shared_MatchedOfficeNetwork_OfficeName = string;

export type Shared_MatchedOfficeNetwork = {
  cidr: Shared_MatchedOfficeNetwork_Cidr;
  networkId: Shared_MatchedOfficeNetwork_NetworkId;
  networkName: Shared_MatchedOfficeNetwork_NetworkName;
  officeId: Shared_MatchedOfficeNetwork_OfficeId;
  officeName: Shared_MatchedOfficeNetwork_OfficeName;
};

/**
 * Shared - Notice Acknowledgment.
 *
 * @since 1.0.0
 */
export type Shared_NoticeAcknowledgment_AcknowledgedAt = string;

export type Shared_NoticeAcknowledgment_DeviceId = number | null;

export type Shared_NoticeAcknowledgment_PersonId = number;

export type Shared_NoticeAcknowledgment_Version = string;

export type Shared_NoticeAcknowledgment = {
  acknowledgedAt: Shared_NoticeAcknowledgment_AcknowledgedAt;
  deviceId: Shared_NoticeAcknowledgment_DeviceId;
  personId: Shared_NoticeAcknowledgment_PersonId;
  version: Shared_NoticeAcknowledgment_Version;
};

/**
 * Shared - Notice Acknowledgment Status.
 *
 * @since 1.0.0
 */
export type Shared_NoticeAcknowledgmentStatus_AcknowledgedAt = string | null;

export type Shared_NoticeAcknowledgmentStatus_AcknowledgedVersion = string | null;

export type Shared_NoticeAcknowledgmentStatus_Current = boolean;

export type Shared_NoticeAcknowledgmentStatus_DisplayName = string;

export type Shared_NoticeAcknowledgmentStatus_PersonId = number;

export type Shared_NoticeAcknowledgmentStatus_Role = Shared_PersonRole;

export type Shared_NoticeAcknowledgmentStatus = {
  acknowledgedAt: Shared_NoticeAcknowledgmentStatus_AcknowledgedAt;
  acknowledgedVersion: Shared_NoticeAcknowledgmentStatus_AcknowledgedVersion;
  current: Shared_NoticeAcknowledgmentStatus_Current;
  displayName: Shared_NoticeAcknowledgmentStatus_DisplayName;
  personId: Shared_NoticeAcknowledgmentStatus_PersonId;
  role: Shared_NoticeAcknowledgmentStatus_Role;
};

export type Shared_NoticeAcknowledgmentStatuses = Shared_NoticeAcknowledgmentStatus[];

/**
 * Shared - Notice Preview.
 *
 * @since 1.0.0
 */
export type Shared_NoticePreview_AdminBanner = string;

export type Shared_NoticePreview_BodyMarkdown = string;

export type Shared_NoticePreview_CanPublish = boolean;

export type Shared_NoticePreview_MissingField = string;

export type Shared_NoticePreview_MissingFields = Shared_NoticePreview_MissingField[];

export type Shared_NoticePreview_NextVersion = string;

export type Shared_NoticePreview_TemplateVariables = string[];

export type Shared_NoticePreview = {
  adminBanner: Shared_NoticePreview_AdminBanner;
  bodyMarkdown: Shared_NoticePreview_BodyMarkdown;
  canPublish: Shared_NoticePreview_CanPublish;
  missingFields: Shared_NoticePreview_MissingFields;
  nextVersion: Shared_NoticePreview_NextVersion;
  templateVariables: Shared_NoticePreview_TemplateVariables;
};

/**
 * Shared - Notice Version.
 *
 * @since 1.0.0
 */
export type Shared_NoticeVersion_BodyMarkdown = string;

export type Shared_NoticeVersion_PublishedAt = string;

export type Shared_NoticeVersion_PublishedBy = number;

export type Shared_NoticeVersion_Version = string;

export type Shared_NoticeVersion = {
  bodyMarkdown: Shared_NoticeVersion_BodyMarkdown;
  publishedAt: Shared_NoticeVersion_PublishedAt;
  publishedBy: Shared_NoticeVersion_PublishedBy;
  version: Shared_NoticeVersion_Version;
};

export type Shared_NoticeVersions = Shared_NoticeVersion[];

/**
 * Shared - Office Network.
 *
 * @since 1.0.0
 */
export type Shared_OfficeNetwork_Cidr = string;

export type Shared_OfficeNetwork_Id = number;

export type Shared_OfficeNetwork_Name = string;

export type Shared_OfficeNetwork_OfficeId = number;

export type Shared_OfficeNetwork_Status = 'active' | 'archived';

export type Shared_OfficeNetwork = {
  cidr: Shared_OfficeNetwork_Cidr;
  id: Shared_OfficeNetwork_Id;
  name: Shared_OfficeNetwork_Name;
  officeId: Shared_OfficeNetwork_OfficeId;
  status: Shared_OfficeNetwork_Status;
};

export type Shared_OfficeNetworks = Shared_OfficeNetwork[];

/**
 * Shared - Office Overview.
 *
 * @since 1.0.0
 */
export type Shared_OfficeOverview_Networks = Shared_OfficeNetworks;

export type Shared_OfficeOverview_Office = Shared_OfficeRecord;

export type Shared_OfficeOverview = {
  office: Shared_OfficeOverview_Office;
};

/**
 * Shared - Office Record.
 *
 * @since 1.0.0
 */
export type Shared_GeoPoint = {
  latitude: number;
  longitude: number;
};

export type Shared_OfficeGeofenceMode = 'circle' | 'polygon';

export type Shared_OfficeRecord_GeofenceMode = Shared_OfficeGeofenceMode;

export type Shared_OfficeRecord_GeofencePolygon = Shared_GeoPoint[] | null;

export type Shared_OfficeRecord_Id = number;

export type Shared_OfficeRecord_Latitude = number | null;

export type Shared_OfficeRecord_Longitude = number | null;

export type Shared_OfficeRecord_Name = string;

export type Shared_OfficeRecord_RadiusM = number;

export type Shared_OfficeRecord_Status = 'active' | 'archived';

export type Shared_OfficeRecord = {
  geofenceMode: Shared_OfficeRecord_GeofenceMode;
  geofencePolygon: Shared_OfficeRecord_GeofencePolygon;
  id: Shared_OfficeRecord_Id;
  latitude: Shared_OfficeRecord_Latitude;
  longitude: Shared_OfficeRecord_Longitude;
  name: Shared_OfficeRecord_Name;
  radiusM: Shared_OfficeRecord_RadiusM;
  status: Shared_OfficeRecord_Status;
};

/**
 * Shared - Person Device.
 *
 * @since 1.0.0
 */
export type Shared_PersonDevice_ExpiresAt = string;

export type Shared_PersonDevice_Id = number;

export type Shared_PersonDevice_Label = string;

export type Shared_PersonDevice_LastSeenAt = string;

export type Shared_PersonDevice_SignedInAt = string;

export type Shared_PersonDevice = {
  expiresAt: Shared_PersonDevice_ExpiresAt;
  id: Shared_PersonDevice_Id;
  label: Shared_PersonDevice_Label;
  lastSeenAt: Shared_PersonDevice_LastSeenAt;
  signedInAt: Shared_PersonDevice_SignedInAt;
};

export type Shared_PersonDevices = Shared_PersonDevice[];

/**
 * Shared - Person Role.
 *
 * @since 1.0.0
 */
export type Shared_PersonRole = 'admin' | 'employee' | 'manager';

/**
 * Shared - Person Status.
 *
 * @since 1.0.0
 */
export type Shared_PersonStatus = 'active' | 'archived';

export type Shared_PersonGeofenceOverride = 'anywhere' | 'custom' | 'office';

/**
 * Shared - Person Summary.
 *
 * @since 1.0.0
 */
export type Shared_PersonSummary_CheckinName = string;

export type Shared_PersonSummary_DisplayName = string;

export type Shared_PersonSummary_FirstName = string;

export type Shared_PersonSummary_GeofenceLatitude = number | null;

export type Shared_PersonSummary_GeofenceLongitude = number | null;

export type Shared_PersonSummary_GeofenceMode = Shared_OfficeGeofenceMode;

export type Shared_PersonSummary_GeofenceOverride = Shared_PersonGeofenceOverride;

export type Shared_PersonSummary_GeofencePolygon = Shared_GeoPoint[] | null;

export type Shared_PersonSummary_GeofenceRadiusM = number;

export type Shared_PersonSummary_HasPassword = boolean;

export type Shared_PersonSummary_HasPin = boolean;

export type Shared_PersonSummary_Id = number;

export type Shared_PersonSummary_LastName = string;

export type Shared_PersonSummary_LocationExempt = boolean;

export type Shared_PersonSummary_OvertimeEligible = boolean;

export type Shared_PersonSummary_PayrollId = string | null;

export type Shared_PersonSummary_PhotoExempt = boolean;

export type Shared_PersonSummary_Role = Shared_PersonRole;

export type Shared_PersonSummary_SignInName = string | null;

export type Shared_PersonSummary_Status = Shared_PersonStatus;

export type Shared_PersonSummary_UsesTimeClock = boolean;

export type Shared_PersonSummary = {
  checkinName: Shared_PersonSummary_CheckinName;
  displayName: Shared_PersonSummary_DisplayName;
  firstName: Shared_PersonSummary_FirstName;
  geofenceLatitude: Shared_PersonSummary_GeofenceLatitude;
  geofenceLongitude: Shared_PersonSummary_GeofenceLongitude;
  geofenceMode: Shared_PersonSummary_GeofenceMode;
  geofenceOverride: Shared_PersonSummary_GeofenceOverride;
  geofencePolygon: Shared_PersonSummary_GeofencePolygon;
  geofenceRadiusM: Shared_PersonSummary_GeofenceRadiusM;
  hasPin: Shared_PersonSummary_HasPin;
  id: Shared_PersonSummary_Id;
  lastName: Shared_PersonSummary_LastName;
  locationExempt: Shared_PersonSummary_LocationExempt;
  overtimeEligible: Shared_PersonSummary_OvertimeEligible;
  payrollId: Shared_PersonSummary_PayrollId;
  photoExempt: Shared_PersonSummary_PhotoExempt;
  status: Shared_PersonSummary_Status;
};

export type Shared_PersonWithDevices_Devices = Shared_PersonDevices;

export type Shared_PersonWithDevices = Shared_PersonSummary & {
  devices: Shared_PersonWithDevices_Devices;
};

export type Shared_PeopleWithDevices = Shared_PersonWithDevices[];

/**
 * Shared - Phone Sign In Result.
 *
 * @since 1.0.0
 */
export type Shared_PhoneSignInResult_DeviceId = number;

export type Shared_PhoneSignInResult_DeviceToken = string;

export type Shared_PhoneSignInResult_Label = string;

export type Shared_PhoneSignInResult_Person = Shared_PersonSummary;

export type Shared_PhoneSignInResult = {
  deviceId: Shared_PhoneSignInResult_DeviceId;
  deviceToken: Shared_PhoneSignInResult_DeviceToken;
  label: Shared_PhoneSignInResult_Label;
  person: Shared_PhoneSignInResult_Person;
};

/**
 * Shared - Punch Location Result.
 *
 * @since 1.0.0
 */
export type Shared_PunchLocationResult = 'away' | 'exempt' | 'inside' | 'notice_pending' | 'outside' | 'shared_device' | 'unavailable' | 'unclear';

/**
 * Shared - Punch Photo Result.
 *
 * @since 1.0.0
 */
export type Shared_PunchPhotoResult = 'captured' | 'exempt' | 'failed' | 'notice_pending';

/**
 * Shared - Punch Record.
 *
 * @since 1.0.0
 */
export type Shared_PunchRecord_DeviceId = number;

export type Shared_PunchRecord_Id = number;

export type Shared_PunchRecord_Kind = 'in' | 'out';

export type Shared_PunchRecord_LocationResult = Shared_PunchLocationResult;

export type Shared_PunchRecord_NetworkId = number | null;

export type Shared_PunchRecord_OfficeId = number | null;

export type Shared_PunchRecord_PersonId = number;

export type Shared_PunchRecord_PhotoResult = Shared_PunchPhotoResult;

export type Shared_PunchRecord_RecordedAt = string;

export type Shared_PunchRecord = {
  deviceId: Shared_PunchRecord_DeviceId;
  id: Shared_PunchRecord_Id;
  kind: Shared_PunchRecord_Kind;
  locationResult: Shared_PunchRecord_LocationResult;
  networkId: Shared_PunchRecord_NetworkId;
  officeId: Shared_PunchRecord_OfficeId;
  personId: Shared_PunchRecord_PersonId;
  photoResult: Shared_PunchRecord_PhotoResult;
  recordedAt: Shared_PunchRecord_RecordedAt;
};

/**
 * Shared - Punch Outcome.
 *
 * @since 1.0.0
 */
export type Shared_PunchOutcomeDuplicate_Message = string;

export type Shared_PunchOutcomeDuplicate_MinutesToday = number;

export type Shared_PunchOutcomeDuplicate_Outcome = 'duplicate';

export type Shared_PunchOutcomeDuplicate_Punch = Shared_PunchRecord;

export type Shared_PunchOutcomeDuplicate = {
  message: Shared_PunchOutcomeDuplicate_Message;
  minutesToday: Shared_PunchOutcomeDuplicate_MinutesToday;
  outcome: Shared_PunchOutcomeDuplicate_Outcome;
  punch: Shared_PunchOutcomeDuplicate_Punch;
};

export type Shared_PunchOutcomeRecorded_FlagsRaised = string[];

export type Shared_PunchOutcomeRecorded_MinutesToday = number;

export type Shared_PunchOutcomeRecorded_Outcome = 'recorded';

export type Shared_PunchOutcomeRecorded_PhotoSaved = boolean;

export type Shared_PunchOutcomeRecorded_Punch = Shared_PunchRecord;

export type Shared_PunchOutcomeRecorded_TimeEntryId = number;

export type Shared_PunchOutcomeRecorded_UnclearLocationNote = string | null;

export type Shared_PunchOutcomeRecorded = {
  flagsRaised: Shared_PunchOutcomeRecorded_FlagsRaised;
  minutesToday: Shared_PunchOutcomeRecorded_MinutesToday;
  outcome: Shared_PunchOutcomeRecorded_Outcome;
  photoSaved: Shared_PunchOutcomeRecorded_PhotoSaved;
  punch: Shared_PunchOutcomeRecorded_Punch;
  timeEntryId: Shared_PunchOutcomeRecorded_TimeEntryId;
  unclearLocationNote: Shared_PunchOutcomeRecorded_UnclearLocationNote;
};

export type Shared_PunchOutcomeRefused_Code = 'camera_blocked' | 'device_revoked' | 'location_blocked' | 'off_network' | 'outside_area' | 'period_locked' | 'photo_invalid' | 'rate_limited' | 'setup_incomplete' | 'signed_out';

export type Shared_PunchOutcomeRefused_Message = string;

export type Shared_PunchOutcomeRefused_Outcome = 'refused';

export type Shared_PunchOutcomeRefused = {
  code: Shared_PunchOutcomeRefused_Code;
  message: Shared_PunchOutcomeRefused_Message;
  outcome: Shared_PunchOutcomeRefused_Outcome;
};

export type Shared_PunchOutcome = Shared_PunchOutcomeDuplicate | Shared_PunchOutcomeRecorded | Shared_PunchOutcomeRefused;

/**
 * Shared - Qr Poster Info.
 *
 * @since 1.0.0
 */
export type Shared_QrPosterInfo_QrSvg = string;

export type Shared_QrPosterInfo_Url = string;

export type Shared_QrPosterInfo_UsesNumericAddress = boolean;

export type Shared_QrPosterInfo_Warning = string | null;

export type Shared_QrPosterInfo = {
  qrSvg: Shared_QrPosterInfo_QrSvg;
  url: Shared_QrPosterInfo_Url;
  usesNumericAddress: Shared_QrPosterInfo_UsesNumericAddress;
  warning: Shared_QrPosterInfo_Warning;
};

/**
 * Shared - Qr Symbol.
 *
 * @since 1.0.0
 */
export type Shared_QrSymbol_Size = number;

export type Shared_QrSymbol_Version = number;

export type Shared_QrSymbol = {
  size: Shared_QrSymbol_Size;
  version: Shared_QrSymbol_Version;
};

/**
 * Shared - Reencoded Photo.
 *
 * @since 1.0.0
 */
export type Shared_ReencodedPhoto_Jpeg = Buffer;

export type Shared_ReencodedPhoto_Width = number;

export type Shared_ReencodedPhoto_Height = number;

export type Shared_ReencodedPhoto = {
  jpeg: Shared_ReencodedPhoto_Jpeg;
  width: Shared_ReencodedPhoto_Width;
  height: Shared_ReencodedPhoto_Height;
};

/**
 * Shared - Request Context.
 *
 * @since 1.0.0
 */
export type Shared_RequestContext_BaseUrl = string;

export type Shared_RequestContext_Device = Shared_AuthenticatedDevice | undefined;

export type Shared_RequestContext_Host = string;

export type Shared_RequestContext_InsecureHttpBlocked = boolean;

export type Shared_RequestContext_Resolved = Shared_ResolvedClientAddress;

export type Shared_RequestContext_Scheme = 'http' | 'https';

export type Shared_RequestContext_Staff = Shared_AuthenticatedStaff | undefined;

export type Shared_RequestContext = {
  baseUrl: Shared_RequestContext_BaseUrl;
  device: Shared_RequestContext_Device;
  host: Shared_RequestContext_Host;
  insecureHttpBlocked: Shared_RequestContext_InsecureHttpBlocked;
  resolved: Shared_RequestContext_Resolved;
  scheme: Shared_RequestContext_Scheme;
  staff: Shared_RequestContext_Staff;
};

/**
 * Shared - Resolved Client Address.
 *
 * @since 1.0.0
 */
export type Shared_ResolvedClientAddress_Address = string | undefined;

export type Shared_ResolvedClientAddress_Mode = Shared_ClientAddressMode;

export type Shared_ResolvedClientAddress_PeerAddress = string | undefined;

export type Shared_ResolvedClientAddress_ProxyTrusted = boolean;

export type Shared_ResolvedClientAddress = {
  address: Shared_ResolvedClientAddress_Address;
  mode: Shared_ResolvedClientAddress_Mode;
  peerAddress: Shared_ResolvedClientAddress_PeerAddress;
  proxyTrusted: Shared_ResolvedClientAddress_ProxyTrusted;
};

/**
 * Shared - Save Current Network Result.
 *
 * @since 1.0.0
 */
export type Shared_SaveCurrentNetworkResult_Cidr = string;

export type Shared_SaveCurrentNetworkResult_Network = Shared_OfficeNetwork;

export type Shared_SaveCurrentNetworkResult = {
  cidr: Shared_SaveCurrentNetworkResult_Cidr;
  network: Shared_SaveCurrentNetworkResult_Network;
};

/**
 * Shared - Selftest Check.
 *
 * @since 1.0.0
 */
export type Shared_SelftestCheck_Name = string;

export type Shared_SelftestCheck_Run = () => Promise<string> | string;

export type Shared_SelftestCheck = {
  name: Shared_SelftestCheck_Name;
  run: Shared_SelftestCheck_Run;
};

export type Shared_SelftestChecks = Shared_SelftestCheck[];

/**
 * Shared - Selftest Environment.
 *
 * @since 1.0.0
 */
export type Shared_SelftestEnvironment_Architecture = string;

export type Shared_SelftestEnvironment_NodeVersion = string;

export type Shared_SelftestEnvironment_Platform = string;

export type Shared_SelftestEnvironment = {
  architecture: Shared_SelftestEnvironment_Architecture;
  nodeVersion: Shared_SelftestEnvironment_NodeVersion;
  platform: Shared_SelftestEnvironment_Platform;
};

/**
 * Shared - Selftest Report.
 *
 * @since 1.0.0
 */
export type Shared_SelftestReport_FailedCount = number;

export type Shared_SelftestReport_Result_Detail = string;

export type Shared_SelftestReport_Result_DurationInMilliseconds = number;

export type Shared_SelftestReport_Result_Name = string;

export type Shared_SelftestReport_Result_Passed = boolean;

export type Shared_SelftestReport_Result = {
  detail: Shared_SelftestReport_Result_Detail;
  durationInMilliseconds: Shared_SelftestReport_Result_DurationInMilliseconds;
  name: Shared_SelftestReport_Result_Name;
  passed: Shared_SelftestReport_Result_Passed;
};

export type Shared_SelftestReport_Results = Shared_SelftestReport_Result[];

export type Shared_SelftestReport = {
  failedCount: Shared_SelftestReport_FailedCount;
  results: Shared_SelftestReport_Results;
};

/**
 * Shared - Server Port.
 *
 * @since 1.0.0
 */
export type Shared_ServerPort = 22606;

/**
 * Shared - Server Settings.
 *
 * @since 1.0.0
 */
export type Shared_ServerSettings_AllowInsecureHttp = boolean;

export type Shared_ServerSettings_BackupKeepDays = number;

export type Shared_ServerSettings_BackupsDirectory = string;

export type Shared_ServerSettings_BindAddress = Shared_BindAddress;

export type Shared_ServerSettings_ClientIpHeader = Shared_ClientIpHeader;

export type Shared_ServerSettings_ClientIpHeaderExplicit = boolean;

export type Shared_ServerSettings_ConfigDirectory = string;

export type Shared_ServerSettings_EphemeralDirectory = string;

export type Shared_ServerSettings_GeocoderUrl = string | null;

export type Shared_ServerSettings_HeldDirectory = string;

export type Shared_ServerSettings_MapTilesUrl = string | null;

export type Shared_ServerSettings_NodeEnvironment = string;

export type Shared_ServerSettings_Port = Shared_ServerPort;

export type Shared_ServerSettings_PublicBaseUrl = string | undefined;

export type Shared_ServerSettings_SeedFile = string | undefined;

export type Shared_ServerSettings_TrustedProxy = string;

export type Shared_ServerSettings_TrustedProxies = Shared_ServerSettings_TrustedProxy[];

export type Shared_ServerSettings_Warning = string;

export type Shared_ServerSettings_Warnings = Shared_ServerSettings_Warning[];

export type Shared_ServerSettings = {
  allowInsecureHttp: Shared_ServerSettings_AllowInsecureHttp;
  backupKeepDays: Shared_ServerSettings_BackupKeepDays;
  backupsDirectory: Shared_ServerSettings_BackupsDirectory;
  bindAddress: Shared_ServerSettings_BindAddress;
  clientIpHeader: Shared_ServerSettings_ClientIpHeader;
  clientIpHeaderExplicit: Shared_ServerSettings_ClientIpHeaderExplicit;
  configDirectory: Shared_ServerSettings_ConfigDirectory;
  ephemeralDirectory: Shared_ServerSettings_EphemeralDirectory;
  geocoderUrl?: Shared_ServerSettings_GeocoderUrl;
  heldDirectory: Shared_ServerSettings_HeldDirectory;
  mapTilesUrl?: Shared_ServerSettings_MapTilesUrl;
  nodeEnvironment: Shared_ServerSettings_NodeEnvironment;
  port: Shared_ServerSettings_Port;
  publicBaseUrl: Shared_ServerSettings_PublicBaseUrl;
  seedFile: Shared_ServerSettings_SeedFile;
  trustedProxies: Shared_ServerSettings_TrustedProxies;
  warnings: Shared_ServerSettings_Warnings;
};

/**
 * Shared - Setup Checklist.
 *
 * @since 1.0.0
 */
export type Shared_SetupChecklist_CompanyAndTimeZone = boolean;

export type Shared_SetupChecklist_OfficeLocation = boolean;

export type Shared_SetupChecklist_OfficeNetwork = boolean;

export type Shared_SetupChecklist_PayPeriod = boolean;

export type Shared_SetupChecklist_Ready = boolean;

export type Shared_SetupChecklist_StaffNotice = boolean;

export type Shared_SetupChecklist = {
  companyAndTimeZone: Shared_SetupChecklist_CompanyAndTimeZone;
  officeLocation: Shared_SetupChecklist_OfficeLocation;
  payPeriod: Shared_SetupChecklist_PayPeriod;
  ready: Shared_SetupChecklist_Ready;
  staffNotice: Shared_SetupChecklist_StaffNotice;
};

/**
 * Shared - Staff Sign In Result.
 *
 * @since 1.0.0
 */
export type Shared_StaffSignInResult_Person = Shared_UserSummary;

export type Shared_StaffSignInResult_SessionId = number;

export type Shared_StaffSignInResult_SessionToken = string;

export type Shared_StaffSignInResult = {
  person: Shared_StaffSignInResult_Person;
  sessionId: Shared_StaffSignInResult_SessionId;
  sessionToken: Shared_StaffSignInResult_SessionToken;
};

/**
 * Shared - Validation Issue.
 *
 * @since 1.0.0
 */
export type Shared_ValidationIssue_Field = string;

export type Shared_ValidationIssue_Message = string;

export type Shared_ValidationIssue = {
  field: Shared_ValidationIssue_Field;
  message: Shared_ValidationIssue_Message;
};

export type Shared_ValidationIssues = Shared_ValidationIssue[];

/**
 * Shared - Test Card Bar.
 *
 * @since 1.0.0
 */
export type Shared_TestCardBar_Red = number;

export type Shared_TestCardBar_Green = number;

export type Shared_TestCardBar_Blue = number;

export type Shared_TestCardBar = {
  red: Shared_TestCardBar_Red;
  green: Shared_TestCardBar_Green;
  blue: Shared_TestCardBar_Blue;
};

/**
 * Shared - Edit Reason Code.
 *
 * @since 1.0.0
 */
export type Shared_EditReasonCode = 'client_site' | 'employee_request' | 'forgot_clock_in' | 'forgot_clock_out' | 'mistake_punch' | 'other' | 'paid_time_off' | 'remote_work';

/**
 * Shared - Time Entry Origin.
 *
 * @since 1.0.0
 */
export type Shared_TimeEntryOrigin = 'employee_request' | 'manager_entry' | 'punch' | 'system';

/**
 * Shared - Time Entry Status.
 *
 * @since 1.0.0
 */
export type Shared_TimeEntryStatus = 'active' | 'voided';

/**
 * Shared - Time Entry Type.
 *
 * @since 1.0.0
 */
export type Shared_TimeEntryType = 'client_site' | 'holiday' | 'pto' | 'remote' | 'sick' | 'worked';

/**
 * Shared - Review Item Kind.
 *
 * @since 1.0.0
 */
export type Shared_ReviewItemKind = 'fix_request' | 'location_unclear' | 'long_shift' | 'missing_clock_out' | 'no_location' | 'no_photo' | 'notice_not_acknowledged' | 'outside_area' | 'short_meal_break' | 'short_shift';

/**
 * Shared - Review Item State.
 *
 * @since 1.0.0
 */
export type Shared_ReviewItemState = 'accepted' | 'declined' | 'open' | 'resolved';

/**
 * Shared - Pay Period Summary.
 *
 * @since 1.0.0
 */
export type Shared_PayPeriodSummary_EndDate = string;

export type Shared_PayPeriodSummary_HasEnded = boolean;

export type Shared_PayPeriodSummary_Id = number;

export type Shared_PayPeriodSummary_LockedAt = string | null;

export type Shared_PayPeriodSummary_LockedBy = number | null;

export type Shared_PayPeriodSummary_LockedByName = string | null;

export type Shared_PayPeriodSummary_Revision = number;

export type Shared_PayPeriodSummary_StartDate = string;

export type Shared_PayPeriodSummary_State = 'locked' | 'open';

export type Shared_PayPeriodSummary = {
  endDate: Shared_PayPeriodSummary_EndDate;
  hasEnded?: Shared_PayPeriodSummary_HasEnded;
  id: Shared_PayPeriodSummary_Id;
  lockedAt?: Shared_PayPeriodSummary_LockedAt;
  lockedBy?: Shared_PayPeriodSummary_LockedBy;
  lockedByName?: Shared_PayPeriodSummary_LockedByName;
  revision: Shared_PayPeriodSummary_Revision;
  startDate: Shared_PayPeriodSummary_StartDate;
  state: Shared_PayPeriodSummary_State;
};

export type Shared_PayPeriodSummaries = Shared_PayPeriodSummary[];

/**
 * Shared - Rule Snapshot.
 *
 * @since 1.0.0
 */
export type Shared_RuleSnapshot_MealDeductionEnabled = boolean;

export type Shared_RuleSnapshot_MealDeductionMinutes = number;

export type Shared_RuleSnapshot_MealDeductionThresholdHours = number;

export type Shared_RuleSnapshot_PaidShortBreakMinutes = number;

export type Shared_RuleSnapshot_RoundingMinutes = 0 | 5 | 6 | 15;

export type Shared_RuleSnapshot_ShortMealBreakUpperMinutes = number;

export type Shared_RuleSnapshot_WeeklyOvertimeHours = number;

export type Shared_RuleSnapshot_WorkweekStartDay = number;

export type Shared_RuleSnapshot_WorkweekStartHour = number;

export type Shared_RuleSnapshot = {
  meal_deduction_enabled: Shared_RuleSnapshot_MealDeductionEnabled;
  meal_deduction_minutes: Shared_RuleSnapshot_MealDeductionMinutes;
  meal_deduction_threshold_hours: Shared_RuleSnapshot_MealDeductionThresholdHours;
  paid_short_break_minutes: Shared_RuleSnapshot_PaidShortBreakMinutes;
  rounding_minutes: Shared_RuleSnapshot_RoundingMinutes;
  short_meal_break_upper_minutes: Shared_RuleSnapshot_ShortMealBreakUpperMinutes;
  weekly_overtime_hours: Shared_RuleSnapshot_WeeklyOvertimeHours;
  workweek_start_day: Shared_RuleSnapshot_WorkweekStartDay;
  workweek_start_hour: Shared_RuleSnapshot_WorkweekStartHour;
};

/**
 * Shared - Rule Version Record.
 *
 * @since 1.0.0
 */
export type Shared_RuleVersionRecord_EffectiveDate = string;

export type Shared_RuleVersionRecord_EffectiveFrom = string;

export type Shared_RuleVersionRecord_Id = number;

export type Shared_RuleVersionRecord_PublishedBy = number;

export type Shared_RuleVersionRecord_Reason = string | null;

export type Shared_RuleVersionRecord_Rules = Shared_RuleSnapshot;

export type Shared_RuleVersionRecord = {
  effectiveDate: Shared_RuleVersionRecord_EffectiveDate;
  effectiveFrom: Shared_RuleVersionRecord_EffectiveFrom;
  id: Shared_RuleVersionRecord_Id;
  publishedBy: Shared_RuleVersionRecord_PublishedBy;
  reason: Shared_RuleVersionRecord_Reason;
  rules: Shared_RuleVersionRecord_Rules;
};

export type Shared_RuleVersionRecords = Shared_RuleVersionRecord[];

/**
 * Shared - Transition Comparison.
 *
 * @since 1.0.0
 */
export type Shared_TransitionComparison_NewWeekOvertimeMinutes = number;

export type Shared_TransitionComparison_OldWeekOvertimeMinutes = number;

export type Shared_TransitionComparison_SelectedMethod = 'new_week' | 'old_week';

export type Shared_TransitionComparison = {
  newWeekOvertimeMinutes: Shared_TransitionComparison_NewWeekOvertimeMinutes;
  oldWeekOvertimeMinutes: Shared_TransitionComparison_OldWeekOvertimeMinutes;
  selectedMethod: Shared_TransitionComparison_SelectedMethod;
};

/**
 * Shared - Period Person Signoff.
 *
 * @since 1.0.0
 */
export type Shared_PeriodPersonSignoff_ApprovedAt = string | null;

export type Shared_PeriodPersonSignoff_ApprovedBy = number | null;

export type Shared_PeriodPersonSignoff_ApprovedByName = string | null;

export type Shared_PeriodPersonSignoff_ConfirmedAt = string | null;

export type Shared_PeriodPersonSignoff_OwnTimesheet = boolean;

export type Shared_PeriodPersonSignoff = {
  approvedAt: Shared_PeriodPersonSignoff_ApprovedAt;
  approvedBy: Shared_PeriodPersonSignoff_ApprovedBy;
  approvedByName: Shared_PeriodPersonSignoff_ApprovedByName;
  confirmedAt: Shared_PeriodPersonSignoff_ConfirmedAt;
  ownTimesheet: Shared_PeriodPersonSignoff_OwnTimesheet;
};

/**
 * Shared - Period Revision Record.
 *
 * @since 1.0.0
 */
export type Shared_PeriodRevisionRecord_Id = number;

export type Shared_PeriodRevisionRecord_LockedAt = string;

export type Shared_PeriodRevisionRecord_LockedBy = number;

export type Shared_PeriodRevisionRecord_LockedByName = string;

export type Shared_PeriodRevisionRecord_PayPeriodId = number;

export type Shared_PeriodRevisionRecord_Revision = number;

export type Shared_PeriodRevisionRecord_TotalsJson = string;

export type Shared_PeriodRevisionRecord = {
  id: Shared_PeriodRevisionRecord_Id;
  lockedAt: Shared_PeriodRevisionRecord_LockedAt;
  lockedBy: Shared_PeriodRevisionRecord_LockedBy;
  lockedByName: Shared_PeriodRevisionRecord_LockedByName;
  payPeriodId: Shared_PeriodRevisionRecord_PayPeriodId;
  revision: Shared_PeriodRevisionRecord_Revision;
  totalsJson: Shared_PeriodRevisionRecord_TotalsJson;
};

export type Shared_PeriodRevisionRecords = Shared_PeriodRevisionRecord[];

/**
 * Shared - Punch Location Evidence.
 *
 * @since 1.0.0
 */
export type Shared_PunchLocationEvidence_AccuracyM = number | null;

export type Shared_PunchLocationEvidence_DistanceM = number | null;

export type Shared_PunchLocationEvidence_HasCoordinates = boolean;

export type Shared_PunchLocationEvidence_Latitude = number | null;

export type Shared_PunchLocationEvidence_LocationResult = Shared_PunchLocationResult;

export type Shared_PunchLocationEvidence_GeofenceMode = Shared_OfficeGeofenceMode;

export type Shared_PunchLocationEvidence_GeofencePolygon = Shared_GeoPoint[] | null;

export type Shared_PunchLocationEvidence_Longitude = number | null;

export type Shared_PunchLocationEvidence_OfficeLatitude = number | null;

export type Shared_PunchLocationEvidence_OfficeLongitude = number | null;

export type Shared_PunchLocationEvidence_OfficeName = string | null;

export type Shared_PunchLocationEvidence_OfficeRadiusM = number | null;

export type Shared_PunchLocationEvidence_PunchId = number;

export type Shared_PunchLocationEvidence_RecordedAt = string;

export type Shared_PunchLocationEvidence = {
  accuracyM: Shared_PunchLocationEvidence_AccuracyM;
  distanceM: Shared_PunchLocationEvidence_DistanceM;
  geofenceMode?: Shared_PunchLocationEvidence_GeofenceMode;
  geofencePolygon?: Shared_PunchLocationEvidence_GeofencePolygon;
  hasCoordinates: Shared_PunchLocationEvidence_HasCoordinates;
  latitude: Shared_PunchLocationEvidence_Latitude;
  locationResult: Shared_PunchLocationEvidence_LocationResult;
  longitude: Shared_PunchLocationEvidence_Longitude;
  officeLatitude: Shared_PunchLocationEvidence_OfficeLatitude;
  officeLongitude: Shared_PunchLocationEvidence_OfficeLongitude;
  officeName: Shared_PunchLocationEvidence_OfficeName;
  officeRadiusM: Shared_PunchLocationEvidence_OfficeRadiusM;
  punchId: Shared_PunchLocationEvidence_PunchId;
  recordedAt: Shared_PunchLocationEvidence_RecordedAt;
};

/**
 * Shared - Punch Summary.
 *
 * @since 1.0.0
 */
export type Shared_PunchSummary_HasLocationEvidence = boolean;

export type Shared_PunchSummary_HasPhoto = boolean;

export type Shared_PunchSummary_Id = number;

export type Shared_PunchSummary_Kind = 'in' | 'out';

export type Shared_PunchSummary_Location = Shared_PunchLocationEvidence | null;

export type Shared_PunchSummary_LocationResult = Shared_PunchLocationResult;

export type Shared_PunchSummary_PhotoResult = Shared_PunchPhotoResult;

export type Shared_PunchSummary_RecordedAt = string;

export type Shared_PunchSummary = {
  hasLocationEvidence: Shared_PunchSummary_HasLocationEvidence;
  hasPhoto: Shared_PunchSummary_HasPhoto;
  id: Shared_PunchSummary_Id;
  kind: Shared_PunchSummary_Kind;
  location: Shared_PunchSummary_Location;
  locationResult: Shared_PunchSummary_LocationResult;
  photoResult: Shared_PunchSummary_PhotoResult;
  recordedAt: Shared_PunchSummary_RecordedAt;
};

/**
 * Shared - Time Entry Record.
 *
 * @since 1.0.0
 */
export type Shared_TimeEntryRecord_EndAt = string | null;

export type Shared_TimeEntryRecord_EndPunchId = number | null;

export type Shared_TimeEntryRecord_Id = number;

export type Shared_TimeEntryRecord_Minutes = number | null;

export type Shared_TimeEntryRecord_MissedMealBreak = boolean;

export type Shared_TimeEntryRecord_Note = string | null;

export type Shared_TimeEntryRecord_Origin = Shared_TimeEntryOrigin;

export type Shared_TimeEntryRecord_PayPeriodId = number;

export type Shared_TimeEntryRecord_PersonId = number;

export type Shared_TimeEntryRecord_SiteName = string | null;

export type Shared_TimeEntryRecord_StartAt = string | null;

export type Shared_TimeEntryRecord_StartPunchId = number | null;

export type Shared_TimeEntryRecord_Status = Shared_TimeEntryStatus;

export type Shared_TimeEntryRecord_Type = Shared_TimeEntryType;

export type Shared_TimeEntryRecord_WorkDate = string;

export type Shared_TimeEntryRecord = {
  endAt: Shared_TimeEntryRecord_EndAt;
  endPunchId: Shared_TimeEntryRecord_EndPunchId;
  id: Shared_TimeEntryRecord_Id;
  minutes: Shared_TimeEntryRecord_Minutes;
  missedMealBreak: Shared_TimeEntryRecord_MissedMealBreak;
  note: Shared_TimeEntryRecord_Note;
  origin: Shared_TimeEntryRecord_Origin;
  payPeriodId: Shared_TimeEntryRecord_PayPeriodId;
  personId: Shared_TimeEntryRecord_PersonId;
  siteName: Shared_TimeEntryRecord_SiteName;
  startAt: Shared_TimeEntryRecord_StartAt;
  startPunchId: Shared_TimeEntryRecord_StartPunchId;
  status: Shared_TimeEntryRecord_Status;
  type: Shared_TimeEntryRecord_Type;
  workDate: Shared_TimeEntryRecord_WorkDate;
};

/**
 * Shared - Review Item Record.
 *
 * @since 1.0.0
 */
export type Shared_ReviewItemRecord_BreakDecision = 'keep_unpaid' | 'pay' | null;

export type Shared_ReviewItemRecord_DecisionNote = string | null;

export type Shared_ReviewItemRecord_GapEndAt = string | null;

export type Shared_ReviewItemRecord_GapMinutes = number | null;

export type Shared_ReviewItemRecord_GapStartAt = string | null;

export type Shared_ReviewItemRecord_GapStartEntryId = number | null;

export type Shared_ReviewItemRecord_Id = number;

export type Shared_ReviewItemRecord_Kind = Shared_ReviewItemKind;

export type Shared_ReviewItemRecord_PersonDisplayName = string;

export type Shared_ReviewItemRecord_PersonId = number;

export type Shared_ReviewItemRecord_Punch = Shared_PunchSummary | null;

export type Shared_ReviewItemRecord_PunchId = number | null;

export type Shared_ReviewItemRecord_RaisedAt = string;

export type Shared_ReviewItemRecord_RequestDate = string | null;

export type Shared_ReviewItemRecord_RequestEndAt = string | null;

export type Shared_ReviewItemRecord_RequestMissedMealBreak = boolean;

export type Shared_ReviewItemRecord_RequestNote = string | null;

export type Shared_ReviewItemRecord_RequestSiteName = string | null;

export type Shared_ReviewItemRecord_RequestStartAt = string | null;

export type Shared_ReviewItemRecord_RequestType = 'client_site' | 'remote' | 'worked' | null;

export type Shared_ReviewItemRecord_State = Shared_ReviewItemState;

export type Shared_ReviewItemRecord_TimeEntry = Shared_TimeEntryRecord | null;

export type Shared_ReviewItemRecord_TimeEntryId = number | null;

export type Shared_ReviewItemRecord = {
  breakDecision: Shared_ReviewItemRecord_BreakDecision;
  decisionNote: Shared_ReviewItemRecord_DecisionNote;
  gapEndAt?: Shared_ReviewItemRecord_GapEndAt;
  gapMinutes?: Shared_ReviewItemRecord_GapMinutes;
  gapStartAt?: Shared_ReviewItemRecord_GapStartAt;
  gapStartEntryId?: Shared_ReviewItemRecord_GapStartEntryId;
  id: Shared_ReviewItemRecord_Id;
  kind: Shared_ReviewItemRecord_Kind;
  personDisplayName: Shared_ReviewItemRecord_PersonDisplayName;
  personId: Shared_ReviewItemRecord_PersonId;
  punch: Shared_ReviewItemRecord_Punch;
  punchId: Shared_ReviewItemRecord_PunchId;
  raisedAt: Shared_ReviewItemRecord_RaisedAt;
  requestDate: Shared_ReviewItemRecord_RequestDate;
  requestEndAt: Shared_ReviewItemRecord_RequestEndAt;
  requestMissedMealBreak: Shared_ReviewItemRecord_RequestMissedMealBreak;
  requestNote: Shared_ReviewItemRecord_RequestNote;
  requestSiteName: Shared_ReviewItemRecord_RequestSiteName;
  requestStartAt: Shared_ReviewItemRecord_RequestStartAt;
  requestType: Shared_ReviewItemRecord_RequestType;
  state: Shared_ReviewItemRecord_State;
  timeEntry: Shared_ReviewItemRecord_TimeEntry;
  timeEntryId: Shared_ReviewItemRecord_TimeEntryId;
};

export type Shared_ReviewItemRecords = Shared_ReviewItemRecord[];

/**
 * Shared - History Record.
 *
 * @since 1.0.0
 */
export type Shared_HistoryRecord_Action = string;

export type Shared_HistoryRecord_ActorId = number | null;

export type Shared_HistoryRecord_ActorLabel = string;

export type Shared_HistoryRecord_ActorType = Shared_HistoryActorType;

export type Shared_HistoryRecord_CorrelationId = string | null;

export type Shared_HistoryRecord_EntityId = string | null;

export type Shared_HistoryRecord_EntityType = string;

export type Shared_HistoryRecord_FieldName = string | null;

export type Shared_HistoryRecord_Id = number;

export type Shared_HistoryRecord_NewValue = string | null;

export type Shared_HistoryRecord_OccurredAt = string;

export type Shared_HistoryRecord_OldValue = string | null;

export type Shared_HistoryRecord_Origin = string | null;

export type Shared_HistoryRecord_ReasonCode = string | null;

export type Shared_HistoryRecord_ReasonNote = string | null;

export type Shared_HistoryRecord_Summary = string;

export type Shared_HistoryRecord = {
  action: Shared_HistoryRecord_Action;
  actorId: Shared_HistoryRecord_ActorId;
  actorLabel: Shared_HistoryRecord_ActorLabel;
  actorType: Shared_HistoryRecord_ActorType;
  correlationId: Shared_HistoryRecord_CorrelationId;
  entityId: Shared_HistoryRecord_EntityId;
  entityType: Shared_HistoryRecord_EntityType;
  fieldName: Shared_HistoryRecord_FieldName;
  id: Shared_HistoryRecord_Id;
  newValue: Shared_HistoryRecord_NewValue;
  occurredAt: Shared_HistoryRecord_OccurredAt;
  oldValue: Shared_HistoryRecord_OldValue;
  origin: Shared_HistoryRecord_Origin;
  reasonCode: Shared_HistoryRecord_ReasonCode;
  reasonNote: Shared_HistoryRecord_ReasonNote;
  summary: Shared_HistoryRecord_Summary;
};

export type Shared_HistoryRecords = Shared_HistoryRecord[];

/**
 * Shared - Refused Punch Record.
 *
 * @since 1.0.0
 */
export type Shared_RefusedPunchRecord_AttemptedAt = string;

export type Shared_RefusedPunchRecord_ClientIp = string | null;

export type Shared_RefusedPunchRecord_DeviceId = number | null;

export type Shared_RefusedPunchRecord_DeviceLabel = string | null;

export type Shared_RefusedPunchRecord_Id = number;

export type Shared_RefusedPunchRecord_PersonDisplayName = string | null;

export type Shared_RefusedPunchRecord_PersonId = number | null;

export type Shared_RefusedPunchRecord_Reason = string;

export type Shared_RefusedPunchRecord = {
  attemptedAt: Shared_RefusedPunchRecord_AttemptedAt;
  clientIp: Shared_RefusedPunchRecord_ClientIp;
  deviceId: Shared_RefusedPunchRecord_DeviceId;
  deviceLabel: Shared_RefusedPunchRecord_DeviceLabel;
  id: Shared_RefusedPunchRecord_Id;
  personDisplayName: Shared_RefusedPunchRecord_PersonDisplayName;
  personId: Shared_RefusedPunchRecord_PersonId;
  reason: Shared_RefusedPunchRecord_Reason;
};

export type Shared_RefusedPunchRecords = Shared_RefusedPunchRecord[];

/**
 * Shared - Timesheet Totals.
 *
 * @since 1.0.0
 */
export type Shared_TimesheetTotals_HolidayMinutes = number;

export type Shared_TimesheetTotals_PtoMinutes = number;

export type Shared_TimesheetTotals_RegularMinutes = number;

export type Shared_TimesheetTotals_RoundingDiffMinutes = number;

export type Shared_TimesheetTotals_SickMinutes = number;

export type Shared_TimesheetTotals_TotalMinutes = number;

export type Shared_TimesheetTotals_WeeklyOvertimeMinutes = number;

export type Shared_TimesheetTotals_WorkedMinutes = number;

export type Shared_TimesheetTotals = {
  holidayMinutes: Shared_TimesheetTotals_HolidayMinutes;
  ptoMinutes: Shared_TimesheetTotals_PtoMinutes;
  regularMinutes: Shared_TimesheetTotals_RegularMinutes;
  roundingDiffMinutes: Shared_TimesheetTotals_RoundingDiffMinutes;
  sickMinutes: Shared_TimesheetTotals_SickMinutes;
  totalMinutes: Shared_TimesheetTotals_TotalMinutes;
  weeklyOvertimeMinutes: Shared_TimesheetTotals_WeeklyOvertimeMinutes;
  workedMinutes: Shared_TimesheetTotals_WorkedMinutes;
};

/**
 * Shared - Timesheet Entry View.
 *
 * @since 1.0.0
 */
export type Shared_TimesheetEntryView_DurationMinutes = number;

export type Shared_TimesheetEntryView_EffectiveEndAt = string | null;

export type Shared_TimesheetEntryView_EffectiveStartAt = string | null;

export type Shared_TimesheetEntryView_EndPunch = Shared_PunchSummary | null;

export type Shared_TimesheetEntryView_EndZoneAbbr = string | null;

export type Shared_TimesheetEntryView_MealDeductionCancelled = boolean;

export type Shared_TimesheetEntryView_MealDeductionMinutes = number;

export type Shared_TimesheetEntryView_OpenFlags = Shared_ReviewItemRecords;

export type Shared_TimesheetEntryView_PaidBreakBeforeMinutes = number;

export type Shared_TimesheetEntryView_RoundingDiffMinutes = number;

export type Shared_TimesheetEntryView_ShowTimeZoneAbbr = boolean;

export type Shared_TimesheetEntryView_StartPunch = Shared_PunchSummary | null;

export type Shared_TimesheetEntryView_StartZoneAbbr = string | null;

export type Shared_TimesheetEntryView_UnpaidBreakBeforeMinutes = number;

export type Shared_TimesheetEntryView = Shared_TimeEntryRecord & {
  durationMinutes: Shared_TimesheetEntryView_DurationMinutes;
  effectiveEndAt?: Shared_TimesheetEntryView_EffectiveEndAt;
  effectiveStartAt?: Shared_TimesheetEntryView_EffectiveStartAt;
  endPunch: Shared_TimesheetEntryView_EndPunch;
  endZoneAbbr?: Shared_TimesheetEntryView_EndZoneAbbr;
  mealDeductionCancelled?: Shared_TimesheetEntryView_MealDeductionCancelled;
  mealDeductionMinutes?: Shared_TimesheetEntryView_MealDeductionMinutes;
  openFlags: Shared_TimesheetEntryView_OpenFlags;
  paidBreakBeforeMinutes?: Shared_TimesheetEntryView_PaidBreakBeforeMinutes;
  roundingDiffMinutes?: Shared_TimesheetEntryView_RoundingDiffMinutes;
  showTimeZoneAbbr?: Shared_TimesheetEntryView_ShowTimeZoneAbbr;
  startPunch: Shared_TimesheetEntryView_StartPunch;
  startZoneAbbr?: Shared_TimesheetEntryView_StartZoneAbbr;
  unpaidBreakBeforeMinutes?: Shared_TimesheetEntryView_UnpaidBreakBeforeMinutes;
};

export type Shared_TimesheetEntryViews = Shared_TimesheetEntryView[];

/**
 * Shared - Timesheet Week Group.
 *
 * @since 1.0.0
 */
export type Shared_TimesheetWeekGroup_DstWeekHours = number | null;

export type Shared_TimesheetWeekGroup_Entries = Shared_TimesheetEntryViews;

export type Shared_TimesheetWeekGroup_Totals = Shared_TimesheetTotals;

export type Shared_TimesheetWeekGroup_TransitionComparison = Shared_TransitionComparison | null;

export type Shared_TimesheetWeekGroup_WeekEndDate = string;

export type Shared_TimesheetWeekGroup_WeekStartDate = string;

export type Shared_TimesheetWeekGroup_WeekStillOpen = boolean;

export type Shared_TimesheetWeekGroup_WorkweekChanged = boolean;

export type Shared_TimesheetWeekGroup = {
  dstWeekHours?: Shared_TimesheetWeekGroup_DstWeekHours;
  entries: Shared_TimesheetWeekGroup_Entries;
  totals: Shared_TimesheetWeekGroup_Totals;
  transitionComparison?: Shared_TimesheetWeekGroup_TransitionComparison;
  weekEndDate: Shared_TimesheetWeekGroup_WeekEndDate;
  weekStartDate: Shared_TimesheetWeekGroup_WeekStartDate;
  weekStillOpen?: Shared_TimesheetWeekGroup_WeekStillOpen;
  workweekChanged?: Shared_TimesheetWeekGroup_WorkweekChanged;
};

export type Shared_TimesheetWeekGroups = Shared_TimesheetWeekGroup[];

/**
 * Shared - Today Person Card.
 *
 * @since 1.0.0
 */
export type Shared_TodayPersonCard_ClockedInSince = string | null;

export type Shared_TodayPersonCard_ClockedOutAt = string | null;

export type Shared_TodayPersonCard_DisplayName = string;

export type Shared_TodayPersonCard_FirstName = string;

export type Shared_TodayPersonCard_LastName = string;

export type Shared_TodayPersonCard_LatestPunch = Shared_PunchSummary | null;

export type Shared_TodayPersonCard_MinutesToday = number;

export type Shared_TodayPersonCard_NonWorkedMinutesToday = number;

export type Shared_TodayPersonCard_OpenEntryId = number | null;

export type Shared_TodayPersonCard_OpenFlags = Shared_ReviewItemRecords;

export type Shared_TodayPersonCard_OvertimeEligible = boolean;

export type Shared_TodayPersonCard_OvertimeStatus = 'in_overtime' | 'near_overtime' | 'normal';

export type Shared_TodayPersonCard_PayrollId = string | null;

export type Shared_TodayPersonCard_PersonId = number;

export type Shared_TodayPersonCard_Role = Shared_PersonRole;

export type Shared_TodayPersonCard_Status = 'clocked_in' | 'clocked_out' | 'not_in';

export type Shared_TodayPersonCard_UsesTimeClock = boolean;

export type Shared_TodayPersonCard_WorkweekWorkedMinutes = number;

export type Shared_TodayPersonCard = {
  clockedInSince: Shared_TodayPersonCard_ClockedInSince;
  clockedOutAt: Shared_TodayPersonCard_ClockedOutAt;
  displayName: Shared_TodayPersonCard_DisplayName;
  firstName: Shared_TodayPersonCard_FirstName;
  lastName: Shared_TodayPersonCard_LastName;
  latestPunch: Shared_TodayPersonCard_LatestPunch;
  minutesToday: Shared_TodayPersonCard_MinutesToday;
  nonWorkedMinutesToday: Shared_TodayPersonCard_NonWorkedMinutesToday;
  openEntryId: Shared_TodayPersonCard_OpenEntryId;
  openFlags: Shared_TodayPersonCard_OpenFlags;
  overtimeEligible: Shared_TodayPersonCard_OvertimeEligible;
  overtimeStatus: Shared_TodayPersonCard_OvertimeStatus;
  payrollId: Shared_TodayPersonCard_PayrollId;
  personId: Shared_TodayPersonCard_PersonId;
  role: Shared_TodayPersonCard_Role;
  status: Shared_TodayPersonCard_Status;
  usesTimeClock: Shared_TodayPersonCard_UsesTimeClock;
  workweekWorkedMinutes: Shared_TodayPersonCard_WorkweekWorkedMinutes;
};

export type Shared_TodayPersonCards = Shared_TodayPersonCard[];

/**
 * Shared - Daily Allocation.
 *
 * @since 1.0.0
 */
export type Shared_DailyAllocation_EntryId = number;

export type Shared_DailyAllocation_OvertimeMinutes = number;

export type Shared_DailyAllocation_RegularMinutes = number;

export type Shared_DailyAllocation_WeekStartDate = string;

export type Shared_DailyAllocation_WorkdayDate = string;

export type Shared_DailyAllocation = {
  entryId: Shared_DailyAllocation_EntryId;
  overtimeMinutes: Shared_DailyAllocation_OvertimeMinutes;
  regularMinutes: Shared_DailyAllocation_RegularMinutes;
  weekStartDate: Shared_DailyAllocation_WeekStartDate;
  workdayDate: Shared_DailyAllocation_WorkdayDate;
};

export type Shared_DailyAllocations = Shared_DailyAllocation[];

/**
 * Shared - Pdf Timesheet Document.
 *
 * @since 1.0.0
 */
export type Shared_PdfTimesheetRow_Breaks = string;

export type Shared_PdfTimesheetRow_ClockIn = string;

export type Shared_PdfTimesheetRow_ClockOut = string;

export type Shared_PdfTimesheetRow_Date = string;

export type Shared_PdfTimesheetRow_Day = string;

export type Shared_PdfTimesheetRow_Hours = string;

export type Shared_PdfTimesheetRow_Notes = string;

export type Shared_PdfTimesheetRow_Type = string;

export type Shared_PdfTimesheetRow = {
  breaks: Shared_PdfTimesheetRow_Breaks;
  clockIn: Shared_PdfTimesheetRow_ClockIn;
  clockOut: Shared_PdfTimesheetRow_ClockOut;
  date: Shared_PdfTimesheetRow_Date;
  day: Shared_PdfTimesheetRow_Day;
  hours: Shared_PdfTimesheetRow_Hours;
  notes: Shared_PdfTimesheetRow_Notes;
  type: Shared_PdfTimesheetRow_Type;
};

export type Shared_PdfTimesheetRows = Shared_PdfTimesheetRow[];

export type Shared_PdfTimesheetTotals_Holiday = string;

export type Shared_PdfTimesheetTotals_Pto = string;

export type Shared_PdfTimesheetTotals_Regular = string;

export type Shared_PdfTimesheetTotals_RoundingDiff = string | null;

export type Shared_PdfTimesheetTotals_Sick = string;

export type Shared_PdfTimesheetTotals_Total = string;

export type Shared_PdfTimesheetTotals_WeeklyOvertime = string;

export type Shared_PdfTimesheetTotals = {
  holiday: Shared_PdfTimesheetTotals_Holiday;
  pto: Shared_PdfTimesheetTotals_Pto;
  regular: Shared_PdfTimesheetTotals_Regular;
  roundingDiff: Shared_PdfTimesheetTotals_RoundingDiff;
  sick: Shared_PdfTimesheetTotals_Sick;
  total: Shared_PdfTimesheetTotals_Total;
  weeklyOvertime: Shared_PdfTimesheetTotals_WeeklyOvertime;
};

export type Shared_PdfTimesheetWeek_Badge = string;

export type Shared_PdfTimesheetWeek_Badges = Shared_PdfTimesheetWeek_Badge[];

export type Shared_PdfTimesheetWeek_Rows = Shared_PdfTimesheetRows;

export type Shared_PdfTimesheetWeek_Title = string;

export type Shared_PdfTimesheetWeek_Totals = Shared_PdfTimesheetTotals;

export type Shared_PdfTimesheetWeek = {
  badges: Shared_PdfTimesheetWeek_Badges;
  rows: Shared_PdfTimesheetWeek_Rows;
  title: Shared_PdfTimesheetWeek_Title;
  totals: Shared_PdfTimesheetWeek_Totals;
};

export type Shared_PdfTimesheetWeeks = Shared_PdfTimesheetWeek[];

export type Shared_PdfTimesheetChange_After = string;

export type Shared_PdfTimesheetChange_Before = string;

export type Shared_PdfTimesheetChange_ChangedAt = string;

export type Shared_PdfTimesheetChange_ChangedBy = string;

export type Shared_PdfTimesheetChange_Date = string;

export type Shared_PdfTimesheetChange_Field = string;

export type Shared_PdfTimesheetChange_Reason = string;

export type Shared_PdfTimesheetChange = {
  after: Shared_PdfTimesheetChange_After;
  before: Shared_PdfTimesheetChange_Before;
  changedAt: Shared_PdfTimesheetChange_ChangedAt;
  changedBy: Shared_PdfTimesheetChange_ChangedBy;
  date: Shared_PdfTimesheetChange_Date;
  field: Shared_PdfTimesheetChange_Field;
  reason: Shared_PdfTimesheetChange_Reason;
};

export type Shared_PdfTimesheetChanges = Shared_PdfTimesheetChange[];

export type Shared_PdfTimesheetApproval_ApprovedLine = string;

export type Shared_PdfTimesheetApproval_ConfirmedLine = string;

export type Shared_PdfTimesheetApproval_LockedLine = string;

export type Shared_PdfTimesheetApproval = {
  approvedLine: Shared_PdfTimesheetApproval_ApprovedLine;
  confirmedLine: Shared_PdfTimesheetApproval_ConfirmedLine;
  lockedLine: Shared_PdfTimesheetApproval_LockedLine;
};

export type Shared_PdfTimesheetDocument_Approval = Shared_PdfTimesheetApproval;

export type Shared_PdfTimesheetDocument_Changes = Shared_PdfTimesheetChanges;

export type Shared_PdfTimesheetDocument_CompanyName = string;

export type Shared_PdfTimesheetDocument_Disclaimer = string;

export type Shared_PdfTimesheetDocument_DocumentNumber = number;

export type Shared_PdfTimesheetDocument_EmployeeName = string;

export type Shared_PdfTimesheetDocument_GeneratedAtLabel = string;

export type Shared_PdfTimesheetDocument_IsDraft = boolean;

export type Shared_PdfTimesheetDocument_PayPeriodLabel = string;

export type Shared_PdfTimesheetDocument_PayrollId = string;

export type Shared_PdfTimesheetDocument_PeriodTotals = Shared_PdfTimesheetTotals;

export type Shared_PdfTimesheetDocument_RevisionChange = string;

export type Shared_PdfTimesheetDocument_RevisionChanges = Shared_PdfTimesheetDocument_RevisionChange[];

export type Shared_PdfTimesheetDocument_RevisionLabel = string;

export type Shared_PdfTimesheetDocument_ShowSignatureLines = boolean;

export type Shared_PdfTimesheetDocument_TimeZoneLabel = string;

export type Shared_PdfTimesheetDocument_Weeks = Shared_PdfTimesheetWeeks;

export type Shared_PdfTimesheetDocument_CompanyLogo = Buffer | null;

export type Shared_PdfTimesheetDocument_WorkweekStartLabel = string;

export type Shared_PdfTimesheetDocument = {
  approval: Shared_PdfTimesheetDocument_Approval;
  changes: Shared_PdfTimesheetDocument_Changes;
  companyLogo?: Shared_PdfTimesheetDocument_CompanyLogo;
  companyName: Shared_PdfTimesheetDocument_CompanyName;
  disclaimer: Shared_PdfTimesheetDocument_Disclaimer;
  documentNumber: Shared_PdfTimesheetDocument_DocumentNumber;
  employeeName: Shared_PdfTimesheetDocument_EmployeeName;
  generatedAtLabel: Shared_PdfTimesheetDocument_GeneratedAtLabel;
  isDraft: Shared_PdfTimesheetDocument_IsDraft;
  payPeriodLabel: Shared_PdfTimesheetDocument_PayPeriodLabel;
  payrollId: Shared_PdfTimesheetDocument_PayrollId;
  periodTotals: Shared_PdfTimesheetDocument_PeriodTotals;
  revisionChanges: Shared_PdfTimesheetDocument_RevisionChanges;
  revisionLabel: Shared_PdfTimesheetDocument_RevisionLabel;
  showSignatureLines: Shared_PdfTimesheetDocument_ShowSignatureLines;
  timeZoneLabel: Shared_PdfTimesheetDocument_TimeZoneLabel;
  weeks: Shared_PdfTimesheetDocument_Weeks;
  workweekStartLabel: Shared_PdfTimesheetDocument_WorkweekStartLabel;
};

/**
 * Shared - Export Format.
 *
 * @since 1.0.0
 */
export type Shared_ExportFormat = 'csv_daily' | 'csv_period' | 'csv_workweek' | 'pdf' | 'preset' | 'xlsx';

/**
 * Shared - Export Revision Diff.
 *
 * @since 1.0.0
 */
export type Shared_ExportRevisionDiffRow_DisplayName = string;

export type Shared_ExportRevisionDiffRow_DoubleTimeDeltaMinutes = number;

export type Shared_ExportRevisionDiffRow_FirstName = string;

export type Shared_ExportRevisionDiffRow_HolidayDeltaMinutes = number;

export type Shared_ExportRevisionDiffRow_LastName = string;

export type Shared_ExportRevisionDiffRow_PayrollId = string | null;

export type Shared_ExportRevisionDiffRow_PersonId = number;

export type Shared_ExportRevisionDiffRow_PtoDeltaMinutes = number;

export type Shared_ExportRevisionDiffRow_RegularDeltaMinutes = number;

export type Shared_ExportRevisionDiffRow_SickDeltaMinutes = number;

export type Shared_ExportRevisionDiffRow_Summary = string;

export type Shared_ExportRevisionDiffRow_TotalDeltaMinutes = number;

export type Shared_ExportRevisionDiffRow_WeekEndDate = string;

export type Shared_ExportRevisionDiffRow_WeekStartDate = string;

export type Shared_ExportRevisionDiffRow_WeeklyOvertimeDeltaMinutes = number;

export type Shared_ExportRevisionDiffRow = {
  displayName: Shared_ExportRevisionDiffRow_DisplayName;
  doubleTimeDeltaMinutes: Shared_ExportRevisionDiffRow_DoubleTimeDeltaMinutes;
  firstName: Shared_ExportRevisionDiffRow_FirstName;
  holidayDeltaMinutes: Shared_ExportRevisionDiffRow_HolidayDeltaMinutes;
  lastName: Shared_ExportRevisionDiffRow_LastName;
  payrollId: Shared_ExportRevisionDiffRow_PayrollId;
  personId: Shared_ExportRevisionDiffRow_PersonId;
  ptoDeltaMinutes: Shared_ExportRevisionDiffRow_PtoDeltaMinutes;
  regularDeltaMinutes: Shared_ExportRevisionDiffRow_RegularDeltaMinutes;
  sickDeltaMinutes: Shared_ExportRevisionDiffRow_SickDeltaMinutes;
  summary: Shared_ExportRevisionDiffRow_Summary;
  totalDeltaMinutes: Shared_ExportRevisionDiffRow_TotalDeltaMinutes;
  weekEndDate: Shared_ExportRevisionDiffRow_WeekEndDate;
  weekStartDate: Shared_ExportRevisionDiffRow_WeekStartDate;
  weeklyOvertimeDeltaMinutes: Shared_ExportRevisionDiffRow_WeeklyOvertimeDeltaMinutes;
};

export type Shared_ExportRevisionDiffRows = Shared_ExportRevisionDiffRow[];

export type Shared_ExportRevisionDiff_CurrentRevision = number;

export type Shared_ExportRevisionDiff_PreviousRevision = number;

export type Shared_ExportRevisionDiff_Rows = Shared_ExportRevisionDiffRows;

export type Shared_ExportRevisionDiff = {
  currentRevision: Shared_ExportRevisionDiff_CurrentRevision;
  previousRevision: Shared_ExportRevisionDiff_PreviousRevision;
  rows: Shared_ExportRevisionDiff_Rows;
};

/**
 * Shared - Export Record.
 *
 * @since 1.0.0
 */
export type Shared_ExportRecord_FileName = string;

export type Shared_ExportRecord_FileSha256 = string;

export type Shared_ExportRecord_Format = Shared_ExportFormat;

export type Shared_ExportRecord_GeneratedAt = string;

export type Shared_ExportRecord_GeneratedBy = number;

export type Shared_ExportRecord_GeneratedByName = string;

export type Shared_ExportRecord_Id = number;

export type Shared_ExportRecord_IsDraft = boolean;

export type Shared_ExportRecord_PayPeriodId = number;

export type Shared_ExportRecord_PersonDisplayName = string | null;

export type Shared_ExportRecord_PersonId = number | null;

export type Shared_ExportRecord_Preset = Shared_AppSettings_ExportPreset | null;

export type Shared_ExportRecord_Revision = number;

export type Shared_ExportRecord = {
  fileName: Shared_ExportRecord_FileName;
  fileSha256: Shared_ExportRecord_FileSha256;
  format: Shared_ExportRecord_Format;
  generatedAt: Shared_ExportRecord_GeneratedAt;
  generatedBy: Shared_ExportRecord_GeneratedBy;
  generatedByName: Shared_ExportRecord_GeneratedByName;
  id: Shared_ExportRecord_Id;
  isDraft: Shared_ExportRecord_IsDraft;
  payPeriodId: Shared_ExportRecord_PayPeriodId;
  personDisplayName: Shared_ExportRecord_PersonDisplayName;
  personId: Shared_ExportRecord_PersonId;
  preset: Shared_ExportRecord_Preset;
  revision: Shared_ExportRecord_Revision;
};

export type Shared_ExportRecords = Shared_ExportRecord[];

/**
 * Shared - Export Overview.
 *
 * @since 1.0.0
 */
export type Shared_ExportOverview_ApprovedPerson_DisplayName = string;

export type Shared_ExportOverview_ApprovedPerson_HasPayrollId = boolean;

export type Shared_ExportOverview_ApprovedPerson_PayrollId = string | null;

export type Shared_ExportOverview_ApprovedPerson_PersonId = number;

export type Shared_ExportOverview_ApprovedPerson = {
  displayName: Shared_ExportOverview_ApprovedPerson_DisplayName;
  hasPayrollId: Shared_ExportOverview_ApprovedPerson_HasPayrollId;
  payrollId: Shared_ExportOverview_ApprovedPerson_PayrollId;
  personId: Shared_ExportOverview_ApprovedPerson_PersonId;
};

export type Shared_ExportOverview_ApprovedPeople = Shared_ExportOverview_ApprovedPerson[];

export type Shared_ExportOverview_MissingPayrollPerson_DisplayName = string;

export type Shared_ExportOverview_MissingPayrollPerson_PersonId = number;

export type Shared_ExportOverview_MissingPayrollPerson = {
  displayName: Shared_ExportOverview_MissingPayrollPerson_DisplayName;
  personId: Shared_ExportOverview_MissingPayrollPerson_PersonId;
};

export type Shared_ExportOverview_MissingPayrollPeople = Shared_ExportOverview_MissingPayrollPerson[];

export type Shared_ExportOverview_PresetIssue = string;

export type Shared_ExportOverview_PresetIssueList = Shared_ExportOverview_PresetIssue[];

export type Shared_ExportOverview_PresetIssues = {
  adp_run: Shared_ExportOverview_PresetIssueList;
  paychex_flex: Shared_ExportOverview_PresetIssueList;
  quickbooks_payroll: Shared_ExportOverview_PresetIssueList;
};

export type Shared_ExportOverview_Settings_ExportCsvDateFormat = Shared_AppSettings_ExportCsvDateFormat;

export type Shared_ExportOverview_Settings_ExportHoursFormat = Shared_AppSettings_ExportHoursFormat;

export type Shared_ExportOverview_Settings_ExportPdfSignatureLines = Shared_AppSettings_ExportPdfSignatureLines;

export type Shared_ExportOverview_Settings_ExportPresets = Shared_AppSettings_ExportPresets;

export type Shared_ExportOverview_Settings = {
  export_csv_date_format: Shared_ExportOverview_Settings_ExportCsvDateFormat;
  export_hours_format: Shared_ExportOverview_Settings_ExportHoursFormat;
  export_pdf_signature_lines: Shared_ExportOverview_Settings_ExportPdfSignatureLines;
  export_presets: Shared_ExportOverview_Settings_ExportPresets;
};

export type Shared_ExportOverview_CanExportFullPeriod = boolean;

export type Shared_ExportOverview_EnabledPresets = Shared_AppSettings_ExportPresets;

export type Shared_ExportOverview_FullPeriodBlockReason = string | null;

export type Shared_ExportOverview_Period = Shared_PayPeriodSummary;

export type Shared_ExportOverview_RecentExports = Shared_ExportRecords;

export type Shared_ExportOverview_RevisionDiff = Shared_ExportRevisionDiff | null;

export type Shared_ExportOverview = {
  approvedPeopleForFinalPay: Shared_ExportOverview_ApprovedPeople;
  canExportFullPeriod: Shared_ExportOverview_CanExportFullPeriod;
  enabledPresets: Shared_ExportOverview_EnabledPresets;
  fullPeriodBlockReason: Shared_ExportOverview_FullPeriodBlockReason;
  missingPayrollIds: Shared_ExportOverview_MissingPayrollPeople;
  period: Shared_ExportOverview_Period;
  presetIssues: Shared_ExportOverview_PresetIssues;
  recentExports: Shared_ExportOverview_RecentExports;
  revisionDiff: Shared_ExportOverview_RevisionDiff;
  settings: Shared_ExportOverview_Settings;
};

/**
 * Shared - Export Download Result.
 *
 * @since 1.0.0
 */
export type Shared_ExportDownloadResult_Content = Buffer;

export type Shared_ExportDownloadResult_ContentType = string;

export type Shared_ExportDownloadResult_ExportId = number;

export type Shared_ExportDownloadResult_FileName = string;

export type Shared_ExportDownloadResult_FileSha256 = string;

export type Shared_ExportDownloadResult_IsDraft = boolean;

export type Shared_ExportDownloadResult_Revision = number;

export type Shared_ExportDownloadResult = {
  content: Shared_ExportDownloadResult_Content;
  contentType: Shared_ExportDownloadResult_ContentType;
  exportId: Shared_ExportDownloadResult_ExportId;
  fileName: Shared_ExportDownloadResult_FileName;
  fileSha256: Shared_ExportDownloadResult_FileSha256;
  isDraft: Shared_ExportDownloadResult_IsDraft;
  revision: Shared_ExportDownloadResult_Revision;
};
