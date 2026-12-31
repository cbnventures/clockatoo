import type {
  Dispatch,
  FormEvent,
  JSX,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_FieldErrorMap,
  Web_Shared_PersonRole,
  Web_Shared_PersonWithDevices,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';

/**
 * Privacy View.
 *
 * @since 1.0.0
 */
export type Web_Views_PrivacyView_LegalHoldRecord = {
  active: boolean;
  id: number;
  liftReason: string | null;
  liftedAt: string | null;
  liftedBy: number | null;
  liftedByName: string | null;
  personDisplayName: string | null;
  personId: number | null;
  placedAt: string;
  placedBy: number;
  placedByName: string;
  preservationExists: boolean;
  preservationFileName: string;
  preservationSizeBytes: number;
  reason: string;
  scope: 'everyone' | 'person';
};

export type Web_Views_PrivacyView_RetentionSettings = {
  location_retention_days: number;
  photo_retention_days: number;
  records_retention_years: number | null;
  refused_log_retention_days: number;
  require_location: boolean;
  require_photo: boolean;
  review_extra_days: number;
  view_log_retention_days: number;
};

export type Web_Views_PrivacyView_Response = {
  activeHoldCount: number;
  defaults: Web_Views_PrivacyView_RetentionSettings;
  holdEveryone: boolean;
  holds: Web_Views_PrivacyView_LegalHoldRecord[];
  settings: Web_Views_PrivacyView_RetentionSettings;
};

export type Web_Views_PrivacyView_Preview = {
  locationsToDelete: number;
  photosToDelete: number;
  refusedToDelete: number;
  skippedByHold: number;
  viewsToDelete: number;
};

export type Web_Views_PrivacyView_Props = {
  currentRole: Web_Shared_PersonRole;
  onSessionRefresh: () => Promise<void>;
};

export type Web_Views_PrivacyView_Returns = JSX.Element;

export type Web_Views_PrivacyView_Bool = boolean;

export type Web_Views_PrivacyView_Number = number;

export type Web_Views_PrivacyView_NullableNumber = number | null;

export type Web_Views_PrivacyView_String = string;

export type Web_Views_PrivacyView_Unknown = unknown;

export type Web_Views_PrivacyView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_PrivacyView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_PrivacyView_OptionalStringState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_PrivacyView_Data = Web_Views_PrivacyView_Response | undefined;

export type Web_Views_PrivacyView_DataState = [
  Web_Views_PrivacyView_Response | undefined,
  Dispatch<SetStateAction<Web_Views_PrivacyView_Response | undefined>>,
];

export type Web_Views_PrivacyView_PeopleState = [
  Web_Shared_PersonWithDevices[],
  Dispatch<SetStateAction<Web_Shared_PersonWithDevices[]>>,
];

export type Web_Views_PrivacyView_PreviewState = [
  Web_Views_PrivacyView_Preview | undefined,
  Dispatch<SetStateAction<Web_Views_PrivacyView_Preview | undefined>>,
];

export type Web_Views_PrivacyView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_PrivacyView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_PrivacyView_LiftTarget = Web_Views_PrivacyView_LegalHoldRecord | undefined;

export type Web_Views_PrivacyView_LiftTargetState = [
  Web_Views_PrivacyView_LegalHoldRecord | undefined,
  Dispatch<SetStateAction<Web_Views_PrivacyView_LegalHoldRecord | undefined>>,
];

export type Web_Views_PrivacyView_SelectOptions = Web_Shared_SelectOptions;

export type Web_Views_PrivacyView_LoadFn = () => Promise<void>;

export type Web_Views_PrivacyView_MaybeRetentionSettings = Web_Views_PrivacyView_RetentionSettings | undefined;

export type Web_Views_PrivacyView_BuildPayloadFn = () => Web_Views_PrivacyView_MaybeRetentionSettings;

export type Web_Views_PrivacyView_ParseRangeFn = (raw: string, min: number, max: number, key: string) => number;

export type Web_Views_PrivacyView_CommitSaveFn = (payload: Web_Views_PrivacyView_RetentionSettings) => Promise<void>;

export type Web_Views_PrivacyView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => void;

export type Web_Views_PrivacyView_PrivacyResult = Web_Shared_ApiResult<Web_Views_PrivacyView_Response>;

export type Web_Views_PrivacyView_PeopleResult = Web_Shared_ApiResult<{
  people: Web_Shared_PersonWithDevices[];
}>;

export type Web_Views_PrivacyView_PreviewResult = Web_Shared_ApiResult<Web_Views_PrivacyView_Preview>;

export type Web_Views_PrivacyView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Views_PrivacyView_FormatCount_Count = number;

export type Web_Views_PrivacyView_FormatCount_Singular = string;

export type Web_Views_PrivacyView_FormatCount_Plural = string;

export type Web_Views_PrivacyView_FormatCount_Returns = string;
