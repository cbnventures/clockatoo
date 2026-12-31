import type {
  Dispatch,
  JSX,
  MutableRefObject,
  SetStateAction,
} from 'react';

import type { Web_Shared_ApiResult } from '../shared.d.ts';

/**
 * Display Qr View.
 *
 * @since 1.0.0
 */
export type Web_Views_DisplayQrView_Returns = JSX.Element;

export type Web_Views_DisplayQrView_Payload = {
  companyLogoUrl?: string | null;
  companyName: string;
  friendlyTimeZone: string | null;
  mode: 'rotating' | 'static';
  nextRotationAt?: string;
  qrSvg?: string;
  serverTime: string;
  timeZone: string | null;
  url?: string;
};

export type Web_Views_DisplayQrView_AuthorizeResponse = {
  authorized: boolean;
};

export type Web_Views_DisplayQrView_Result = Web_Shared_ApiResult<Web_Views_DisplayQrView_Payload>;

export type Web_Views_DisplayQrView_AuthResult = Web_Shared_ApiResult<Web_Views_DisplayQrView_AuthorizeResponse>;

export type Web_Views_DisplayQrView_PayloadState = [
  Web_Views_DisplayQrView_Payload | undefined,
  Dispatch<SetStateAction<Web_Views_DisplayQrView_Payload | undefined>>,
];

export type Web_Views_DisplayQrView_Bool = boolean;

export type Web_Views_DisplayQrView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_DisplayQrView_Number = number;

export type Web_Views_DisplayQrView_NumberState = [
  number,
  Dispatch<SetStateAction<number>>,
];

export type Web_Views_DisplayQrView_String = string;

export type Web_Views_DisplayQrView_MaybeString = string | undefined;

export type Web_Views_DisplayQrView_ErrorState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_DisplayQrView_Shift = {
  x: number;
  y: number;
};

export type Web_Views_DisplayQrView_ShiftState = [
  Web_Views_DisplayQrView_Shift,
  Dispatch<SetStateAction<Web_Views_DisplayQrView_Shift>>,
];

export type Web_Views_DisplayQrView_Timer = ReturnType<typeof setTimeout>;

export type Web_Views_DisplayQrView_Interval = ReturnType<typeof setInterval>;

export type Web_Views_DisplayQrView_TimerRef = MutableRefObject<ReturnType<typeof setTimeout> | null>;

export type Web_Views_DisplayQrView_NumberRef = MutableRefObject<number>;

export type Web_Views_DisplayQrView_BoolRef = MutableRefObject<boolean>;

export type Web_Views_DisplayQrView_WakeLockSentinel = {
  release: () => Promise<void>;
};

export type Web_Views_DisplayQrView_WakeLockRef = MutableRefObject<Web_Views_DisplayQrView_WakeLockSentinel | null>;

export type Web_Views_DisplayQrView_NavigatorWakeLock = {
  request: (type: 'screen') => Promise<Web_Views_DisplayQrView_WakeLockSentinel>;
};

export type Web_Views_DisplayQrView_MaybeWakeLock = Web_Views_DisplayQrView_NavigatorWakeLock | undefined;

export type Web_Views_DisplayQrView_NavigatorWithWakeLock = {
  wakeLock?: Web_Views_DisplayQrView_NavigatorWakeLock;
};

export type Web_Views_DisplayQrView_MaybePayload = Web_Views_DisplayQrView_Payload | undefined;

export type Web_Views_DisplayQrView_HashTokenRef = MutableRefObject<Web_Views_DisplayQrView_MaybeString>;

export type Web_Views_DisplayQrView_BoolFn = () => boolean;

export type Web_Views_DisplayQrView_SchedulePollFn = (delayMs: number) => void;

export type Web_Views_DisplayQrView_VoidAsync = () => Promise<void>;

export type Web_Views_DisplayQrView_VoidSync = () => void;
