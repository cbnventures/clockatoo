import type {
  Dispatch,
  JSX,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_SessionPayload,
} from './shared.d.ts';
import type { Web_Views_ReviewView_KindFilter } from './views/review-view.d.ts';

/**
 * App.
 *
 * @since 1.0.0
 */
export type Web_App_ActiveTab = 'review' | 'security' | 'settings' | 'timesheets' | 'today';

export type Web_App_SettingsSection = 'exports' | 'history' | 'notice' | 'office' | 'people' | 'privacy' | 'rules' | 'setup' | 'system' | 'users';

export type Web_App_HashAction = {
  kind: 'set-password';
  token: string;
} | undefined;

export type Web_App_ChecklistItem = {
  done: boolean;
  key: string;
  label: string;
};

export type Web_App_ChecklistItems = Web_App_ChecklistItem[];

export type Web_App_App_Returns = JSX.Element;

export type Web_App_App_ActiveTabState = [
  Web_App_ActiveTab,
  Dispatch<SetStateAction<Web_App_ActiveTab>>,
];

export type Web_App_App_SettingsSectionState = [
  Web_App_SettingsSection,
  Dispatch<SetStateAction<Web_App_SettingsSection>>,
];

export type Web_App_App_ReviewKindState = [
  Web_Views_ReviewView_KindFilter,
  Dispatch<SetStateAction<Web_Views_ReviewView_KindFilter>>,
];

export type Web_App_App_SelectedPersonId = number | undefined;

export type Web_App_App_SelectedPersonIdState = [
  Web_App_App_SelectedPersonId,
  Dispatch<SetStateAction<Web_App_App_SelectedPersonId>>,
];

export type Web_App_App_SelectedPayPeriodId = number | undefined;

export type Web_App_App_SelectedPayPeriodIdState = [
  Web_App_App_SelectedPayPeriodId,
  Dispatch<SetStateAction<Web_App_App_SelectedPayPeriodId>>,
];

export type Web_App_App_EditEntryId = number | undefined;

export type Web_App_App_EditEntryIdState = [
  Web_App_App_EditEntryId,
  Dispatch<SetStateAction<Web_App_App_EditEntryId>>,
];

export type Web_App_App_HashActionState = [
  Web_App_HashAction,
  Dispatch<SetStateAction<Web_App_HashAction>>,
];

export type Web_App_App_SessionState = [
  Web_Shared_SessionPayload | undefined,
  Dispatch<SetStateAction<Web_Shared_SessionPayload | undefined>>,
];

export type Web_App_App_Session = Web_Shared_SessionPayload | undefined;

export type Web_App_App_LoadErrorState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_App_App_ServerOffsetState = [
  number,
  Dispatch<SetStateAction<number>>,
];

export type Web_App_App_NowState = [
  number,
  Dispatch<SetStateAction<number>>,
];

export type Web_App_App_SessionResult = Web_Shared_ApiResult<Web_Shared_SessionPayload>;

export type Web_App_App_GenericResult = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_App_App_LoadSession = () => Promise<void>;

export type Web_App_App_ParsedServerTime = number;

export type Web_App_App_Timer = ReturnType<typeof setInterval>;

export type Web_App_App_FormattedTime = string;

export type Web_App_App_ChecklistItems = Web_App_ChecklistItems;

export type Web_App_App_Bool = boolean;

export type Web_App_App_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_App_App_OpenTimesheetFn = (personId: number, editEntryId?: number) => void;

export type Web_App_App_NavigateToView = (view: Web_App_ActiveTab) => void;

export type Web_App_App_StopHistory = () => void;

export type Web_App_App_AccountName = string;

export type Web_App_App_AccountDetail = string | undefined;

export type Web_App_App_CheckinUrl = string;

export type Web_App_ParseHashAction_Returns = Web_App_HashAction;

export type Web_App_ParseHashAction_Hash = string;

export type Web_App_ParseHashAction_Token = string;
