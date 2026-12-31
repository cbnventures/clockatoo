/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_ErrorIssue_Field = string;

export type Web_Shared_ErrorIssue_Message = string;

export type Web_Shared_ErrorIssue = {
  field: Web_Shared_ErrorIssue_Field;
  message: Web_Shared_ErrorIssue_Message;
};

export type Web_Shared_ErrorIssues = Web_Shared_ErrorIssue[];

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_ApiError_Code = string;

export type Web_Shared_ApiError_Issues = Web_Shared_ErrorIssues | undefined;

export type Web_Shared_ApiError_Message = string;

export type Web_Shared_ApiError = {
  code: Web_Shared_ApiError_Code;
  issues?: Web_Shared_ApiError_Issues;
  message: Web_Shared_ApiError_Message;
};

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_ApiResult<Data> = {
  data?: Data;
  error?: Web_Shared_ApiError;
  ok: boolean;
  status: number;
};

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_AddressChangeBanner = {
  distinctDevices: number;
  refusedCount: number;
  suggestedAddress: string;
  suggestedCidr: string;
};

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_PersonRole = 'admin' | 'employee' | 'manager';

export type Web_Shared_PersonStatus = 'active' | 'archived';

export type Web_Shared_UserRole = 'admin' | 'manager';

export type Web_Shared_UserStatus = 'active' | 'archived';

export type Web_Shared_UserSummary = {
  createdAt: string;
  displayName: string;
  hasPassword: boolean;
  id: number;
  lastSignInAt: string | null;
  role: Web_Shared_UserRole;
  signInName: string;
  status: Web_Shared_UserStatus;
  username: string;
};

export type Web_Shared_PersonDevice = {
  expiresAt: string;
  id: number;
  label: string;
  lastSeenAt: string;
  signedInAt: string;
};

export type Web_Shared_GeoPoint = {
  latitude: number;
  longitude: number;
};

export type Web_Shared_GeofenceMode = 'circle' | 'polygon';

export type Web_Shared_PersonGeofenceOverride = 'anywhere' | 'custom' | 'office';

export type Web_Shared_PersonSummary = {
  checkinName: string;
  displayName: string;
  firstName: string;
  geofenceLatitude: number | null;
  geofenceLongitude: number | null;
  geofenceMode: Web_Shared_GeofenceMode;
  geofenceOverride: Web_Shared_PersonGeofenceOverride;
  geofencePolygon: Web_Shared_GeoPoint[] | null;
  geofenceRadiusM: number;
  hasPin: boolean;
  id: number;
  lastName: string;
  locationExempt: boolean;
  overtimeEligible: boolean;
  payrollId: string | null;
  photoExempt: boolean;
  status: Web_Shared_PersonStatus;
};

export type Web_Shared_PersonWithDevices = Web_Shared_PersonSummary & {
  devices: Web_Shared_PersonDevice[];
};

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_ActiveNotice = {
  acknowledged: boolean;
  bodyMarkdown: string;
  publishedAt: string;
  version: string;
};

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_SetupChecklist = {
  companyAndTimeZone: boolean;
  officeLocation: boolean;
  payPeriod: boolean;
  ready: boolean;
  staffNotice: boolean;
};

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_DeviceSession = {
  deviceId: number;
  expiresAt: string;
  label: string;
  person: Web_Shared_PersonSummary;
};

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_SystemNotification = {
  id: string;
  message: string;
  severity: 'error' | 'info' | 'warning';
  targetSection?: string;
  targetView: 'review' | 'settings';
  title: string;
};

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_SessionPayload = {
  baseUrl?: string;
  activeNotice: Web_Shared_ActiveNotice | null;
  addressChangeBanner: Web_Shared_AddressChangeBanner | null;
  companyName: string | null;
  device: Web_Shared_DeviceSession | null;
  friendlyTimeZone: string | null;
  insecureHttpBlocked: boolean;
  needsFirstAdmin: boolean;
  noticeAckRequired: boolean;
  notifications?: Web_Shared_SystemNotification[];
  openReviewCount: number;
  person: Web_Shared_UserSummary | null;
  serverTime: string;
  setupChecklist: Web_Shared_SetupChecklist;
  staff: Web_Shared_UserSummary | null;
  timeZone: string | null;
};

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_EditReasonCode = 'client_site' | 'employee_request' | 'forgot_clock_in' | 'forgot_clock_out' | 'mistake_punch' | 'other' | 'paid_time_off' | 'remote_work';

export type Web_Shared_TimeEntryType = 'client_site' | 'holiday' | 'pto' | 'remote' | 'sick' | 'worked';

export type Web_Shared_ReviewItemKind = 'fix_request' | 'location_unclear' | 'long_shift' | 'missing_clock_out' | 'no_location' | 'no_photo' | 'notice_not_acknowledged' | 'outside_area' | 'short_meal_break' | 'short_shift';

export type Web_Shared_ReviewItemState = 'accepted' | 'declined' | 'open' | 'resolved';

export type Web_Shared_PayPeriodSummary = {
  endDate: string;
  hasEnded?: boolean;
  id: number;
  lockedAt?: string | null;
  lockedBy?: number | null;
  lockedByName?: string | null;
  revision: number;
  startDate: string;
  state: 'locked' | 'open';
};

export type Web_Shared_RuleSnapshot = {
  meal_deduction_enabled: boolean;
  meal_deduction_minutes: number;
  meal_deduction_threshold_hours: number;
  paid_short_break_minutes: number;
  rounding_minutes: 0 | 5 | 6 | 15;
  short_meal_break_upper_minutes: number;
  weekly_overtime_hours: number;
  workweek_start_day: number;
  workweek_start_hour: number;
};

export type Web_Shared_RuleVersionRecord = {
  effectiveDate: string;
  effectiveFrom: string;
  id: number;
  publishedBy: number;
  reason: string | null;
  rules: Web_Shared_RuleSnapshot;
};

export type Web_Shared_TransitionComparison = {
  newWeekOvertimeMinutes: number;
  oldWeekOvertimeMinutes: number;
  selectedMethod: 'new_week' | 'old_week';
};

export type Web_Shared_PeriodPersonSignoff = {
  approvedAt: string | null;
  approvedBy: number | null;
  approvedByName: string | null;
  confirmedAt: string | null;
  ownTimesheet: boolean;
};

export type Web_Shared_PeriodRevisionRecord = {
  id: number;
  lockedAt: string;
  lockedBy: number;
  lockedByName: string;
  payPeriodId: number;
  revision: number;
  totalsJson: string;
};

export type Web_Shared_PeriodTimesheetRow = {
  approveBlockReason: string | null;
  canApprove: boolean;
  displayName: string;
  hasDstChangeNight: boolean;
  hasOpenShift: boolean;
  hasTimeInPeriod: boolean;
  hasWeekStillOpen: boolean;
  hasWorkweekChanged: boolean;
  isReadyToApprove: boolean;
  openFixRequestsCount: number;
  openFlagsCount: number;
  overtimeEligible: boolean;
  payrollId: string | null;
  personId: number;
  role: Web_Shared_PersonRole;
  signoff: Web_Shared_PeriodPersonSignoff;
  status: Web_Shared_PersonStatus;
  totals: Web_Shared_TimesheetTotals;
};

export type Web_Shared_RulesAppSettings = {
  blocked_capture_action: 'accept_and_flag' | 'refuse';
  double_tap_guard_seconds: number;
  employee_confirmation_required: boolean;
  failed_capture_action: 'accept_and_flag' | 'refuse';
  flag_location_unclear_enabled: boolean;
  flag_long_shift_enabled: boolean;
  flag_no_location_enabled: boolean;
  flag_no_photo_enabled: boolean;
  flag_outside_area_enabled: boolean;
  flag_short_shift_enabled: boolean;
  location_unclear_accuracy_m: number;
  meal_deduction_enabled: boolean;
  meal_deduction_minutes: number;
  meal_deduction_threshold_hours: number;
  missing_clock_out_hours: number;
  near_overtime_hours: number;
  outside_area_action: 'accept_and_flag' | 'refuse';
  paid_short_break_minutes: number;
  pay_period_anchor_date: string | null;
  pay_period_type: 'biweekly' | 'monthly' | 'semimonthly' | 'weekly';
  rounding_minutes: 0 | 5 | 6 | 15;
  short_meal_break_upper_minutes: number;
  short_shift_minutes: number;
  weekly_overtime_hours: number;
  workweek_start_day: number;
  workweek_start_hour: number;
};

export type Web_Shared_TimeEntryOrigin = 'employee_request' | 'manager_entry' | 'punch' | 'system';

export type Web_Shared_PunchLocationResult = 'away' | 'exempt' | 'inside' | 'notice_pending' | 'outside' | 'shared_device' | 'unavailable' | 'unclear';

export type Web_Shared_PunchPhotoResult = 'captured' | 'exempt' | 'failed' | 'notice_pending';

export type Web_Shared_PunchLocationEvidence = {
  accuracyM: number | null;
  distanceM: number | null;
  geofenceMode?: Web_Shared_GeofenceMode;
  geofencePolygon?: Web_Shared_GeoPoint[] | null;
  hasCoordinates: boolean;
  latitude: number | null;
  locationResult: Web_Shared_PunchLocationResult;
  longitude: number | null;
  officeLatitude: number | null;
  officeLongitude: number | null;
  officeName: string | null;
  officeRadiusM: number | null;
  punchId: number;
  recordedAt: string;
};

export type Web_Shared_PunchSummary = {
  hasLocationEvidence: boolean;
  hasPhoto: boolean;
  id: number;
  kind: 'in' | 'out';
  location: Web_Shared_PunchLocationEvidence | null;
  locationResult: Web_Shared_PunchLocationResult;
  photoResult: Web_Shared_PunchPhotoResult;
  recordedAt: string;
};

export type Web_Shared_TimeEntryRecord = {
  endAt: string | null;
  endPunchId: number | null;
  id: number;
  minutes: number | null;
  missedMealBreak: boolean;
  note: string | null;
  origin: Web_Shared_TimeEntryOrigin;
  payPeriodId: number;
  personId: number;
  siteName: string | null;
  startAt: string | null;
  startPunchId: number | null;
  status: 'active' | 'voided';
  type: Web_Shared_TimeEntryType;
  workDate: string;
};

export type Web_Shared_ReviewItemRecord = {
  breakDecision: 'keep_unpaid' | 'pay' | null;
  decisionNote: string | null;
  gapEndAt?: string | null;
  gapMinutes?: number | null;
  gapStartAt?: string | null;
  gapStartEntryId?: number | null;
  id: number;
  kind: Web_Shared_ReviewItemKind;
  personDisplayName: string;
  personId: number;
  punch: Web_Shared_PunchSummary | null;
  punchId: number | null;
  raisedAt: string;
  requestDate: string | null;
  requestEndAt: string | null;
  requestMissedMealBreak: boolean;
  requestNote: string | null;
  requestSiteName: string | null;
  requestStartAt: string | null;
  requestType: 'client_site' | 'remote' | 'worked' | null;
  state: Web_Shared_ReviewItemState;
  timeEntry: Web_Shared_TimeEntryRecord | null;
  timeEntryId: number | null;
};

export type Web_Shared_HistoryRecord = {
  action: string;
  actorId: number | null;
  actorLabel: string;
  actorType: 'person' | 'system';
  correlationId: string | null;
  entityId: string | null;
  entityType: string;
  fieldName: string | null;
  id: number;
  newValue: string | null;
  occurredAt: string;
  oldValue: string | null;
  origin: string | null;
  reasonCode: string | null;
  reasonNote: string | null;
  summary: string;
};

export type Web_Shared_RefusedPunchRecord = {
  attemptedAt: string;
  clientIp: string | null;
  deviceId: number | null;
  deviceLabel: string | null;
  id: number;
  personDisplayName: string | null;
  personId: number | null;
  reason: string;
};

export type Web_Shared_TimesheetTotals = {
  holidayMinutes: number;
  ptoMinutes: number;
  regularMinutes: number;
  roundingDiffMinutes: number;
  sickMinutes: number;
  totalMinutes: number;
  weeklyOvertimeMinutes: number;
  workedMinutes: number;
};

export type Web_Shared_TimesheetEntryView = Web_Shared_TimeEntryRecord & {
  durationMinutes: number;
  effectiveEndAt?: string | null;
  effectiveStartAt?: string | null;
  endPunch: Web_Shared_PunchSummary | null;
  endZoneAbbr?: string | null;
  mealDeductionCancelled?: boolean;
  mealDeductionMinutes?: number;
  openFlags: Web_Shared_ReviewItemRecord[];
  paidBreakBeforeMinutes?: number;
  roundingDiffMinutes?: number;
  showTimeZoneAbbr?: boolean;
  startPunch: Web_Shared_PunchSummary | null;
  startZoneAbbr?: string | null;
  unpaidBreakBeforeMinutes?: number;
};

export type Web_Shared_TimesheetWeekGroup = {
  dstWeekHours?: number | null;
  entries: Web_Shared_TimesheetEntryView[];
  totals: Web_Shared_TimesheetTotals;
  transitionComparison?: Web_Shared_TransitionComparison | null;
  weekEndDate: string;
  weekStartDate: string;
  weekStillOpen?: boolean;
  workweekChanged?: boolean;
};

export type Web_Shared_TodayPersonCard = {
  clockedInSince: string | null;
  clockedOutAt: string | null;
  displayName: string;
  firstName: string;
  lastName: string;
  latestPunch: Web_Shared_PunchSummary | null;
  minutesToday: number;
  nonWorkedMinutesToday: number;
  openEntryId: number | null;
  openFlags: Web_Shared_ReviewItemRecord[];
  overtimeEligible: boolean;
  overtimeStatus: 'in_overtime' | 'near_overtime' | 'normal';
  payrollId: string | null;
  personId: number;
  role: Web_Shared_PersonRole;
  status: 'clocked_in' | 'clocked_out' | 'not_in';
  usesTimeClock: boolean;
  workweekWorkedMinutes: number;
};

export type Web_Shared_PhotoModalTarget = {
  caption: string;
  punchId: number;
  title: string;
};

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_SelectOption = {
  label: string;
  value: string;
};

export type Web_Shared_SelectOptions = Web_Shared_SelectOption[];

/**
 * Shared.
 *
 * @since 1.0.0
 */
export type Web_Shared_FieldErrorMap = Record<string, string>;

/**
 * Shared - Exports.
 *
 * @since 1.0.0
 */
export type Web_Shared_ExportFormat = 'csv_daily' | 'csv_period' | 'csv_workweek' | 'pdf' | 'preset' | 'xlsx';

export type Web_Shared_ExportPreset = 'adp_run' | 'paychex_flex' | 'quickbooks_payroll';

export type Web_Shared_ExportAdpPayFrequency = 'B' | 'M' | 'Q' | 'S' | 'W';

export type Web_Shared_ExportSettings = {
  export_adp_company_code: string | null;
  export_adp_pay_frequency: Web_Shared_ExportAdpPayFrequency | null;
  export_adp_rate_code: string | null;
  export_code_double_time: string | null;
  export_code_holiday: string | null;
  export_code_overtime: string | null;
  export_code_pto: string | null;
  export_code_regular: string | null;
  export_code_sick: string | null;
  export_csv_date_format: 'MM/DD/YYYY' | 'YYYY-MM-DD';
  export_hours_format: 'decimal' | 'hours_minutes';
  export_paychex_client_id: string | null;
  export_pdf_signature_lines: boolean;
  export_presets: Web_Shared_ExportPreset[];
};

export type Web_Shared_ExportRecord = {
  fileName: string;
  fileSha256: string;
  format: Web_Shared_ExportFormat;
  generatedAt: string;
  generatedBy: number;
  generatedByName: string;
  id: number;
  isDraft: boolean;
  payPeriodId: number;
  personDisplayName: string | null;
  personId: number | null;
  preset: Web_Shared_ExportPreset | null;
  revision: number;
};

export type Web_Shared_ExportRevisionDiffRow = {
  displayName: string;
  doubleTimeDeltaMinutes: number;
  firstName: string;
  holidayDeltaMinutes: number;
  lastName: string;
  payrollId: string | null;
  personId: number;
  ptoDeltaMinutes: number;
  regularDeltaMinutes: number;
  sickDeltaMinutes: number;
  summary: string;
  totalDeltaMinutes: number;
  weekEndDate: string;
  weeklyOvertimeDeltaMinutes: number;
  weekStartDate: string;
};

export type Web_Shared_ExportRevisionDiff = {
  currentRevision: number;
  previousRevision: number;
  rows: Web_Shared_ExportRevisionDiffRow[];
};

export type Web_Shared_ExportApprovedPerson = {
  displayName: string;
  hasPayrollId: boolean;
  payrollId: string | null;
  personId: number;
};

export type Web_Shared_ExportMissingPayrollPerson = {
  displayName: string;
  personId: number;
};

export type Web_Shared_ExportOverview = {
  approvedPeopleForFinalPay: Web_Shared_ExportApprovedPerson[];
  canExportFullPeriod: boolean;
  enabledPresets: Web_Shared_ExportPreset[];
  fullPeriodBlockReason: string | null;
  missingPayrollIds: Web_Shared_ExportMissingPayrollPerson[];
  period: Web_Shared_PayPeriodSummary;
  presetIssues: Record<Web_Shared_ExportPreset, string[]>;
  recentExports: Web_Shared_ExportRecord[];
  revisionDiff: Web_Shared_ExportRevisionDiff | null;
  settings: {
    export_csv_date_format: 'MM/DD/YYYY' | 'YYYY-MM-DD';
    export_hours_format: 'decimal' | 'hours_minutes';
    export_pdf_signature_lines: boolean;
    export_presets: Web_Shared_ExportPreset[];
  };
};

export type Web_Shared_DownloadMeta = {
  exportId: number | null;
  fileName: string;
  fileSha256: string | null;
  isDraft: boolean;
  revision: number | null;
};
