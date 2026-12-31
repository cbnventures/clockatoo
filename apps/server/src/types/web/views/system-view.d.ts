import type {
  Dispatch,
  FormEvent,
  JSX,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_FieldErrorMap,
  Web_Shared_SetupChecklist,
} from '../shared.d.ts';
import type { Web_Views_PrivacyView_LegalHoldRecord } from './privacy-view.d.ts';

/**
 * System View.
 *
 * @since 1.0.0
 */
export type Web_Views_SystemView_RunRecord = {
  details: Record<string, unknown>;
  jobKey: 'backup' | 'cleanup' | 'integrity_check';
  lastLocalDate: string;
  lastRunAt: string;
  status: 'failed' | 'ok';
  summary: string;
};

export type Web_Views_SystemView_BackupFile = {
  fileName: string;
  modifiedAt: string;
  sizeBytes: number;
};

export type Web_Views_SystemView_Response = {
  activeLegalHolds: Web_Views_PrivacyView_LegalHoldRecord[];
  appVersion: string;
  backupKeepDays: number;
  backups: Web_Views_SystemView_BackupFile[];
  clientIpHeader: string;
  friendlyTimeZone: string | null;
  nodeVersion: string;
  passkeyHostnames: string[];
  publicBaseUrl: string | null;
  publicBaseUrlEnvironment: string | null;
  effectivePublicBaseUrl: string;
  runs: {
    backup: Web_Views_SystemView_RunRecord | null;
    cleanup: Web_Views_SystemView_RunRecord | null;
    integrityCheck: Web_Views_SystemView_RunRecord | null;
  };
  securityDefaults: {
    phone_session_days: number;
    staff_idle_timeout_minutes: number;
  };
  securitySettings: {
    phone_session_days: number;
    staff_idle_timeout_minutes: number;
  };
  seenAddress: string | null;
  serverTime: string;
  setupChecklist: Web_Shared_SetupChecklist;
  sqliteVersion: string;
  timeZone: string | null;
  trustedProxies: string[];
  visitorMode: string;
  visitorModeLabel: string;
};

export type Web_Views_SystemView_Props = {
  onSessionRefresh: () => Promise<void>;
};

export type Web_Views_SystemView_Returns = JSX.Element;

export type Web_Views_SystemView_Bool = boolean;

export type Web_Views_SystemView_Number = number;

export type Web_Views_SystemView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_SystemView_Data = Web_Views_SystemView_Response | undefined;

export type Web_Views_SystemView_DataState = [
  Web_Views_SystemView_Response | undefined,
  Dispatch<SetStateAction<Web_Views_SystemView_Response | undefined>>,
];

export type Web_Views_SystemView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_SystemView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_SystemView_OptionalStringState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_SystemView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_SystemView_LoadFn = () => Promise<void>;

export type Web_Views_SystemView_ActionFn = () => Promise<void>;

export type Web_Views_SystemView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => void;

export type Web_Views_SystemView_SystemResult = Web_Shared_ApiResult<Web_Views_SystemView_Response>;

export type Web_Views_SystemView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Views_SystemView_PublicUrlState = [string, Dispatch<SetStateAction<string>>];

export type Web_Views_SystemView_String = string;

export type Web_Views_SystemView_SetPublicUrl = Dispatch<SetStateAction<string>>;

export type Web_Views_SystemView_LinkUrl = URL | null;

export type Web_Views_SystemView_LinkHostname = string | undefined;

export type Web_Views_SystemView_Result = Web_Shared_ApiResult<unknown>;

export type Web_Views_SystemView_Issues = Web_Shared_FieldErrorMap;

export type Web_Views_SystemView_IntegrityRun = Web_Views_SystemView_RunRecord | null;
