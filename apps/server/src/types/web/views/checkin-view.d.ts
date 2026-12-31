import type {
  Dispatch,
  FormEvent,
  JSX,
  MutableRefObject,
  RefObject,
  SetStateAction,
} from 'react';

import type { Web_Lib_CheckinSecureContext_Requirement } from '../lib/checkin-secure-context.d.ts';
import type { Web_Shared_ApiResult } from '../shared.d.ts';

/**
 * Checkin View.
 *
 * @since 1.0.0
 */
export type Web_Views_CheckinView_ClockStatus = {
  clockedInSince: string | null;
  minutesToday: number;
  nextKind: 'in' | 'out';
  pendingNotice: {
    bodyMarkdown: string;
    publishedAt: string;
    version: string;
  } | null;
  ready: boolean;
  requireLocation: boolean;
  requirePhoto: boolean;
  showMissedMealBreakCheckbox: boolean;
  yesterdayOpenShift: {
    date: string;
    message: string;
  } | null;
};
export type Web_Views_CheckinView_ConfigPayload = {
  companyLogoUrl?: string | null;
  companyName: string | null;
  friendlyTimeZone: string | null;
  qrMode?: 'rotating' | 'static';
  qrValid?: boolean;
  ready: boolean;
  serverTime: string;
  timeZone: string | null;
};

export type Web_Views_CheckinView_VerifiedPayload = {
  checkinToken: string;
  officeGeofence: {
    geofenceMode: 'circle' | 'polygon';
    geofencePolygon: {
      latitude: number;
      longitude: number;
    }[] | null;
    latitude: number | null;
    longitude: number | null;
    mapTilesEnabled: boolean;
    officeName: string;
    radiusM: number;
  };
  locationPolicy: {
    blockedCaptureAction: 'accept_and_flag' | 'refuse';
    failedCaptureAction: 'accept_and_flag' | 'refuse';
    outsideAreaAction: 'accept_and_flag' | 'refuse';
    unclearAccuracyM: number;
  };
  person: {
    displayName: string;
    id: number;
  };
  status: Web_Views_CheckinView_ClockStatus;
};

export type Web_Views_CheckinView_AckResponse = {
  acknowledged: boolean;
  acknowledgedAt: string;
  status: Web_Views_CheckinView_ClockStatus;
  version: string;
};

export type Web_Views_CheckinView_PunchApiResponse = {
  minutesToday: number;
  outcome: 'accepted' | 'duplicate';
  photoSaved?: boolean;
  punch: {
    id: number;
    kind: 'in' | 'out';
    recordedAt: string;
  };
  unclearLocationNote?: string | null;
};

export type Web_Views_CheckinView_DoneInfo = {
  duplicate: boolean;
  kind: 'in' | 'out';
  minutesToday: number;
  personName: string;
  recordedAt: string;
  unclearLocationNote: string | null;
};

export type Web_Views_CheckinView_LocationReading = {
  accuracyM?: number;
  latitude?: number;
  longitude?: number;
  status: 'blocked' | 'captured' | 'exempt' | 'failed';
};

export type Web_Views_CheckinView_HttpsRequirement = Web_Lib_CheckinSecureContext_Requirement;

export type Web_Views_CheckinView_Phase = 'done' | 'pin' | 'ready' | 'submitting';

export type Web_Views_CheckinView_Returns = JSX.Element;

export type Web_Views_CheckinView_ConfigState = [
  Web_Views_CheckinView_ConfigPayload | undefined,
  Dispatch<SetStateAction<Web_Views_CheckinView_ConfigPayload | undefined>>,
];

export type Web_Views_CheckinView_VerifiedState = [
  Web_Views_CheckinView_VerifiedPayload | undefined,
  Dispatch<SetStateAction<Web_Views_CheckinView_VerifiedPayload | undefined>>,
];

export type Web_Views_CheckinView_DoneState = [
  Web_Views_CheckinView_DoneInfo | undefined,
  Dispatch<SetStateAction<Web_Views_CheckinView_DoneInfo | undefined>>,
];

export type Web_Views_CheckinView_PhaseState = [
  Web_Views_CheckinView_Phase,
  Dispatch<SetStateAction<Web_Views_CheckinView_Phase>>,
];

export type Web_Views_CheckinView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_CheckinView_ErrorState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_CheckinView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_CheckinView_NumberState = [
  number,
  Dispatch<SetStateAction<number>>,
];

export type Web_Views_CheckinView_VideoRef = RefObject<HTMLVideoElement | null>;

export type Web_Views_CheckinView_StreamRef = MutableRefObject<MediaStream | null>;

export type Web_Views_CheckinView_LocationReadingState = [
  Web_Views_CheckinView_LocationReading | undefined,
  Dispatch<SetStateAction<Web_Views_CheckinView_LocationReading | undefined>>,
];

export type Web_Views_CheckinView_LocationRequestIdRef = MutableRefObject<number>;

export type Web_Views_CheckinView_CameraRequestIdRef = MutableRefObject<number>;

export type Web_Views_CheckinView_MaybeLocationReading = Web_Views_CheckinView_LocationReading | undefined;

export type Web_Views_CheckinView_ConfigResult = Web_Shared_ApiResult<Web_Views_CheckinView_ConfigPayload>;

export type Web_Views_CheckinView_VerifyResult = Web_Shared_ApiResult<Web_Views_CheckinView_VerifiedPayload>;

export type Web_Views_CheckinView_AckResult = Web_Shared_ApiResult<Web_Views_CheckinView_AckResponse>;

export type Web_Views_CheckinView_PunchResult = Web_Shared_ApiResult<Web_Views_CheckinView_PunchApiResponse>;

export type Web_Views_CheckinView_VoidSync = () => void;

export type Web_Views_CheckinView_VoidAsync = () => Promise<void>;

export type Web_Views_CheckinView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_CheckinView_RequestLocationFn = (required: boolean) => Promise<Web_Views_CheckinView_LocationReading>;

export type Web_Views_CheckinView_SendPunchFn = (
  photoStatus: 'blocked' | 'captured' | 'exempt' | 'failed',
  photoBase64: string | undefined,
  location: Web_Views_CheckinView_LocationReading,
) => Promise<void>;

export type Web_Views_CheckinView_Bool = boolean;

export type Web_Views_CheckinView_String = string;

export type Web_Views_CheckinView_Number = number;

export type Web_Views_CheckinView_Timer = ReturnType<typeof setInterval>;

export type Web_Views_CheckinView_Stream = MediaStream;

export type Web_Views_CheckinView_Video = HTMLVideoElement | null;

export type Web_Views_CheckinView_Canvas = HTMLCanvasElement;

export type Web_Views_CheckinView_CanvasContext = CanvasRenderingContext2D | null;

export type Web_Views_CheckinView_MaybeConfig = Web_Views_CheckinView_ConfigPayload | undefined;

export type Web_Views_CheckinView_MaybeVerified = Web_Views_CheckinView_VerifiedPayload | undefined;

export type Web_Views_CheckinView_Status = Web_Views_CheckinView_ClockStatus;

export type Web_Views_CheckinView_Blob = Blob | null;

export type Web_Views_CheckinView_Bytes = Uint8Array;

export type Web_Views_CheckinView_CameraOpenState = [boolean, React.Dispatch<React.SetStateAction<boolean>>];

export type Web_Views_CheckinView_SetCameraOpen = React.Dispatch<React.SetStateAction<boolean>>;

export type Web_Views_CheckinView_PhotoState = [{
  status: 'blocked' | 'captured' | 'failed';
  base64?: string;
} | undefined, React.Dispatch<React.SetStateAction<{
  status: 'blocked' | 'captured' | 'failed';
  base64?: string;
} | undefined>>];

export type Web_Views_CheckinView_Status2 = 'blocked' | 'captured' | 'failed';

export type Web_Views_CheckinView_Photo = {
  status: 'blocked' | 'captured' | 'failed';
  base64?: string;
} | undefined;

export type Web_Views_CheckinView_SetPhoto = React.Dispatch<React.SetStateAction<{
  status: 'blocked' | 'captured' | 'failed';
  base64?: string;
} | undefined>>;

export type Web_Views_CheckinView_SubmittingRef = React.RefObject<boolean>;

export type Web_Views_CheckinView_Buffer = ArrayBuffer | undefined;

export type Web_Views_CheckinView_Verified = import('./checkin-view.js').Web_Views_CheckinView_VerifiedPayload;

export type Web_Views_CheckinView_Location = import('./checkin-view.js').Web_Views_CheckinView_LocationReading | undefined;

export type Web_Views_CheckinView_Policy = {
  blockedCaptureAction: 'accept_and_flag' | 'refuse';
  failedCaptureAction: 'accept_and_flag' | 'refuse';
  outsideAreaAction: 'accept_and_flag' | 'refuse';
  unclearAccuracyM: number;
};

export type Web_Views_CheckinView_LocationStatus = 'blocked' | 'captured' | 'failed' | 'exempt' | undefined;

export type Web_Views_CheckinView_PhotoStatus = 'blocked' | 'captured' | 'failed' | undefined;

export type Web_Views_CheckinView_PhotoBase64 = string | undefined;

export type Web_Views_CheckinView_LocationSummary = import('../components/checkin-map.js').Web_Components_CheckinMap_Summary;

export type Web_Views_CheckinView_LocationResult = 'outside' | 'inside' | 'unclear' | undefined;

export type Web_Views_CheckinView_LocationButtonLabel = 'Record location' | 'Retry location';

export type Web_Views_CheckinView_CaptureButtonLabel = 'Open camera' | 'Retake photo';

export type Web_Views_CheckinView_PhotoButtonLabel = 'Open camera' | 'Retake photo' | 'Take photo';
