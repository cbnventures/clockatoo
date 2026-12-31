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
  Web_Shared_ExportApprovedPerson,
  Web_Shared_ExportFormat,
  Web_Shared_ExportOverview,
  Web_Shared_ExportPreset,
  Web_Shared_FieldErrorMap,
  Web_Shared_PayPeriodSummary,
  Web_Shared_PeriodRevisionRecord,
  Web_Shared_PeriodTimesheetRow,
  Web_Shared_PersonRole,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';

/**
 * Timesheets View.
 *
 * @since 1.0.0
 */
export type Web_Views_TimesheetsView_PeriodsResponse = {
  periods: Web_Shared_PayPeriodSummary[];
};

export type Web_Views_TimesheetsView_BoardResponse = {
  allRowsCount: number;
  approvedCount: number;
  canLock: boolean;
  canReopen: boolean;
  employeeConfirmationRequired: boolean;
  hasDstChangeNight: boolean;
  hasWeekStillOpen: boolean;
  hasWorkweekChanged: boolean;
  lockBlockReason: string | null;
  payPeriods: Web_Shared_PayPeriodSummary[];
  period: Web_Shared_PayPeriodSummary;
  readyCount: number;
  revisions: Web_Shared_PeriodRevisionRecord[];
  rows: Web_Shared_PeriodTimesheetRow[];
};

export type Web_Views_TimesheetsView_Props = {
  currentRole: Web_Shared_PersonRole;
  initialPayPeriodId?: number | undefined;
  onOpenPersonTimesheet: (personId: number, payPeriodId: number) => void;
  onSessionRefresh: () => Promise<void>;
  timeZone: string | null;
};

export type Web_Views_TimesheetsView_Returns = JSX.Element;

export type Web_Views_TimesheetsView_Board = Web_Views_TimesheetsView_BoardResponse | undefined;

export type Web_Views_TimesheetsView_BoardState = [
  Web_Views_TimesheetsView_Board,
  Dispatch<SetStateAction<Web_Views_TimesheetsView_Board>>,
];

export type Web_Views_TimesheetsView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_TimesheetsView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_TimesheetsView_MessageState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_TimesheetsView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_TimesheetsView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_TimesheetsView_PeriodsResult = Web_Shared_ApiResult<Web_Views_TimesheetsView_PeriodsResponse>;

export type Web_Views_TimesheetsView_BoardResult = Web_Shared_ApiResult<Web_Views_TimesheetsView_BoardResponse>;

export type Web_Views_TimesheetsView_ApproveReadyResponse = {
  approvedPersonIds: number[];
  count: number;
};

export type Web_Views_TimesheetsView_ApproveReadyResult = Web_Shared_ApiResult<Web_Views_TimesheetsView_ApproveReadyResponse>;

export type Web_Views_TimesheetsView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Views_TimesheetsView_LoadBoardFn = (payPeriodId?: string, needsApproval?: boolean) => Promise<void>;

export type Web_Views_TimesheetsView_PersonActionFn = (personId: number, displayName: string) => Promise<void>;

export type Web_Views_TimesheetsView_VoidAsync = () => Promise<void>;

export type Web_Views_TimesheetsView_VoidFn = () => void;

export type Web_Views_TimesheetsView_BoolRef = RefObject<boolean>;

export type Web_Views_TimesheetsView_DialogRef = RefObject<HTMLElement | null>;

export type Web_Views_TimesheetsView_ErrorRef = RefObject<HTMLDivElement | null>;

export type Web_Views_TimesheetsView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_TimesheetsView_SelectOptions = Web_Shared_SelectOptions;

export type Web_Views_TimesheetsView_PeriodMaybe = Web_Shared_PayPeriodSummary | undefined;

export type Web_Views_TimesheetsView_String = string;

export type Web_Views_TimesheetsView_StringMaybe = string | undefined;

export type Web_Views_TimesheetsView_Bool = boolean;

export type Web_Views_TimesheetsView_Number = number;

export type Web_Views_TimesheetsView_ExportOverviewResponse = Web_Shared_ExportOverview;

export type Web_Views_TimesheetsView_ExportOverview = Web_Shared_ExportOverview | undefined;

export type Web_Views_TimesheetsView_ExportOverviewState = [
  Web_Views_TimesheetsView_ExportOverview,
  Dispatch<SetStateAction<Web_Views_TimesheetsView_ExportOverview>>,
];

export type Web_Views_TimesheetsView_ExportOverviewResult = Web_Shared_ApiResult<Web_Shared_ExportOverview>;

export type Web_Views_TimesheetsView_LoadExportOverviewFn = (payPeriodId: string) => Promise<void>;

export type Web_Views_TimesheetsView_DownloadFn = (format: Web_Shared_ExportFormat, preset?: Web_Shared_ExportPreset, personId?: number) => Promise<void>;

export type Web_Views_TimesheetsView_DownloadResult = Web_Shared_ApiResult<Web_Shared_DownloadMeta>;

export type Web_Views_TimesheetsView_DownloadBody = {
  format: Web_Shared_ExportFormat;
  personId?: number | undefined;
  preset?: Web_Shared_ExportPreset | undefined;
};

export type Web_Views_TimesheetsView_ApprovedPersonMaybe = Web_Shared_ExportApprovedPerson | undefined;

export type Web_Views_TimesheetsView_Issues = string[];
