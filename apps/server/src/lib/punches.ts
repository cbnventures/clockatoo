import { createHash } from 'node:crypto';

import { systemClock } from './clock.js';
import { evaluatePolygonDistance } from './geofence.js';
import { logWarn } from './logger.js';
import {
  getLatestNoticeVersion,
  hasPersonAcknowledgedNotice,
} from './notice.js';
import { getOrCreatePrimaryOffice } from './office.js';
import { getPersonById } from './people.js';
import { reencodePhotoInWorker } from './photo-processor.js';
import {
  getAllSettings,
  getSetupChecklist,
} from './settings.js';
import {
  getEffectiveRulesAt,
  syncShortMealBreakFlags,
} from './time-rules.js';
import {
  getOrCreatePayPeriodForDate,
  getWorkdayDateForInstant,
} from './time-utils.js';

import type { Lib_Geofence_DistanceResult } from '../types/lib/geofence.d.ts';
import type {
  Lib_Punches_ComputeMinutesToday_EndMs,
  Lib_Punches_ComputeMinutesToday_Now,
  Lib_Punches_ComputeMinutesToday_PersonId,
  Lib_Punches_ComputeMinutesToday_Records,
  Lib_Punches_ComputeMinutesToday_Returns,
  Lib_Punches_ComputeMinutesToday_Rows,
  Lib_Punches_ComputeMinutesToday_StartMs,
  Lib_Punches_ComputeMinutesToday_TotalMs,
  Lib_Punches_ComputeMinutesToday_WorkDate,
  Lib_Punches_EnsureMissingClockOutFlag_Existing,
  Lib_Punches_EnsureMissingClockOutFlag_NowIso,
  Lib_Punches_EnsureMissingClockOutFlag_PersonId,
  Lib_Punches_EnsureMissingClockOutFlag_Records,
  Lib_Punches_EnsureMissingClockOutFlag_Returns,
  Lib_Punches_EnsureMissingClockOutFlag_TimeEntryId,
  Lib_Punches_EvaluateLocation_AccuracyM,
  Lib_Punches_EvaluateLocation_DistanceM,
  Lib_Punches_EvaluateLocation_Input,
  Lib_Punches_EvaluateLocation_Office,
  Lib_Punches_EvaluateLocation_Person,
  Lib_Punches_EvaluateLocation_Returns,
  Lib_Punches_EvaluateLocation_Settings,
  Lib_Punches_GetClockStatus_Acknowledged,
  Lib_Punches_GetClockStatus_Checklist,
  Lib_Punches_GetClockStatus_ClientAddress,
  Lib_Punches_GetClockStatus_Clock,
  Lib_Punches_GetClockStatus_ClockedInSince,
  Lib_Punches_GetClockStatus_Device,
  Lib_Punches_GetClockStatus_LatestNotice,
  Lib_Punches_GetClockStatus_MinutesToday,
  Lib_Punches_GetClockStatus_NextKind,
  Lib_Punches_GetClockStatus_Now,
  Lib_Punches_GetClockStatus_OpenRow,
  Lib_Punches_GetClockStatus_PendingNotice,
  Lib_Punches_GetClockStatus_Records,
  Lib_Punches_GetClockStatus_Returns,
  Lib_Punches_GetClockStatus_Rules,
  Lib_Punches_GetClockStatus_Settings,
  Lib_Punches_GetClockStatus_TodayDate,
  Lib_Punches_GetClockStatus_YesterdayOpenShift,
  Lib_Punches_GetClockStatusForPerson_Person,
  Lib_Punches_GetLocalDateString_Day,
  Lib_Punches_GetLocalDateString_Instant,
  Lib_Punches_GetLocalDateString_Month,
  Lib_Punches_GetLocalDateString_Parts,
  Lib_Punches_GetLocalDateString_Returns,
  Lib_Punches_GetLocalDateString_TimeZone,
  Lib_Punches_GetLocalDateString_Year,
  Lib_Punches_HaversineDistanceMeters_A,
  Lib_Punches_HaversineDistanceMeters_C,
  Lib_Punches_HaversineDistanceMeters_DLat,
  Lib_Punches_HaversineDistanceMeters_DLon,
  Lib_Punches_HaversineDistanceMeters_EarthRadiusM,
  Lib_Punches_HaversineDistanceMeters_Lat1,
  Lib_Punches_HaversineDistanceMeters_Lat2,
  Lib_Punches_HaversineDistanceMeters_Lon1,
  Lib_Punches_HaversineDistanceMeters_Lon2,
  Lib_Punches_HaversineDistanceMeters_Returns,
  Lib_Punches_HaversineDistanceMeters_SinLat,
  Lib_Punches_HaversineDistanceMeters_SinLon,
  Lib_Punches_HaversineDistanceMeters_ToRad,
  Lib_Punches_LogRefusedPunch_Evidence,
  Lib_Punches_LogRefusedPunch_Input,
  Lib_Punches_LogRefusedPunch_Inserted,
  Lib_Punches_LogRefusedPunch_Records,
  Lib_Punches_LogRefusedPunch_Returns,
  Lib_Punches_LogRefusedPunch_Settings,
  Lib_Punches_MapPunchRow_LocationResult,
  Lib_Punches_MapPunchRow_PhotoResult,
  Lib_Punches_MapPunchRow_Returns,
  Lib_Punches_MapPunchRow_Row,
  Lib_Punches_MaximumPhotoBytes,
  Lib_Punches_ServePunchPhoto_Clock,
  Lib_Punches_ServePunchPhoto_Evidence,
  Lib_Punches_ServePunchPhoto_EvidenceRow,
  Lib_Punches_ServePunchPhoto_Input,
  Lib_Punches_ServePunchPhoto_IsManagerOrAdmin,
  Lib_Punches_ServePunchPhoto_Now,
  Lib_Punches_ServePunchPhoto_PunchPersonId,
  Lib_Punches_ServePunchPhoto_PunchRow,
  Lib_Punches_ServePunchPhoto_RawPhoto,
  Lib_Punches_ServePunchPhoto_Records,
  Lib_Punches_ServePunchPhoto_Returns,
  Lib_Punches_ServePunchPhoto_Settings,
  Lib_Punches_ServePunchPhoto_ViewDate,
  Lib_Punches_SubmitPunch_Checklist,
  Lib_Punches_SubmitPunch_Clock,
  Lib_Punches_SubmitPunch_CommitResult,
  Lib_Punches_SubmitPunch_DeviceRow,
  Lib_Punches_SubmitPunch_DistanceM,
  Lib_Punches_SubmitPunch_ElapsedMs,
  Lib_Punches_SubmitPunch_EntryInsert,
  Lib_Punches_SubmitPunch_Evidence,
  Lib_Punches_SubmitPunch_Flags,
  Lib_Punches_SubmitPunch_Input,
  Lib_Punches_SubmitPunch_Kind,
  Lib_Punches_SubmitPunch_LastPunch,
  Lib_Punches_SubmitPunch_LastPunchMs,
  Lib_Punches_SubmitPunch_LastPunchRow,
  Lib_Punches_SubmitPunch_LatestNotice,
  Lib_Punches_SubmitPunch_LocationEval,
  Lib_Punches_SubmitPunch_LocationResult,
  Lib_Punches_SubmitPunch_MinutesToday,
  Lib_Punches_SubmitPunch_Now,
  Lib_Punches_SubmitPunch_Office,
  Lib_Punches_SubmitPunch_OpenRow,
  Lib_Punches_SubmitPunch_PayPeriodId,
  Lib_Punches_SubmitPunch_PendingNotice,
  Lib_Punches_SubmitPunch_PeriodRow,
  Lib_Punches_SubmitPunch_Person,
  Lib_Punches_SubmitPunch_PhotoResult,
  Lib_Punches_SubmitPunch_PhotoSaved,
  Lib_Punches_SubmitPunch_PhotoSha256,
  Lib_Punches_SubmitPunch_PunchId,
  Lib_Punches_SubmitPunch_PunchInsert,
  Lib_Punches_SubmitPunch_PunchRow,
  Lib_Punches_SubmitPunch_RawPhotoBuffer,
  Lib_Punches_SubmitPunch_ReasonText,
  Lib_Punches_SubmitPunch_RecordedAt,
  Lib_Punches_SubmitPunch_Records,
  Lib_Punches_SubmitPunch_Reencoded,
  Lib_Punches_SubmitPunch_Returns,
  Lib_Punches_SubmitPunch_Rules,
  Lib_Punches_SubmitPunch_Settings,
  Lib_Punches_SubmitPunch_ShiftMinutes,
  Lib_Punches_SubmitPunch_TimeEntryId,
  Lib_Punches_SubmitPunch_TodayDate,
  Lib_Punches_SubmitPunch_UnclearNote,
} from '../types/lib/punches.d.ts';

/**
 * Lib - Punches - Maximum Photo Bytes.
 *
 * Upper decoded size limit of 2 MB enforced on every live punch photo upload
 * before invoking the worker-thread JPEG decoder.
 *
 * @since 1.0.0
 */
const maximumPhotoBytes: Lib_Punches_MaximumPhotoBytes = 2 * 1024 * 1024;

/**
 * Lib - Punches - Get Clock Status.
 *
 * Computes the server-driven Clock screen state for a signed-in device: setup
 * readiness, office-network match, pending notice, next punch kind, and open
 * shift warnings.
 *
 * @param {Lib_Punches_GetClockStatus_Records}       records       - Records.
 * @param {Lib_Punches_GetClockStatus_Device}        device        - Device.
 * @param {Lib_Punches_GetClockStatus_ClientAddress} clientAddress - Client address.
 * @param {Lib_Punches_GetClockStatus_Clock}         [clock]       - Clock.
 *
 * @returns {Lib_Punches_GetClockStatus_Returns}
 *
 * @since 1.0.0
 */
export function getClockStatus(records: Lib_Punches_GetClockStatus_Records, device: Lib_Punches_GetClockStatus_Device, clientAddress: Lib_Punches_GetClockStatus_ClientAddress, clock: Lib_Punches_GetClockStatus_Clock = systemClock): Lib_Punches_GetClockStatus_Returns {
  return getClockStatusForPerson(records, device['person'], clientAddress, clock);
}

/**
 * Lib - Punches - Get Clock Status For Person.
 *
 * Computes the server-driven Clock screen state for an identified person:
 * setup readiness, office-network match, pending notice, next punch kind, and
 * open shift warnings.
 *
 * @param {Lib_Punches_GetClockStatus_Records}         records       - Records.
 * @param {Lib_Punches_GetClockStatusForPerson_Person} person        - Person.
 * @param {Lib_Punches_GetClockStatus_ClientAddress}   clientAddress - Client address.
 * @param {Lib_Punches_GetClockStatus_Clock}           [clock]       - Clock.
 *
 * @returns {Lib_Punches_GetClockStatus_Returns}
 *
 * @since 1.0.0
 */
export function getClockStatusForPerson(records: Lib_Punches_GetClockStatus_Records, person: Lib_Punches_GetClockStatusForPerson_Person, _clientAddress: Lib_Punches_GetClockStatus_ClientAddress, clock: Lib_Punches_GetClockStatus_Clock = systemClock): Lib_Punches_GetClockStatus_Returns {
  const settings: Lib_Punches_GetClockStatus_Settings = getAllSettings(records);
  const checklist: Lib_Punches_GetClockStatus_Checklist = getSetupChecklist(records);
  const latestNotice: Lib_Punches_GetClockStatus_LatestNotice = getLatestNoticeVersion(records);
  const acknowledged: Lib_Punches_GetClockStatus_Acknowledged = (latestNotice !== null) ? hasPersonAcknowledgedNotice(records, person['id'], latestNotice['version']) : true;
  const now: Lib_Punches_GetClockStatus_Now = clock.now();
  const activeRules: Lib_Punches_GetClockStatus_Rules = getEffectiveRulesAt(records, now.toISOString(), settings);
  const todayDate: Lib_Punches_GetClockStatus_TodayDate = getWorkdayDateForInstant(now, activeRules['workweek_start_hour'], settings['time_zone'] ?? 'UTC');
  const openRow: Lib_Punches_GetClockStatus_OpenRow = records.get(
    'SELECT id, work_date, start_at FROM time_entries WHERE person_id = ? AND status = \'active\' AND start_at IS NOT NULL AND end_at IS NULL ORDER BY start_at DESC LIMIT 1;',
    [person['id']],
  );
  let nextKind: Lib_Punches_GetClockStatus_NextKind = 'in';
  let clockedInSince: Lib_Punches_GetClockStatus_ClockedInSince = null;
  let yesterdayOpenShift: Lib_Punches_GetClockStatus_YesterdayOpenShift = null;

  if (openRow !== undefined) {
    if (String(openRow['work_date']) < todayDate) {
      ensureMissingClockOutFlag(records, person['id'], Number(openRow['id']), now.toISOString());

      yesterdayOpenShift = {
        entryId: Number(openRow['id']),
        message: 'Your shift from yesterday is still open. Your manager will fix it.',
        startAt: String(openRow['start_at']),
        workDate: String(openRow['work_date']),
      };
    } else {
      nextKind = 'out';
      clockedInSince = String(openRow['start_at']);
    }
  }

  const minutesToday: Lib_Punches_GetClockStatus_MinutesToday = computeMinutesToday(records, person['id'], todayDate, now);
  let pendingNotice: Lib_Punches_GetClockStatus_PendingNotice = null;

  if (
    settings['notice_ack_required'] === true
    && latestNotice !== null
    && acknowledged === false
  ) {
    pendingNotice = {
      bodyMarkdown: latestNotice['bodyMarkdown'],
      publishedAt: latestNotice['publishedAt'],
      version: latestNotice['version'],
    };
  }

  return {
    clockedInSince,
    locationExempt: person['locationExempt'],
    minutesToday,
    nextKind,
    pendingNotice,
    photoExempt: person['photoExempt'],
    ready: checklist['ready'],
    requireLocation: (
      settings['require_location'] === true
      && person['locationExempt'] === false
      && person['geofenceOverride'] !== 'anywhere'
    ),
    requirePhoto: settings['require_photo'] === true && person['photoExempt'] === false,
    showMissedMealBreakCheckbox: nextKind === 'out' && activeRules['meal_deduction_enabled'] === true,
    yesterdayOpenShift,
  };
}

/**
 * Lib - Punches - Get Local Date String.
 *
 * Formats a UTC instant as YYYY-MM-DD in the company's configured time zone
 * for workday grouping and pay-period matching.
 *
 * @param {Lib_Punches_GetLocalDateString_Instant}  instant  - Instant.
 * @param {Lib_Punches_GetLocalDateString_TimeZone} timeZone - Time zone.
 *
 * @returns {Lib_Punches_GetLocalDateString_Returns}
 *
 * @since 1.0.0
 */
export function getLocalDateString(instant: Lib_Punches_GetLocalDateString_Instant, timeZone: Lib_Punches_GetLocalDateString_TimeZone): Lib_Punches_GetLocalDateString_Returns {
  const parts: Lib_Punches_GetLocalDateString_Parts = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: '2-digit',
    timeZone,
    year: 'numeric',
  }).formatToParts(instant);
  const year: Lib_Punches_GetLocalDateString_Year = (parts.find((part) => part['type'] === 'year') ?? { value: '1970' })['value'];
  const month: Lib_Punches_GetLocalDateString_Month = (parts.find((part) => part['type'] === 'month') ?? { value: '01' })['value'];
  const day: Lib_Punches_GetLocalDateString_Day = (parts.find((part) => part['type'] === 'day') ?? { value: '01' })['value'];

  return `${year}-${month}-${day}`;
}

/**
 * Lib - Punches - Haversine Distance Meters.
 *
 * Computes great-circle ground distance in meters between two WGS-84 points
 * to compare a phone's GPS fix against the office radius.
 *
 * @param {Lib_Punches_HaversineDistanceMeters_Lat1} lat1 - Lat1.
 * @param {Lib_Punches_HaversineDistanceMeters_Lon1} lon1 - Lon1.
 * @param {Lib_Punches_HaversineDistanceMeters_Lat2} lat2 - Lat2.
 * @param {Lib_Punches_HaversineDistanceMeters_Lon2} lon2 - Lon2.
 *
 * @returns {Lib_Punches_HaversineDistanceMeters_Returns}
 *
 * @since 1.0.0
 */
export function haversineDistanceMeters(lat1: Lib_Punches_HaversineDistanceMeters_Lat1, lon1: Lib_Punches_HaversineDistanceMeters_Lon1, lat2: Lib_Punches_HaversineDistanceMeters_Lat2, lon2: Lib_Punches_HaversineDistanceMeters_Lon2): Lib_Punches_HaversineDistanceMeters_Returns {
  const earthRadiusM: Lib_Punches_HaversineDistanceMeters_EarthRadiusM = 6371000;
  const toRad: Lib_Punches_HaversineDistanceMeters_ToRad = Math.PI / 180;
  const dLat: Lib_Punches_HaversineDistanceMeters_DLat = (lat2 - lat1) * toRad;
  const dLon: Lib_Punches_HaversineDistanceMeters_DLon = (lon2 - lon1) * toRad;
  const sinLat: Lib_Punches_HaversineDistanceMeters_SinLat = Math.sin(dLat / 2);
  const sinLon: Lib_Punches_HaversineDistanceMeters_SinLon = Math.sin(dLon / 2);
  const a: Lib_Punches_HaversineDistanceMeters_A = (sinLat * sinLat) + (Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * sinLon * sinLon);
  const c: Lib_Punches_HaversineDistanceMeters_C = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));

  return Math.round(earthRadiusM * c * 10) / 10;
}

/**
 * Lib - Punches - Log Refused Punch.
 *
 * Writes a refused punch entry to records.sqlite and, when available, stores
 * the visitor's client address in evidence.sqlite under current retention.
 *
 * @param {Lib_Punches_LogRefusedPunch_Records}  records  - Records.
 * @param {Lib_Punches_LogRefusedPunch_Evidence} evidence - Evidence.
 * @param {Lib_Punches_LogRefusedPunch_Input}    input    - Input.
 *
 * @returns {Lib_Punches_LogRefusedPunch_Returns}
 *
 * @since 1.0.0
 */
export function logRefusedPunch(records: Lib_Punches_LogRefusedPunch_Records, evidence: Lib_Punches_LogRefusedPunch_Evidence, input: Lib_Punches_LogRefusedPunch_Input): Lib_Punches_LogRefusedPunch_Returns {
  const settings: Lib_Punches_LogRefusedPunch_Settings = getAllSettings(records);
  const inserted: Lib_Punches_LogRefusedPunch_Inserted = records.run(
    'INSERT INTO refused_punches (attempted_at, person_id, device_id, reason) VALUES (?, ?, ?, ?);',
    [
      input['attemptedAt'],
      input['personId'] ?? null,
      input['deviceId'] ?? null,
      input['reason'],
    ],
  );

  if (evidence !== undefined && input['clientAddress'] !== undefined) {
    try {
      evidence.run(
        'INSERT INTO refused_evidence (refused_punch_id, attempted_at, client_ip, address_keep_days) VALUES (?, ?, ?, ?);',
        [
          Number(inserted['lastInsertRowid']),
          input['attemptedAt'],
          input['clientAddress'],
          settings['location_retention_days'],
        ],
      );
    } catch {
      // Refusal logging never crashes the HTTP response if ephemeral storage is unavailable.
    }
  }

  return;
}

/**
 * Lib - Punches - Serve Punch Photo.
 *
 * Enforces photo view authorization (own photo or Manager/Admin), logs Manager
 * and Admin views in evidence_views, and returns the stored JPEG bytes.
 *
 * @param {Lib_Punches_ServePunchPhoto_Records}  records  - Records.
 * @param {Lib_Punches_ServePunchPhoto_Evidence} evidence - Evidence.
 * @param {Lib_Punches_ServePunchPhoto_Input}    input    - Input.
 * @param {Lib_Punches_ServePunchPhoto_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Punches_ServePunchPhoto_Returns}
 *
 * @since 1.0.0
 */
export function servePunchPhoto(records: Lib_Punches_ServePunchPhoto_Records, evidence: Lib_Punches_ServePunchPhoto_Evidence, input: Lib_Punches_ServePunchPhoto_Input, clock: Lib_Punches_ServePunchPhoto_Clock = systemClock): Lib_Punches_ServePunchPhoto_Returns {
  const punchRow: Lib_Punches_ServePunchPhoto_PunchRow = records.get(
    'SELECT id, person_id FROM punches WHERE id = ?;',
    [input['punchId']],
  );

  if (punchRow === undefined) {
    return 'not_found';
  }

  const punchPersonId: Lib_Punches_ServePunchPhoto_PunchPersonId = Number(punchRow['person_id']);
  const isManagerOrAdmin: Lib_Punches_ServePunchPhoto_IsManagerOrAdmin = input['viewerRole'] === 'admin' || input['viewerRole'] === 'manager';

  if (isManagerOrAdmin === false && punchPersonId !== input['viewerId']) {
    return 'forbidden';
  }

  if (evidence === undefined) {
    return 'not_found';
  }

  const evidenceRow: Lib_Punches_ServePunchPhoto_EvidenceRow = evidence.get(
    'SELECT photo_jpeg FROM punch_evidence WHERE punch_id = ?;',
    [input['punchId']],
  );

  if (evidenceRow === undefined) {
    return 'not_found';
  }

  const rawPhoto: Lib_Punches_ServePunchPhoto_RawPhoto = evidenceRow['photo_jpeg'];

  if (rawPhoto instanceof Uint8Array === false) {
    return 'not_found';
  }

  // Only Manager and Admin views are logged; employees viewing their own photos are never logged.
  if (isManagerOrAdmin === true) {
    const settings: Lib_Punches_ServePunchPhoto_Settings = getAllSettings(records);
    const now: Lib_Punches_ServePunchPhoto_Now = clock.now();
    const viewDate: Lib_Punches_ServePunchPhoto_ViewDate = getLocalDateString(now, settings['time_zone'] ?? 'UTC');

    records.run(
      'INSERT OR IGNORE INTO evidence_views (viewed_at, view_date, viewer_id, punch_id, what) VALUES (?, ?, ?, ?, \'photo\');',
      [
        now.toISOString(),
        viewDate,
        input['viewerId'],
        input['punchId'],
      ],
    );
  }

  return Buffer.from(rawPhoto);
}

/**
 * Lib - Punches - Submit Punch.
 *
 * Executes one server-timed punch following the specification write order:
 * stamp time, verify network/notice/photo/GPS, commit records.sqlite first,
 * then write evidence.sqlite without ever losing a recorded punch.
 *
 * @param {Lib_Punches_SubmitPunch_Records}  records  - Records.
 * @param {Lib_Punches_SubmitPunch_Evidence} evidence - Evidence.
 * @param {Lib_Punches_SubmitPunch_Input}    input    - Input.
 * @param {Lib_Punches_SubmitPunch_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Punches_SubmitPunch_Returns}
 *
 * @since 1.0.0
 */
export async function submitPunch(records: Lib_Punches_SubmitPunch_Records, evidence: Lib_Punches_SubmitPunch_Evidence, input: Lib_Punches_SubmitPunch_Input, clock: Lib_Punches_SubmitPunch_Clock = systemClock): Lib_Punches_SubmitPunch_Returns {
  // Stamp the server's clock first; phones never choose or send punch times.
  const now: Lib_Punches_SubmitPunch_Now = clock.now();
  const recordedAt: Lib_Punches_SubmitPunch_RecordedAt = now.toISOString();
  const settings: Lib_Punches_SubmitPunch_Settings = getAllSettings(records);
  const person: Lib_Punches_SubmitPunch_Person = getPersonById(records, input['personId']);

  if (person === undefined || person['status'] !== 'active') {
    logRefusedPunch(records, evidence, {
      attemptedAt: recordedAt,
      clientAddress: input['clientAddress'],
      deviceId: input['deviceId'],
      personId: input['personId'],
      reason: 'signed_out',
    });

    return {
      code: 'signed_out',
      message: 'This phone is no longer signed in. Ask your manager to sign it in again.',
      outcome: 'refused',
    };
  }

  const deviceRow: Lib_Punches_SubmitPunch_DeviceRow = records.get(
    'SELECT id, kind, person_id, revoked_at, expires_at FROM devices WHERE id = ?;',
    [input['deviceId']],
  );

  if (
    deviceRow === undefined
    || (
      String(deviceRow['kind']) !== 'shared_office'
      && Number(deviceRow['person_id']) !== person['id']
    )
    || deviceRow['revoked_at'] !== null
    || String(deviceRow['expires_at']) <= recordedAt
  ) {
    logRefusedPunch(records, evidence, {
      attemptedAt: recordedAt,
      clientAddress: input['clientAddress'],
      deviceId: input['deviceId'],
      personId: person['id'],
      reason: 'device_revoked',
    });

    return {
      code: 'device_revoked',
      message: 'This phone was signed out. Ask your manager for a new phone sign-in code.',
      outcome: 'refused',
    };
  }

  const checklist: Lib_Punches_SubmitPunch_Checklist = getSetupChecklist(records);

  if (checklist['ready'] === false) {
    return {
      code: 'setup_incomplete',
      message: 'Clocking in is not ready yet. Ask an administrator to finish setup.',
      outcome: 'refused',
    };
  }

  const office: Lib_Punches_SubmitPunch_Office = getOrCreatePrimaryOffice(records);
  const activeRules: Lib_Punches_SubmitPunch_Rules = getEffectiveRulesAt(records, recordedAt, settings);
  const todayDate: Lib_Punches_SubmitPunch_TodayDate = getWorkdayDateForInstant(now, activeRules['workweek_start_hour'], settings['time_zone'] ?? 'UTC');

  // Double-tap guard returns the first punch without creating a duplicate row.
  if (settings['double_tap_guard_seconds'] > 0) {
    const lastPunchRow: Lib_Punches_SubmitPunch_LastPunchRow = records.get(
      'SELECT id, person_id, device_id, kind, recorded_at, office_id, network_id, location_result, photo_result FROM punches WHERE person_id = ? ORDER BY recorded_at DESC, id DESC LIMIT 1;',
      [person['id']],
    );

    if (lastPunchRow !== undefined) {
      const lastPunchMs: Lib_Punches_SubmitPunch_LastPunchMs = Date.parse(String(lastPunchRow['recorded_at']));
      const elapsedMs: Lib_Punches_SubmitPunch_ElapsedMs = now.getTime() - lastPunchMs;

      if (elapsedMs >= 0 && elapsedMs <= settings['double_tap_guard_seconds'] * 1000) {
        const lastPunch: Lib_Punches_SubmitPunch_LastPunch = mapPunchRow(lastPunchRow);

        return {
          message: 'Your punch was already saved just now.',
          minutesToday: computeMinutesToday(records, person['id'], todayDate, now),
          outcome: 'duplicate',
          punch: lastPunch,
        };
      }
    }
  }

  const latestNotice: Lib_Punches_SubmitPunch_LatestNotice = getLatestNoticeVersion(records);
  const pendingNotice: Lib_Punches_SubmitPunch_PendingNotice = (
    settings['notice_ack_required'] === true
    && latestNotice !== null
    && hasPersonAcknowledgedNotice(records, person['id'], latestNotice['version']) === false
  );
  let photoResult: Lib_Punches_SubmitPunch_PhotoResult = 'exempt';
  let locationResult: Lib_Punches_SubmitPunch_LocationResult = 'exempt';
  let distanceM: Lib_Punches_SubmitPunch_DistanceM = null;
  let reencoded: Lib_Punches_SubmitPunch_Reencoded = undefined;
  let photoSha256: Lib_Punches_SubmitPunch_PhotoSha256 = null;
  const flags: Lib_Punches_SubmitPunch_Flags = [];

  if (pendingNotice === true) {
    // Legal rule D3: pending acknowledgment never refuses a punch; skip capture and flag it.
    photoResult = 'notice_pending';
    locationResult = 'notice_pending';

    flags.push('notice_not_acknowledged');
  } else {
    // Photo capture evaluation.
    if (settings['require_photo'] === true && person['photoExempt'] === false) {
      if (input['photoStatus'] === 'blocked') {
        if (settings['blocked_capture_action'] === 'refuse') {
          logRefusedPunch(records, evidence, {
            attemptedAt: recordedAt,
            clientAddress: input['clientAddress'],
            deviceId: input['deviceId'],
            personId: person['id'],
            reason: 'camera_blocked',
          });

          return {
            code: 'camera_blocked',
            message: 'Allow camera access in your browser settings and try again.',
            outcome: 'refused',
          };
        }

        photoResult = 'failed';

        if (settings['flag_no_photo_enabled'] === true) {
          flags.push('no_photo');
        }
      } else if (
        input['photoStatus'] === 'failed'
        || input['photoBase64'] === undefined
        || input['photoBase64'].trim() === ''
      ) {
        if (settings['failed_capture_action'] === 'refuse') {
          logRefusedPunch(records, evidence, {
            attemptedAt: recordedAt,
            clientAddress: input['clientAddress'],
            deviceId: input['deviceId'],
            personId: person['id'],
            reason: 'camera_blocked',
          });

          return {
            code: 'camera_blocked',
            message: 'Could not take a photo. Check your camera and try again.',
            outcome: 'refused',
          };
        }

        photoResult = 'failed';

        if (settings['flag_no_photo_enabled'] === true) {
          flags.push('no_photo');
        }
      } else {
        const rawPhotoBuffer: Lib_Punches_SubmitPunch_RawPhotoBuffer = Buffer.from(input['photoBase64'], 'base64');

        if (rawPhotoBuffer.length === 0 || rawPhotoBuffer.length > maximumPhotoBytes) {
          logWarn('punches', `Photo rejected before decode: ${String(rawPhotoBuffer.length)} bytes.`);

          return {
            code: 'photo_invalid',
            message: 'Could not use that photo. Retake the photo and try again.',
            outcome: 'refused',
          };
        }

        try {
          reencoded = await reencodePhotoInWorker(rawPhotoBuffer);
          photoSha256 = createHash('sha256').update(reencoded['jpeg']).digest('hex');
          photoResult = 'captured';
        } catch (error) {
          const reasonText: Lib_Punches_SubmitPunch_ReasonText = (error instanceof Error) ? error['message'] : String(error);

          logWarn('punches', `Photo decode failed: ${reasonText}`);

          if (settings['failed_capture_action'] === 'refuse') {
            return {
              code: 'photo_invalid',
              message: 'Could not use that photo. Retake the photo and try again.',
              outcome: 'refused',
            };
          }

          photoResult = 'failed';

          if (settings['flag_no_photo_enabled'] === true) {
            flags.push('no_photo');
          }
        }
      }
    }

    // Location capture evaluation.
    const locationEval: Lib_Punches_SubmitPunch_LocationEval = evaluateLocation(input, office, settings, person);

    if (locationEval['refuseCode'] === 'location_blocked') {
      logRefusedPunch(records, evidence, {
        attemptedAt: recordedAt,
        clientAddress: input['clientAddress'],
        deviceId: input['deviceId'],
        personId: person['id'],
        reason: 'location_blocked',
      });

      return {
        code: 'location_blocked',
        message: 'Allow location access in your browser settings and try again.',
        outcome: 'refused',
      };
    }

    if (locationEval['refuseCode'] === 'outside_area') {
      return {
        code: 'outside_area',
        message: 'Your location looks outside the office area. Clock in at the office or talk to your manager.',
        outcome: 'refused',
      };
    }

    locationResult = locationEval['result'];
    distanceM = locationEval['distanceM'];

    if (locationEval['flagKind'] !== null) {
      flags.push(locationEval['flagKind']);
    }
  }

  // Commit punches, time_entries, and review_items in records.sqlite FIRST.
  const commitResult: Lib_Punches_SubmitPunch_CommitResult = records.transaction(() => {
    const openRow: Lib_Punches_SubmitPunch_OpenRow = records.get(
      'SELECT id, pay_period_id, work_date, start_at FROM time_entries WHERE person_id = ? AND status = \'active\' AND start_at IS NOT NULL AND end_at IS NULL ORDER BY start_at DESC LIMIT 1;',
      [person['id']],
    );
    let kind: Lib_Punches_SubmitPunch_Kind = 'in';

    if (openRow !== undefined) {
      if (String(openRow['work_date']) < todayDate) {
        ensureMissingClockOutFlag(records, person['id'], Number(openRow['id']), recordedAt);
      } else {
        kind = 'out';
      }
    }

    const targetPayPeriodId: Lib_Punches_SubmitPunch_PayPeriodId = (kind === 'out' && openRow !== undefined) ? Number(openRow['pay_period_id']) : getOrCreatePayPeriodForDate(records, todayDate, settings);
    const targetPeriodRow: Lib_Punches_SubmitPunch_PeriodRow = records.get('SELECT state FROM pay_periods WHERE id = ?;', [targetPayPeriodId]);

    if (targetPeriodRow !== undefined && targetPeriodRow['state'] === 'locked') {
      return { locked: true };
    }

    const punchInsert: Lib_Punches_SubmitPunch_PunchInsert = records.run(
      'INSERT INTO punches (person_id, device_id, kind, recorded_at, office_id, network_id, location_result, photo_result) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
      [
        person['id'],
        input['deviceId'],
        kind,
        recordedAt,
        office['id'],
        null,
        locationResult,
        photoResult,
      ],
    );
    const punchId: Lib_Punches_SubmitPunch_PunchId = Number(punchInsert['lastInsertRowid']);
    let timeEntryId: Lib_Punches_SubmitPunch_TimeEntryId = 0;

    if (kind === 'in') {
      const entryInsert: Lib_Punches_SubmitPunch_EntryInsert = records.run(
        'INSERT INTO time_entries (person_id, pay_period_id, type, work_date, start_at, start_punch_id, origin) VALUES (?, ?, \'worked\', ?, ?, ?, \'punch\');',
        [
          person['id'],
          targetPayPeriodId,
          todayDate,
          recordedAt,
          punchId,
        ],
      );

      timeEntryId = Number(entryInsert['lastInsertRowid']);
    } else if (openRow !== undefined) {
      timeEntryId = Number(openRow['id']);

      records.run(
        'UPDATE time_entries SET end_at = ?, end_punch_id = ?, missed_meal_break = ? WHERE id = ?;',
        [
          recordedAt,
          punchId,
          (input['missedMealBreak'] === true) ? 1 : 0,
          timeEntryId,
        ],
      );

      const shiftMinutes: Lib_Punches_SubmitPunch_ShiftMinutes = Math.floor((now.getTime() - Date.parse(String(openRow['start_at']))) / 60000);

      if (
        settings['flag_short_shift_enabled'] === true
        && shiftMinutes < settings['short_shift_minutes']
      ) {
        flags.push('short_shift');
      }

      if (
        settings['flag_long_shift_enabled'] === true
        && shiftMinutes > settings['missing_clock_out_hours'] * 60
      ) {
        flags.push('long_shift');
      }
    }

    for (const flagKind of flags) {
      records.run(
        'INSERT INTO review_items (kind, person_id, time_entry_id, punch_id, raised_at, state) VALUES (?, ?, ?, ?, ?, \'open\');',
        [
          flagKind,
          person['id'],
          timeEntryId,
          punchId,
          recordedAt,
        ],
      );
    }

    const punchRow: Lib_Punches_SubmitPunch_PunchRow = records.get(
      'SELECT id, person_id, device_id, kind, recorded_at, office_id, network_id, location_result, photo_result FROM punches WHERE id = ?;',
      [punchId],
    );

    if (punchRow === undefined) {
      throw new Error('Could not read recorded punch.');
    }

    syncShortMealBreakFlags(records, clock);

    return {
      locked: false,
      punch: mapPunchRow(punchRow),
      timeEntryId,
    };
  });

  if (commitResult['locked'] === true) {
    return {
      code: 'period_locked',
      message: 'This pay period is locked. Ask an administrator.',
      outcome: 'refused',
    };
  }

  // Write evidence.sqlite second; if it fails, keep the punch and raise no_photo.
  let photoSaved: Lib_Punches_SubmitPunch_PhotoSaved = reencoded !== undefined;

  if (evidence !== undefined) {
    try {
      evidence.run(
        'INSERT INTO punch_evidence (punch_id, person_id, recorded_at, photo_keep_days, location_keep_days, review_extra_days, client_ip, latitude, longitude, accuracy_m, distance_m, photo_jpeg, photo_sha256, photo_width, photo_height) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
        [
          commitResult['punch']['id'],
          person['id'],
          recordedAt,
          settings['photo_retention_days'],
          settings['location_retention_days'],
          settings['review_extra_days'],
          input['clientAddress'] ?? null,
          (pendingNotice === false && input['latitude'] !== undefined) ? input['latitude'] : null,
          (pendingNotice === false && input['longitude'] !== undefined) ? input['longitude'] : null,
          (pendingNotice === false && input['locationAccuracyM'] !== undefined) ? input['locationAccuracyM'] : null,
          (pendingNotice === false) ? distanceM : null,
          (reencoded === undefined) ? null : reencoded['jpeg'],
          photoSha256,
          (reencoded === undefined) ? null : reencoded['width'],
          (reencoded === undefined) ? null : reencoded['height'],
        ],
      );
    } catch {
      photoSaved = false;

      if (flags.includes('no_photo') === false) {
        flags.push('no_photo');

        records.run(
          'INSERT INTO review_items (kind, person_id, time_entry_id, punch_id, raised_at, state) VALUES (\'no_photo\', ?, ?, ?, ?, \'open\');',
          [
            person['id'],
            commitResult['timeEntryId'],
            commitResult['punch']['id'],
            recordedAt,
          ],
        );
      }
    }
  }

  const minutesToday: Lib_Punches_SubmitPunch_MinutesToday = computeMinutesToday(records, person['id'], todayDate, now);
  const unclearNote: Lib_Punches_SubmitPunch_UnclearNote = (locationResult === 'unclear') ? 'Saved. Your manager may check the location.' : null;

  return {
    flagsRaised: flags,
    minutesToday,
    outcome: 'recorded',
    photoSaved,
    punch: commitResult['punch'],
    timeEntryId: commitResult['timeEntryId'],
    unclearLocationNote: unclearNote,
  };
}

/**
 * Lib - Punches - Compute Minutes Today.
 *
 * Totals whole worked minutes for active timed entries on the current company
 * workday, including live elapsed time on an open shift.
 *
 * @param {Lib_Punches_ComputeMinutesToday_Records}  records  - Records.
 * @param {Lib_Punches_ComputeMinutesToday_PersonId} personId - Person id.
 * @param {Lib_Punches_ComputeMinutesToday_WorkDate} workDate - Work date.
 * @param {Lib_Punches_ComputeMinutesToday_Now}      now      - Now.
 *
 * @returns {Lib_Punches_ComputeMinutesToday_Returns}
 *
 * @since 1.0.0
 */
function computeMinutesToday(records: Lib_Punches_ComputeMinutesToday_Records, personId: Lib_Punches_ComputeMinutesToday_PersonId, workDate: Lib_Punches_ComputeMinutesToday_WorkDate, now: Lib_Punches_ComputeMinutesToday_Now): Lib_Punches_ComputeMinutesToday_Returns {
  const rows: Lib_Punches_ComputeMinutesToday_Rows = records.all(
    'SELECT start_at, end_at FROM time_entries WHERE person_id = ? AND work_date = ? AND status = \'active\' AND start_at IS NOT NULL;',
    [
      personId,
      workDate,
    ],
  );
  let totalMs: Lib_Punches_ComputeMinutesToday_TotalMs = 0;

  for (const row of rows) {
    const startMs: Lib_Punches_ComputeMinutesToday_StartMs = Date.parse(String(row['start_at']));
    const endMs: Lib_Punches_ComputeMinutesToday_EndMs = (typeof row['end_at'] === 'string') ? Date.parse(row['end_at']) : now.getTime();

    if (endMs > startMs) {
      totalMs += endMs - startMs;
    }
  }

  return Math.floor(totalMs / 60000);
}

/**
 * Lib - Punches - Ensure Missing Clock Out Flag.
 *
 * Inserts one open missing_clock_out review item for an unclosed shift from an
 * earlier workday if one is not already open.
 *
 * @param {Lib_Punches_EnsureMissingClockOutFlag_Records}     records     - Records.
 * @param {Lib_Punches_EnsureMissingClockOutFlag_PersonId}    personId    - Person id.
 * @param {Lib_Punches_EnsureMissingClockOutFlag_TimeEntryId} timeEntryId - Time entry id.
 * @param {Lib_Punches_EnsureMissingClockOutFlag_NowIso}      nowIso      - Now iso.
 *
 * @returns {Lib_Punches_EnsureMissingClockOutFlag_Returns}
 *
 * @since 1.0.0
 */
function ensureMissingClockOutFlag(records: Lib_Punches_EnsureMissingClockOutFlag_Records, personId: Lib_Punches_EnsureMissingClockOutFlag_PersonId, timeEntryId: Lib_Punches_EnsureMissingClockOutFlag_TimeEntryId, nowIso: Lib_Punches_EnsureMissingClockOutFlag_NowIso): Lib_Punches_EnsureMissingClockOutFlag_Returns {
  const existing: Lib_Punches_EnsureMissingClockOutFlag_Existing = records.get(
    'SELECT id FROM review_items WHERE kind = \'missing_clock_out\' AND time_entry_id = ? AND state = \'open\' LIMIT 1;',
    [timeEntryId],
  );

  if (existing === undefined) {
    records.run(
      'INSERT INTO review_items (kind, person_id, time_entry_id, raised_at, state) VALUES (\'missing_clock_out\', ?, ?, ?, \'open\');',
      [
        personId,
        timeEntryId,
        nowIso,
      ],
    );
  }

  return;
}

/**
 * Lib - Punches - Evaluate Location.
 *
 * Classifies a punch's GPS reading as inside, outside, unclear, unavailable,
 * or exempt using office radius, accuracy circle, and configured policy actions.
 *
 * @param {Lib_Punches_EvaluateLocation_Input}    input    - Input.
 * @param {Lib_Punches_EvaluateLocation_Office}   office   - Office.
 * @param {Lib_Punches_EvaluateLocation_Settings} settings - Settings.
 * @param {Lib_Punches_EvaluateLocation_Person}   person   - Person.
 *
 * @returns {Lib_Punches_EvaluateLocation_Returns}
 *
 * @since 1.0.0
 */
function evaluateLocation(input: Lib_Punches_EvaluateLocation_Input, office: Lib_Punches_EvaluateLocation_Office, settings: Lib_Punches_EvaluateLocation_Settings, person: Lib_Punches_EvaluateLocation_Person): Lib_Punches_EvaluateLocation_Returns {
  if (
    settings['require_location'] === false
    || person['locationExempt'] === true
    || person['geofenceOverride'] === 'anywhere'
  ) {
    return {
      distanceM: null,
      flagKind: null,
      refuseCode: null,
      result: 'exempt',
    };
  }

  const activeGeofence: Lib_Punches_EvaluateLocation_Office = (person['geofenceOverride'] === 'custom') ? {
    geofenceMode: person['geofenceMode'],
    geofencePolygon: person['geofencePolygon'],
    id: office['id'],
    latitude: person['geofenceLatitude'],
    longitude: person['geofenceLongitude'],
    name: office['name'],
    radiusM: person['geofenceRadiusM'],
    status: office['status'],
  } : office;

  if (input['locationStatus'] === 'blocked') {
    if (settings['blocked_capture_action'] === 'refuse') {
      return {
        distanceM: null,
        flagKind: null,
        refuseCode: 'location_blocked',
        result: 'unavailable',
      };
    }

    return {
      distanceM: null,
      flagKind: (settings['flag_no_location_enabled'] === true) ? 'no_location' : null,
      refuseCode: null,
      result: 'unavailable',
    };
  }

  if (
    input['locationStatus'] === 'failed'
    || input['latitude'] === undefined
    || input['longitude'] === undefined
    || input['locationAccuracyM'] === undefined
  ) {
    if (settings['failed_capture_action'] === 'refuse') {
      return {
        distanceM: null,
        flagKind: null,
        refuseCode: 'location_blocked',
        result: 'unavailable',
      };
    }

    return {
      distanceM: null,
      flagKind: (settings['flag_no_location_enabled'] === true) ? 'no_location' : null,
      refuseCode: null,
      result: 'unavailable',
    };
  }

  const accuracyM: Lib_Punches_EvaluateLocation_AccuracyM = Math.max(0, input['locationAccuracyM']);

  if (
    activeGeofence['geofenceMode'] === 'polygon'
    && activeGeofence['geofencePolygon'] !== null
    && activeGeofence['geofencePolygon'].length >= 3
  ) {
    const polyEval: Lib_Geofence_DistanceResult = evaluatePolygonDistance(input['latitude'], input['longitude'], activeGeofence['geofencePolygon']);
    const distanceM: Lib_Punches_EvaluateLocation_DistanceM = (polyEval['inside'] === true) ? 0 : (Math.round(polyEval['edgeDistanceM'] * 10) / 10);

    if (accuracyM > settings['location_unclear_accuracy_m']) {
      return {
        distanceM,
        flagKind: (settings['flag_location_unclear_enabled'] === true) ? 'location_unclear' : null,
        refuseCode: null,
        result: 'unclear',
      };
    }

    if (polyEval['inside'] === true) {
      if (polyEval['edgeDistanceM'] >= accuracyM) {
        return {
          distanceM,
          flagKind: null,
          refuseCode: null,
          result: 'inside',
        };
      }

      return {
        distanceM,
        flagKind: (settings['flag_location_unclear_enabled'] === true) ? 'location_unclear' : null,
        refuseCode: null,
        result: 'unclear',
      };
    }

    if (polyEval['edgeDistanceM'] > accuracyM) {
      if (settings['outside_area_action'] === 'refuse') {
        return {
          distanceM,
          flagKind: null,
          refuseCode: 'outside_area',
          result: 'outside',
        };
      }

      return {
        distanceM,
        flagKind: (settings['flag_outside_area_enabled'] === true) ? 'outside_area' : null,
        refuseCode: null,
        result: 'outside',
      };
    }

    return {
      distanceM,
      flagKind: (settings['flag_location_unclear_enabled'] === true) ? 'location_unclear' : null,
      refuseCode: null,
      result: 'unclear',
    };
  }

  if (activeGeofence['latitude'] === null || activeGeofence['longitude'] === null) {
    return {
      distanceM: null,
      flagKind: (settings['flag_no_location_enabled'] === true) ? 'no_location' : null,
      refuseCode: null,
      result: 'unavailable',
    };
  }

  const distanceM: Lib_Punches_EvaluateLocation_DistanceM = haversineDistanceMeters(
    input['latitude'],
    input['longitude'],
    activeGeofence['latitude'],
    activeGeofence['longitude'],
  );

  if (accuracyM > settings['location_unclear_accuracy_m']) {
    return {
      distanceM,
      flagKind: (settings['flag_location_unclear_enabled'] === true) ? 'location_unclear' : null,
      refuseCode: null,
      result: 'unclear',
    };
  }

  if (distanceM - accuracyM > activeGeofence['radiusM']) {
    if (settings['outside_area_action'] === 'refuse') {
      return {
        distanceM,
        flagKind: null,
        refuseCode: 'outside_area',
        result: 'outside',
      };
    }

    return {
      distanceM,
      flagKind: (settings['flag_outside_area_enabled'] === true) ? 'outside_area' : null,
      refuseCode: null,
      result: 'outside',
    };
  }

  if (distanceM + accuracyM <= activeGeofence['radiusM']) {
    return {
      distanceM,
      flagKind: null,
      refuseCode: null,
      result: 'inside',
    };
  }

  return {
    distanceM,
    flagKind: (settings['flag_location_unclear_enabled'] === true) ? 'location_unclear' : null,
    refuseCode: null,
    result: 'unclear',
  };
}

/**
 * Lib - Punches - Map Punch Row.
 *
 * Converts a raw punches database row into a typed Shared_PunchRecord object
 * with normalized numeric and enum fields.
 *
 * @param {Lib_Punches_MapPunchRow_Row} row - Row.
 *
 * @returns {Lib_Punches_MapPunchRow_Returns}
 *
 * @since 1.0.0
 */
function mapPunchRow(row: Lib_Punches_MapPunchRow_Row): Lib_Punches_MapPunchRow_Returns {
  const locationResult: Lib_Punches_MapPunchRow_LocationResult = String(row['location_result']) as Lib_Punches_MapPunchRow_LocationResult;
  const photoResult: Lib_Punches_MapPunchRow_PhotoResult = String(row['photo_result']) as Lib_Punches_MapPunchRow_PhotoResult;

  return {
    deviceId: Number(row['device_id']),
    id: Number(row['id']),
    kind: (row['kind'] === 'out') ? 'out' : 'in',
    locationResult,
    networkId: (typeof row['network_id'] === 'number') ? row['network_id'] : null,
    officeId: (typeof row['office_id'] === 'number') ? row['office_id'] : null,
    personId: Number(row['person_id']),
    photoResult,
    recordedAt: String(row['recorded_at']),
  };
}
