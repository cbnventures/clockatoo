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
  Web_Shared_GeofenceMode,
  Web_Shared_GeoPoint,
  Web_Shared_PersonGeofenceOverride,
  Web_Shared_PersonRole,
  Web_Shared_PersonWithDevices,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';

/**
 * People View.
 *
 * @since 1.0.0
 */
export type Web_Views_PeopleView_PeopleView_Props = {
  currentRole: Web_Shared_PersonRole;
  checkinUrl: string;
};

export type Web_Views_PeopleView_PeopleView_Returns = JSX.Element;

export type Web_Views_PeopleView_MapConfig = {
  geocoderEnabled: boolean;
  tilesEnabled: boolean;
};

export type Web_Views_PeopleView_PeopleResponse = {
  mapConfig?: Web_Views_PeopleView_MapConfig;
  people: Web_Shared_PersonWithDevices[];
};

export type Web_Views_PeopleView_GeofenceOverride = Web_Shared_PersonGeofenceOverride;

export type Web_Views_PeopleView_GeofenceOverrideState = [
  Web_Shared_PersonGeofenceOverride,
  Dispatch<SetStateAction<Web_Shared_PersonGeofenceOverride>>,
];

export type Web_Views_PeopleView_GeofenceMode = Web_Shared_GeofenceMode;

export type Web_Views_PeopleView_GeofenceModeState = [
  Web_Shared_GeofenceMode,
  Dispatch<SetStateAction<Web_Shared_GeofenceMode>>,
];

export type Web_Views_PeopleView_GeofencePolygonState = [
  Web_Shared_GeoPoint[],
  Dispatch<SetStateAction<Web_Shared_GeoPoint[]>>,
];

export type Web_Views_PeopleView_Number = number;

export type Web_Views_PeopleView_NullableNumber = number | null;

export type Web_Views_PeopleView_PeopleState = [
  Web_Shared_PersonWithDevices[],
  Dispatch<SetStateAction<Web_Shared_PersonWithDevices[]>>,
];

export type Web_Views_PeopleView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_PeopleView_String = string;

export type Web_Views_PeopleView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_PeopleView_ErrorState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_PeopleView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_PeopleView_EditingPersonState = [
  Web_Shared_PersonWithDevices | undefined,
  Dispatch<SetStateAction<Web_Shared_PersonWithDevices | undefined>>,
];

export type Web_Views_PeopleView_PeopleResult = Web_Shared_ApiResult<Web_Views_PeopleView_PeopleResponse>;

export type Web_Views_PeopleView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Views_PeopleView_DeleteEvidenceResponse = {
  replyMessage: string;
};

export type Web_Views_PeopleView_SubmitEvent = FormEvent<HTMLFormElement>;

export type Web_Views_PeopleView_ExemptionOptions = Web_Shared_SelectOptions;

export type Web_Views_PeopleView_Bool = boolean;

export type Web_Views_PeopleView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_PeopleView_VoidAsync = () => Promise<void>;

export type Web_Views_PeopleView_VoidFn = () => void;

export type Web_Views_PeopleView_DialogRef = RefObject<HTMLElement | null>;

export type Web_Views_PeopleView_ErrorRef = RefObject<HTMLDivElement | null>;

export type Web_Views_PeopleView_BoolRef = RefObject<boolean>;

export type Web_Views_PeopleView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_PeopleView_ArchiveHandler = (personId: number, nextStatus: 'active' | 'archived') => Promise<void>;

export type Web_Views_PeopleView_EditingPerson = Web_Shared_PersonWithDevices | undefined;

export type Web_Views_PeopleView_FormatPersonMeta_Person = Web_Shared_PersonWithDevices;

export type Web_Views_PeopleView_FormatPersonMeta_Parts = string[];

export type Web_Views_PeopleView_FormatPersonMeta_Returns = string;
