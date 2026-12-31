import type {
  Dispatch,
  FormEvent,
  JSX,
  RefObject,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_FieldErrorMap,
  Web_Shared_PersonRole,
  Web_Shared_RulesAppSettings,
  Web_Shared_RuleSnapshot,
  Web_Shared_RuleVersionRecord,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';

/**
 * Rules View.
 *
 * @since 1.0.0
 */
export type Web_Views_RulesView_RulesResponse = {
  activeRules: Web_Shared_RuleSnapshot;
  defaults: Web_Shared_RulesAppSettings;
  friendlyTimeZone: string | null;
  latestRules: Web_Shared_RuleSnapshot;
  nextWorkweekStartDate: string;
  settings: Web_Shared_RulesAppSettings;
  versions: Web_Shared_RuleVersionRecord[];
};

export type Web_Views_RulesView_Props = {
  currentRole: Web_Shared_PersonRole;
  onSessionRefresh: () => Promise<void>;
  timeZone: string | null;
};

export type Web_Views_RulesView_Returns = JSX.Element;

export type Web_Views_RulesView_Data = Web_Views_RulesView_RulesResponse | undefined;

export type Web_Views_RulesView_DataState = [
  Web_Views_RulesView_Data,
  Dispatch<SetStateAction<Web_Views_RulesView_Data>>,
];

export type Web_Views_RulesView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_RulesView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_RulesView_MessageState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_RulesView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_RulesView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_RulesView_RulesResult = Web_Shared_ApiResult<Web_Views_RulesView_RulesResponse>;

export type Web_Views_RulesView_SettingsResponse = {
  settings: Web_Shared_RulesAppSettings;
};

export type Web_Views_RulesView_GenericResult = Web_Shared_ApiResult<Web_Views_RulesView_RulesResponse | Web_Views_RulesView_SettingsResponse>;

export type Web_Views_RulesView_ValidateIntRange_Value = string;

export type Web_Views_RulesView_ValidateIntRange_Min = number;

export type Web_Views_RulesView_ValidateIntRange_Max = number;

export type Web_Views_RulesView_ValidateIntRange_Returns = string | undefined;

export type Web_Views_RulesView_ValidateIntRange_Parsed = number;

export type Web_Views_RulesView_VoidAsync = () => Promise<void>;

export type Web_Views_RulesView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_RulesView_SelectOptions = Web_Shared_SelectOptions;

export type Web_Views_RulesView_Bool = boolean;

export type Web_Views_RulesView_Number = number;

export type Web_Views_RulesView_String = string;

export type Web_Views_RulesView_Versions = Web_Shared_RuleVersionRecord[];

export type Web_Views_RulesView_BoolRef = RefObject<boolean>;

export type Web_Views_RulesView_DialogRef = RefObject<HTMLElement | null>;

export type Web_Views_RulesView_ErrorRef = RefObject<HTMLDivElement | null>;

export type Web_Views_RulesView_VoidFn = () => void;
