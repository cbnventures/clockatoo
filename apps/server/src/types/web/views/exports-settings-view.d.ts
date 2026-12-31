import type {
  Dispatch,
  FormEvent,
  JSX,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_ExportPreset,
  Web_Shared_ExportSettings,
  Web_Shared_FieldErrorMap,
  Web_Shared_PersonRole,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';

/**
 * Exports Settings View.
 *
 * @since 1.0.0
 */
export type Web_Views_ExportsSettingsView_Response = {
  defaults: Web_Shared_ExportSettings;
  settings: Web_Shared_ExportSettings;
};

export type Web_Views_ExportsSettingsView_Props = {
  currentRole: Web_Shared_PersonRole;
};

export type Web_Views_ExportsSettingsView_Returns = JSX.Element;

export type Web_Views_ExportsSettingsView_Data = Web_Views_ExportsSettingsView_Response | undefined;

export type Web_Views_ExportsSettingsView_DataState = [
  Web_Views_ExportsSettingsView_Data,
  Dispatch<SetStateAction<Web_Views_ExportsSettingsView_Data>>,
];

export type Web_Views_ExportsSettingsView_Bool = boolean;

export type Web_Views_ExportsSettingsView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_ExportsSettingsView_MessageState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_ExportsSettingsView_String = string;

export type Web_Views_ExportsSettingsView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_ExportsSettingsView_PresetsState = [
  Web_Shared_ExportPreset[],
  Dispatch<SetStateAction<Web_Shared_ExportPreset[]>>,
];

export type Web_Views_ExportsSettingsView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_ExportsSettingsView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_ExportsSettingsView_LoadResult = Web_Shared_ApiResult<Web_Views_ExportsSettingsView_Response>;

export type Web_Views_ExportsSettingsView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Views_ExportsSettingsView_VoidAsync = () => Promise<void>;

export type Web_Views_ExportsSettingsView_TogglePresetFn = (preset: Web_Shared_ExportPreset, checked: boolean) => void;

export type Web_Views_ExportsSettingsView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_ExportsSettingsView_SelectOptions = Web_Shared_SelectOptions;
