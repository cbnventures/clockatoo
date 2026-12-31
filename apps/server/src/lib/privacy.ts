import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import {
  join,
  resolve,
  sep,
} from 'node:path';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';
import { getAllSettings } from './settings.js';

import type {
  Lib_Privacy_BuildZipBuffer_CentralHeader,
  Lib_Privacy_BuildZipBuffer_CentralParts,
  Lib_Privacy_BuildZipBuffer_CentralSize,
  Lib_Privacy_BuildZipBuffer_Checksum,
  Lib_Privacy_BuildZipBuffer_EndRecord,
  Lib_Privacy_BuildZipBuffer_Entries,
  Lib_Privacy_BuildZipBuffer_LocalHeader,
  Lib_Privacy_BuildZipBuffer_LocalParts,
  Lib_Privacy_BuildZipBuffer_NameBuffer,
  Lib_Privacy_BuildZipBuffer_Offset,
  Lib_Privacy_BuildZipBuffer_Returns,
  Lib_Privacy_ComputeCrc32_Bit,
  Lib_Privacy_ComputeCrc32_Byte,
  Lib_Privacy_ComputeCrc32_Crc,
  Lib_Privacy_ComputeCrc32_Data,
  Lib_Privacy_ComputeCrc32_LowBit,
  Lib_Privacy_ComputeCrc32_Returns,
  Lib_Privacy_DeletePersonEvidenceNow_Clock,
  Lib_Privacy_DeletePersonEvidenceNow_Context,
  Lib_Privacy_DeletePersonEvidenceNow_DeletedLocations,
  Lib_Privacy_DeletePersonEvidenceNow_DeletedOn,
  Lib_Privacy_DeletePersonEvidenceNow_DeletedPhotos,
  Lib_Privacy_DeletePersonEvidenceNow_Evidence,
  Lib_Privacy_DeletePersonEvidenceNow_KeptYear,
  Lib_Privacy_DeletePersonEvidenceNow_Now,
  Lib_Privacy_DeletePersonEvidenceNow_PersonId,
  Lib_Privacy_DeletePersonEvidenceNow_PersonRow,
  Lib_Privacy_DeletePersonEvidenceNow_Records,
  Lib_Privacy_DeletePersonEvidenceNow_RecordsKeptUntil,
  Lib_Privacy_DeletePersonEvidenceNow_RefusedRows,
  Lib_Privacy_DeletePersonEvidenceNow_ReplyMessage,
  Lib_Privacy_DeletePersonEvidenceNow_Returns,
  Lib_Privacy_DeletePersonEvidenceNow_Rows,
  Lib_Privacy_DeletePersonEvidenceNow_Settings,
  Lib_Privacy_DeletePersonEvidenceNow_TimeZone,
  Lib_Privacy_ExportPersonEvidenceArchive_Buffer,
  Lib_Privacy_ExportPersonEvidenceArchive_Clock,
  Lib_Privacy_ExportPersonEvidenceArchive_Context,
  Lib_Privacy_ExportPersonEvidenceArchive_DateStamp,
  Lib_Privacy_ExportPersonEvidenceArchive_Evidence,
  Lib_Privacy_ExportPersonEvidenceArchive_EvidenceRows,
  Lib_Privacy_ExportPersonEvidenceArchive_FileName,
  Lib_Privacy_ExportPersonEvidenceArchive_LocationCount,
  Lib_Privacy_ExportPersonEvidenceArchive_ManifestItems,
  Lib_Privacy_ExportPersonEvidenceArchive_ManifestJson,
  Lib_Privacy_ExportPersonEvidenceArchive_Now,
  Lib_Privacy_ExportPersonEvidenceArchive_PersonId,
  Lib_Privacy_ExportPersonEvidenceArchive_PersonRow,
  Lib_Privacy_ExportPersonEvidenceArchive_PhotoBuffer,
  Lib_Privacy_ExportPersonEvidenceArchive_PhotoCount,
  Lib_Privacy_ExportPersonEvidenceArchive_PhotoFileName,
  Lib_Privacy_ExportPersonEvidenceArchive_PunchId,
  Lib_Privacy_ExportPersonEvidenceArchive_Reason,
  Lib_Privacy_ExportPersonEvidenceArchive_Records,
  Lib_Privacy_ExportPersonEvidenceArchive_Returns,
  Lib_Privacy_ExportPersonEvidenceArchive_TrimmedReason,
  Lib_Privacy_ExportPersonEvidenceArchive_ZipEntries,
  Lib_Privacy_FormatLocalDate_Day,
  Lib_Privacy_FormatLocalDate_Instant,
  Lib_Privacy_FormatLocalDate_Month,
  Lib_Privacy_FormatLocalDate_Part,
  Lib_Privacy_FormatLocalDate_Parts,
  Lib_Privacy_FormatLocalDate_Returns,
  Lib_Privacy_FormatLocalDate_TimeZone,
  Lib_Privacy_FormatLocalDate_Year,
  Lib_Privacy_GetActiveLegalHoldScope_HeldPersonIds,
  Lib_Privacy_GetActiveLegalHoldScope_HoldEveryone,
  Lib_Privacy_GetActiveLegalHoldScope_Records,
  Lib_Privacy_GetActiveLegalHoldScope_Returns,
  Lib_Privacy_GetActiveLegalHoldScope_Rows,
  Lib_Privacy_HasActiveLegalHoldForPerson_PersonId,
  Lib_Privacy_HasActiveLegalHoldForPerson_Records,
  Lib_Privacy_HasActiveLegalHoldForPerson_Returns,
  Lib_Privacy_HasActiveLegalHoldForPerson_Scope,
  Lib_Privacy_LiftLegalHold_Clock,
  Lib_Privacy_LiftLegalHold_Context,
  Lib_Privacy_LiftLegalHold_HoldId,
  Lib_Privacy_LiftLegalHold_Holds,
  Lib_Privacy_LiftLegalHold_LiftReason,
  Lib_Privacy_LiftLegalHold_NowIso,
  Lib_Privacy_LiftLegalHold_PreservationPath,
  Lib_Privacy_LiftLegalHold_Records,
  Lib_Privacy_LiftLegalHold_Returns,
  Lib_Privacy_LiftLegalHold_Row,
  Lib_Privacy_LiftLegalHold_TrimmedReason,
  Lib_Privacy_LiftLegalHold_Updated,
  Lib_Privacy_ListLegalHolds_Exists,
  Lib_Privacy_ListLegalHolds_FileName,
  Lib_Privacy_ListLegalHolds_FilePath,
  Lib_Privacy_ListLegalHolds_HeldDirectory,
  Lib_Privacy_ListLegalHolds_Id,
  Lib_Privacy_ListLegalHolds_Records,
  Lib_Privacy_ListLegalHolds_Results,
  Lib_Privacy_ListLegalHolds_Returns,
  Lib_Privacy_ListLegalHolds_Rows,
  Lib_Privacy_ListLegalHolds_SizeBytes,
  Lib_Privacy_ListLegalHolds_Stats,
  Lib_Privacy_PlaceLegalHold_Clock,
  Lib_Privacy_PlaceLegalHold_Context,
  Lib_Privacy_PlaceLegalHold_Created,
  Lib_Privacy_PlaceLegalHold_Evidence,
  Lib_Privacy_PlaceLegalHold_HoldId,
  Lib_Privacy_PlaceLegalHold_Holds,
  Lib_Privacy_PlaceLegalHold_Id,
  Lib_Privacy_PlaceLegalHold_Input,
  Lib_Privacy_PlaceLegalHold_Inserted,
  Lib_Privacy_PlaceLegalHold_NowIso,
  Lib_Privacy_PlaceLegalHold_Payload,
  Lib_Privacy_PlaceLegalHold_PersonId,
  Lib_Privacy_PlaceLegalHold_PersonRefusedIds,
  Lib_Privacy_PlaceLegalHold_PersonRefusedRows,
  Lib_Privacy_PlaceLegalHold_PersonRow,
  Lib_Privacy_PlaceLegalHold_PreservationPath,
  Lib_Privacy_PlaceLegalHold_PunchRows,
  Lib_Privacy_PlaceLegalHold_Records,
  Lib_Privacy_PlaceLegalHold_RefusedRows,
  Lib_Privacy_PlaceLegalHold_Returns,
  Lib_Privacy_PlaceLegalHold_SummaryText,
  Lib_Privacy_PlaceLegalHold_TempPath,
  Lib_Privacy_PlaceLegalHold_TrimmedReason,
  Lib_Privacy_PreviewRetentionDeletion_AgeDays,
  Lib_Privacy_PreviewRetentionDeletion_Clock,
  Lib_Privacy_PreviewRetentionDeletion_Evidence,
  Lib_Privacy_PreviewRetentionDeletion_ExtraDays,
  Lib_Privacy_PreviewRetentionDeletion_HoldScope,
  Lib_Privacy_PreviewRetentionDeletion_LocationKeepDays,
  Lib_Privacy_PreviewRetentionDeletion_LocationsToDelete,
  Lib_Privacy_PreviewRetentionDeletion_NextSettings,
  Lib_Privacy_PreviewRetentionDeletion_NowMs,
  Lib_Privacy_PreviewRetentionDeletion_NullablePersonId,
  Lib_Privacy_PreviewRetentionDeletion_OpenReviewPunches,
  Lib_Privacy_PreviewRetentionDeletion_PersonId,
  Lib_Privacy_PreviewRetentionDeletion_PhotoKeepDays,
  Lib_Privacy_PreviewRetentionDeletion_PhotosToDelete,
  Lib_Privacy_PreviewRetentionDeletion_PunchId,
  Lib_Privacy_PreviewRetentionDeletion_Records,
  Lib_Privacy_PreviewRetentionDeletion_RefusedRows,
  Lib_Privacy_PreviewRetentionDeletion_RefusedToDelete,
  Lib_Privacy_PreviewRetentionDeletion_Returns,
  Lib_Privacy_PreviewRetentionDeletion_Rows,
  Lib_Privacy_PreviewRetentionDeletion_SkippedByHold,
  Lib_Privacy_PreviewRetentionDeletion_ViewRows,
  Lib_Privacy_PreviewRetentionDeletion_ViewsToDelete,
  Lib_Privacy_ReadOpenReviewPunchIds_Ids,
  Lib_Privacy_ReadOpenReviewPunchIds_Records,
  Lib_Privacy_ReadOpenReviewPunchIds_Returns,
  Lib_Privacy_ReadOpenReviewPunchIds_Rows,
  Lib_Privacy_ResolveHeldPath_BaseDir,
  Lib_Privacy_ResolveHeldPath_FileName,
  Lib_Privacy_ResolveHeldPath_FullPath,
  Lib_Privacy_ResolveHeldPath_HeldDirectory,
  Lib_Privacy_ResolveHeldPath_HoldId,
  Lib_Privacy_ResolveHeldPath_Returns,
  Lib_Privacy_RunEvidenceCleanup_Actor,
  Lib_Privacy_RunEvidenceCleanup_AgeDays,
  Lib_Privacy_RunEvidenceCleanup_BaseLocationDays,
  Lib_Privacy_RunEvidenceCleanup_BasePhotoDays,
  Lib_Privacy_RunEvidenceCleanup_Clock,
  Lib_Privacy_RunEvidenceCleanup_DeletedPhotoEntries,
  Lib_Privacy_RunEvidenceCleanup_EffectiveActor,
  Lib_Privacy_RunEvidenceCleanup_Evidence,
  Lib_Privacy_RunEvidenceCleanup_EvidenceModified,
  Lib_Privacy_RunEvidenceCleanup_ExtraDays,
  Lib_Privacy_RunEvidenceCleanup_HasLocation,
  Lib_Privacy_RunEvidenceCleanup_HasOpenReview,
  Lib_Privacy_RunEvidenceCleanup_HasPhoto,
  Lib_Privacy_RunEvidenceCleanup_HoldScope,
  Lib_Privacy_RunEvidenceCleanup_KeepDays,
  Lib_Privacy_RunEvidenceCleanup_LocalDate,
  Lib_Privacy_RunEvidenceCleanup_LocationsDeleted,
  Lib_Privacy_RunEvidenceCleanup_Now,
  Lib_Privacy_RunEvidenceCleanup_NowIso,
  Lib_Privacy_RunEvidenceCleanup_NowMs,
  Lib_Privacy_RunEvidenceCleanup_NullablePersonId,
  Lib_Privacy_RunEvidenceCleanup_OpenReviewPunches,
  Lib_Privacy_RunEvidenceCleanup_PersonId,
  Lib_Privacy_RunEvidenceCleanup_PhotosDeleted,
  Lib_Privacy_RunEvidenceCleanup_PunchId,
  Lib_Privacy_RunEvidenceCleanup_PunchRow,
  Lib_Privacy_RunEvidenceCleanup_Records,
  Lib_Privacy_RunEvidenceCleanup_RefusedDeleted,
  Lib_Privacy_RunEvidenceCleanup_RefusedEvidenceRows,
  Lib_Privacy_RunEvidenceCleanup_RefusedId,
  Lib_Privacy_RunEvidenceCleanup_RefusedRows,
  Lib_Privacy_RunEvidenceCleanup_RemoveLocation,
  Lib_Privacy_RunEvidenceCleanup_RemovePhoto,
  Lib_Privacy_RunEvidenceCleanup_Returns,
  Lib_Privacy_RunEvidenceCleanup_Rows,
  Lib_Privacy_RunEvidenceCleanup_SessionsDeleted,
  Lib_Privacy_RunEvidenceCleanup_Settings,
  Lib_Privacy_RunEvidenceCleanup_SkippedByHold,
  Lib_Privacy_RunEvidenceCleanup_SkippedByReview,
  Lib_Privacy_RunEvidenceCleanup_Summary,
  Lib_Privacy_RunEvidenceCleanup_SummaryText,
  Lib_Privacy_RunEvidenceCleanup_TimeZone,
  Lib_Privacy_RunEvidenceCleanup_ViewRows,
  Lib_Privacy_RunEvidenceCleanup_ViewsDeleted,
} from '../types/lib/privacy.d.ts';

/**
 * Lib - Privacy - Delete Person Evidence Now.
 *
 * Immediately deletes all punch photos, coordinates, and client IP addresses
 * for one person while leaving punches, hours, and History untouched.
 *
 * @param {Lib_Privacy_DeletePersonEvidenceNow_Records}  records  - Records.
 * @param {Lib_Privacy_DeletePersonEvidenceNow_Evidence} evidence - Evidence.
 * @param {Lib_Privacy_DeletePersonEvidenceNow_PersonId} personId - Person id.
 * @param {Lib_Privacy_DeletePersonEvidenceNow_Context}  context  - Context.
 *
 * @returns {Lib_Privacy_DeletePersonEvidenceNow_Returns}
 *
 * @since 1.0.0
 */
export function deletePersonEvidenceNow(records: Lib_Privacy_DeletePersonEvidenceNow_Records, evidence: Lib_Privacy_DeletePersonEvidenceNow_Evidence, personId: Lib_Privacy_DeletePersonEvidenceNow_PersonId, context: Lib_Privacy_DeletePersonEvidenceNow_Context): Lib_Privacy_DeletePersonEvidenceNow_Returns {
  const personRow: Lib_Privacy_DeletePersonEvidenceNow_PersonRow = records.get('SELECT id, display_name FROM people WHERE id = ?;', [personId]);

  if (personRow === undefined) {
    throw new Error('Person not found.');
  }

  if (hasActiveLegalHoldForPerson(records, personId) === true) {
    throw new Error('Cannot delete photos and locations while a legal hold covers this person.');
  }

  const clock: Lib_Privacy_DeletePersonEvidenceNow_Clock = context['clock'] ?? systemClock;
  const now: Lib_Privacy_DeletePersonEvidenceNow_Now = clock.now();
  const settings: Lib_Privacy_DeletePersonEvidenceNow_Settings = getAllSettings(records);
  const timeZone: Lib_Privacy_DeletePersonEvidenceNow_TimeZone = settings['time_zone'] ?? 'UTC';
  const deletedOn: Lib_Privacy_DeletePersonEvidenceNow_DeletedOn = formatLocalDate(now, timeZone);
  let recordsKeptUntil: Lib_Privacy_DeletePersonEvidenceNow_RecordsKeptUntil = null;

  if (settings['records_retention_years'] !== null) {
    const keptYear: Lib_Privacy_DeletePersonEvidenceNow_KeptYear = Number(deletedOn.slice(0, 4)) + settings['records_retention_years'];

    recordsKeptUntil = `${String(keptYear)}${deletedOn.slice(4)}`;
  }

  let deletedPhotos: Lib_Privacy_DeletePersonEvidenceNow_DeletedPhotos = 0;
  let deletedLocations: Lib_Privacy_DeletePersonEvidenceNow_DeletedLocations = 0;

  if (evidence !== undefined) {
    const rows: Lib_Privacy_DeletePersonEvidenceNow_Rows = evidence.all(
      'SELECT punch_id, photo_jpeg, latitude, longitude, client_ip FROM punch_evidence WHERE person_id = ?;',
      [personId],
    );

    for (const row of rows) {
      if (row['photo_jpeg'] !== null) {
        deletedPhotos += 1;
      }

      if (
        row['latitude'] !== null
        || row['longitude'] !== null
        || row['client_ip'] !== null
      ) {
        deletedLocations += 1;
      }
    }

    const refusedRows: Lib_Privacy_DeletePersonEvidenceNow_RefusedRows = records.all(
      'SELECT id FROM refused_punches WHERE person_id = ?;',
      [personId],
    );

    evidence.transaction(() => {
      evidence.run('DELETE FROM punch_evidence WHERE person_id = ?;', [personId]);

      for (const refusedRow of refusedRows) {
        evidence.run('DELETE FROM refused_evidence WHERE refused_punch_id = ?;', [Number(refusedRow['id'])]);
      }

      return;
    });

    if (rows.length > 0 || refusedRows.length > 0) {
      evidence.walCheckpointTruncate();

      evidence.vacuum();
    }
  }

  let replyMessage: Lib_Privacy_DeletePersonEvidenceNow_ReplyMessage = `Photos and locations deleted on ${deletedOn}. Hours and change history kept with no planned deletion date.`;

  if (recordsKeptUntil !== null) {
    replyMessage = `Photos and locations deleted on ${deletedOn}. Hours and change history kept until ${recordsKeptUntil}.`;
  }

  records.transaction(() => {
    appendHistory(records, {
      action: 'delete_person_evidence',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      entityId: String(personId),
      entityType: 'person',
      metadataJson: JSON.stringify({
        deletedLocations,
        deletedOn,
        deletedPhotos,
        recordsKeptUntil,
      }),
      occurredAt: now.toISOString(),
      summary: `Deleted photos and locations for ${String(personRow['display_name'])} (${String(deletedPhotos)} photos, ${String(deletedLocations)} locations).`,
    });

    return;
  });

  return {
    deletedLocations,
    deletedOn,
    deletedPhotos,
    recordsKeptUntil,
    replyMessage,
  };
}

/**
 * Lib - Privacy - Export Person Evidence Archive.
 *
 * Builds an in-memory ZIP archive of one person's punch photos and location
 * readings for an access request and logs the reason in History.
 *
 * @param {Lib_Privacy_ExportPersonEvidenceArchive_Records}  records  - Records.
 * @param {Lib_Privacy_ExportPersonEvidenceArchive_Evidence} evidence - Evidence.
 * @param {Lib_Privacy_ExportPersonEvidenceArchive_PersonId} personId - Person id.
 * @param {Lib_Privacy_ExportPersonEvidenceArchive_Reason}   reason   - Reason.
 * @param {Lib_Privacy_ExportPersonEvidenceArchive_Context}  context  - Context.
 *
 * @returns {Lib_Privacy_ExportPersonEvidenceArchive_Returns}
 *
 * @since 1.0.0
 */
export function exportPersonEvidenceArchive(records: Lib_Privacy_ExportPersonEvidenceArchive_Records, evidence: Lib_Privacy_ExportPersonEvidenceArchive_Evidence, personId: Lib_Privacy_ExportPersonEvidenceArchive_PersonId, reason: Lib_Privacy_ExportPersonEvidenceArchive_Reason, context: Lib_Privacy_ExportPersonEvidenceArchive_Context): Lib_Privacy_ExportPersonEvidenceArchive_Returns {
  const trimmedReason: Lib_Privacy_ExportPersonEvidenceArchive_TrimmedReason = reason.trim();

  if (trimmedReason === '') {
    throw new Error('Enter a reason for exporting photos and locations.');
  }

  const personRow: Lib_Privacy_ExportPersonEvidenceArchive_PersonRow = records.get('SELECT id, display_name FROM people WHERE id = ?;', [personId]);

  if (personRow === undefined) {
    throw new Error('Person not found.');
  }

  const clock: Lib_Privacy_ExportPersonEvidenceArchive_Clock = context['clock'] ?? systemClock;
  const now: Lib_Privacy_ExportPersonEvidenceArchive_Now = clock.now();
  let evidenceRows: Lib_Privacy_ExportPersonEvidenceArchive_EvidenceRows = [];

  if (evidence !== undefined) {
    evidenceRows = evidence.all(
      'SELECT punch_id, recorded_at, client_ip, latitude, longitude, accuracy_m, distance_m, photo_jpeg, photo_sha256, photo_width, photo_height FROM punch_evidence WHERE person_id = ? ORDER BY recorded_at ASC;',
      [personId],
    );
  }
  const zipEntries: Lib_Privacy_ExportPersonEvidenceArchive_ZipEntries = [];
  const manifestItems: Lib_Privacy_ExportPersonEvidenceArchive_ManifestItems = [];
  let photoCount: Lib_Privacy_ExportPersonEvidenceArchive_PhotoCount = 0;
  let locationCount: Lib_Privacy_ExportPersonEvidenceArchive_LocationCount = 0;

  for (const row of evidenceRows) {
    const punchId: Lib_Privacy_ExportPersonEvidenceArchive_PunchId = Number(row['punch_id']);
    let photoFileName: Lib_Privacy_ExportPersonEvidenceArchive_PhotoFileName = '';

    if (row['photo_jpeg'] instanceof Uint8Array) {
      const photoBuffer: Lib_Privacy_ExportPersonEvidenceArchive_PhotoBuffer = Buffer.from(row['photo_jpeg']);

      photoFileName = `photos/punch-${String(punchId)}.jpg`;

      zipEntries.push({
        data: photoBuffer,
        name: photoFileName,
      });

      photoCount += 1;
    }

    if (
      row['latitude'] !== null
      || row['longitude'] !== null
      || row['client_ip'] !== null
    ) {
      locationCount += 1;
    }

    manifestItems.push({
      accuracyM: row['accuracy_m'] ?? null,
      clientIp: row['client_ip'] ?? null,
      distanceM: row['distance_m'] ?? null,
      latitude: row['latitude'] ?? null,
      longitude: row['longitude'] ?? null,
      photoFile: (photoFileName === '') ? null : photoFileName,
      photoHeight: row['photo_height'] ?? null,
      photoSha256: row['photo_sha256'] ?? null,
      photoWidth: row['photo_width'] ?? null,
      punchId,
      recordedAt: String(row['recorded_at']),
    });
  }

  const manifestJson: Lib_Privacy_ExportPersonEvidenceArchive_ManifestJson = JSON.stringify({
    exportedAt: now.toISOString(),
    items: manifestItems,
    locationCount,
    personDisplayName: String(personRow['display_name']),
    personId,
    photoCount,
    reason: trimmedReason,
  }, null, 2);

  zipEntries.unshift({
    data: Buffer.from(manifestJson, 'utf8'),
    name: 'manifest.json',
  });

  const buffer: Lib_Privacy_ExportPersonEvidenceArchive_Buffer = buildZipBuffer(zipEntries);
  const dateStamp: Lib_Privacy_ExportPersonEvidenceArchive_DateStamp = now.toISOString().slice(0, 10);
  const fileName: Lib_Privacy_ExportPersonEvidenceArchive_FileName = `evidence-person-${String(personId)}-${dateStamp}.zip`;

  records.transaction(() => {
    appendHistory(records, {
      action: 'export_person_evidence',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      entityId: String(personId),
      entityType: 'person',
      metadataJson: JSON.stringify({
        fileName,
        locationCount,
        photoCount,
      }),
      occurredAt: now.toISOString(),
      reasonNote: trimmedReason,
      summary: `Exported photos and locations for ${String(personRow['display_name'])} (${String(photoCount)} photos, ${String(locationCount)} locations).`,
    });

    return;
  });

  return {
    buffer,
    contentType: 'application/zip',
    fileName,
    locationCount,
    photoCount,
  };
}

/**
 * Lib - Privacy - Get Active Legal Hold Scope.
 *
 * Returns whether an organization-wide legal hold is active plus the set of
 * individual person identifiers currently covered by a hold.
 *
 * @param {Lib_Privacy_GetActiveLegalHoldScope_Records} records - Records.
 *
 * @returns {Lib_Privacy_GetActiveLegalHoldScope_Returns}
 *
 * @since 1.0.0
 */
export function getActiveLegalHoldScope(records: Lib_Privacy_GetActiveLegalHoldScope_Records): Lib_Privacy_GetActiveLegalHoldScope_Returns {
  const rows: Lib_Privacy_GetActiveLegalHoldScope_Rows = records.all(
    'SELECT scope, person_id FROM legal_holds WHERE lifted_at IS NULL;',
    [],
  );
  const heldPersonIds: Lib_Privacy_GetActiveLegalHoldScope_HeldPersonIds = new Set();
  let holdEveryone: Lib_Privacy_GetActiveLegalHoldScope_HoldEveryone = false;

  for (const row of rows) {
    if (row['scope'] === 'everyone') {
      holdEveryone = true;
    } else if (typeof row['person_id'] === 'number') {
      heldPersonIds.add(row['person_id']);
    }
  }

  return {
    activeCount: rows.length,
    heldPersonIds,
    holdEveryone,
  };
}

/**
 * Lib - Privacy - Has Active Legal Hold For Person.
 *
 * Checks whether an active everyone or person-scoped legal hold currently
 * prevents deleting or cleaning up evidence for a specific person.
 *
 * @param {Lib_Privacy_HasActiveLegalHoldForPerson_Records}  records  - Records.
 * @param {Lib_Privacy_HasActiveLegalHoldForPerson_PersonId} personId - Person id.
 *
 * @returns {Lib_Privacy_HasActiveLegalHoldForPerson_Returns}
 *
 * @since 1.0.0
 */
export function hasActiveLegalHoldForPerson(records: Lib_Privacy_HasActiveLegalHoldForPerson_Records, personId: Lib_Privacy_HasActiveLegalHoldForPerson_PersonId): Lib_Privacy_HasActiveLegalHoldForPerson_Returns {
  const scope: Lib_Privacy_HasActiveLegalHoldForPerson_Scope = getActiveLegalHoldScope(records);

  return scope['holdEveryone'] === true || scope['heldPersonIds'].has(personId) === true;
}

/**
 * Lib - Privacy - Lift Legal Hold.
 *
 * Marks an active legal hold lifted with a required reason, deletes its
 * preservation copy from /data/held, and records the action in History.
 *
 * @param {Lib_Privacy_LiftLegalHold_Records}    records    - Records.
 * @param {Lib_Privacy_LiftLegalHold_HoldId}     holdId     - Hold id.
 * @param {Lib_Privacy_LiftLegalHold_LiftReason} liftReason - Lift reason.
 * @param {Lib_Privacy_LiftLegalHold_Context}    context    - Context.
 *
 * @returns {Lib_Privacy_LiftLegalHold_Returns}
 *
 * @since 1.0.0
 */
export function liftLegalHold(records: Lib_Privacy_LiftLegalHold_Records, holdId: Lib_Privacy_LiftLegalHold_HoldId, liftReason: Lib_Privacy_LiftLegalHold_LiftReason, context: Lib_Privacy_LiftLegalHold_Context): Lib_Privacy_LiftLegalHold_Returns {
  const trimmedReason: Lib_Privacy_LiftLegalHold_TrimmedReason = liftReason.trim();

  if (trimmedReason === '') {
    throw new Error('Enter a reason for lifting this legal hold.');
  }

  const row: Lib_Privacy_LiftLegalHold_Row = records.get(
    'SELECT id, scope, person_id, lifted_at FROM legal_holds WHERE id = ?;',
    [holdId],
  );

  if (row === undefined) {
    throw new Error('Legal hold not found.');
  }

  if (row['lifted_at'] !== null) {
    throw new Error('This legal hold is already lifted.');
  }

  const clock: Lib_Privacy_LiftLegalHold_Clock = context['clock'] ?? systemClock;
  const nowIso: Lib_Privacy_LiftLegalHold_NowIso = clock.now().toISOString();

  records.transaction(() => {
    records.run(
      'UPDATE legal_holds SET lifted_at = ?, lifted_by = ?, lift_reason = ? WHERE id = ?;',
      [
        nowIso,
        context['actorId'],
        trimmedReason,
        holdId,
      ],
    );

    appendHistory(records, {
      action: 'lift_legal_hold',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      entityId: String(holdId),
      entityType: 'legal_hold',
      occurredAt: nowIso,
      reasonNote: trimmedReason,
      summary: `Lifted legal hold #${String(holdId)}.`,
    });

    return;
  });

  const preservationPath: Lib_Privacy_LiftLegalHold_PreservationPath = resolveHeldPath(context['heldDirectory'], holdId);

  if (existsSync(preservationPath) === true) {
    rmSync(preservationPath, { force: true });
  }

  const holds: Lib_Privacy_LiftLegalHold_Holds = listLegalHolds(records, context['heldDirectory']);
  const updated: Lib_Privacy_LiftLegalHold_Updated = holds.find((item) => item['id'] === holdId);

  if (updated === undefined) {
    throw new Error('Legal hold not found after lifting.');
  }

  return updated;
}

/**
 * Lib - Privacy - List Legal Holds.
 *
 * Returns all active and lifted legal holds with person names and live
 * preservation copy status from /data/held.
 *
 * @param {Lib_Privacy_ListLegalHolds_Records}       records       - Records.
 * @param {Lib_Privacy_ListLegalHolds_HeldDirectory} heldDirectory - Held directory.
 *
 * @returns {Lib_Privacy_ListLegalHolds_Returns}
 *
 * @since 1.0.0
 */
export function listLegalHolds(records: Lib_Privacy_ListLegalHolds_Records, heldDirectory: Lib_Privacy_ListLegalHolds_HeldDirectory): Lib_Privacy_ListLegalHolds_Returns {
  const rows: Lib_Privacy_ListLegalHolds_Rows = records.all(
    [
      'SELECT lh.id, lh.scope, lh.person_id, lh.reason, lh.placed_at, lh.placed_by,',
      'lh.lifted_at, lh.lifted_by, lh.lift_reason,',
      'target.display_name AS person_display_name,',
      'placer.display_name AS placed_by_name,',
      'lifter.display_name AS lifted_by_name',
      'FROM legal_holds lh',
      'LEFT JOIN people target ON target.id = lh.person_id',
      'INNER JOIN users placer ON placer.id = lh.placed_by',
      'LEFT JOIN users lifter ON lifter.id = lh.lifted_by',
      'ORDER BY (lh.lifted_at IS NOT NULL) ASC, lh.placed_at DESC, lh.id DESC;',
    ].join(' '),
    [],
  );
  const results: Lib_Privacy_ListLegalHolds_Results = [];

  for (const row of rows) {
    const id: Lib_Privacy_ListLegalHolds_Id = Number(row['id']);
    const fileName: Lib_Privacy_ListLegalHolds_FileName = `hold-${String(id)}.json`;
    const filePath: Lib_Privacy_ListLegalHolds_FilePath = resolveHeldPath(heldDirectory, id);
    let exists: Lib_Privacy_ListLegalHolds_Exists = false;
    let sizeBytes: Lib_Privacy_ListLegalHolds_SizeBytes = 0;

    if (existsSync(filePath) === true) {
      const stats: Lib_Privacy_ListLegalHolds_Stats = lstatSync(filePath);

      exists = true;
      sizeBytes = stats['size'];
    }

    results.push({
      active: row['lifted_at'] === null,
      id,
      liftReason: (typeof row['lift_reason'] === 'string') ? row['lift_reason'] : null,
      liftedAt: (typeof row['lifted_at'] === 'string') ? row['lifted_at'] : null,
      liftedBy: (typeof row['lifted_by'] === 'number') ? row['lifted_by'] : null,
      liftedByName: (typeof row['lifted_by_name'] === 'string') ? row['lifted_by_name'] : null,
      personDisplayName: (typeof row['person_display_name'] === 'string') ? row['person_display_name'] : null,
      personId: (typeof row['person_id'] === 'number') ? row['person_id'] : null,
      placedAt: String(row['placed_at']),
      placedBy: Number(row['placed_by']),
      placedByName: String(row['placed_by_name']),
      preservationExists: exists,
      preservationFileName: fileName,
      preservationSizeBytes: sizeBytes,
      reason: String(row['reason']),
      scope: (row['scope'] === 'everyone') ? 'everyone' : 'person',
    });
  }

  return results;
}

/**
 * Lib - Privacy - Place Legal Hold.
 *
 * Creates an active legal hold, writes a preservation copy of only the held
 * evidence items into /data/held with 0600 permissions, and logs History.
 *
 * @param {Lib_Privacy_PlaceLegalHold_Records}  records  - Records.
 * @param {Lib_Privacy_PlaceLegalHold_Evidence} evidence - Evidence.
 * @param {Lib_Privacy_PlaceLegalHold_Input}    input    - Input.
 * @param {Lib_Privacy_PlaceLegalHold_Context}  context  - Context.
 *
 * @returns {Lib_Privacy_PlaceLegalHold_Returns}
 *
 * @since 1.0.0
 */
export function placeLegalHold(records: Lib_Privacy_PlaceLegalHold_Records, evidence: Lib_Privacy_PlaceLegalHold_Evidence, input: Lib_Privacy_PlaceLegalHold_Input, context: Lib_Privacy_PlaceLegalHold_Context): Lib_Privacy_PlaceLegalHold_Returns {
  const trimmedReason: Lib_Privacy_PlaceLegalHold_TrimmedReason = input['reason'].trim();

  if (trimmedReason === '') {
    throw new Error('Enter a reason for placing this legal hold.');
  }

  const personId: Lib_Privacy_PlaceLegalHold_PersonId = (input['scope'] === 'person') ? (input['personId'] ?? null) : null;

  if (input['scope'] === 'person') {
    if (personId === null) {
      throw new Error('Choose a person for a person-scoped legal hold.');
    }

    const personRow: Lib_Privacy_PlaceLegalHold_PersonRow = records.get('SELECT id FROM people WHERE id = ?;', [personId]);

    if (personRow === undefined) {
      throw new Error('Person not found.');
    }
  }

  const clock: Lib_Privacy_PlaceLegalHold_Clock = context['clock'] ?? systemClock;
  const nowIso: Lib_Privacy_PlaceLegalHold_NowIso = clock.now().toISOString();
  const holdId: Lib_Privacy_PlaceLegalHold_HoldId = records.transaction(() => {
    const inserted: Lib_Privacy_PlaceLegalHold_Inserted = records.run(
      'INSERT INTO legal_holds (scope, person_id, reason, placed_at, placed_by) VALUES (?, ?, ?, ?, ?);',
      [
        input['scope'],
        personId,
        trimmedReason,
        nowIso,
        context['actorId'],
      ],
    );
    const id: Lib_Privacy_PlaceLegalHold_Id = Number(inserted['lastInsertRowid']);

    const summaryText: Lib_Privacy_PlaceLegalHold_SummaryText = (input['scope'] === 'everyone') ? `Placed legal hold #${String(id)} on everyone.` : `Placed legal hold #${String(id)} on person #${String(personId)}.`;

    appendHistory(records, {
      action: 'place_legal_hold',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'person',
      entityId: String(id),
      entityType: 'legal_hold',
      occurredAt: nowIso,
      reasonNote: trimmedReason,
      summary: summaryText,
    });

    return id;
  });

  mkdirSync(context['heldDirectory'], { recursive: true });

  const preservationPath: Lib_Privacy_PlaceLegalHold_PreservationPath = resolveHeldPath(context['heldDirectory'], holdId);
  const tempPath: Lib_Privacy_PlaceLegalHold_TempPath = `${preservationPath}.tmp`;
  let punchRows: Lib_Privacy_PlaceLegalHold_PunchRows = [];

  if (evidence !== undefined) {
    if (input['scope'] === 'everyone') {
      punchRows = evidence.all('SELECT * FROM punch_evidence ORDER BY punch_id ASC;', []);
    } else {
      punchRows = evidence.all('SELECT * FROM punch_evidence WHERE person_id = ? ORDER BY punch_id ASC;', [personId]);
    }
  }
  let refusedRows: Lib_Privacy_PlaceLegalHold_RefusedRows = [];

  if (evidence !== undefined) {
    if (input['scope'] === 'everyone') {
      refusedRows = evidence.all('SELECT * FROM refused_evidence ORDER BY refused_punch_id ASC;', []);
    } else {
      const personRefusedRows: Lib_Privacy_PlaceLegalHold_PersonRefusedRows = records.all('SELECT id FROM refused_punches WHERE person_id = ?;', [personId]);
      const personRefusedIds: Lib_Privacy_PlaceLegalHold_PersonRefusedIds = new Set(personRefusedRows.map((row) => Number(row['id'])));

      if (personRefusedIds.size > 0) {
        refusedRows = evidence.all('SELECT * FROM refused_evidence ORDER BY refused_punch_id ASC;', []).filter((row) => personRefusedIds.has(Number(row['refused_punch_id'])));
      }
    }
  }
  const payload: Lib_Privacy_PlaceLegalHold_Payload = JSON.stringify({
    holdId,
    personId,
    placedAt: nowIso,
    punchEvidence: punchRows.map((row) => ({
      ...row,
      photo_jpeg: (row['photo_jpeg'] instanceof Uint8Array) ? Buffer.from(row['photo_jpeg']).toString('base64') : null,
    })),
    reason: trimmedReason,
    refusedEvidence: refusedRows,
    scope: input['scope'],
  }, null, 2);

  rmSync(tempPath, { force: true });

  writeFileSync(tempPath, payload, {
    encoding: 'utf8',
    mode: 384,
  });

  chmodSync(tempPath, 384);

  renameSync(tempPath, preservationPath);

  const holds: Lib_Privacy_PlaceLegalHold_Holds = listLegalHolds(records, context['heldDirectory']);
  const created: Lib_Privacy_PlaceLegalHold_Created = holds.find((item) => item['id'] === holdId);

  if (created === undefined) {
    throw new Error('Legal hold not found after creation.');
  }

  return created;
}

/**
 * Lib - Privacy - Preview Retention Deletion.
 *
 * Counts how many photos, locations, refused punches, and view log rows the
 * next nightly cleanup would delete under proposed retention settings.
 *
 * @param {Lib_Privacy_PreviewRetentionDeletion_Records}      records      - Records.
 * @param {Lib_Privacy_PreviewRetentionDeletion_Evidence}     evidence     - Evidence.
 * @param {Lib_Privacy_PreviewRetentionDeletion_NextSettings} nextSettings - Next settings.
 * @param {Lib_Privacy_PreviewRetentionDeletion_Clock}        [clock]      - Clock.
 *
 * @returns {Lib_Privacy_PreviewRetentionDeletion_Returns}
 *
 * @since 1.0.0
 */
export function previewRetentionDeletion(records: Lib_Privacy_PreviewRetentionDeletion_Records, evidence: Lib_Privacy_PreviewRetentionDeletion_Evidence, nextSettings: Lib_Privacy_PreviewRetentionDeletion_NextSettings, clock: Lib_Privacy_PreviewRetentionDeletion_Clock = systemClock): Lib_Privacy_PreviewRetentionDeletion_Returns {
  const nowMs: Lib_Privacy_PreviewRetentionDeletion_NowMs = clock.now().getTime();
  const holdScope: Lib_Privacy_PreviewRetentionDeletion_HoldScope = getActiveLegalHoldScope(records);
  const openReviewPunches: Lib_Privacy_PreviewRetentionDeletion_OpenReviewPunches = readOpenReviewPunchIds(records);
  let photosToDelete: Lib_Privacy_PreviewRetentionDeletion_PhotosToDelete = 0;
  let locationsToDelete: Lib_Privacy_PreviewRetentionDeletion_LocationsToDelete = 0;
  let refusedToDelete: Lib_Privacy_PreviewRetentionDeletion_RefusedToDelete = 0;
  let viewsToDelete: Lib_Privacy_PreviewRetentionDeletion_ViewsToDelete = 0;
  let skippedByHold: Lib_Privacy_PreviewRetentionDeletion_SkippedByHold = 0;

  if (evidence !== undefined) {
    const rows: Lib_Privacy_PreviewRetentionDeletion_Rows = evidence.all(
      'SELECT punch_id, person_id, recorded_at, photo_keep_days, location_keep_days, review_extra_days, client_ip, latitude, longitude, photo_jpeg FROM punch_evidence;',
      [],
    );

    for (const row of rows) {
      const personId: Lib_Privacy_PreviewRetentionDeletion_PersonId = Number(row['person_id']);

      if (holdScope['holdEveryone'] === true || holdScope['heldPersonIds'].has(personId) === true) {
        skippedByHold += 1;

        continue;
      }

      const punchId: Lib_Privacy_PreviewRetentionDeletion_PunchId = Number(row['punch_id']);
      const ageDays: Lib_Privacy_PreviewRetentionDeletion_AgeDays = (nowMs - Date.parse(String(row['recorded_at']))) / (24 * 60 * 60 * 1000);
      let extraDays: Lib_Privacy_PreviewRetentionDeletion_ExtraDays = 0;

      if (openReviewPunches.has(punchId) === true) {
        extraDays = Math.min(Number(row['review_extra_days']), nextSettings['review_extra_days']);
      }

      const photoKeepDays: Lib_Privacy_PreviewRetentionDeletion_PhotoKeepDays = Math.min(Number(row['photo_keep_days']), nextSettings['photo_retention_days']) + extraDays;
      const locationKeepDays: Lib_Privacy_PreviewRetentionDeletion_LocationKeepDays = Math.min(Number(row['location_keep_days']), nextSettings['location_retention_days']) + extraDays;

      if (row['photo_jpeg'] !== null && ageDays >= photoKeepDays) {
        photosToDelete += 1;
      }

      if (
        (
          row['latitude'] !== null
          || row['longitude'] !== null
          || row['client_ip'] !== null
        )
        && ageDays >= locationKeepDays
      ) {
        locationsToDelete += 1;
      }
    }
  }

  const refusedRows: Lib_Privacy_PreviewRetentionDeletion_RefusedRows = records.all(
    'SELECT id, person_id, attempted_at FROM refused_punches;',
    [],
  );

  for (const row of refusedRows) {
    const personId: Lib_Privacy_PreviewRetentionDeletion_NullablePersonId = (typeof row['person_id'] === 'number') ? row['person_id'] : null;

    if (
      holdScope['holdEveryone'] === true
      || (
        personId !== null
        && holdScope['heldPersonIds'].has(personId) === true
      )
    ) {
      continue;
    }

    const ageDays: Lib_Privacy_PreviewRetentionDeletion_AgeDays = (nowMs - Date.parse(String(row['attempted_at']))) / (24 * 60 * 60 * 1000);

    if (ageDays >= nextSettings['refused_log_retention_days']) {
      refusedToDelete += 1;
    }
  }

  const viewRows: Lib_Privacy_PreviewRetentionDeletion_ViewRows = records.all(
    'SELECT ev.id, ev.viewed_at, p.person_id FROM evidence_views ev INNER JOIN punches p ON p.id = ev.punch_id;',
    [],
  );

  for (const row of viewRows) {
    const personId: Lib_Privacy_PreviewRetentionDeletion_PersonId = Number(row['person_id']);

    if (holdScope['holdEveryone'] === true || holdScope['heldPersonIds'].has(personId) === true) {
      continue;
    }

    const ageDays: Lib_Privacy_PreviewRetentionDeletion_AgeDays = (nowMs - Date.parse(String(row['viewed_at']))) / (24 * 60 * 60 * 1000);

    if (ageDays >= nextSettings['view_log_retention_days']) {
      viewsToDelete += 1;
    }
  }

  return {
    locationsToDelete,
    photosToDelete,
    refusedToDelete,
    skippedByHold,
    viewsToDelete,
  };
}

/**
 * Lib - Privacy - Run Evidence Cleanup.
 *
 * Deletes expired photos, coordinates, addresses, refused-punch logs, view
 * logs, and expired auth records while honoring capture periods and holds.
 *
 * @param {Lib_Privacy_RunEvidenceCleanup_Records}  records  - Records.
 * @param {Lib_Privacy_RunEvidenceCleanup_Evidence} evidence - Evidence.
 * @param {Lib_Privacy_RunEvidenceCleanup_Clock}    [clock]  - Clock.
 * @param {Lib_Privacy_RunEvidenceCleanup_Actor}    [actor]  - Actor.
 *
 * @returns {Lib_Privacy_RunEvidenceCleanup_Returns}
 *
 * @since 1.0.0
 */
export function runEvidenceCleanup(records: Lib_Privacy_RunEvidenceCleanup_Records, evidence: Lib_Privacy_RunEvidenceCleanup_Evidence, clock: Lib_Privacy_RunEvidenceCleanup_Clock = systemClock, actor?: Lib_Privacy_RunEvidenceCleanup_Actor): Lib_Privacy_RunEvidenceCleanup_Returns {
  const now: Lib_Privacy_RunEvidenceCleanup_Now = clock.now();
  const nowIso: Lib_Privacy_RunEvidenceCleanup_NowIso = now.toISOString();
  const nowMs: Lib_Privacy_RunEvidenceCleanup_NowMs = now.getTime();
  const settings: Lib_Privacy_RunEvidenceCleanup_Settings = getAllSettings(records);
  const timeZone: Lib_Privacy_RunEvidenceCleanup_TimeZone = settings['time_zone'] ?? 'UTC';
  const localDate: Lib_Privacy_RunEvidenceCleanup_LocalDate = formatLocalDate(now, timeZone);
  const holdScope: Lib_Privacy_RunEvidenceCleanup_HoldScope = getActiveLegalHoldScope(records);
  const openReviewPunches: Lib_Privacy_RunEvidenceCleanup_OpenReviewPunches = readOpenReviewPunchIds(records);
  const effectiveActor: Lib_Privacy_RunEvidenceCleanup_EffectiveActor = actor ?? {
    actorLabel: 'System',
    actorType: 'system',
  };
  let photosDeleted: Lib_Privacy_RunEvidenceCleanup_PhotosDeleted = 0;
  let locationsDeleted: Lib_Privacy_RunEvidenceCleanup_LocationsDeleted = 0;
  let refusedDeleted: Lib_Privacy_RunEvidenceCleanup_RefusedDeleted = 0;
  let viewsDeleted: Lib_Privacy_RunEvidenceCleanup_ViewsDeleted = 0;
  let sessionsDeleted: Lib_Privacy_RunEvidenceCleanup_SessionsDeleted = 0;
  let skippedByHold: Lib_Privacy_RunEvidenceCleanup_SkippedByHold = 0;
  let skippedByReview: Lib_Privacy_RunEvidenceCleanup_SkippedByReview = 0;
  let evidenceModified: Lib_Privacy_RunEvidenceCleanup_EvidenceModified = false;
  const deletedPhotoEntries: Lib_Privacy_RunEvidenceCleanup_DeletedPhotoEntries = [];

  if (evidence !== undefined) {
    const rows: Lib_Privacy_RunEvidenceCleanup_Rows = evidence.all(
      'SELECT punch_id, person_id, recorded_at, photo_keep_days, location_keep_days, review_extra_days, client_ip, latitude, longitude, photo_jpeg FROM punch_evidence;',
      [],
    );

    evidence.transaction(() => {
      for (const row of rows) {
        const personId: Lib_Privacy_RunEvidenceCleanup_PersonId = Number(row['person_id']);

        if (holdScope['holdEveryone'] === true || holdScope['heldPersonIds'].has(personId) === true) {
          skippedByHold += 1;

          continue;
        }

        const punchId: Lib_Privacy_RunEvidenceCleanup_PunchId = Number(row['punch_id']);
        const ageDays: Lib_Privacy_RunEvidenceCleanup_AgeDays = (nowMs - Date.parse(String(row['recorded_at']))) / (24 * 60 * 60 * 1000);
        const hasOpenReview: Lib_Privacy_RunEvidenceCleanup_HasOpenReview = openReviewPunches.has(punchId);
        const basePhotoDays: Lib_Privacy_RunEvidenceCleanup_BasePhotoDays = Math.min(Number(row['photo_keep_days']), settings['photo_retention_days']);
        const baseLocationDays: Lib_Privacy_RunEvidenceCleanup_BaseLocationDays = Math.min(Number(row['location_keep_days']), settings['location_retention_days']);
        let extraDays: Lib_Privacy_RunEvidenceCleanup_ExtraDays = 0;

        if (hasOpenReview === true) {
          extraDays = Math.min(Number(row['review_extra_days']), settings['review_extra_days']);
        }

        const hasPhoto: Lib_Privacy_RunEvidenceCleanup_HasPhoto = row['photo_jpeg'] !== null;
        const hasLocation: Lib_Privacy_RunEvidenceCleanup_HasLocation = (
          row['latitude'] !== null
          || row['longitude'] !== null
          || row['client_ip'] !== null
        );
        const removePhoto: Lib_Privacy_RunEvidenceCleanup_RemovePhoto = hasPhoto === true && ageDays >= basePhotoDays + extraDays;
        const removeLocation: Lib_Privacy_RunEvidenceCleanup_RemoveLocation = hasLocation === true && ageDays >= baseLocationDays + extraDays;

        if (
          hasOpenReview === true
          && extraDays > 0
          && (
            (
              hasPhoto === true
              && removePhoto === false
              && ageDays >= basePhotoDays
            )
            || (
              hasLocation === true
              && removeLocation === false
              && ageDays >= baseLocationDays
            )
          )
        ) {
          skippedByReview += 1;
        }

        if (removePhoto === true) {
          evidence.run(
            'UPDATE punch_evidence SET photo_jpeg = NULL, photo_sha256 = NULL, photo_width = NULL, photo_height = NULL WHERE punch_id = ?;',
            [punchId],
          );

          photosDeleted += 1;
          evidenceModified = true;

          deletedPhotoEntries.push({
            appliedDays: basePhotoDays + extraDays,
            punchId,
          });
        }

        if (removeLocation === true) {
          evidence.run(
            'UPDATE punch_evidence SET client_ip = NULL, latitude = NULL, longitude = NULL, accuracy_m = NULL, distance_m = NULL WHERE punch_id = ?;',
            [punchId],
          );

          locationsDeleted += 1;
          evidenceModified = true;
        }

        if (
          (
            hasPhoto === false
            || removePhoto === true
          )
          && (
            hasLocation === false
            || removeLocation === true
          )
        ) {
          evidence.run('DELETE FROM punch_evidence WHERE punch_id = ?;', [punchId]);

          evidenceModified = true;
        }
      }

      return;
    });
  }

  records.transaction(() => {
    for (const entry of deletedPhotoEntries) {
      appendHistory(records, {
        action: 'photo_deleted',
        actorId: effectiveActor['actorId'],
        actorLabel: effectiveActor['actorLabel'],
        actorType: effectiveActor['actorType'],
        entityId: String(entry['punchId']),
        entityType: 'punch',
        occurredAt: nowIso,
        summary: `Photo deleted after ${String(entry['appliedDays'])} days.`,
      });
    }

    const refusedRows: Lib_Privacy_RunEvidenceCleanup_RefusedRows = records.all(
      'SELECT id, person_id, attempted_at FROM refused_punches;',
      [],
    );

    for (const row of refusedRows) {
      const personId: Lib_Privacy_RunEvidenceCleanup_NullablePersonId = (typeof row['person_id'] === 'number') ? row['person_id'] : null;

      if (
        holdScope['holdEveryone'] === true
        || (
          personId !== null
          && holdScope['heldPersonIds'].has(personId) === true
        )
      ) {
        continue;
      }

      const ageDays: Lib_Privacy_RunEvidenceCleanup_AgeDays = (nowMs - Date.parse(String(row['attempted_at']))) / (24 * 60 * 60 * 1000);

      if (ageDays >= settings['refused_log_retention_days']) {
        const refusedId: Lib_Privacy_RunEvidenceCleanup_RefusedId = Number(row['id']);

        records.run('DELETE FROM refused_punches WHERE id = ?;', [refusedId]);

        if (evidence !== undefined) {
          evidence.run('DELETE FROM refused_evidence WHERE refused_punch_id = ?;', [refusedId]);

          evidenceModified = true;
        }

        refusedDeleted += 1;
      }
    }

    if (evidence !== undefined && holdScope['holdEveryone'] === false) {
      const refusedEvidenceRows: Lib_Privacy_RunEvidenceCleanup_RefusedEvidenceRows = evidence.all(
        'SELECT refused_punch_id, attempted_at, address_keep_days FROM refused_evidence;',
        [],
      );

      for (const row of refusedEvidenceRows) {
        const refusedId: Lib_Privacy_RunEvidenceCleanup_RefusedId = Number(row['refused_punch_id']);
        const punchRow: Lib_Privacy_RunEvidenceCleanup_PunchRow = records.get('SELECT person_id FROM refused_punches WHERE id = ?;', [refusedId]);
        const personId: Lib_Privacy_RunEvidenceCleanup_NullablePersonId = (punchRow !== undefined && typeof punchRow['person_id'] === 'number') ? punchRow['person_id'] : null;

        if (personId !== null && holdScope['heldPersonIds'].has(personId) === true) {
          continue;
        }

        const keepDays: Lib_Privacy_RunEvidenceCleanup_KeepDays = Math.min(Number(row['address_keep_days']), settings['location_retention_days']);
        const ageDays: Lib_Privacy_RunEvidenceCleanup_AgeDays = (nowMs - Date.parse(String(row['attempted_at']))) / (24 * 60 * 60 * 1000);

        if (ageDays >= keepDays) {
          evidence.run('DELETE FROM refused_evidence WHERE refused_punch_id = ?;', [refusedId]);

          evidenceModified = true;
        }
      }
    }

    const viewRows: Lib_Privacy_RunEvidenceCleanup_ViewRows = records.all(
      'SELECT ev.id, ev.viewed_at, p.person_id FROM evidence_views ev INNER JOIN punches p ON p.id = ev.punch_id;',
      [],
    );

    for (const row of viewRows) {
      const personId: Lib_Privacy_RunEvidenceCleanup_PersonId = Number(row['person_id']);

      if (holdScope['holdEveryone'] === true || holdScope['heldPersonIds'].has(personId) === true) {
        continue;
      }

      const ageDays: Lib_Privacy_RunEvidenceCleanup_AgeDays = (nowMs - Date.parse(String(row['viewed_at']))) / (24 * 60 * 60 * 1000);

      if (ageDays >= settings['view_log_retention_days']) {
        records.run('DELETE FROM evidence_views WHERE id = ?;', [Number(row['id'])]);

        viewsDeleted += 1;
      }
    }

    sessionsDeleted += Number(records.run('DELETE FROM user_sessions WHERE revoked_at IS NOT NULL OR idle_expires_at < ? OR absolute_expires_at < ?;', [
      nowIso,
      nowIso,
    ])['changes']);

    sessionsDeleted += Number(records.run('DELETE FROM access_links WHERE used_at IS NOT NULL OR expires_at < ?;', [nowIso])['changes']);

    sessionsDeleted += Number(records.run('DELETE FROM totp_enrollments WHERE expires_at < ?;', [nowIso])['changes']);

    sessionsDeleted += Number(records.run('DELETE FROM second_factor_challenges WHERE expires_at < ?;', [nowIso])['changes']);

    sessionsDeleted += Number(records.run('DELETE FROM webauthn_ceremonies WHERE expires_at < ?;', [nowIso])['changes']);

    const summary: Lib_Privacy_RunEvidenceCleanup_Summary = {
      locationsDeleted,
      photosDeleted,
      refusedDeleted,
      sessionsDeleted,
      skippedByHold,
      skippedByReview,
      viewsDeleted,
    };
    const summaryText: Lib_Privacy_RunEvidenceCleanup_SummaryText = `Deleted ${String(photosDeleted)} photos, ${String(locationsDeleted)} locations, ${String(refusedDeleted)} refused punches, ${String(viewsDeleted)} view logs, and ${String(sessionsDeleted)} expired sessions (${String(skippedByHold)} skipped under legal hold).`;

    appendHistory(records, {
      action: 'evidence_cleanup',
      actorId: effectiveActor['actorId'],
      actorLabel: effectiveActor['actorLabel'],
      actorType: effectiveActor['actorType'],
      entityId: localDate,
      entityType: 'system',
      metadataJson: JSON.stringify(summary),
      occurredAt: nowIso,
      summary: summaryText,
    });

    records.run(
      'INSERT OR REPLACE INTO system_runs (job_key, last_run_at, last_local_date, status, summary, details_json) VALUES (?, ?, ?, ?, ?, ?);',
      [
        'cleanup',
        nowIso,
        localDate,
        'ok',
        summaryText,
        JSON.stringify(summary),
      ],
    );

    return;
  });

  if (evidence !== undefined && Boolean(evidenceModified) === true) {
    evidence.walCheckpointTruncate();

    evidence.vacuum();
  }

  return {
    locationsDeleted,
    photosDeleted,
    refusedDeleted,
    sessionsDeleted,
    skippedByHold,
    skippedByReview,
    viewsDeleted,
  };
}

/**
 * Lib - Privacy - Build Zip Buffer.
 *
 * Encodes files into a standard store-mode ZIP archive using Node's built-in
 * CRC32 without external runtime dependencies.
 *
 * @param {Lib_Privacy_BuildZipBuffer_Entries} entries - Entries.
 *
 * @returns {Lib_Privacy_BuildZipBuffer_Returns}
 *
 * @since 1.0.0
 */
function buildZipBuffer(entries: Lib_Privacy_BuildZipBuffer_Entries): Lib_Privacy_BuildZipBuffer_Returns {
  const localParts: Lib_Privacy_BuildZipBuffer_LocalParts = [];
  const centralParts: Lib_Privacy_BuildZipBuffer_CentralParts = [];
  let offset: Lib_Privacy_BuildZipBuffer_Offset = 0;

  for (const entry of entries) {
    const nameBuffer: Lib_Privacy_BuildZipBuffer_NameBuffer = Buffer.from(entry['name'], 'utf8');
    const checksum: Lib_Privacy_BuildZipBuffer_Checksum = computeCrc32(entry['data']);
    const localHeader: Lib_Privacy_BuildZipBuffer_LocalHeader = Buffer.alloc(30);

    localHeader.writeUInt32LE(67324752, 0);

    localHeader.writeUInt16LE(20, 4);

    localHeader.writeUInt16LE(0, 6);

    localHeader.writeUInt16LE(0, 8);

    localHeader.writeUInt16LE(0, 10);

    localHeader.writeUInt16LE(0, 12);

    localHeader.writeUInt32LE(checksum, 14);

    localHeader.writeUInt32LE(entry['data'].length, 18);

    localHeader.writeUInt32LE(entry['data'].length, 22);

    localHeader.writeUInt16LE(nameBuffer.length, 26);

    localHeader.writeUInt16LE(0, 28);

    const centralHeader: Lib_Privacy_BuildZipBuffer_CentralHeader = Buffer.alloc(46);

    centralHeader.writeUInt32LE(33639248, 0);

    centralHeader.writeUInt16LE(20, 4);

    centralHeader.writeUInt16LE(20, 6);

    centralHeader.writeUInt16LE(0, 8);

    centralHeader.writeUInt16LE(0, 10);

    centralHeader.writeUInt16LE(0, 12);

    centralHeader.writeUInt16LE(0, 14);

    centralHeader.writeUInt32LE(checksum, 16);

    centralHeader.writeUInt32LE(entry['data'].length, 20);

    centralHeader.writeUInt32LE(entry['data'].length, 24);

    centralHeader.writeUInt16LE(nameBuffer.length, 28);

    centralHeader.writeUInt16LE(0, 30);

    centralHeader.writeUInt16LE(0, 32);

    centralHeader.writeUInt16LE(0, 34);

    centralHeader.writeUInt16LE(0, 36);

    centralHeader.writeUInt32LE(0, 38);

    centralHeader.writeUInt32LE(offset, 42);

    localParts.push(localHeader, nameBuffer, entry['data']);

    centralParts.push(centralHeader, nameBuffer);

    offset += localHeader.length + nameBuffer.length + entry['data'].length;
  }

  const centralSize: Lib_Privacy_BuildZipBuffer_CentralSize = centralParts.reduce((total, part) => total + part.length, 0);
  const endRecord: Lib_Privacy_BuildZipBuffer_EndRecord = Buffer.alloc(22);

  endRecord.writeUInt32LE(101010256, 0);

  endRecord.writeUInt16LE(0, 4);

  endRecord.writeUInt16LE(0, 6);

  endRecord.writeUInt16LE(entries.length, 8);

  endRecord.writeUInt16LE(entries.length, 10);

  endRecord.writeUInt32LE(centralSize, 12);

  endRecord.writeUInt32LE(offset, 16);

  endRecord.writeUInt16LE(0, 20);

  return Buffer.concat([
    ...localParts,
    ...centralParts,
    endRecord,
  ]);
}

/**
 * Lib - Privacy - Compute Crc32.
 *
 * Computes the standard IEEE 802.3 CRC-32 checksum in pure arithmetic without
 * bitwise operators or Node 22.2+ only builtins so ZIP exports pass everywhere.
 *
 * @param {Lib_Privacy_ComputeCrc32_Data} data - Data.
 *
 * @returns {Lib_Privacy_ComputeCrc32_Returns}
 *
 * @since 1.0.0
 */
function computeCrc32(data: Lib_Privacy_ComputeCrc32_Data): Lib_Privacy_ComputeCrc32_Returns {
  let crc: Lib_Privacy_ComputeCrc32_Crc = 4294967295;

  for (let index = 0; index < data.length; index += 1) {
    const byte: Lib_Privacy_ComputeCrc32_Byte = data[index] ?? 0;

    for (let bit = 0; bit < 8; bit += 1) {
      const dataBit: Lib_Privacy_ComputeCrc32_Bit = Math.floor(byte / (2 ** bit)) % 2;
      const crcLowBit: Lib_Privacy_ComputeCrc32_LowBit = crc % 2;

      crc = Math.floor(crc / 2);

      if (dataBit !== crcLowBit) {
        // Pure-arithmetic XOR with reflected IEEE 802.3 polynomial 0xEDB88320.
        let poly: Lib_Privacy_ComputeCrc32_Crc = 3988292384;
        let result: Lib_Privacy_ComputeCrc32_Crc = 0;
        let factor: Lib_Privacy_ComputeCrc32_Crc = 1;
        let left: Lib_Privacy_ComputeCrc32_Crc = crc;

        for (let pos = 0; pos < 32; pos += 1) {
          if ((left % 2) !== (poly % 2)) {
            result += factor;
          }

          left = Math.floor(left / 2);
          poly = Math.floor(poly / 2);
          factor *= 2;
        }

        crc = result;
      }
    }
  }

  return 4294967295 - crc;
}

/**
 * Lib - Privacy - Format Local Date.
 *
 * Formats a Date into YYYY-MM-DD in the company time zone so cleanup dates
 * and deletion reply notices match local calendar days.
 *
 * @param {Lib_Privacy_FormatLocalDate_Instant}  instant  - Instant.
 * @param {Lib_Privacy_FormatLocalDate_TimeZone} timeZone - Time zone.
 *
 * @returns {Lib_Privacy_FormatLocalDate_Returns}
 *
 * @since 1.0.0
 */
function formatLocalDate(instant: Lib_Privacy_FormatLocalDate_Instant, timeZone: Lib_Privacy_FormatLocalDate_TimeZone): Lib_Privacy_FormatLocalDate_Returns {
  const parts: Lib_Privacy_FormatLocalDate_Parts = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: '2-digit',
    timeZone,
    year: 'numeric',
  }).formatToParts(instant);
  const yearPart: Lib_Privacy_FormatLocalDate_Part = parts.find((part) => part['type'] === 'year');
  const monthPart: Lib_Privacy_FormatLocalDate_Part = parts.find((part) => part['type'] === 'month');
  const dayPart: Lib_Privacy_FormatLocalDate_Part = parts.find((part) => part['type'] === 'day');
  const year: Lib_Privacy_FormatLocalDate_Year = (yearPart !== undefined) ? yearPart['value'] : '1970';
  const month: Lib_Privacy_FormatLocalDate_Month = (monthPart !== undefined) ? monthPart['value'] : '01';
  const day: Lib_Privacy_FormatLocalDate_Day = (dayPart !== undefined) ? dayPart['value'] : '01';

  return `${year}-${month}-${day}`;
}

/**
 * Lib - Privacy - Read Open Review Punch Ids.
 *
 * Collects every punch identifier linked directly or through a time entry to
 * an open review item so cleanup applies extra review days accurately.
 *
 * @param {Lib_Privacy_ReadOpenReviewPunchIds_Records} records - Records.
 *
 * @returns {Lib_Privacy_ReadOpenReviewPunchIds_Returns}
 *
 * @since 1.0.0
 */
function readOpenReviewPunchIds(records: Lib_Privacy_ReadOpenReviewPunchIds_Records): Lib_Privacy_ReadOpenReviewPunchIds_Returns {
  const rows: Lib_Privacy_ReadOpenReviewPunchIds_Rows = records.all(
    [
      'SELECT ri.punch_id, te.start_punch_id, te.end_punch_id',
      'FROM review_items ri',
      'LEFT JOIN time_entries te ON te.id = ri.time_entry_id',
      'WHERE ri.state = \'open\';',
    ].join(' '),
    [],
  );
  const ids: Lib_Privacy_ReadOpenReviewPunchIds_Ids = new Set();

  for (const row of rows) {
    if (typeof row['punch_id'] === 'number') {
      ids.add(row['punch_id']);
    }

    if (typeof row['start_punch_id'] === 'number') {
      ids.add(row['start_punch_id']);
    }

    if (typeof row['end_punch_id'] === 'number') {
      ids.add(row['end_punch_id']);
    }
  }

  return ids;
}

/**
 * Lib - Privacy - Resolve Held Path.
 *
 * Builds the canonical preservation copy path for a legal hold identifier and
 * verifies it cannot escape the configured held directory.
 *
 * @param {Lib_Privacy_ResolveHeldPath_HeldDirectory} heldDirectory - Held directory.
 * @param {Lib_Privacy_ResolveHeldPath_HoldId}        holdId        - Hold id.
 *
 * @returns {Lib_Privacy_ResolveHeldPath_Returns}
 *
 * @since 1.0.0
 */
function resolveHeldPath(heldDirectory: Lib_Privacy_ResolveHeldPath_HeldDirectory, holdId: Lib_Privacy_ResolveHeldPath_HoldId): Lib_Privacy_ResolveHeldPath_Returns {
  if (Number.isInteger(holdId) === false || holdId <= 0) {
    throw new Error('Invalid legal hold identifier.');
  }

  const baseDir: Lib_Privacy_ResolveHeldPath_BaseDir = resolve(heldDirectory);
  const fileName: Lib_Privacy_ResolveHeldPath_FileName = `hold-${String(holdId)}.json`;
  const fullPath: Lib_Privacy_ResolveHeldPath_FullPath = resolve(join(baseDir, fileName));

  if (fullPath.startsWith(`${baseDir}${sep}`) === false) {
    throw new Error('Preservation copy path escaped the held directory.');
  }

  return fullPath;
}
