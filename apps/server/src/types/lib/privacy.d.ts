import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
} from '../shared.d.ts';

/**
 * Lib - Privacy - Build Zip Buffer.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_BuildZipBuffer_Entry_Data = Buffer;

export type Lib_Privacy_BuildZipBuffer_Entry_Name = string;

export type Lib_Privacy_BuildZipBuffer_Entry = {
  data: Lib_Privacy_BuildZipBuffer_Entry_Data;
  name: Lib_Privacy_BuildZipBuffer_Entry_Name;
};

export type Lib_Privacy_BuildZipBuffer_Entries = Lib_Privacy_BuildZipBuffer_Entry[];

export type Lib_Privacy_BuildZipBuffer_Returns = Buffer;

export type Lib_Privacy_BuildZipBuffer_LocalParts = Buffer[];

export type Lib_Privacy_BuildZipBuffer_CentralParts = Buffer[];

export type Lib_Privacy_BuildZipBuffer_Offset = number;

export type Lib_Privacy_BuildZipBuffer_NameBuffer = Buffer;

export type Lib_Privacy_BuildZipBuffer_Checksum = number;

export type Lib_Privacy_BuildZipBuffer_LocalHeader = Buffer;

export type Lib_Privacy_BuildZipBuffer_CentralHeader = Buffer;

export type Lib_Privacy_BuildZipBuffer_CentralSize = number;

export type Lib_Privacy_BuildZipBuffer_EndRecord = Buffer;

/**
 * Lib - Privacy - Compute Crc32.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_ComputeCrc32_Data = Buffer;

export type Lib_Privacy_ComputeCrc32_Returns = number;

export type Lib_Privacy_ComputeCrc32_Crc = number;

export type Lib_Privacy_ComputeCrc32_Byte = number;

export type Lib_Privacy_ComputeCrc32_Bit = number;

export type Lib_Privacy_ComputeCrc32_LowBit = number;

/**
 * Lib - Privacy - Delete Person Evidence Now.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_DeletePersonEvidenceNow_Records = Database;

export type Lib_Privacy_DeletePersonEvidenceNow_Evidence = Database | undefined;

export type Lib_Privacy_DeletePersonEvidenceNow_PersonId = number;

export type Lib_Privacy_DeletePersonEvidenceNow_Context = {
  actorId: number;
  actorLabel: string;
  clock?: Shared_Clock;
};

export type Lib_Privacy_DeletePersonEvidenceNow_Returns = {
  deletedLocations: number;
  deletedOn: string;
  deletedPhotos: number;
  recordsKeptUntil: string | null;
  replyMessage: string;
};

export type Lib_Privacy_DeletePersonEvidenceNow_Clock = Shared_Clock;

export type Lib_Privacy_DeletePersonEvidenceNow_Now = Date;

export type Lib_Privacy_DeletePersonEvidenceNow_PersonRow = Shared_DatabaseRow | undefined;

export type Lib_Privacy_DeletePersonEvidenceNow_Settings = Shared_AppSettings;

export type Lib_Privacy_DeletePersonEvidenceNow_TimeZone = string;

export type Lib_Privacy_DeletePersonEvidenceNow_DeletedOn = string;

export type Lib_Privacy_DeletePersonEvidenceNow_KeptYear = number;

export type Lib_Privacy_DeletePersonEvidenceNow_RecordsKeptUntil = string | null;

export type Lib_Privacy_DeletePersonEvidenceNow_DeletedPhotos = number;

export type Lib_Privacy_DeletePersonEvidenceNow_DeletedLocations = number;

export type Lib_Privacy_DeletePersonEvidenceNow_Rows = Shared_DatabaseRows;

export type Lib_Privacy_DeletePersonEvidenceNow_RefusedRows = Shared_DatabaseRows;

export type Lib_Privacy_DeletePersonEvidenceNow_ReplyMessage = string;

/**
 * Lib - Privacy - Export Person Evidence Archive.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_ExportPersonEvidenceArchive_Records = Database;

export type Lib_Privacy_ExportPersonEvidenceArchive_Evidence = Database | undefined;

export type Lib_Privacy_ExportPersonEvidenceArchive_PersonId = number;

export type Lib_Privacy_ExportPersonEvidenceArchive_Reason = string;

export type Lib_Privacy_ExportPersonEvidenceArchive_Context = {
  actorId: number;
  actorLabel: string;
  clock?: Shared_Clock;
};

export type Lib_Privacy_ExportPersonEvidenceArchive_Returns = {
  buffer: Buffer;
  contentType: 'application/zip';
  fileName: string;
  locationCount: number;
  photoCount: number;
};

export type Lib_Privacy_ExportPersonEvidenceArchive_TrimmedReason = string;

export type Lib_Privacy_ExportPersonEvidenceArchive_Clock = Shared_Clock;

export type Lib_Privacy_ExportPersonEvidenceArchive_Now = Date;

export type Lib_Privacy_ExportPersonEvidenceArchive_PersonRow = Shared_DatabaseRow | undefined;

export type Lib_Privacy_ExportPersonEvidenceArchive_EvidenceRows = Shared_DatabaseRows;

export type Lib_Privacy_ExportPersonEvidenceArchive_ZipEntries = Lib_Privacy_BuildZipBuffer_Entries;

export type Lib_Privacy_ExportPersonEvidenceArchive_ManifestItems = Record<string, unknown>[];

export type Lib_Privacy_ExportPersonEvidenceArchive_PhotoCount = number;

export type Lib_Privacy_ExportPersonEvidenceArchive_LocationCount = number;

export type Lib_Privacy_ExportPersonEvidenceArchive_PunchId = number;

export type Lib_Privacy_ExportPersonEvidenceArchive_PhotoBuffer = Buffer;

export type Lib_Privacy_ExportPersonEvidenceArchive_PhotoFileName = string;

export type Lib_Privacy_ExportPersonEvidenceArchive_ManifestJson = string;

export type Lib_Privacy_ExportPersonEvidenceArchive_Buffer = Buffer;

export type Lib_Privacy_ExportPersonEvidenceArchive_DateStamp = string;

export type Lib_Privacy_ExportPersonEvidenceArchive_FileName = string;

/**
 * Lib - Privacy - Format Local Date.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_FormatLocalDate_Instant = Date;

export type Lib_Privacy_FormatLocalDate_TimeZone = string;

export type Lib_Privacy_FormatLocalDate_Returns = string;

export type Lib_Privacy_FormatLocalDate_Parts = Intl.DateTimeFormatPart[];

export type Lib_Privacy_FormatLocalDate_Part = Intl.DateTimeFormatPart | undefined;

export type Lib_Privacy_FormatLocalDate_Year = string;

export type Lib_Privacy_FormatLocalDate_Month = string;

export type Lib_Privacy_FormatLocalDate_Day = string;

/**
 * Lib - Privacy - Get Active Legal Hold Scope.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_GetActiveLegalHoldScope_Records = Database;

export type Lib_Privacy_GetActiveLegalHoldScope_Returns = {
  activeCount: number;
  heldPersonIds: Set<number>;
  holdEveryone: boolean;
};

export type Lib_Privacy_GetActiveLegalHoldScope_Rows = Shared_DatabaseRows;

export type Lib_Privacy_GetActiveLegalHoldScope_HeldPersonIds = Set<number>;

export type Lib_Privacy_GetActiveLegalHoldScope_HoldEveryone = boolean;

/**
 * Lib - Privacy - Has Active Legal Hold For Person.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_HasActiveLegalHoldForPerson_Records = Database;

export type Lib_Privacy_HasActiveLegalHoldForPerson_PersonId = number;

export type Lib_Privacy_HasActiveLegalHoldForPerson_Returns = boolean;

export type Lib_Privacy_HasActiveLegalHoldForPerson_Scope = Lib_Privacy_GetActiveLegalHoldScope_Returns;

/**
 * Lib - Privacy - Lift Legal Hold.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_LiftLegalHold_Records = Database;

export type Lib_Privacy_LiftLegalHold_HoldId = number;

export type Lib_Privacy_LiftLegalHold_LiftReason = string;

export type Lib_Privacy_LiftLegalHold_Context = {
  actorId: number;
  actorLabel: string;
  clock?: Shared_Clock;
  heldDirectory: string;
};

export type Lib_Privacy_LiftLegalHold_Returns = Lib_Privacy_ListLegalHolds_Hold;

export type Lib_Privacy_LiftLegalHold_TrimmedReason = string;

export type Lib_Privacy_LiftLegalHold_Clock = Shared_Clock;

export type Lib_Privacy_LiftLegalHold_NowIso = string;

export type Lib_Privacy_LiftLegalHold_Row = Shared_DatabaseRow | undefined;

export type Lib_Privacy_LiftLegalHold_PreservationPath = string;

export type Lib_Privacy_LiftLegalHold_Holds = Lib_Privacy_ListLegalHolds_Returns;

export type Lib_Privacy_LiftLegalHold_Updated = Lib_Privacy_ListLegalHolds_Hold | undefined;

/**
 * Lib - Privacy - List Legal Holds.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_ListLegalHolds_Records = Database;

export type Lib_Privacy_ListLegalHolds_HeldDirectory = string;

export type Lib_Privacy_ListLegalHolds_Hold = {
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

export type Lib_Privacy_ListLegalHolds_Returns = Lib_Privacy_ListLegalHolds_Hold[];

export type Lib_Privacy_ListLegalHolds_Rows = Shared_DatabaseRows;

export type Lib_Privacy_ListLegalHolds_Results = Lib_Privacy_ListLegalHolds_Returns;

export type Lib_Privacy_ListLegalHolds_Id = number;

export type Lib_Privacy_ListLegalHolds_FileName = string;

export type Lib_Privacy_ListLegalHolds_FilePath = string;

export type Lib_Privacy_ListLegalHolds_Exists = boolean;

export type Lib_Privacy_ListLegalHolds_SizeBytes = number;

export type Lib_Privacy_ListLegalHolds_Stats = {
  size: number;
};

/**
 * Lib - Privacy - Place Legal Hold.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_PlaceLegalHold_Records = Database;

export type Lib_Privacy_PlaceLegalHold_Evidence = Database | undefined;

export type Lib_Privacy_PlaceLegalHold_Input = {
  personId?: number | null | undefined;
  reason: string;
  scope: 'everyone' | 'person';
};

export type Lib_Privacy_PlaceLegalHold_Context = {
  actorId: number;
  actorLabel: string;
  clock?: Shared_Clock;
  heldDirectory: string;
};

export type Lib_Privacy_PlaceLegalHold_Returns = Lib_Privacy_ListLegalHolds_Hold;

export type Lib_Privacy_PlaceLegalHold_TrimmedReason = string;

export type Lib_Privacy_PlaceLegalHold_Clock = Shared_Clock;

export type Lib_Privacy_PlaceLegalHold_NowIso = string;

export type Lib_Privacy_PlaceLegalHold_PersonId = number | null;

export type Lib_Privacy_PlaceLegalHold_PersonRow = Shared_DatabaseRow | undefined;

export type Lib_Privacy_PlaceLegalHold_HoldId = number;

export type Lib_Privacy_PlaceLegalHold_Inserted = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Privacy_PlaceLegalHold_Id = number;

export type Lib_Privacy_PlaceLegalHold_SummaryText = string;

export type Lib_Privacy_PlaceLegalHold_PreservationPath = string;

export type Lib_Privacy_PlaceLegalHold_TempPath = string;

export type Lib_Privacy_PlaceLegalHold_PunchRows = Shared_DatabaseRows;

export type Lib_Privacy_PlaceLegalHold_PersonRefusedRows = Shared_DatabaseRows;

export type Lib_Privacy_PlaceLegalHold_PersonRefusedIds = Set<number>;

export type Lib_Privacy_PlaceLegalHold_RefusedRows = Shared_DatabaseRows;

export type Lib_Privacy_PlaceLegalHold_Payload = string;

export type Lib_Privacy_PlaceLegalHold_Holds = Lib_Privacy_ListLegalHolds_Returns;

export type Lib_Privacy_PlaceLegalHold_Created = Lib_Privacy_ListLegalHolds_Hold | undefined;

/**
 * Lib - Privacy - Preview Retention Deletion.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_PreviewRetentionDeletion_Records = Database;

export type Lib_Privacy_PreviewRetentionDeletion_Evidence = Database | undefined;

export type Lib_Privacy_PreviewRetentionDeletion_NextSettings = Shared_AppSettings;

export type Lib_Privacy_PreviewRetentionDeletion_Clock = Shared_Clock;

export type Lib_Privacy_PreviewRetentionDeletion_Returns = {
  locationsToDelete: number;
  photosToDelete: number;
  refusedToDelete: number;
  skippedByHold: number;
  viewsToDelete: number;
};

export type Lib_Privacy_PreviewRetentionDeletion_NowMs = number;

export type Lib_Privacy_PreviewRetentionDeletion_HoldScope = Lib_Privacy_GetActiveLegalHoldScope_Returns;

export type Lib_Privacy_PreviewRetentionDeletion_OpenReviewPunches = Set<number>;

export type Lib_Privacy_PreviewRetentionDeletion_PhotosToDelete = number;

export type Lib_Privacy_PreviewRetentionDeletion_LocationsToDelete = number;

export type Lib_Privacy_PreviewRetentionDeletion_RefusedToDelete = number;

export type Lib_Privacy_PreviewRetentionDeletion_ViewsToDelete = number;

export type Lib_Privacy_PreviewRetentionDeletion_SkippedByHold = number;

export type Lib_Privacy_PreviewRetentionDeletion_Rows = Shared_DatabaseRows;

export type Lib_Privacy_PreviewRetentionDeletion_PersonId = number;

export type Lib_Privacy_PreviewRetentionDeletion_PunchId = number;

export type Lib_Privacy_PreviewRetentionDeletion_AgeDays = number;

export type Lib_Privacy_PreviewRetentionDeletion_ExtraDays = number;

export type Lib_Privacy_PreviewRetentionDeletion_PhotoKeepDays = number;

export type Lib_Privacy_PreviewRetentionDeletion_LocationKeepDays = number;

export type Lib_Privacy_PreviewRetentionDeletion_RefusedRows = Shared_DatabaseRows;

export type Lib_Privacy_PreviewRetentionDeletion_NullablePersonId = number | null;

export type Lib_Privacy_PreviewRetentionDeletion_ViewRows = Shared_DatabaseRows;

/**
 * Lib - Privacy - Read Open Review Punch Ids.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_ReadOpenReviewPunchIds_Records = Database;

export type Lib_Privacy_ReadOpenReviewPunchIds_Returns = Set<number>;

export type Lib_Privacy_ReadOpenReviewPunchIds_Rows = Shared_DatabaseRows;

export type Lib_Privacy_ReadOpenReviewPunchIds_Ids = Set<number>;

/**
 * Lib - Privacy - Resolve Held Path.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_ResolveHeldPath_HeldDirectory = string;

export type Lib_Privacy_ResolveHeldPath_HoldId = number;

export type Lib_Privacy_ResolveHeldPath_Returns = string;

export type Lib_Privacy_ResolveHeldPath_BaseDir = string;

export type Lib_Privacy_ResolveHeldPath_FileName = string;

export type Lib_Privacy_ResolveHeldPath_FullPath = string;

/**
 * Lib - Privacy - Run Evidence Cleanup.
 *
 * @since 1.0.0
 */
export type Lib_Privacy_RunEvidenceCleanup_Records = Database;

export type Lib_Privacy_RunEvidenceCleanup_Evidence = Database | undefined;

export type Lib_Privacy_RunEvidenceCleanup_Clock = Shared_Clock;

export type Lib_Privacy_RunEvidenceCleanup_Actor = {
  actorId?: number;
  actorLabel: string;
  actorType: 'person' | 'system';
};

export type Lib_Privacy_RunEvidenceCleanup_Returns = {
  locationsDeleted: number;
  photosDeleted: number;
  refusedDeleted: number;
  sessionsDeleted: number;
  skippedByHold: number;
  skippedByReview: number;
  viewsDeleted: number;
};

export type Lib_Privacy_RunEvidenceCleanup_Now = Date;

export type Lib_Privacy_RunEvidenceCleanup_NowIso = string;

export type Lib_Privacy_RunEvidenceCleanup_NowMs = number;

export type Lib_Privacy_RunEvidenceCleanup_Settings = Shared_AppSettings;

export type Lib_Privacy_RunEvidenceCleanup_TimeZone = string;

export type Lib_Privacy_RunEvidenceCleanup_LocalDate = string;

export type Lib_Privacy_RunEvidenceCleanup_HoldScope = Lib_Privacy_GetActiveLegalHoldScope_Returns;

export type Lib_Privacy_RunEvidenceCleanup_OpenReviewPunches = Set<number>;

export type Lib_Privacy_RunEvidenceCleanup_PhotosDeleted = number;

export type Lib_Privacy_RunEvidenceCleanup_LocationsDeleted = number;

export type Lib_Privacy_RunEvidenceCleanup_RefusedDeleted = number;

export type Lib_Privacy_RunEvidenceCleanup_ViewsDeleted = number;

export type Lib_Privacy_RunEvidenceCleanup_SessionsDeleted = number;

export type Lib_Privacy_RunEvidenceCleanup_SkippedByHold = number;

export type Lib_Privacy_RunEvidenceCleanup_SkippedByReview = number;

export type Lib_Privacy_RunEvidenceCleanup_EvidenceModified = boolean;

export type Lib_Privacy_RunEvidenceCleanup_DeletedPhotoEntry = {
  appliedDays: number;
  punchId: number;
};

export type Lib_Privacy_RunEvidenceCleanup_DeletedPhotoEntries = Lib_Privacy_RunEvidenceCleanup_DeletedPhotoEntry[];

export type Lib_Privacy_RunEvidenceCleanup_EffectiveActor = Lib_Privacy_RunEvidenceCleanup_Actor;

export type Lib_Privacy_RunEvidenceCleanup_Rows = Shared_DatabaseRows;

export type Lib_Privacy_RunEvidenceCleanup_PersonId = number;

export type Lib_Privacy_RunEvidenceCleanup_PunchId = number;

export type Lib_Privacy_RunEvidenceCleanup_AgeDays = number;

export type Lib_Privacy_RunEvidenceCleanup_HasOpenReview = boolean;

export type Lib_Privacy_RunEvidenceCleanup_BasePhotoDays = number;

export type Lib_Privacy_RunEvidenceCleanup_BaseLocationDays = number;

export type Lib_Privacy_RunEvidenceCleanup_ExtraDays = number;

export type Lib_Privacy_RunEvidenceCleanup_HasPhoto = boolean;

export type Lib_Privacy_RunEvidenceCleanup_HasLocation = boolean;

export type Lib_Privacy_RunEvidenceCleanup_RemovePhoto = boolean;

export type Lib_Privacy_RunEvidenceCleanup_RemoveLocation = boolean;

export type Lib_Privacy_RunEvidenceCleanup_RefusedRows = Shared_DatabaseRows;

export type Lib_Privacy_RunEvidenceCleanup_NullablePersonId = number | null;

export type Lib_Privacy_RunEvidenceCleanup_RefusedId = number;

export type Lib_Privacy_RunEvidenceCleanup_RefusedEvidenceRows = Shared_DatabaseRows;

export type Lib_Privacy_RunEvidenceCleanup_PunchRow = Shared_DatabaseRow | undefined;

export type Lib_Privacy_RunEvidenceCleanup_KeepDays = number;

export type Lib_Privacy_RunEvidenceCleanup_ViewRows = Shared_DatabaseRows;

export type Lib_Privacy_RunEvidenceCleanup_SummaryText = string;

export type Lib_Privacy_RunEvidenceCleanup_Summary = Lib_Privacy_RunEvidenceCleanup_Returns;
