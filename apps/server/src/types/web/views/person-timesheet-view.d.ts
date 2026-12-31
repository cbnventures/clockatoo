import type {
  Dispatch,
  FormEvent,
  JSX,
  RefObject,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_DownloadMeta,
  Web_Shared_ExportFormat,
  Web_Shared_ExportOverview,
  Web_Shared_ExportPreset,
  Web_Shared_FieldErrorMap,
  Web_Shared_HistoryRecord,
  Web_Shared_PayPeriodSummary,
  Web_Shared_PeriodPersonSignoff,
  Web_Shared_PeriodRevisionRecord,
  Web_Shared_PersonRole,
  Web_Shared_PersonSummary,
  Web_Shared_PhotoModalTarget,
  Web_Shared_PunchLocationEvidence,
  Web_Shared_SelectOptions,
  Web_Shared_TimesheetEntryView,
  Web_Shared_TimesheetTotals,
  Web_Shared_TimesheetWeekGroup,
} from '../shared.d.ts';

/**
 * Person Timesheet View.
 *
 * @since 1.0.0
 */
export type Web_Views_PersonTimesheetView_TimesheetResponse = {
  approveBlockReason: string | null;
  canApprove: boolean;
  canEdit: boolean;
  changes: Web_Shared_HistoryRecord[];
  hasDstChangeNight: boolean;
  hasOpenShift: boolean;
  hasWeekStillOpen: boolean;
  hasWorkweekChanged: boolean;
  mealDeductionEnabled: boolean;
  openPeriodFixRequestsCount: number;
  openPeriodFlagsCount: number;
  payPeriods: Web_Shared_PayPeriodSummary[];
  period: Web_Shared_PayPeriodSummary;
  person: Web_Shared_PersonSummary;
  revisions: Web_Shared_PeriodRevisionRecord[];
  signoff: Web_Shared_PeriodPersonSignoff;
  totals: Web_Shared_TimesheetTotals;
  weeks: Web_Shared_TimesheetWeekGroup[];
};

export type Web_Views_PersonTimesheetView_PeopleResponse = {
  people: Web_Shared_PersonSummary[];
};

export type Web_Views_PersonTimesheetView_LocationResponse = {
  location: Web_Shared_PunchLocationEvidence;
};

export type Web_Views_PersonTimesheetView_Props = {
  currentPersonId: number;
  currentRole: Web_Shared_PersonRole;
  initialEditEntryId?: number | undefined;
  initialPayPeriodId?: number | undefined;
  initialPersonId?: number | undefined;
  onBackToTimesheets?: (() => void) | undefined;
  onOpenMyTime: () => void;
  onSessionRefresh: () => Promise<void>;
  timeZone: string | null;
};

export type Web_Views_PersonTimesheetView_Returns = JSX.Element;

export type Web_Views_PersonTimesheetView_Timesheet = Web_Views_PersonTimesheetView_TimesheetResponse | undefined;

export type Web_Views_PersonTimesheetView_TimesheetState = [
  Web_Views_PersonTimesheetView_Timesheet,
  Dispatch<SetStateAction<Web_Views_PersonTimesheetView_Timesheet>>,
];

export type Web_Views_PersonTimesheetView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_PersonTimesheetView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_PersonTimesheetView_MessageState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_PersonTimesheetView_PhotoState = [
  Web_Shared_PhotoModalTarget | undefined,
  Dispatch<SetStateAction<Web_Shared_PhotoModalTarget | undefined>>,
];

export type Web_Views_PersonTimesheetView_LocationMap = Record<string, Web_Shared_PunchLocationEvidence>;

export type Web_Views_PersonTimesheetView_LocationMapState = [
  Web_Views_PersonTimesheetView_LocationMap,
  Dispatch<SetStateAction<Web_Views_PersonTimesheetView_LocationMap>>,
];

export type Web_Views_PersonTimesheetView_FormMode = {
  entry?: Web_Shared_TimesheetEntryView | undefined;
  mode: 'add' | 'clock_out' | 'edit' | 'void';
} | undefined;

export type Web_Views_PersonTimesheetView_FormModeState = [
  Web_Views_PersonTimesheetView_FormMode,
  Dispatch<SetStateAction<Web_Views_PersonTimesheetView_FormMode>>,
];

export type Web_Views_PersonTimesheetView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_PersonTimesheetView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_PersonTimesheetView_PeopleResult = Web_Shared_ApiResult<Web_Views_PersonTimesheetView_PeopleResponse>;

export type Web_Views_PersonTimesheetView_TimesheetResult = Web_Shared_ApiResult<Web_Views_PersonTimesheetView_TimesheetResponse>;

export type Web_Views_PersonTimesheetView_LocationResult = Web_Shared_ApiResult<Web_Views_PersonTimesheetView_LocationResponse>;

export type Web_Views_PersonTimesheetView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>> | undefined;

export type Web_Views_PersonTimesheetView_LoadPeopleFn = () => Promise<void>;

export type Web_Views_PersonTimesheetView_LoadTimesheetFn = (personId: string, payPeriodId?: string) => Promise<void>;

export type Web_Views_PersonTimesheetView_LoadLocationFn = (punchId: number) => Promise<void>;

export type Web_Views_PersonTimesheetView_AcceptFlagFn = (flagId: number, breakDecision?: 'keep_unpaid' | 'pay') => Promise<void>;

export type Web_Views_PersonTimesheetView_ApproveFn = () => Promise<void>;

export type Web_Views_PersonTimesheetView_OpenFormFn = (mode: 'add' | 'clock_out' | 'edit' | 'void', entry?: Web_Shared_TimesheetEntryView) => void;

export type Web_Views_PersonTimesheetView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_PersonTimesheetView_SelectOptions = Web_Shared_SelectOptions;

export type Web_Views_PersonTimesheetView_Bool = boolean;

export type Web_Views_PersonTimesheetView_String = string;

export type Web_Views_PersonTimesheetView_Number = number;

export type Web_Views_PersonTimesheetView_LocationEvidence = Web_Shared_PunchLocationEvidence | undefined;

export type Web_Views_PersonTimesheetView_FirstPerson = Web_Shared_PersonSummary | undefined;

export type Web_Views_PersonTimesheetView_LocationItem = Web_Shared_PunchLocationEvidence;

export type Web_Views_PersonTimesheetView_ConsumedEditIdRef = RefObject<number | undefined>;

export type Web_Views_PersonTimesheetView_DownloadBody = {
  format: Web_Shared_ExportFormat;
  personId: number;
  preset?: Web_Shared_ExportPreset | undefined;
};

export type Web_Views_PersonTimesheetView_DownloadFn = (format: Web_Shared_ExportFormat, preset?: Web_Shared_ExportPreset) => Promise<void>;

export type Web_Views_PersonTimesheetView_DownloadResult = Web_Shared_ApiResult<Web_Shared_DownloadMeta>;

export type Web_Views_PersonTimesheetView_ExportOverviewResponse = Web_Shared_ExportOverview;

export type Web_Views_PersonTimesheetView_ExportOverview = Web_Shared_ExportOverview | undefined;

export type Web_Views_PersonTimesheetView_ExportOverviewState = [
  Web_Views_PersonTimesheetView_ExportOverview,
  Dispatch<SetStateAction<Web_Views_PersonTimesheetView_ExportOverview>>,
];

export type Web_Views_PersonTimesheetView_ExportOverviewResult = Web_Shared_ApiResult<Web_Shared_ExportOverview>;

export type Web_Views_PersonTimesheetView_PresetIssues = string[];

export type Web_Views_PersonTimesheetView_BoolRef = RefObject<boolean>;

export type Web_Views_PersonTimesheetView_DialogRef = RefObject<HTMLElement | null>;

export type Web_Views_PersonTimesheetView_ErrorRef = RefObject<HTMLDivElement | null>;

export type Web_Views_PersonTimesheetView_VoidFn = () => void;
