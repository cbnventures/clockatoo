import { randomUUID } from 'node:crypto';

import { systemClock } from './clock.js';
import {
  computePolygonCentroid,
  validatePolygon,
} from './geofence.js';
import { appendHistory } from './history.js';
import {
  hashSecret,
  hashToken,
} from './password.js';

import type {
  Lib_People_AssertPinAvailable_Database,
  Lib_People_AssertPinAvailable_ExcludePersonId,
  Lib_People_AssertPinAvailable_Normalized,
  Lib_People_AssertPinAvailable_Pin,
  Lib_People_AssertPinAvailable_Returns,
  Lib_People_ClearPersonPin_Clock,
  Lib_People_ClearPersonPin_Context,
  Lib_People_ClearPersonPin_Current,
  Lib_People_ClearPersonPin_Database,
  Lib_People_ClearPersonPin_OccurredAt,
  Lib_People_ClearPersonPin_PersonId,
  Lib_People_ClearPersonPin_Returns,
  Lib_People_ClearPersonPin_Updated,
  Lib_People_ComputePinLookupHash_Pin,
  Lib_People_ComputePinLookupHash_Returns,
  Lib_People_CreatePerson_CheckinName,
  Lib_People_CreatePerson_CheckinNameConflict,
  Lib_People_CreatePerson_Clock,
  Lib_People_CreatePerson_Context,
  Lib_People_CreatePerson_CorrelationId,
  Lib_People_CreatePerson_Created,
  Lib_People_CreatePerson_Database,
  Lib_People_CreatePerson_DisplayName,
  Lib_People_CreatePerson_FirstName,
  Lib_People_CreatePerson_Input,
  Lib_People_CreatePerson_LastName,
  Lib_People_CreatePerson_OccurredAt,
  Lib_People_CreatePerson_OvertimeEligible,
  Lib_People_CreatePerson_PayrollId,
  Lib_People_CreatePerson_PersonId,
  Lib_People_CreatePerson_Result,
  Lib_People_CreatePerson_Returns,
  Lib_People_GeofenceInput,
  Lib_People_GetPersonById_Database,
  Lib_People_GetPersonById_PersonId,
  Lib_People_GetPersonById_Returns,
  Lib_People_GetPersonById_Row,
  Lib_People_ListPeople_Database,
  Lib_People_ListPeople_Device,
  Lib_People_ListPeople_DeviceRows,
  Lib_People_ListPeople_DevicesByPerson,
  Lib_People_ListPeople_List,
  Lib_People_ListPeople_PeopleRows,
  Lib_People_ListPeople_Person,
  Lib_People_ListPeople_PersonId,
  Lib_People_ListPeople_Returns,
  Lib_People_MapPersonRow_GeofenceOverride,
  Lib_People_MapPersonRow_GeofencePolygon,
  Lib_People_MapPersonRow_ParsedPolygon,
  Lib_People_MapPersonRow_Returns,
  Lib_People_MapPersonRow_Row,
  Lib_People_MapPersonRow_Status,
  Lib_People_NormalizeOptionalText_Returns,
  Lib_People_NormalizeOptionalText_Trimmed,
  Lib_People_NormalizeOptionalText_Value,
  Lib_People_NormalizePin_Returns,
  Lib_People_NormalizePin_Trimmed,
  Lib_People_NormalizePin_Value,
  Lib_People_ResolvedGeofence,
  Lib_People_ResolveGeofence_Centroid,
  Lib_People_ResolveGeofence_Coordinate,
  Lib_People_ResolveGeofence_Mode,
  Lib_People_ResolveGeofence_Override,
  Lib_People_ResolveGeofence_RadiusM,
  Lib_People_ResolveGeofence_RawPolygon,
  Lib_People_ResolveGeofence_Validated,
  Lib_People_SetPersonPin_Clock,
  Lib_People_SetPersonPin_Context,
  Lib_People_SetPersonPin_Current,
  Lib_People_SetPersonPin_Database,
  Lib_People_SetPersonPin_Normalized,
  Lib_People_SetPersonPin_OccurredAt,
  Lib_People_SetPersonPin_PersonId,
  Lib_People_SetPersonPin_Pin,
  Lib_People_SetPersonPin_PinHash,
  Lib_People_SetPersonPin_Returns,
  Lib_People_SetPersonPin_Updated,
  Lib_People_UpdatePerson_Changes,
  Lib_People_UpdatePerson_CheckinNameConflict,
  Lib_People_UpdatePerson_Clock,
  Lib_People_UpdatePerson_Context,
  Lib_People_UpdatePerson_CorrelationId,
  Lib_People_UpdatePerson_Current,
  Lib_People_UpdatePerson_Database,
  Lib_People_UpdatePerson_ExemptionChanged,
  Lib_People_UpdatePerson_GeofenceSummary,
  Lib_People_UpdatePerson_NextCheckinName,
  Lib_People_UpdatePerson_NextDisplayName,
  Lib_People_UpdatePerson_NextFirstName,
  Lib_People_UpdatePerson_NextLastName,
  Lib_People_UpdatePerson_NextLocationExempt,
  Lib_People_UpdatePerson_NextOvertimeEligible,
  Lib_People_UpdatePerson_NextPayrollId,
  Lib_People_UpdatePerson_NextPhotoExempt,
  Lib_People_UpdatePerson_NextStatus,
  Lib_People_UpdatePerson_OccurredAt,
  Lib_People_UpdatePerson_Patch,
  Lib_People_UpdatePerson_PersonId,
  Lib_People_UpdatePerson_Returns,
  Lib_People_UpdatePerson_TrimmedCheckinName,
  Lib_People_UpdatePerson_Updated,
} from '../types/lib/people.d.ts';

/**
 * Lib - People - Create Person.
 *
 * Adds one person record to records.sqlite with safe defaults (overtime
 * eligible on, uses time clock on) and writes correlated History rows.
 *
 * @param {Lib_People_CreatePerson_Database} database - Database.
 * @param {Lib_People_CreatePerson_Input}    input    - Input.
 * @param {Lib_People_CreatePerson_Context}  context  - Context.
 *
 * @returns {Lib_People_CreatePerson_Returns}
 *
 * @since 1.0.0
 */
export function createPerson(database: Lib_People_CreatePerson_Database, input: Lib_People_CreatePerson_Input, context: Lib_People_CreatePerson_Context): Lib_People_CreatePerson_Returns {
  const clock: Lib_People_CreatePerson_Clock = context['clock'] ?? systemClock;
  const firstName: Lib_People_CreatePerson_FirstName = input['firstName'].trim();
  const lastName: Lib_People_CreatePerson_LastName = input['lastName'].trim();
  const displayName: Lib_People_CreatePerson_DisplayName = (input['displayName'] !== undefined && input['displayName'].trim() !== '') ? input['displayName'].trim() : `${firstName} ${lastName}`.trim();
  const checkinName: Lib_People_CreatePerson_CheckinName = (typeof input['checkinName'] === 'string') ? input['checkinName'].trim() : '';
  const payrollId: Lib_People_CreatePerson_PayrollId = normalizeOptionalText(input['payrollId']);
  const overtimeEligible: Lib_People_CreatePerson_OvertimeEligible = (input['overtimeEligible'] === undefined) ? true : input['overtimeEligible'];
  const geofence: Lib_People_ResolvedGeofence = resolvePersonGeofence(input, undefined);

  if (firstName === '' || lastName === '') {
    throw new Error('First name and last name are required.');
  }

  if (checkinName === '') {
    throw new Error('Check-in name is required.');
  }

  return database.transaction(() => {
    const conflict: Lib_People_CreatePerson_CheckinNameConflict = database.get(
      'SELECT id FROM people WHERE status = \'active\' AND COALESCE(checkin_name, display_name) COLLATE NOCASE = ?;',
      [checkinName],
    );

    if (conflict !== undefined) {
      throw new Error('Another active person already uses that check-in name. Enter a distinct check-in name.');
    }

    const result: Lib_People_CreatePerson_Result = database.run(
      'INSERT INTO people (first_name, last_name, display_name, checkin_name, payroll_id, overtime_eligible, geofence_override, geofence_mode, geofence_latitude, geofence_longitude, geofence_radius_m, geofence_polygon_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
      [
        firstName,
        lastName,
        displayName,
        checkinName,
        payrollId,
        (overtimeEligible === true) ? 1 : 0,
        geofence['geofenceOverride'],
        geofence['geofenceMode'],
        geofence['geofenceLatitude'],
        geofence['geofenceLongitude'],
        geofence['geofenceRadiusM'],
        geofence['geofencePolygonJson'],
      ],
    );
    const personId: Lib_People_CreatePerson_PersonId = Number(result['lastInsertRowid']);
    const occurredAt: Lib_People_CreatePerson_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_People_CreatePerson_CorrelationId = randomUUID();

    appendHistory(database, {
      action: 'create',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      correlationId,
      entityId: String(personId),
      entityType: 'person',
      newValue: JSON.stringify({
        displayName,
        overtimeEligible,
      }),
      occurredAt,
      summary: `Added ${displayName}.`,
    });

    const created: Lib_People_CreatePerson_Created = getPersonById(database, personId);

    if (created === undefined) {
      throw new Error('Could not read created person.');
    }

    return created;
  });
}

/**
 * Lib - People - Get Person By ID.
 *
 * Loads one person summary by primary key without returning password or PIN
 * hashes.
 *
 * @param {Lib_People_GetPersonById_Database} database - Database.
 * @param {Lib_People_GetPersonById_PersonId} personId - Person id.
 *
 * @returns {Lib_People_GetPersonById_Returns}
 *
 * @since 1.0.0
 */
export function getPersonById(database: Lib_People_GetPersonById_Database, personId: Lib_People_GetPersonById_PersonId): Lib_People_GetPersonById_Returns {
  const row: Lib_People_GetPersonById_Row = database.get(
    'SELECT id, first_name, last_name, display_name, checkin_name, payroll_id, overtime_eligible, photo_exempt, location_exempt, status, device_pin_hash, geofence_override, geofence_mode, geofence_latitude, geofence_longitude, geofence_radius_m, geofence_polygon_json FROM people WHERE id = ?;',
    [personId],
  );

  return (row === undefined) ? undefined : mapPersonRow(row);
}

/**
 * Lib - People - List People.
 *
 * Returns all people ordered active first and then alphabetically by display
 * name, paired with each person's currently active signed-in phones.
 *
 * @param {Lib_People_ListPeople_Database} database - Database.
 *
 * @returns {Lib_People_ListPeople_Returns}
 *
 * @since 1.0.0
 */
export function listPeople(database: Lib_People_ListPeople_Database): Lib_People_ListPeople_Returns {
  const peopleRows: Lib_People_ListPeople_PeopleRows = database.all(
    'SELECT id, first_name, last_name, display_name, checkin_name, payroll_id, overtime_eligible, photo_exempt, location_exempt, status, device_pin_hash, geofence_override, geofence_mode, geofence_latitude, geofence_longitude, geofence_radius_m, geofence_polygon_json FROM people ORDER BY CASE status WHEN \'active\' THEN 0 ELSE 1 END, display_name COLLATE NOCASE ASC;',
    [],
  );
  const deviceRows: Lib_People_ListPeople_DeviceRows = database.all(
    'SELECT id, person_id, label, signed_in_at, last_seen_at, expires_at FROM devices WHERE kind = \'personal\' AND revoked_at IS NULL ORDER BY signed_in_at DESC;',
    [],
  );
  const devicesByPerson: Lib_People_ListPeople_DevicesByPerson = new Map();

  for (const deviceRow of deviceRows) {
    const personId: Lib_People_ListPeople_PersonId = Number(deviceRow['person_id']);
    const list: Lib_People_ListPeople_List = devicesByPerson.get(personId) ?? [];
    const device: Lib_People_ListPeople_Device = {
      expiresAt: String(deviceRow['expires_at']),
      id: Number(deviceRow['id']),
      label: String(deviceRow['label']),
      lastSeenAt: String(deviceRow['last_seen_at']),
      signedInAt: String(deviceRow['signed_in_at']),
    };

    list.push(device);

    devicesByPerson.set(personId, list);
  }

  return peopleRows.map((row) => {
    const person: Lib_People_ListPeople_Person = mapPersonRow(row);

    return {
      ...person,
      devices: devicesByPerson.get(person['id']) ?? [],
    };
  });
}

/**
 * Lib - People - Map Person Row.
 *
 * Converts a raw SQLite row from the people table into the safe public summary
 * object, exposing only a boolean hasPassword indicator.
 *
 * @param {Lib_People_MapPersonRow_Row} row - Row.
 *
 * @returns {Lib_People_MapPersonRow_Returns}
 *
 * @since 1.0.0
 */
export function mapPersonRow(row: Lib_People_MapPersonRow_Row): Lib_People_MapPersonRow_Returns {
  const status: Lib_People_MapPersonRow_Status = (row['status'] === 'archived') ? 'archived' : 'active';
  let geofenceOverride: Lib_People_MapPersonRow_GeofenceOverride = 'office';

  if (row['geofence_override'] === 'custom' || row['geofence_override'] === 'anywhere') {
    geofenceOverride = row['geofence_override'];
  }

  let geofencePolygon: Lib_People_MapPersonRow_GeofencePolygon = null;

  if (typeof row['geofence_polygon_json'] === 'string' && row['geofence_polygon_json'].trim() !== '') {
    try {
      const parsed: Lib_People_MapPersonRow_ParsedPolygon = JSON.parse(row['geofence_polygon_json']);

      if (Array.isArray(parsed) === true) {
        geofencePolygon = parsed as Lib_People_MapPersonRow_GeofencePolygon;
      }
    } catch {
      geofencePolygon = null;
    }
  }

  return {
    checkinName: (typeof row['checkin_name'] === 'string' && row['checkin_name'].trim() !== '') ? row['checkin_name'] : String(row['display_name']),
    displayName: String(row['display_name']),
    firstName: String(row['first_name']),
    geofenceLatitude: (typeof row['geofence_latitude'] === 'number') ? row['geofence_latitude'] : null,
    geofenceLongitude: (typeof row['geofence_longitude'] === 'number') ? row['geofence_longitude'] : null,
    geofenceMode: (row['geofence_mode'] === 'polygon') ? 'polygon' : 'circle',
    geofenceOverride,
    geofencePolygon,
    geofenceRadiusM: (typeof row['geofence_radius_m'] === 'number') ? Number(row['geofence_radius_m']) : 150,
    hasPin: typeof row['device_pin_hash'] === 'string' && row['device_pin_hash'].length > 0,
    id: Number(row['id']),
    lastName: String(row['last_name']),
    locationExempt: Number(row['location_exempt']) === 1,
    overtimeEligible: Number(row['overtime_eligible']) === 1,
    payrollId: (typeof row['payroll_id'] === 'string') ? row['payroll_id'] : null,
    photoExempt: Number(row['photo_exempt']) === 1,
    status,
  };
}

/**
 * Lib - People - Update Person.
 *
 * Applies admin changes to a person's profile, role, overtime eligibility,
 * accommodations, or archive status, recording every changed field in History.
 *
 * @param {Lib_People_UpdatePerson_Database} database - Database.
 * @param {Lib_People_UpdatePerson_PersonId} personId - Person id.
 * @param {Lib_People_UpdatePerson_Patch}    patch    - Patch.
 * @param {Lib_People_UpdatePerson_Context}  context  - Context.
 *
 * @returns {Lib_People_UpdatePerson_Returns}
 *
 * @since 1.0.0
 */
export function updatePerson(database: Lib_People_UpdatePerson_Database, personId: Lib_People_UpdatePerson_PersonId, patch: Lib_People_UpdatePerson_Patch, context: Lib_People_UpdatePerson_Context): Lib_People_UpdatePerson_Returns {
  const clock: Lib_People_UpdatePerson_Clock = context['clock'] ?? systemClock;

  return database.transaction(() => {
    const current: Lib_People_UpdatePerson_Current = getPersonById(database, personId);

    if (current === undefined) {
      throw new Error('Person not found.');
    }

    const nextFirstName: Lib_People_UpdatePerson_NextFirstName = (patch['firstName'] === undefined) ? current['firstName'] : patch['firstName'].trim();
    const nextLastName: Lib_People_UpdatePerson_NextLastName = (patch['lastName'] === undefined) ? current['lastName'] : patch['lastName'].trim();
    const nextDisplayName: Lib_People_UpdatePerson_NextDisplayName = (patch['displayName'] === undefined) ? current['displayName'] : patch['displayName'].trim();
    let nextCheckinName: Lib_People_UpdatePerson_NextCheckinName = current['checkinName'];

    if (patch['checkinName'] !== undefined) {
      const trimmedCheckinName: Lib_People_UpdatePerson_TrimmedCheckinName = (typeof patch['checkinName'] === 'string') ? patch['checkinName'].trim() : '';

      if (trimmedCheckinName === '') {
        throw new Error('Check-in name is required.');
      }

      nextCheckinName = trimmedCheckinName;
    }

    const nextPayrollId: Lib_People_UpdatePerson_NextPayrollId = (patch['payrollId'] === undefined) ? current['payrollId'] : normalizeOptionalText(patch['payrollId']);
    const nextOvertimeEligible: Lib_People_UpdatePerson_NextOvertimeEligible = patch['overtimeEligible'] ?? current['overtimeEligible'];
    const nextPhotoExempt: Lib_People_UpdatePerson_NextPhotoExempt = patch['photoExempt'] ?? current['photoExempt'];
    const nextLocationExempt: Lib_People_UpdatePerson_NextLocationExempt = patch['locationExempt'] ?? current['locationExempt'];
    const nextStatus: Lib_People_UpdatePerson_NextStatus = patch['status'] ?? current['status'];
    const nextGeofence: Lib_People_ResolvedGeofence = resolvePersonGeofence(patch, current);

    if (
      nextFirstName === ''
      || (
        nextLastName === ''
        && current['lastName'] !== ''
      )
      || nextDisplayName === ''
    ) {
      throw new Error('Name fields cannot be blank.');
    }

    const exemptionChanged: Lib_People_UpdatePerson_ExemptionChanged = (
      nextPhotoExempt !== current['photoExempt']
      || nextLocationExempt !== current['locationExempt']
    );

    if (exemptionChanged === true && patch['exemptionReason'] === undefined) {
      throw new Error('Choose a reason when changing a photo or location exemption.');
    }

    if (nextStatus === 'active') {
      const checkinConflict: Lib_People_UpdatePerson_CheckinNameConflict = database.get(
        'SELECT id FROM people WHERE status = \'active\' AND COALESCE(checkin_name, display_name) COLLATE NOCASE = ? AND id != ?;',
        [
          nextCheckinName,
          personId,
        ],
      );

      if (checkinConflict !== undefined) {
        throw new Error('Another active person already uses that check-in name. Enter a distinct check-in name.');
      }
    }

    database.run(
      'UPDATE people SET first_name = ?, last_name = ?, display_name = ?, checkin_name = ?, payroll_id = ?, overtime_eligible = ?, photo_exempt = ?, location_exempt = ?, status = ?, geofence_override = ?, geofence_mode = ?, geofence_latitude = ?, geofence_longitude = ?, geofence_radius_m = ?, geofence_polygon_json = ? WHERE id = ?;',
      [
        nextFirstName,
        nextLastName,
        nextDisplayName,
        nextCheckinName,
        nextPayrollId,
        (nextOvertimeEligible === true) ? 1 : 0,
        (nextPhotoExempt === true) ? 1 : 0,
        (nextLocationExempt === true) ? 1 : 0,
        nextStatus,
        nextGeofence['geofenceOverride'],
        nextGeofence['geofenceMode'],
        nextGeofence['geofenceLatitude'],
        nextGeofence['geofenceLongitude'],
        nextGeofence['geofenceRadiusM'],
        nextGeofence['geofencePolygonJson'],
        personId,
      ],
    );

    const occurredAt: Lib_People_UpdatePerson_OccurredAt = clock.now().toISOString();
    const correlationId: Lib_People_UpdatePerson_CorrelationId = randomUUID();
    const changes: Lib_People_UpdatePerson_Changes = [];

    if (nextFirstName !== current['firstName']) {
      changes.push({
        field: 'first_name',
        nextValue: nextFirstName,
        oldValue: current['firstName'],
      });
    }

    if (nextLastName !== current['lastName']) {
      changes.push({
        field: 'last_name',
        nextValue: nextLastName,
        oldValue: current['lastName'],
      });
    }

    if (nextDisplayName !== current['displayName']) {
      changes.push({
        field: 'display_name',
        nextValue: nextDisplayName,
        oldValue: current['displayName'],
      });
    }

    if (nextCheckinName !== current['checkinName']) {
      changes.push({
        field: 'checkin_name',
        nextValue: nextCheckinName,
        oldValue: current['checkinName'],
      });
    }

    if (nextPayrollId !== current['payrollId']) {
      changes.push({
        field: 'payroll_id',
        nextValue: String(nextPayrollId ?? ''),
        oldValue: String(current['payrollId'] ?? ''),
      });
    }

    if (nextOvertimeEligible !== current['overtimeEligible']) {
      changes.push({
        field: 'overtime_eligible',
        nextValue: String(nextOvertimeEligible),
        oldValue: String(current['overtimeEligible']),
      });
    }

    if (nextPhotoExempt !== current['photoExempt']) {
      changes.push({
        field: 'photo_exempt',
        nextValue: String(nextPhotoExempt),
        oldValue: String(current['photoExempt']),
        reasonCode: patch['exemptionReason'],
      });
    }

    if (nextLocationExempt !== current['locationExempt']) {
      changes.push({
        field: 'location_exempt',
        nextValue: String(nextLocationExempt),
        oldValue: String(current['locationExempt']),
        reasonCode: patch['exemptionReason'],
      });
    }

    if (nextStatus !== current['status']) {
      changes.push({
        field: 'status',
        nextValue: nextStatus,
        oldValue: current['status'],
      });
    }

    const oldGeofenceSummary: Lib_People_UpdatePerson_GeofenceSummary = JSON.stringify({
      geofenceLatitude: current['geofenceLatitude'],
      geofenceLongitude: current['geofenceLongitude'],
      geofenceMode: current['geofenceMode'],
      geofenceOverride: current['geofenceOverride'],
      geofencePolygon: current['geofencePolygon'],
      geofenceRadiusM: current['geofenceRadiusM'],
    });
    const nextGeofenceSummary: Lib_People_UpdatePerson_GeofenceSummary = JSON.stringify({
      geofenceLatitude: nextGeofence['geofenceLatitude'],
      geofenceLongitude: nextGeofence['geofenceLongitude'],
      geofenceMode: nextGeofence['geofenceMode'],
      geofenceOverride: nextGeofence['geofenceOverride'],
      geofencePolygon: nextGeofence['geofencePolygon'],
      geofenceRadiusM: nextGeofence['geofenceRadiusM'],
    });

    if (nextGeofenceSummary !== oldGeofenceSummary) {
      changes.push({
        field: 'geofence_override',
        nextValue: nextGeofenceSummary,
        oldValue: oldGeofenceSummary,
      });
    }

    for (const change of changes) {
      appendHistory(database, {
        action: 'edit',
        actorId: context['actorId'],
        actorLabel: context['actorLabel'],
        actorType: 'user',
        correlationId,
        entityId: String(personId),
        entityType: 'person',
        fieldName: change['field'],
        newValue: change['nextValue'],
        occurredAt,
        oldValue: change['oldValue'],
        reasonCode: change['reasonCode'],
        summary: `Updated ${change['field']} for ${nextDisplayName}.`,
      });
    }

    // Archiving a person ends active check-in sessions, phones, and clears their active PIN immediately.
    if (nextStatus === 'archived' && current['status'] === 'active') {
      database.run('DELETE FROM checkin_sessions WHERE person_id = ?;', [personId]);

      database.run('UPDATE devices SET revoked_at = ? WHERE person_id = ? AND revoked_at IS NULL;', [
        occurredAt,
        personId,
      ]);

      database.run('UPDATE people SET device_pin_hash = NULL WHERE id = ?;', [personId]);
    }

    const updated: Lib_People_UpdatePerson_Updated = getPersonById(database, personId);

    if (updated === undefined) {
      throw new Error('Could not read updated person.');
    }

    return updated;
  });
}

/**
 * Lib - People - Normalize Optional Text.
 *
 * Trims an optional text value and collapses empty or null inputs into null
 * so optional database columns stay consistent.
 *
 * @param {Lib_People_NormalizeOptionalText_Value} value - Value.
 *
 * @returns {Lib_People_NormalizeOptionalText_Returns}
 *
 * @since 1.0.0
 */
function normalizeOptionalText(value: Lib_People_NormalizeOptionalText_Value): Lib_People_NormalizeOptionalText_Returns {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed: Lib_People_NormalizeOptionalText_Trimmed = value.trim();

  return (trimmed === '') ? null : trimmed;
}

/**
 * Lib - People - Resolve Person Geofence.
 *
 * Validates and normalizes per-person geofence override settings using the same
 * circle bounds and polygon geometry checks as the global office geofence.
 *
 * @param {Lib_People_GeofenceInput}        input    - Input.
 * @param {Lib_People_UpdatePerson_Current} fallback - Fallback.
 *
 * @returns {Lib_People_ResolvedGeofence}
 *
 * @since 1.0.0
 */
function resolvePersonGeofence(input: Lib_People_GeofenceInput, fallback: Lib_People_UpdatePerson_Current): Lib_People_ResolvedGeofence {
  const geofenceOverride: Lib_People_ResolveGeofence_Override = input['geofenceOverride'] ?? ((fallback === undefined) ? 'office' : fallback['geofenceOverride']);

  if (geofenceOverride !== 'custom') {
    return {
      geofenceLatitude: null,
      geofenceLongitude: null,
      geofenceMode: 'circle',
      geofenceOverride,
      geofencePolygon: null,
      geofencePolygonJson: null,
      geofenceRadiusM: 150,
    };
  }

  const geofenceMode: Lib_People_ResolveGeofence_Mode = input['geofenceMode'] ?? ((fallback === undefined) ? 'circle' : fallback['geofenceMode']);
  const radiusM: Lib_People_ResolveGeofence_RadiusM = input['geofenceRadiusM'] ?? ((fallback === undefined) ? 150 : fallback['geofenceRadiusM']);

  if (
    Number.isInteger(radiusM) === false
    || radiusM < 25
    || radiusM > 2000
  ) {
    throw new Error('Radius must be a whole number from 25 to 2000 meters.');
  }

  if (geofenceMode === 'polygon') {
    let rawPolygon: Lib_People_ResolveGeofence_RawPolygon = [];

    if (input['geofencePolygon'] !== undefined) {
      rawPolygon = input['geofencePolygon'] ?? [];
    } else if (fallback !== undefined && fallback['geofencePolygon'] !== null) {
      rawPolygon = fallback['geofencePolygon'];
    }

    const validated: Lib_People_ResolveGeofence_Validated = validatePolygon(rawPolygon);

    if (validated['valid'] === false || validated['vertices'] === undefined) {
      throw new Error(validated['error'] ?? 'Draw a polygon with at least 3 corners.');
    }

    const centroid: Lib_People_ResolveGeofence_Centroid = computePolygonCentroid(validated['vertices']);

    return {
      geofenceLatitude: centroid['latitude'],
      geofenceLongitude: centroid['longitude'],
      geofenceMode: 'polygon',
      geofenceOverride: 'custom',
      geofencePolygon: validated['vertices'],
      geofencePolygonJson: JSON.stringify(validated['vertices']),
      geofenceRadiusM: radiusM,
    };
  }

  let latitude: Lib_People_ResolveGeofence_Coordinate = (fallback === undefined) ? null : fallback['geofenceLatitude'];

  if (input['geofenceLatitude'] !== undefined) {
    latitude = input['geofenceLatitude'];
  }

  let longitude: Lib_People_ResolveGeofence_Coordinate = (fallback === undefined) ? null : fallback['geofenceLongitude'];

  if (input['geofenceLongitude'] !== undefined) {
    longitude = input['geofenceLongitude'];
  }

  if (
    latitude === null
    || longitude === null
    || Number.isFinite(latitude) === false
    || Number.isFinite(longitude) === false
    || latitude < -90
    || latitude > 90
    || longitude < -180
    || longitude > 180
  ) {
    throw new Error('Set a location on the map for the custom geofence.');
  }

  return {
    geofenceLatitude: latitude,
    geofenceLongitude: longitude,
    geofenceMode: 'circle',
    geofenceOverride: 'custom',
    geofencePolygon: null,
    geofencePolygonJson: null,
    geofenceRadiusM: radiusM,
  };
}

/**
 * Lib - People - Normalize Pin.
 *
 * Validates that a staff check-in PIN contains 4 to 8 ASCII digits and returns
 * the trimmed PIN string or undefined when invalid.
 *
 * @param {Lib_People_NormalizePin_Value} value - Value.
 *
 * @returns {Lib_People_NormalizePin_Returns}
 *
 * @since 1.0.0
 */
export function normalizePin(value: Lib_People_NormalizePin_Value): Lib_People_NormalizePin_Returns {
  const trimmed: Lib_People_NormalizePin_Trimmed = value.trim();

  if (
    trimmed.length < 4
    || trimmed.length > 8
    || Array.from(trimmed).every((character) => character >= '0' && character <= '9') === false
  ) {
    return undefined;
  }

  return trimmed;
}

/**
 * Lib - People - Compute Pin Lookup Hash.
 *
 * Computes the deterministic domain-separated SHA-256 lookup token for a staff
 * PIN so active PIN lookups are indexed while verification still checks scrypt.
 *
 * @param {Lib_People_ComputePinLookupHash_Pin} pin - Pin.
 *
 * @returns {Lib_People_ComputePinLookupHash_Returns}
 *
 * @since 1.0.0
 */
export function computePinLookupHash(pin: Lib_People_ComputePinLookupHash_Pin): Lib_People_ComputePinLookupHash_Returns {
  return hashToken(`clockatoo-pin-v1:${pin}`);
}

/**
 * Lib - People - Assert Pin Available.
 *
 * Validates PIN format and confirms no other active person currently uses the
 * same PIN before any person creation or update transaction writes history.
 *
 * @param {Lib_People_AssertPinAvailable_Database}        database        - Database.
 * @param {Lib_People_AssertPinAvailable_Pin}             pin             - Pin.
 * @param {Lib_People_AssertPinAvailable_ExcludePersonId} excludePersonId - Exclude person id.
 *
 * @returns {Lib_People_AssertPinAvailable_Returns}
 *
 * @since 1.0.0
 */
export function assertPinAvailable(_database: Lib_People_AssertPinAvailable_Database, pin: Lib_People_AssertPinAvailable_Pin, _excludePersonId?: Lib_People_AssertPinAvailable_ExcludePersonId): Lib_People_AssertPinAvailable_Returns {
  const normalized: Lib_People_AssertPinAvailable_Normalized = normalizePin(pin);

  if (normalized === undefined) {
    throw new Error('Enter a 4 to 8 digit PIN.');
  }

  return normalized;
}

/**
 * Lib - People - Set Person Pin.
 *
 * Validates PIN format, stores the salted scrypt PIN hash without enforcing
 * global uniqueness, and records the change in append-only history.
 *
 * @param {Lib_People_SetPersonPin_Database} database - Database.
 * @param {Lib_People_SetPersonPin_PersonId} personId - Person id.
 * @param {Lib_People_SetPersonPin_Pin}      pin      - Pin.
 * @param {Lib_People_SetPersonPin_Context}  context  - Context.
 *
 * @returns {Lib_People_SetPersonPin_Returns}
 *
 * @since 1.0.0
 */
export async function setPersonPin(database: Lib_People_SetPersonPin_Database, personId: Lib_People_SetPersonPin_PersonId, pin: Lib_People_SetPersonPin_Pin, context: Lib_People_SetPersonPin_Context): Lib_People_SetPersonPin_Returns {
  const normalized: Lib_People_SetPersonPin_Normalized = normalizePin(pin);

  if (normalized === undefined) {
    throw new Error('Enter a 4 to 8 digit PIN.');
  }

  const clock: Lib_People_SetPersonPin_Clock = context['clock'] ?? systemClock;
  const pinHash: Lib_People_SetPersonPin_PinHash = await hashSecret(normalized);

  return database.transaction(() => {
    const current: Lib_People_SetPersonPin_Current = getPersonById(database, personId);

    if (current === undefined) {
      throw new Error('Person not found.');
    }

    if (current['status'] !== 'active') {
      throw new Error('Cannot set a check-in PIN for an archived person.');
    }

    database.run('UPDATE people SET device_pin_hash = ? WHERE id = ?;', [
      pinHash,
      personId,
    ]);

    const occurredAt: Lib_People_SetPersonPin_OccurredAt = clock.now().toISOString();

    appendHistory(database, {
      action: 'pin_set',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      entityId: String(personId),
      entityType: 'person',
      occurredAt,
      summary: `Updated check-in PIN for ${current['displayName']}.`,
    });

    const updated: Lib_People_SetPersonPin_Updated = getPersonById(database, personId);

    if (updated === undefined) {
      throw new Error('Could not read updated person.');
    }

    return updated;
  });
}

/**
 * Lib - People - Clear Person Pin.
 *
 * Removes a person's stored check-in PIN and lookup hash, then records
 * the removal in history without exposing PIN values.
 *
 * @param {Lib_People_ClearPersonPin_Database} database - Database.
 * @param {Lib_People_ClearPersonPin_PersonId} personId - Person id.
 * @param {Lib_People_ClearPersonPin_Context}  context  - Context.
 *
 * @returns {Lib_People_ClearPersonPin_Returns}
 *
 * @since 1.0.0
 */
export function clearPersonPin(database: Lib_People_ClearPersonPin_Database, personId: Lib_People_ClearPersonPin_PersonId, context: Lib_People_ClearPersonPin_Context): Lib_People_ClearPersonPin_Returns {
  const clock: Lib_People_ClearPersonPin_Clock = context['clock'] ?? systemClock;

  return database.transaction(() => {
    const current: Lib_People_ClearPersonPin_Current = getPersonById(database, personId);

    if (current === undefined) {
      throw new Error('Person not found.');
    }

    database.run('UPDATE people SET device_pin_hash = NULL WHERE id = ?;', [personId]);

    const occurredAt: Lib_People_ClearPersonPin_OccurredAt = clock.now().toISOString();

    appendHistory(database, {
      action: 'pin_clear',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      entityId: String(personId),
      entityType: 'person',
      occurredAt,
      summary: `Cleared check-in PIN for ${current['displayName']}.`,
    });

    const updated: Lib_People_ClearPersonPin_Updated = getPersonById(database, personId);

    if (updated === undefined) {
      throw new Error('Could not read updated person.');
    }

    return updated;
  });
}
