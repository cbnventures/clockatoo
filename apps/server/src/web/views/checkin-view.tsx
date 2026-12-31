import {
  useEffect,
  useRef,
  useState,
} from 'react';

import { appConfig } from '@/web/app-config.ts';
import { CheckinMap, summarizeCheckinLocation } from '@/web/components/checkin-map.tsx';
import { MarkdownView } from '@/web/components/markdown-view.tsx';
import { FieldLabel } from '@/web/field-label.tsx';
import {
  apiRequest,
  formatDurationMinutes,
  formatTimeInZone,
} from '@/web/lib/api.ts';
import { getCheckinHttpsRequirement } from '@/web/lib/checkin-secure-context.ts';
import {
  BrandMark,
  Button,
  Icon,
} from '@/web/primitives.tsx';

import type {
  Web_Views_CheckinView_AckResult,
  Web_Views_CheckinView_Blob,
  Web_Views_CheckinView_Bool,
  Web_Views_CheckinView_BoolState,
  Web_Views_CheckinView_Buffer,
  Web_Views_CheckinView_Bytes,
  Web_Views_CheckinView_CameraOpenState,
  Web_Views_CheckinView_CameraRequestIdRef,
  Web_Views_CheckinView_Canvas,
  Web_Views_CheckinView_CanvasContext,
  Web_Views_CheckinView_CaptureButtonLabel,
  Web_Views_CheckinView_ConfigPayload,
  Web_Views_CheckinView_ConfigResult,
  Web_Views_CheckinView_ConfigState,
  Web_Views_CheckinView_DoneState,
  Web_Views_CheckinView_ErrorState,
  Web_Views_CheckinView_HttpsRequirement,
  Web_Views_CheckinView_Location,
  Web_Views_CheckinView_LocationButtonLabel,
  Web_Views_CheckinView_LocationReading,
  Web_Views_CheckinView_LocationReadingState,
  Web_Views_CheckinView_LocationRequestIdRef,
  Web_Views_CheckinView_LocationResult,
  Web_Views_CheckinView_LocationStatus,
  Web_Views_CheckinView_LocationSummary,
  Web_Views_CheckinView_MaybeConfig,
  Web_Views_CheckinView_MaybeLocationReading,
  Web_Views_CheckinView_MaybeVerified,
  Web_Views_CheckinView_Number,
  Web_Views_CheckinView_NumberState,
  Web_Views_CheckinView_PhaseState,
  Web_Views_CheckinView_Photo,
  Web_Views_CheckinView_PhotoBase64,
  Web_Views_CheckinView_PhotoButtonLabel,
  Web_Views_CheckinView_PhotoState,
  Web_Views_CheckinView_PhotoStatus,
  Web_Views_CheckinView_Policy,
  Web_Views_CheckinView_PunchApiResponse,
  Web_Views_CheckinView_PunchResult,
  Web_Views_CheckinView_RequestLocationFn,
  Web_Views_CheckinView_Returns,
  Web_Views_CheckinView_SendPunchFn,
  Web_Views_CheckinView_SetCameraOpen,
  Web_Views_CheckinView_SetPhoto,
  Web_Views_CheckinView_Status2,
  Web_Views_CheckinView_Stream,
  Web_Views_CheckinView_StreamRef,
  Web_Views_CheckinView_String,
  Web_Views_CheckinView_StringState,
  Web_Views_CheckinView_SubmitHandler,
  Web_Views_CheckinView_SubmittingRef,
  Web_Views_CheckinView_Timer,
  Web_Views_CheckinView_Verified,
  Web_Views_CheckinView_VerifiedPayload,
  Web_Views_CheckinView_VerifiedState,
  Web_Views_CheckinView_VerifyResult,
  Web_Views_CheckinView_Video,
  Web_Views_CheckinView_VideoRef,
  Web_Views_CheckinView_VoidAsync,
  Web_Views_CheckinView_VoidSync,
} from '@/types/web/views/checkin-view.d.ts';

/**
 * Checkin View - Checkin View.
 *
 * Standalone external staff PIN check-in page (/checkin) outside the admin
 * console. Verifies staff PINs and handles notices, photo/GPS, and punches
 * without console login before resetting for the next person.
 *
 * @returns {Web_Views_CheckinView_Returns}
 *
 * @since 1.0.0
 */
export function CheckinView(): Web_Views_CheckinView_Returns {
  const isSecureContext: Web_Views_CheckinView_Bool = window['isSecureContext'] === true;
  const configState: Web_Views_CheckinView_ConfigState = useState<Web_Views_CheckinView_ConfigPayload | undefined>(undefined);
  const loadErrorState: Web_Views_CheckinView_ErrorState = useState<string | undefined>(undefined);
  const serverOffsetState: Web_Views_CheckinView_NumberState = useState(0);
  const nowState: Web_Views_CheckinView_NumberState = useState(() => Date.now());
  const qrTokenState: Web_Views_CheckinView_StringState = useState(() => (new URLSearchParams(window['location']['search']).get('qr') ?? '').trim());
  const nameState: Web_Views_CheckinView_StringState = useState('');
  const pinState: Web_Views_CheckinView_StringState = useState('');
  const busyState: Web_Views_CheckinView_BoolState = useState(false);
  const errorState: Web_Views_CheckinView_ErrorState = useState<string | undefined>(undefined);
  const verifiedState: Web_Views_CheckinView_VerifiedState = useState<Web_Views_CheckinView_VerifiedPayload | undefined>(undefined);
  const phaseState: Web_Views_CheckinView_PhaseState = useState<Web_Views_CheckinView_PhaseState[0]>('pin');
  const skipNoticeState: Web_Views_CheckinView_BoolState = useState(false);
  const requiresLocation: Web_Views_CheckinView_Bool = skipNoticeState[0] === false
    && verifiedState[0] !== undefined
    && verifiedState[0]['status']['requireLocation'] === true;
  const requiresPhoto: Web_Views_CheckinView_Bool = skipNoticeState[0] === false
    && verifiedState[0] !== undefined
    && verifiedState[0]['status']['requirePhoto'] === true;
  const httpsRequirement: Web_Views_CheckinView_HttpsRequirement = getCheckinHttpsRequirement(isSecureContext, requiresLocation, requiresPhoto);
  const missedBreakState: Web_Views_CheckinView_BoolState = useState(false);
  const doneState: Web_Views_CheckinView_DoneState = useState<Web_Views_CheckinView_DoneState[0]>(undefined);
  const videoRef: Web_Views_CheckinView_VideoRef = useRef(null);
  const streamRef: Web_Views_CheckinView_StreamRef = useRef(null);
  const locationReadingState: Web_Views_CheckinView_LocationReadingState = useState<Web_Views_CheckinView_MaybeLocationReading>(undefined);
  const capturingLocationState: Web_Views_CheckinView_BoolState = useState(false);
  const cameraOpenState: Web_Views_CheckinView_CameraOpenState = useState(false);
  const cameraOpen: Web_Views_CheckinView_Bool = cameraOpenState[0];
  const setCameraOpen: Web_Views_CheckinView_SetCameraOpen = cameraOpenState[1];
  const cameraReadyState: Web_Views_CheckinView_CameraOpenState = useState(false);
  const cameraReady: Web_Views_CheckinView_Bool = cameraReadyState[0];
  const setCameraReady: Web_Views_CheckinView_SetCameraOpen = cameraReadyState[1];
  const photoState: Web_Views_CheckinView_PhotoState = useState<{
    status: Web_Views_CheckinView_Status2
    base64?: Web_Views_CheckinView_String
  }>();
  const photo: Web_Views_CheckinView_Photo = photoState[0];
  const setPhoto: Web_Views_CheckinView_SetPhoto = photoState[1];
  const submittingRef: Web_Views_CheckinView_SubmittingRef = useRef(false);
  const startingCameraState: Web_Views_CheckinView_BoolState = useState(false);
  const locationRequestIdRef: Web_Views_CheckinView_LocationRequestIdRef = useRef(0);
  const cameraRequestIdRef: Web_Views_CheckinView_CameraRequestIdRef = useRef(0);

  /**
   * Checkin View - Checkin View - Stop Camera.
   *
   * Stops every active camera track immediately after a photo is taken or
   * canceled.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const stopCamera: Web_Views_CheckinView_VoidSync = () => {
    if (streamRef['current'] !== null) {
      for (const track of streamRef['current'].getTracks()) {
        track.stop();
      }

      Reflect.set(streamRef, 'current', null);
    }

    if (videoRef['current'] !== null) {
      Reflect.set(videoRef['current'], 'srcObject', null);
    }

    return;
  };

  /**
   * Checkin View - Checkin View - Reset To Pin.
   *
   * Clears the ephemeral staff session, stops any camera stream, and returns
   * cleanly to the PIN entry card for the next staff member.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const resetToPin: Web_Views_CheckinView_VoidSync = () => {
    stopCamera();
    setCameraOpen(false);
    setCameraReady(false);
    setPhoto(undefined);

    Reflect.set(locationRequestIdRef, 'current', locationRequestIdRef['current'] + 1);

    Reflect.set(cameraRequestIdRef, 'current', cameraRequestIdRef['current'] + 1);

    locationReadingState[1](undefined);

    capturingLocationState[1](false);

    startingCameraState[1](false);

    verifiedState[1](undefined);

    doneState[1](undefined);

    nameState[1]('');

    pinState[1]('');

    errorState[1](undefined);

    skipNoticeState[1](false);

    if (configState[0] !== undefined && configState[0]['qrMode'] === 'rotating') {
      qrTokenState[1]('');

      configState[1]((prev) => ((prev === undefined) ? prev : {
        ...prev,
        qrValid: false,
      }));
    }

    missedBreakState[1](false);

    phaseState[1]('pin');

    return;
  };

  /**
   * Checkin View - Checkin View - Load Config.
   *
   * Loads public check-in metadata (company name, time zone, server clock,
   * readiness, and office network match) and establishes the CSRF cookie.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadConfig: Web_Views_CheckinView_VoidAsync = async () => {
    const qrQuery: Web_Views_CheckinView_String = (qrTokenState[0] !== '') ? `?qr=${encodeURIComponent(qrTokenState[0])}` : '';
    const result: Web_Views_CheckinView_ConfigResult = await apiRequest<Web_Views_CheckinView_ConfigPayload>(`/api/v1/checkin/config${qrQuery}`);

    if (result['ok'] === false || result['data'] === undefined) {
      loadErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not reach the time clock server.');

      return;
    }

    const parsedServerTime: Web_Views_CheckinView_Number = Date.parse(result['data']['serverTime']);

    if (Number.isNaN(parsedServerTime) === false) {
      serverOffsetState[1](parsedServerTime - Date.now());
    }

    configState[1](result['data']);

    loadErrorState[1](undefined);

    return;
  };

  useEffect(() => {
    if (window['location']['search'] !== '') {
      window['history'].replaceState(null, '', window['location']['pathname']);
    }

    loadConfig().catch(() => undefined);

    const timer: Web_Views_CheckinView_Timer = setInterval(() => {
      nowState[1](Date.now());

      return;
    }, 1000);

    return () => {
      locationRequestIdRef.current += 1;
      cameraRequestIdRef.current += 1;
      stopCamera();

      clearInterval(timer);

      return;
    };
  }, []);

  useEffect(() => {
    if (
      cameraOpen === true
      && videoRef['current'] !== null
      && streamRef['current'] !== null
    ) {
      Reflect.set(videoRef['current'], 'srcObject', streamRef['current']);

      videoRef['current'].play().catch(() => undefined);
    }

    return;
  }, [cameraOpen]);

  /**
   * Checkin View - Checkin View - Handle Verify Pin.
   *
   * Verifies the staff member's PIN on the server and transitions into their
   * personalized check-in step.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleVerifyPin: Web_Views_CheckinView_SubmitHandler = async (event) => {
    event.preventDefault();

    const trimmedName: Web_Views_CheckinView_String = nameState[0].trim();
    const trimmedPin: Web_Views_CheckinView_String = pinState[0].trim();

    if (trimmedName === '' || trimmedPin === '') {
      errorState[1]('Enter your check-in name and PIN.');

      return;
    }

    busyState[1](true);

    errorState[1](undefined);

    const result: Web_Views_CheckinView_VerifyResult = await apiRequest<Web_Views_CheckinView_VerifiedPayload>('/api/v1/checkin/verify-pin', {
      body: {
        name: trimmedName,
        pin: trimmedPin,
        qrToken: (qrTokenState[0] !== '') ? qrTokenState[0] : undefined,
      },
      method: 'POST',
    });

    busyState[1](false);

    if (result['ok'] === false || result['data'] === undefined) {
      if (
        result['error'] !== undefined
        && (
          result['error']['code'] === 'qr_expired'
          || result['error']['code'] === 'qr_required'
        )
      ) {
        qrTokenState[1]('');

        configState[1]((prev) => ((prev === undefined) ? prev : {
          ...prev,
          qrMode: 'rotating',
          qrValid: false,
        }));

        pinState[1]('');

        errorState[1](undefined);

        return;
      }

      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Name or PIN did not match. Try again.');

      pinState[1]('');

      return;
    }

    nameState[1]('');

    pinState[1]('');

    verifiedState[1](result['data']);

    skipNoticeState[1](false);

    if (configState[0] !== undefined && configState[0]['qrMode'] === 'rotating') {
      qrTokenState[1]('');

      configState[1]((prev) => ((prev === undefined) ? prev : {
        ...prev,
        qrValid: false,
      }));
    }

    missedBreakState[1](false);

    phaseState[1]('ready');

    return;
  };

  /**
   * Checkin View - Checkin View - Request Location Once.
   *
   * Requests a single fresh GPS reading only at punch time when location
   * verification is required for the staff member.
   *
   * @param {boolean} required - Required.
   *
   * @returns {Promise<Web_Views_CheckinView_LocationReading>}
   *
   * @since 1.0.0
   */
  const requestLocationOnce: Web_Views_CheckinView_RequestLocationFn = (required) => {
    if (required === false) {
      return Promise.resolve({ status: 'exempt' });
    }

    if (isSecureContext === false || navigator['geolocation'] === undefined) {
      return Promise.resolve({ status: 'failed' });
    }

    return new Promise((resolve) => {
      navigator['geolocation'].getCurrentPosition(
        (position) => {
          resolve({
            accuracyM: position['coords']['accuracy'],
            latitude: position['coords']['latitude'],
            longitude: position['coords']['longitude'],
            status: 'captured',
          });

          return;
        },
        (geoError) => {
          resolve({
            status: (geoError['code'] === 1) ? 'blocked' : 'failed',
          });

          return;
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 15000,
        },
      );

      return;
    });
  };

  /**
   * Checkin View - Checkin View - Send Punch To Server.
   *
   * Submits the verified PIN check-in token and captured evidence to
   * POST /api/v1/checkin/punch.
   *
   * @param {string}                                photoStatus - Photo status.
   * @param {string | undefined}                    photoBase64 - Photo base64.
   * @param {Web_Views_CheckinView_LocationReading} location    - Location.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const sendPunchToServer: Web_Views_CheckinView_SendPunchFn = async (photoStatus, photoBase64, location) => {
    const verified: Web_Views_CheckinView_MaybeVerified = verifiedState[0];

    if (verified === undefined) {
      resetToPin();

      return;
    }

    if (submittingRef.current === true || httpsRequirement !== undefined) {
      return;
    }

    submittingRef.current = true;
    cameraRequestIdRef.current += 1;
    locationRequestIdRef.current += 1;
    stopCamera();
    setCameraOpen(false);
    setCameraReady(false);

    startingCameraState[1](false);

    capturingLocationState[1](false);

    phaseState[1]('submitting');

    errorState[1](undefined);

    const result: Web_Views_CheckinView_PunchResult = await apiRequest<Web_Views_CheckinView_PunchApiResponse>('/api/v1/checkin/punch', {
      body: {
        checkinToken: verified['checkinToken'],
        latitude: location['latitude'],
        locationAccuracyM: location['accuracyM'],
        locationStatus: location['status'],
        longitude: location['longitude'],
        missedMealBreak: missedBreakState[0],
        photoBase64,
        photoStatus,
      },
      method: 'POST',
    });

    submittingRef.current = false;

    if (result['ok'] === true && result['data'] !== undefined) {
      doneState[1]({
        duplicate: result['data']['outcome'] === 'duplicate',
        kind: result['data']['punch']['kind'],
        minutesToday: result['data']['minutesToday'],
        personName: verified['person']['displayName'],
        recordedAt: result['data']['punch']['recordedAt'],
        unclearLocationNote: result['data']['unclearLocationNote'] ?? null,
      });

      verifiedState[1](undefined);

      setPhoto(undefined);

      locationReadingState[1](undefined);

      capturingLocationState[1](false);

      startingCameraState[1](false);

      missedBreakState[1](false);

      skipNoticeState[1](false);

      phaseState[1]('done');

      return;
    }

    if (result['error'] !== undefined && result['error']['code'] === 'checkin_expired') {
      resetToPin();

      errorState[1](result['error']['message']);

      return;
    }

    phaseState[1]('ready');

    errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save your punch.');

    return;
  };

  /**
   * Checkin View - Checkin View - Open Camera.
   *
   * Requests an active camera stream and
   * discards stale permission results.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const openCamera: Web_Views_CheckinView_VoidAsync = async () => {
    stopCamera();
    setPhoto(undefined);
    setCameraOpen(false);
    setCameraReady(false);

    if (Boolean(isSecureContext) === false || ((navigator['mediaDevices'] === undefined) ? undefined : navigator['mediaDevices']['getUserMedia']) === undefined) {
      setPhoto({ status: 'failed' });

      return;
    }

    const requestId: Web_Views_CheckinView_Number = cameraRequestIdRef.current + 1;

    cameraRequestIdRef.current = requestId;

    startingCameraState[1](true);

    try {
      const stream: Web_Views_CheckinView_Stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: 'user',
          height: { ideal: 480 },
          width: { ideal: 640 },
        },
      });

      if (cameraRequestIdRef.current !== requestId) {
        for (const track of stream.getTracks()) {
          track.stop();
        }

        return;
      }

      streamRef.current = stream;
      setCameraOpen(true);
    } catch (error) {
      if (cameraRequestIdRef.current === requestId) {
        const blocked: Web_Views_CheckinView_Bool = error instanceof Error && [
          'NotAllowedError',
          'PermissionDeniedError',
        ].includes(error.name);

        setPhoto({ status: (Boolean(blocked) === true) ? 'blocked' : 'failed' });
      }
    } finally {
      if (cameraRequestIdRef.current === requestId) {
        startingCameraState[1](false);
      }
    }

    return;
  };

  /**
   * Checkin View - Checkin View - Handle Capture Location.
   *
   * Requests one browser geolocation reading on explicit button click and
   * stores the outcome so the staff member sees whether capture succeeded
   * before continuing.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleCaptureLocation: Web_Views_CheckinView_VoidAsync = async () => {
    if (capturingLocationState[0] === true) {
      return;
    }

    const requestId: Web_Views_CheckinView_Number = locationRequestIdRef['current'] + 1;

    Reflect.set(locationRequestIdRef, 'current', requestId);

    capturingLocationState[1](true);

    locationReadingState[1](undefined);

    const reading: Web_Views_CheckinView_LocationReading = await requestLocationOnce(true);

    if (locationRequestIdRef['current'] !== requestId) {
      return;
    }

    capturingLocationState[1](false);

    locationReadingState[1](reading);

    return;
  };

  /**
   * Checkin View - Checkin View - Handle Take Photo.
   *
   * Captures one live JPEG frame from the video stream, stops the camera, and
   * stores the frame until the staff member submits the punch.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleTakePhoto: Web_Views_CheckinView_VoidAsync = async () => {
    const video: Web_Views_CheckinView_Video = videoRef['current'];

    if (video === null || cameraReady === false) {
      return;
    }

    const canvas: Web_Views_CheckinView_Canvas = document.createElement('canvas');

    Reflect.set(canvas, 'width', (video['videoWidth'] > 0) ? video['videoWidth'] : 640);
    Reflect.set(canvas, 'height', (video['videoHeight'] > 0) ? video['videoHeight'] : 480);

    const ctx: Web_Views_CheckinView_CanvasContext = canvas.getContext('2d');

    const requestId: Web_Views_CheckinView_Number = cameraRequestIdRef.current + 1;

    cameraRequestIdRef.current = requestId;

    startingCameraState[1](true);

    try {
      if (ctx === null) {
        throw new Error('Camera frame cannot be read.');
      }

      ctx.drawImage(video, 0, 0, canvas['width'], canvas['height']);
    } catch {
      setPhoto({ status: 'failed' });

      startingCameraState[1](false);

      return;
    } finally {
      stopCamera();
      setCameraOpen(false);
      setCameraReady(false);
    }

    const blob: Web_Views_CheckinView_Blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', 0.85);

      return;
    }).catch(() => null);
    const buffer: Web_Views_CheckinView_Buffer = await ((blob === null) ? undefined : blob.arrayBuffer().catch(() => undefined));

    if (cameraRequestIdRef.current !== requestId) {
      return;
    }

    startingCameraState[1](false);

    if (buffer === undefined) {
      setPhoto({ status: 'failed' });

      return;
    }

    let binary: Web_Views_CheckinView_String = '';
    const bytes: Web_Views_CheckinView_Bytes = new Uint8Array(buffer);

    for (const byte of bytes) {
      binary += String.fromCharCode(byte);
    }

    setPhoto({
      base64: btoa(binary),
      status: 'captured',
    });

    return;
  };

  /**
   * Checkin View - Checkin View - Handle Acknowledge Notice.
   *
   * Records staff acknowledgment of the published notice using the active
   * check-in token and refreshes their status.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleAcknowledgeNotice: Web_Views_CheckinView_VoidAsync = async () => {
    const verified: Web_Views_CheckinView_MaybeVerified = verifiedState[0];

    if (verified === undefined || verified['status']['pendingNotice'] === null) {
      return;
    }

    busyState[1](true);

    errorState[1](undefined);

    const result: Web_Views_CheckinView_AckResult = await apiRequest('/api/v1/checkin/notice/acknowledge', {
      body: {
        checkinToken: verified['checkinToken'],
        version: verified['status']['pendingNotice']['version'],
      },
      method: 'POST',
    });

    busyState[1](false);

    if (result['ok'] === false || result['data'] === undefined) {
      if (result['error'] !== undefined && result['error']['code'] === 'checkin_expired') {
        resetToPin();

        errorState[1](result['error']['message']);

        return;
      }

      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not record your acknowledgment.');

      return;
    }

    verifiedState[1]({
      ...verified,
      status: result['data']['status'],
    });

    skipNoticeState[1](false);

    return;
  };

  const config: Web_Views_CheckinView_MaybeConfig = configState[0];
  const brandTitle: Web_Views_CheckinView_String = (config !== undefined && config['companyName'] !== null) ? config['companyName'] : appConfig['brandName'];
  const formattedTime: Web_Views_CheckinView_String = formatTimeInZone(nowState[0] + serverOffsetState[0], (config === undefined) ? null : config['timeZone']);

  if (config === undefined) {
    return (
      <main className="startup-screen">
        <BrandMark />
        <span className="spinner" />
        <strong>Opening Clockatoo</strong>
        {(loadErrorState[0] === undefined) ? null : <p role="alert">{loadErrorState[0]}</p>}
      </main>
    );
  }

  let cardContent: Web_Views_CheckinView_Returns = <></>;

  if (config['ready'] === false) {
    cardContent = (
      <section className="auth-card">
        <div className="auth-heading">
          <h1>Time clock is not ready</h1>
          <p>Clocking in stays off until setup is finished. Contact your administrator.</p>
        </div>
        <Button
          block
          onClick={() => {
            loadConfig().catch(() => undefined);

            return;
          }}
        >
          Check again
        </Button>
      </section>
    );
  } else if (
    phaseState[0] === 'pin'
    && config['qrMode'] === 'rotating'
    && config['qrValid'] === false
  ) {
    cardContent = (
      <section className="auth-card" role="status">
        <div className="auth-heading">
          <h1>Scan the office screen</h1>
          <p>Scan the live check-in screen at the office entrance to continue.</p>
        </div>
      </section>
    );
  } else if (phaseState[0] === 'done' && doneState[0] !== undefined) {
    cardContent = (
      <section className="auth-card">
        <div className="auth-heading">
          <h1>
            {(doneState[0]['kind'] === 'in') ? `Clocked in at ${formatTimeInZone(doneState[0]['recordedAt'], config['timeZone'])}` : `Clocked out at ${formatTimeInZone(doneState[0]['recordedAt'], config['timeZone'])}`}
          </h1>
          <p>{`${doneState[0]['personName']} · Hours today: ${formatDurationMinutes(doneState[0]['minutesToday'])}`}</p>
        </div>

        {
          (doneState[0]['duplicate'] === true) && (
            <div className="banner banner-info" role="status">
              Your punch was already saved a moment ago. No duplicate was created.
            </div>
          )
        }

        {
          (doneState[0]['unclearLocationNote'] !== null) && (
            <div className="banner banner-info" role="status">
              {doneState[0]['unclearLocationNote']}
            </div>
          )
        }

        <Button block onClick={resetToPin} variant="primary">
          Done
        </Button>
      </section>
    );
  } else if (phaseState[0] === 'pin' || verifiedState[0] === undefined) {
    cardContent = (
      <form
        className="auth-card"
        noValidate
        onSubmit={(event) => {
          handleVerifyPin(event).catch(() => undefined);

          return;
        }}
      >
        <div className="auth-heading">
          <h1>Staff check-in</h1>
          <p>Enter your check-in name and PIN to clock in or out.</p>
        </div>

        <div className="auth-fields">
          <FieldLabel>
            <span>Check-in name</span>
            <input
              aria-invalid={errorState[0] !== undefined}
              autoCapitalize="none"
              autoComplete="off"
              id="checkin-name"
              maxLength={120}
              onChange={(event) => {
                nameState[1](event['target']['value']);

                errorState[1](undefined);

                return;
              }}
              spellCheck={false}
              type="text"
              value={nameState[0]}
            />
          </FieldLabel>

          <FieldLabel>
            <span>PIN</span>
            <input
              aria-invalid={errorState[0] !== undefined}
              autoComplete="one-time-code"
              className="monospace checkin-pin-input"
              id="checkin-pin"
              inputMode="numeric"
              maxLength={8}
              onChange={(event) => {
                pinState[1](event['target']['value']);

                errorState[1](undefined);

                return;
              }}
              type="password"
              value={pinState[0]}
            />
          </FieldLabel>
        </div>

        {
          (errorState[0] !== undefined) && (
            <div className="form-error" role="alert">
              <Icon name="warning" size={16} />
              <span>{errorState[0]}</span>
            </div>
          )
        }

        <Button block disabled={busyState[0]} type="submit" variant="primary">
          {(busyState[0] === true) ? 'Please wait…' : 'Continue'}
        </Button>
      </form>
    );
  } else if (verifiedState[0]['status']['pendingNotice'] !== null && skipNoticeState[0] === false) {
    cardContent = (
      <section className="auth-card">
        <div className="auth-heading">
          <h1>Before you clock in</h1>
          <p>{`Hi ${verifiedState[0]['person']['displayName']}, please read and acknowledge this notice to continue.`}</p>
        </div>

        <div className="notice-preview-box">
          <MarkdownView markdown={verifiedState[0]['status']['pendingNotice']['bodyMarkdown']} />
        </div>

        {
          (errorState[0] !== undefined) && (
            <div className="form-error" role="alert">
              <Icon name="warning" size={16} />
              <span>{errorState[0]}</span>
            </div>
          )
        }

        <Button
          block
          disabled={busyState[0]}
          onClick={() => {
            handleAcknowledgeNotice().catch(() => undefined);

            return;
          }}
          variant="primary"
        >
          {(busyState[0] === true) ? 'Please wait…' : 'I\'ve read this'}
        </Button>

        <Button
          block
          disabled={busyState[0]}
          onClick={() => {
            skipNoticeState[1](true);

            return;
          }}
        >
          Skip for now
        </Button>

        <button className="text-button auth-back" onClick={resetToPin} type="button">
          Start over
        </button>
      </section>
    );
  } else {
    const verified: Web_Views_CheckinView_Verified = verifiedState[0];
    const location: Web_Views_CheckinView_Location = locationReadingState[0];
    const policy: Web_Views_CheckinView_Policy = verified['locationPolicy'];
    const locationStatus: Web_Views_CheckinView_LocationStatus = (location === undefined) ? undefined : location['status'];
    const photoStatus: Web_Views_CheckinView_PhotoStatus = (photo === undefined) ? undefined : photo['status'];
    const photoBase64: Web_Views_CheckinView_PhotoBase64 = (photo === undefined) ? undefined : photo['base64'];
    const locationSummary: Web_Views_CheckinView_LocationSummary = (location !== undefined && locationStatus === 'captured') ? summarizeCheckinLocation(verified['officeGeofence'], location, policy['unclearAccuracyM']) : undefined;
    const locationResult: Web_Views_CheckinView_LocationResult = (locationSummary === undefined) ? undefined : locationSummary['result'];
    const locationBlocked: Web_Views_CheckinView_Bool = locationStatus === 'blocked' && policy['blockedCaptureAction'] === 'refuse';
    const locationFailed: Web_Views_CheckinView_Bool = locationStatus === 'failed' && policy['failedCaptureAction'] === 'refuse';
    const locationOutside: Web_Views_CheckinView_Bool = locationResult === 'outside' && policy['outsideAreaAction'] === 'refuse';
    const locationRefused: Web_Views_CheckinView_Bool = locationBlocked
      || locationFailed
      || locationOutside;
    const photoBlocked: Web_Views_CheckinView_Bool = photoStatus === 'blocked' && policy['blockedCaptureAction'] === 'refuse';
    const photoFailed: Web_Views_CheckinView_Bool = photoStatus === 'failed' && policy['failedCaptureAction'] === 'refuse';
    const photoRefused: Web_Views_CheckinView_Bool = photoBlocked || photoFailed;
    const submitting: Web_Views_CheckinView_Bool = phaseState[0] === 'submitting';
    const locationReady: Web_Views_CheckinView_Bool = location !== undefined && locationRefused === false;
    const photoReady: Web_Views_CheckinView_Bool = photo !== undefined && photoRefused === false;
    const canSubmit: Web_Views_CheckinView_Bool = httpsRequirement === undefined
      && submitting === false
      && capturingLocationState[0] === false
      && startingCameraState[0] === false
      && (requiresLocation === false
        || locationReady === true)
      && (requiresPhoto === false
        || photoReady === true);
    const locationButtonLabel: Web_Views_CheckinView_LocationButtonLabel = (location === undefined) ? 'Record location' : 'Retry location';
    const captureButtonLabel: Web_Views_CheckinView_CaptureButtonLabel = (photo === undefined) ? 'Open camera' : 'Retake photo';
    const photoButtonLabel: Web_Views_CheckinView_PhotoButtonLabel = (cameraOpen === true) ? 'Take photo' : captureButtonLabel;
    const cameraWaitingForFrame: Web_Views_CheckinView_Bool = cameraOpen === true && cameraReady === false;
    const punchButtonLabel: Web_Views_CheckinView_String = (verifiedState[0]['status']['nextKind'] === 'out') ? 'Clock out' : 'Clock in';

    cardContent = (
      <section className="auth-card">
        <div className="auth-heading">
          <h1>{verifiedState[0]['person']['displayName']}</h1>
          <p>
            {(verifiedState[0]['status']['clockedInSince'] !== null) ? `Clocked in since ${formatTimeInZone(verifiedState[0]['status']['clockedInSince'], config['timeZone'])}` : 'Not clocked in'}
          </p>
        </div>

        {
          (verifiedState[0]['status']['yesterdayOpenShift'] !== null) && (
            <div className="banner banner-info" role="status">
              {verifiedState[0]['status']['yesterdayOpenShift']['message']}
            </div>
          )
        }

        {
          skipNoticeState[0] === true
          && verifiedState[0]['status']['pendingNotice'] !== null
          && (
            <div className="banner banner-info" role="status">
              Staff notice not acknowledged yet. Your punch will still be recorded at server time without a photo or location.
            </div>
          )
        }

        {
          (verifiedState[0]['status']['showMissedMealBreakCheckbox'] === true) && (
            <label className="checkbox-label">
              <input
                checked={missedBreakState[0]}
                onChange={(event) => {
                  missedBreakState[1](event['target']['checked']);

                  return;
                }}
                type="checkbox"
              />
              <span>I did not take an unpaid meal break today</span>
            </label>
          )
        }

        {
          (errorState[0] !== undefined) && (
            <div className="form-error" role="alert">
              <Icon name="warning" size={16} />
              <span>{errorState[0]}</span>
            </div>
          )
        }

        {httpsRequirement !== undefined && (
          <div className="form-error" role="alert">
            <Icon name="warning" size={16} />
            <span>
              {`HTTPS is required for ${httpsRequirement} check-in. Open Clockatoo using an https:// address or ask your manager to set up HTTPS.`}
            </span>
          </div>
        )}

        {requiresLocation
          && httpsRequirement === undefined
          && (
            <section aria-labelledby="checkin-location-title" className="checkin-evidence-card">
              <h2 id="checkin-location-title">Record your location</h2>
              {location === undefined && <p>Clockatoo reads your location once for this punch.</p>}
              {location !== undefined
                && locationStatus === 'captured'
                && submitting === false
                && (
                  <>
                    <p role="status">Location captured.</p>
                    <CheckinMap
                      office={verified['officeGeofence']}
                      reading={location}
                      summary={locationSummary}
                      token={verified['checkinToken']}
                    />
                  </>
                )}
              {locationStatus === 'blocked' && <p role="status">Location permission was blocked.</p>}
              {locationStatus === 'failed' && <p role="status">Location could not be captured.</p>}
              {locationRefused && <p role="alert">A location inside the office area is required. Check location access and try again.</p>}
              <Button
                disabled={submitting || capturingLocationState[0]}
                onClick={() => {
                  void handleCaptureLocation();

                  return;
                }}
              >
                {(capturingLocationState[0] === true) ? 'Getting location…' : locationButtonLabel}
              </Button>
            </section>
          )}

        {requiresPhoto
          && httpsRequirement === undefined
          && (
            <section aria-labelledby="checkin-photo-title" className="checkin-evidence-card">
              <h2 id="checkin-photo-title">Photo</h2>
              {cameraOpen && (
                <div className="camera-stage">
                  <video
                    autoPlay
                    className="camera-video"
                    muted
                    onCanPlay={() => setCameraReady(true)}
                    onLoadedData={() => setCameraReady(true)}
                    playsInline
                    ref={videoRef}
                  />
                  <div aria-hidden="true" className="camera-outline" />
                </div>
              )}
              {submitting === false
                && photoBase64 !== undefined
                && (
                  <img alt="Captured check-in preview" className="checkin-photo-preview" src={`data:image/jpeg;base64,${photoBase64}`} />
                )}
              {photoStatus === 'blocked' && <p role="status">Camera permission was blocked.</p>}
              {photoStatus === 'failed' && <p role="status">Photo could not be captured.</p>}
              {photoRefused && <p role="alert">A photo is required. Check camera access and try again.</p>}
              <Button
                disabled={submitting
                  || startingCameraState[0]
                  || cameraWaitingForFrame}
                onClick={() => {
                  void ((cameraOpen === true) ? handleTakePhoto() : openCamera());

                  return;
                }}
              >
                {(startingCameraState[0] === true) ? 'Please wait…' : photoButtonLabel}
              </Button>
            </section>
          )}

        <Button
          block
          disabled={canSubmit === false}
          onClick={() => {
            if (canSubmit === true) {
              void sendPunchToServer(
                (requiresPhoto === true) ? photoStatus ?? 'failed' : 'exempt',
                (requiresPhoto === true) ? photoBase64 : undefined,
                (requiresLocation === true) ? location ?? { status: 'failed' } : { status: 'exempt' },
              );
            }

            return;
          }}
          variant="primary"
        >
          {(submitting === true) ? 'Please wait…' : punchButtonLabel}
        </Button>

        <button className="text-button auth-back" disabled={submitting} onClick={resetToPin} type="button">
          Start over
        </button>
      </section>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-column checkin-column">
        <div className="checkin-header">
          <div className="brand">
            {(config['companyLogoUrl'] !== undefined && config['companyLogoUrl'] !== null) ? (
              <img
                alt={brandTitle}
                className="company-logo-brand"
                src={config['companyLogoUrl']}
              />
            ) : (
              <BrandMark />
            )}
            <span>{brandTitle}</span>
          </div>
          <div className="checkin-clock">
            <strong className="tabular">{formattedTime}</strong>
            {(config['friendlyTimeZone'] === null) ? null : <small>{config['friendlyTimeZone']}</small>}
          </div>
        </div>

        {cardContent}
      </div>
    </main>
  );
}
