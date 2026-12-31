import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  apiRequest,
  formatTimeInZone,
  svgToDataUrl,
} from '../lib/api.js';
import { BrandMark } from '../primitives.tsx';
import '../styles/display-qr.css';

import type {
  Web_Views_DisplayQrView_AuthorizeResponse,
  Web_Views_DisplayQrView_AuthResult,
  Web_Views_DisplayQrView_Bool,
  Web_Views_DisplayQrView_BoolFn,
  Web_Views_DisplayQrView_BoolRef,
  Web_Views_DisplayQrView_BoolState,
  Web_Views_DisplayQrView_ErrorState,
  Web_Views_DisplayQrView_HashTokenRef,
  Web_Views_DisplayQrView_Interval,
  Web_Views_DisplayQrView_MaybePayload,
  Web_Views_DisplayQrView_MaybeString,
  Web_Views_DisplayQrView_MaybeWakeLock,
  Web_Views_DisplayQrView_Number,
  Web_Views_DisplayQrView_NumberRef,
  Web_Views_DisplayQrView_NumberState,
  Web_Views_DisplayQrView_Payload,
  Web_Views_DisplayQrView_PayloadState,
  Web_Views_DisplayQrView_Result,
  Web_Views_DisplayQrView_Returns,
  Web_Views_DisplayQrView_SchedulePollFn,
  Web_Views_DisplayQrView_ShiftState,
  Web_Views_DisplayQrView_String,
  Web_Views_DisplayQrView_TimerRef,
  Web_Views_DisplayQrView_VoidAsync,
  Web_Views_DisplayQrView_VoidSync,
  Web_Views_DisplayQrView_WakeLockRef,
  Web_Views_DisplayQrView_WakeLockSentinel,
} from '@/types/web/views/display-qr-view.d.ts';

/**
 * Display Qr View - Parse Display Token From Hash.
 *
 * Extracts a one-time #token=... display authorization token from the URL
 * fragment so it can be exchanged into an HttpOnly cookie without hitting logs.
 *
 * @returns {Web_Views_DisplayQrView_MaybeString}
 *
 * @since 1.0.0
 */
function parseDisplayTokenFromHash(): Web_Views_DisplayQrView_MaybeString {
  const hash: Web_Views_DisplayQrView_String = window['location']['hash'];

  if (hash.startsWith('#token=') === true) {
    const token: Web_Views_DisplayQrView_String = decodeURIComponent(hash.slice('#token='.length)).trim();

    if (token !== '') {
      return token;
    }
  }

  return undefined;
}

/**
 * Display Qr View - Display Qr View.
 *
 * Standalone entrance display screen (/display/qr) that renders a 30-second
 * rotating check-in QR code synced to server time, hides stale QR behind a
 * Reconnecting overlay on errors/expiry, and keeps screens awake.
 *
 * @returns {Web_Views_DisplayQrView_Returns}
 *
 * @since 1.0.0
 */
export function DisplayQrView(): Web_Views_DisplayQrView_Returns {
  const payloadState: Web_Views_DisplayQrView_PayloadState = useState<Web_Views_DisplayQrView_Payload | undefined>(undefined);
  const authErrorState: Web_Views_DisplayQrView_ErrorState = useState<string | undefined>(undefined);
  const reconnectingState: Web_Views_DisplayQrView_BoolState = useState(false);
  const serverOffsetState: Web_Views_DisplayQrView_NumberState = useState(0);
  const nowState: Web_Views_DisplayQrView_NumberState = useState(() => Date.now());
  const shiftState: Web_Views_DisplayQrView_ShiftState = useState({
    x: 0,
    y: 0,
  });
  const pollTimerRef: Web_Views_DisplayQrView_TimerRef = useRef(null);
  const failureCountRef: Web_Views_DisplayQrView_NumberRef = useRef(0);
  const hasPayloadRef: Web_Views_DisplayQrView_BoolRef = useRef(false);
  const initialHashTokenRef: Web_Views_DisplayQrView_HashTokenRef = useRef<Web_Views_DisplayQrView_MaybeString>(parseDisplayTokenFromHash());
  const wakeLockRef: Web_Views_DisplayQrView_WakeLockRef = useRef(null);

  useEffect(() => {
    document.title = 'Live check-in QR display';

    let cancelled: Web_Views_DisplayQrView_Bool = false;

    /**
     * Display Qr View - Display Qr View - Is Cancelled.
     *
     * Returns whether this effect instance has already been cleaned up so
     * asynchronous callbacks can exit without updating unmounted state.
     *
     * @returns {boolean}
     *
     * @since 1.0.0
     */
    const isCancelled: Web_Views_DisplayQrView_BoolFn = () => cancelled;

    /**
     * Display Qr View - Display Qr View - Request Wake Lock.
     *
     * Requests a screen wake lock when supported by the browser so the display
     * tablet stays awake during business hours.
     *
     * @returns {Promise<void>}
     *
     * @since 1.0.0
     */
    const requestWakeLock: Web_Views_DisplayQrView_VoidAsync = async () => {
      const wakeLockApi: Web_Views_DisplayQrView_MaybeWakeLock = Reflect.get(navigator, 'wakeLock');

      if (wakeLockApi === undefined) {
        return;
      }

      try {
        const sentinel: Web_Views_DisplayQrView_WakeLockSentinel = await wakeLockApi.request('screen');

        if (isCancelled() === true) {
          sentinel.release().catch(() => undefined);

          return;
        }

        Reflect.set(wakeLockRef, 'current', sentinel);
      } catch {
        // Ignore when wake lock is unsupported or blocked by power mode.
      }

      return;
    };

    /**
     * Display Qr View - Display Qr View - Handle Visibility Change.
     *
     * Re-requests the screen wake lock whenever the display tab returns to the
     * foreground.
     *
     * @returns {void}
     *
     * @since 1.0.0
     */
    const handleVisibilityChange: Web_Views_DisplayQrView_VoidSync = () => {
      if (isCancelled() === false && document['visibilityState'] === 'visible') {
        requestWakeLock().catch(() => undefined);
      }

      return;
    };

    requestWakeLock().catch(() => undefined);

    document.addEventListener('visibilitychange', handleVisibilityChange);

    /**
     * Display Qr View - Display Qr View - Fetch Qr.
     *
     * Polls /api/v1/display/qr, syncs server time, updates the displayed QR
     * code, and schedules the next refresh aligned to nextRotationAt.
     *
     * @returns {Promise<void>}
     *
     * @since 1.0.0
     */
    const fetchQr: Web_Views_DisplayQrView_VoidAsync = async () => {
      /**
       * Display Qr View - Display Qr View - Schedule Next.
       *
       * Schedules the next poll timer while guarding against unmounted state
       * and clearing any pending timeout before starting a new one.
       *
       * @param {number} delayMs - Delay ms.
       *
       * @returns {void}
       *
       * @since 1.0.0
       */
      const scheduleNext: Web_Views_DisplayQrView_SchedulePollFn = (delayMs) => {
        if (isCancelled() === true) {
          return;
        }

        if (pollTimerRef['current'] !== null) {
          clearTimeout(pollTimerRef['current']);
        }

        Reflect.set(pollTimerRef, 'current', setTimeout(() => {
          fetchQr().catch(() => undefined);

          return;
        }, Math.max(500, delayMs)));

        return;
      };

      const result: Web_Views_DisplayQrView_Result = await apiRequest<Web_Views_DisplayQrView_Payload>('/api/v1/display/qr');

      if (isCancelled() === true) {
        return;
      }

      if (result['status'] === 401) {
        Reflect.set(hasPayloadRef, 'current', false);

        authErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'This display screen is not authorized.');

        reconnectingState[1](false);

        payloadState[1](undefined);

        return;
      }

      if (result['ok'] === false || result['data'] === undefined) {
        Reflect.set(failureCountRef, 'current', failureCountRef['current'] + 1);

        if (failureCountRef['current'] >= 2 || hasPayloadRef['current'] === false) {
          reconnectingState[1](true);
        }

        scheduleNext(3000);

        return;
      }

      Reflect.set(failureCountRef, 'current', 0);

      Reflect.set(hasPayloadRef, 'current', true);

      authErrorState[1](undefined);

      reconnectingState[1](false);

      const parsedServerTime: Web_Views_DisplayQrView_Number = Date.parse(result['data']['serverTime']);
      const offset: Web_Views_DisplayQrView_Number = (Number.isNaN(parsedServerTime) === false) ? (parsedServerTime - Date.now()) : 0;

      if (Number.isNaN(parsedServerTime) === false) {
        serverOffsetState[1](offset);
      }

      payloadState[1](result['data']);

      if (result['data']['mode'] === 'rotating' && result['data']['nextRotationAt'] !== undefined) {
        const nextAtMs: Web_Views_DisplayQrView_Number = Date.parse(result['data']['nextRotationAt']);
        const serverNowMs: Web_Views_DisplayQrView_Number = Date.now() + offset;
        const waitMs: Web_Views_DisplayQrView_Number = (Number.isNaN(nextAtMs) === false) ? Math.max(500, (nextAtMs - serverNowMs) + 350) : 10000;

        scheduleNext(waitMs);

        return;
      }

      scheduleNext(15000);

      return;
    };

    /**
     * Display Qr View - Display Qr View - Boot.
     *
     * Exchanges any one-time #token= URL fragment into an HttpOnly display
     * cookie before starting the live QR polling loop.
     *
     * @returns {Promise<void>}
     *
     * @since 1.0.0
     */
    const boot: Web_Views_DisplayQrView_VoidAsync = async () => {
      const hashToken: Web_Views_DisplayQrView_MaybeString = initialHashTokenRef['current'];

      if (window['location']['hash'] !== '') {
        window['history'].replaceState(null, '', window['location']['pathname']);
      }

      if (hashToken !== undefined) {
        // Ensure CSRF cookie is set before exchanging the one-time hash token.
        await apiRequest<Web_Views_DisplayQrView_Payload>('/api/v1/display/qr');

        if (isCancelled() === true) {
          return;
        }

        const authResult: Web_Views_DisplayQrView_AuthResult = await apiRequest<Web_Views_DisplayQrView_AuthorizeResponse>('/api/v1/display/authorize', {
          body: { token: hashToken },
          method: 'POST',
        });

        if (isCancelled() === true) {
          return;
        }

        if (authResult['ok'] === false) {
          authErrorState[1]((authResult['error'] !== undefined) ? authResult['error']['message'] : 'This display link is invalid or has been revoked.');

          return;
        }

        Reflect.set(initialHashTokenRef, 'current', undefined);
      }

      if (isCancelled() === false) {
        await fetchQr();
      }

      return;
    };

    boot().catch(() => undefined);

    const clockInterval: Web_Views_DisplayQrView_Interval = setInterval(() => {
      nowState[1](Date.now());

      return;
    }, 1000);

    // Subtle periodic pixel shift every 60 seconds for OLED/LCD burn-in protection.
    let shiftStep: Web_Views_DisplayQrView_Number = 0;
    const shiftInterval: Web_Views_DisplayQrView_Interval = setInterval(() => {
      shiftStep = (shiftStep + 1) % 4;

      if (shiftStep === 0) {
        shiftState[1]({
          x: 0,
          y: 0,
        });
      } else if (shiftStep === 1) {
        shiftState[1]({
          x: 4,
          y: 2,
        });
      } else if (shiftStep === 2) {
        shiftState[1]({
          x: -3,
          y: 4,
        });
      } else {
        shiftState[1]({
          x: -4,
          y: -2,
        });
      }

      return;
    }, 60000);

    return () => {
      cancelled = true;

      if (pollTimerRef['current'] !== null) {
        clearTimeout(pollTimerRef['current']);
      }

      clearInterval(clockInterval);

      clearInterval(shiftInterval);

      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (wakeLockRef['current'] !== null) {
        wakeLockRef['current'].release().catch(() => undefined);
      }

      return;
    };
  }, []);

  const payload: Web_Views_DisplayQrView_MaybePayload = payloadState[0];
  const serverNowMs: Web_Views_DisplayQrView_Number = nowState[0] + serverOffsetState[0];
  const nextRotationMs: Web_Views_DisplayQrView_Number = (payload !== undefined && payload['nextRotationAt'] !== undefined) ? Date.parse(payload['nextRotationAt']) : Number.NaN;
  const secondsLeft: Web_Views_DisplayQrView_Number = (Number.isNaN(nextRotationMs) === false) ? Math.max(0, Math.ceil((nextRotationMs - serverNowMs) / 1000)) : 0;
  const isExpired: Web_Views_DisplayQrView_Bool = (
    payload !== undefined
    && payload['mode'] === 'rotating'
    && Number.isNaN(nextRotationMs) === false
    && serverNowMs > nextRotationMs + 15000
  );
  const showReconnecting: Web_Views_DisplayQrView_Bool = reconnectingState[0] === true || isExpired === true;
  const formattedTime: Web_Views_DisplayQrView_String = (payload !== undefined) ? formatTimeInZone(serverNowMs, payload['timeZone']) : '';

  return (
    <main className="display-qr-screen">
      <article
        className="display-qr-card"
        style={{ transform: `translate3d(${String(shiftState[0]['x'])}px, ${String(shiftState[0]['y'])}px, 0)` }}
      >
        {
          (authErrorState[0] !== undefined) && (
            <>
              <h1 className="display-qr-heading">Display not authorized</h1>
              <p className="display-qr-help" role="alert">{authErrorState[0]}</p>
            </>
          )
        }

        {
          authErrorState[0] === undefined
          && payload === undefined
          && (
            <>
              <h1 className="display-qr-heading">Live check-in display</h1>
              <p className="display-qr-help" role="status">Connecting to Clockatoo…</p>
            </>
          )
        }

        {
          authErrorState[0] === undefined
          && payload !== undefined
          && payload['mode'] === 'static'
          && (
            <>
              {(payload['companyLogoUrl'] !== undefined && payload['companyLogoUrl'] !== null) ? (
                <img
                  alt={payload['companyName']}
                  className="display-qr-logo"
                  src={payload['companyLogoUrl']}
                />
              ) : (
                <BrandMark />
              )}
              <p className="display-qr-company">{payload['companyName']}</p>
              <h1 className="display-qr-heading">Static QR mode is active</h1>
              <p className="display-qr-help" role="status">
                Rotating check-in codes are currently turned off. Staff can scan the printed office poster or open the check-in address directly.
              </p>
            </>
          )
        }

        {
          authErrorState[0] === undefined
          && payload !== undefined
          && payload['mode'] === 'rotating'
          && (
            <>
              {(payload['companyLogoUrl'] !== undefined && payload['companyLogoUrl'] !== null) ? (
                <img
                  alt={payload['companyName']}
                  className="display-qr-logo"
                  src={payload['companyLogoUrl']}
                />
              ) : (
                <BrandMark />
              )}
              <p className="display-qr-company">{payload['companyName']}</p>
              <h1 className="display-qr-heading">Staff check-in</h1>
              <p className="display-qr-clock">
                {formattedTime}
                {(payload['friendlyTimeZone'] === null) ? '' : ` · ${payload['friendlyTimeZone']}`}
              </p>

              <div className="display-qr-frame">
                {
                  payload['qrSvg'] !== undefined
                  && showReconnecting === false
                  && (
                    <img
                      alt={`Live check-in QR code for ${payload['companyName']}`}
                      className="display-qr-image"
                      src={svgToDataUrl(payload['qrSvg'])}
                    />
                  )
                }

                {
                  (showReconnecting === true) && (
                    <div className="display-qr-overlay" role="status">
                      <strong>Reconnecting</strong>
                      <p className="display-qr-help">Waiting for a fresh check-in code from the server…</p>
                    </div>
                  )
                }
              </div>

              <p className="display-qr-help">
                Connect to the office Wi-Fi and scan this code with your phone&apos;s camera.
              </p>
              {
                (showReconnecting === false) && (
                  <p className="display-qr-countdown">
                    {`Refreshes in ${String(secondsLeft)}s`}
                  </p>
                )
              }
            </>
          )
        }
      </article>
    </main>
  );
}
