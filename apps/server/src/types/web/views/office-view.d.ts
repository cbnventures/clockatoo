import type {
  Dispatch,
  FormEvent,
  JSX,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_AddressChangeBanner,
  Web_Shared_ApiResult,
  Web_Shared_FieldErrorMap,
  Web_Shared_PersonRole,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';

/**
 * Office View.
 *
 * @since 1.0.0
 */
export type Web_Views_OfficeView_OfficeView_Props = {
  currentRole: Web_Shared_PersonRole;
  onOpenSystem?: () => void;
  onSessionRefresh: () => Promise<void>;
};

export type Web_Views_OfficeView_OfficeView_Returns = JSX.Element;

export type Web_Views_OfficeView_GeoPoint = {
  latitude: number;
  longitude: number;
};

export type Web_Views_OfficeView_GeofenceMode = 'circle' | 'polygon';

export type Web_Views_OfficeView_OfficeRecord = {
  geofenceMode?: Web_Views_OfficeView_GeofenceMode;
  geofencePolygon?: Web_Views_OfficeView_GeoPoint[] | null;
  id: number;
  latitude: number | null;
  longitude: number | null;
  name: string;
  radiusM: number;
  status: 'active' | 'archived';
};

export type Web_Views_OfficeView_GeofenceModeState = [
  Web_Views_OfficeView_GeofenceMode,
  Dispatch<SetStateAction<Web_Views_OfficeView_GeofenceMode>>,
];

export type Web_Views_OfficeView_GeofencePolygonState = [
  Web_Views_OfficeView_GeoPoint[],
  Dispatch<SetStateAction<Web_Views_OfficeView_GeoPoint[]>>,
];

export type Web_Views_OfficeView_OfficeNetwork = {
  cidr: string;
  id: number;
  name: string;
  officeId: number;
  status: 'active' | 'archived';
};

export type Web_Views_OfficeView_OfficeSettings = {
  company_name: string | null;
  office_qr_mode?: 'rotating' | 'static';
  pay_period_anchor_date: string | null;
  pay_period_type: string;
  time_zone: string | null;
};

export type Web_Views_OfficeView_OfficeResponse = {
  companyLogoUrl?: string | null;
  displayLinkActive?: boolean;
  friendlyTimeZone: string | null;
  mapConfig?: {
    geocoderEnabled: boolean;
    tilesEnabled: boolean;
  };
  office: Web_Views_OfficeView_OfficeRecord;
  settings: Web_Views_OfficeView_OfficeSettings;
};

export type Web_Views_OfficeView_DisplayLinkResponse = {
  url: string;
};

export type Web_Views_OfficeView_DisplayLinkResult = Web_Shared_ApiResult<Web_Views_OfficeView_DisplayLinkResponse>;

export type Web_Views_OfficeView_QrMode = 'rotating' | 'static';

export type Web_Views_OfficeView_MaybeQrMode = Web_Views_OfficeView_QrMode | undefined;

export type Web_Views_OfficeView_MaybeString = string | undefined;

export type Web_Views_OfficeView_QrModeState = [
  Web_Views_OfficeView_QrMode,
  Dispatch<SetStateAction<Web_Views_OfficeView_QrMode>>,
];

export type Web_Views_OfficeView_PendingQrModeState = [
  Web_Views_OfficeView_MaybeQrMode,
  Dispatch<SetStateAction<Web_Views_OfficeView_MaybeQrMode>>,
];

export type Web_Views_OfficeView_NetworkCheckResponse = {
  address: string | null;
  canSaveAsOfficeNetwork: boolean;
  matchedNetwork: {
    cidr: string;
    networkName: string;
    officeName: string;
  } | null;
  mode: string;
  modeLabel: string;
  sharedAddressWarning: {
    address: string;
    distinctClients: number;
    requestCount: number;
  } | null;
  suggestedCidr: string | null;
};

export type Web_Views_OfficeView_QrPosterResponse = {
  companyLogoUrl?: string | null;
  companyName: string;
  qrSvg: string;
  url: string;
  usesNumericAddress: boolean;
  warning: string | null;
};

export type Web_Views_OfficeView_NullableStringState = [
  string | null,
  Dispatch<SetStateAction<string | null>>,
];

export type Web_Views_OfficeView_Bool = boolean;

export type Web_Views_OfficeView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_OfficeView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_OfficeView_MessageState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_OfficeView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_OfficeView_NetworksState = [
  Web_Views_OfficeView_OfficeNetwork[],
  Dispatch<SetStateAction<Web_Views_OfficeView_OfficeNetwork[]>>,
];

export type Web_Views_OfficeView_CheckState = [
  Web_Views_OfficeView_NetworkCheckResponse | undefined,
  Dispatch<SetStateAction<Web_Views_OfficeView_NetworkCheckResponse | undefined>>,
];

export type Web_Views_OfficeView_PosterState = [
  Web_Views_OfficeView_QrPosterResponse | undefined,
  Dispatch<SetStateAction<Web_Views_OfficeView_QrPosterResponse | undefined>>,
];

export type Web_Views_OfficeView_BannerState = [
  Web_Shared_AddressChangeBanner | null,
  Dispatch<SetStateAction<Web_Shared_AddressChangeBanner | null>>,
];

export type Web_Views_OfficeView_OfficeResult = Web_Shared_ApiResult<Web_Views_OfficeView_OfficeResponse>;

export type Web_Views_OfficeView_CheckResult = Web_Shared_ApiResult<Web_Views_OfficeView_NetworkCheckResponse>;

export type Web_Views_OfficeView_PosterResult = Web_Shared_ApiResult<Web_Views_OfficeView_QrPosterResponse>;

export type Web_Views_OfficeView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Views_OfficeView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_OfficeView_VoidAsync = () => Promise<void>;

export type Web_Views_OfficeView_ArchiveHandler = (networkId: number) => Promise<void>;

export type Web_Views_OfficeView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_OfficeView_ParsedNumber = number;

export type Web_Views_OfficeView_NullableNumber = number | null;

export type Web_Views_OfficeView_SelectOptions = Web_Shared_SelectOptions;
