import type { Runner as Database } from '../../../lib/database.js';
import type { Shared_Clock } from '../../shared.d.ts';

/**
 * Tests - Lib - Privacy - Privacy Module.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Privacy_PrivacyModule_Directory = string;

export type Tests_Lib_Privacy_PrivacyModule_HeldDirectory = string;

export type Tests_Lib_Privacy_PrivacyModule_Databases = Database[];

export type Tests_Lib_Privacy_PrivacyModule_SetupFixture_Clock = Shared_Clock;

export type Tests_Lib_Privacy_PrivacyModule_SetupFixture_Records = Database;

export type Tests_Lib_Privacy_PrivacyModule_SetupFixture_Evidence = Database;

export type Tests_Lib_Privacy_PrivacyModule_SetupFixture_AdminId = number;

export type Tests_Lib_Privacy_PrivacyModule_SetupFixture_EmployeeId = number;

export type Tests_Lib_Privacy_PrivacyModule_SetupFixture_Returns = {
  adminId: Tests_Lib_Privacy_PrivacyModule_SetupFixture_AdminId;
  employeeId: Tests_Lib_Privacy_PrivacyModule_SetupFixture_EmployeeId;
  evidence: Tests_Lib_Privacy_PrivacyModule_SetupFixture_Evidence;
  records: Tests_Lib_Privacy_PrivacyModule_SetupFixture_Records;
};

export type Tests_Lib_Privacy_PrivacyModule_SetupFixture = (clock: Tests_Lib_Privacy_PrivacyModule_SetupFixture_Clock) => Tests_Lib_Privacy_PrivacyModule_SetupFixture_Returns;

/**
 * Tests - Lib - Privacy - Privacy Module - Blocks Immediate Deletion Under Legal Hold And Returns Reply Dates Once Lifted.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Clock = Shared_Clock;

export type Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Fixture = Tests_Lib_Privacy_PrivacyModule_SetupFixture_Returns;

export type Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Hold = {
  id: number;
  preservationExists: boolean;
  preservationFileName: string;
};

export type Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Result = {
  deletedLocations: number;
  deletedOn: string;
  deletedPhotos: number;
  recordsKeptUntil: string | null;
  replyMessage: string;
};

export type Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_Remaining = Record<string, unknown> | undefined;

export type Tests_Lib_Privacy_PrivacyModule_BlocksImmediateDeletionUnderLegalHoldAndReturnsReplyDatesOnceLifted_PunchCount = Record<string, unknown> | undefined;

/**
 * Tests - Lib - Privacy - Privacy Module - Cleans Up Expired Evidence While Respecting Capture Period Open Reviews And Legal Holds.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Clock = Shared_Clock;

export type Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Fixture = Tests_Lib_Privacy_PrivacyModule_SetupFixture_Returns;

export type Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_LaterClock = Shared_Clock;

export type Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Preview = {
  locationsToDelete: number;
  photosToDelete: number;
  refusedToDelete: number;
  skippedByHold: number;
  viewsToDelete: number;
};

export type Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Summary = {
  locationsDeleted: number;
  photosDeleted: number;
  refusedDeleted: number;
  sessionsDeleted: number;
  skippedByHold: number;
  skippedByReview: number;
  viewsDeleted: number;
};

export type Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_Remaining = Record<string, unknown>[];

export type Tests_Lib_Privacy_PrivacyModule_CleansUpExpiredEvidenceWhileRespectingCapturePeriodOpenReviewsAndLegalHolds_HistoryRow = Record<string, unknown> | undefined;

/**
 * Tests - Lib - Privacy - Privacy Module - Exports One Person Evidence As Zip Archive With Logged Reason.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_Clock = Shared_Clock;

export type Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_Fixture = Tests_Lib_Privacy_PrivacyModule_SetupFixture_Returns;

export type Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_Exported = {
  buffer: Buffer;
  contentType: string;
  fileName: string;
  locationCount: number;
  photoCount: number;
};

export type Tests_Lib_Privacy_PrivacyModule_ExportsOnePersonEvidenceAsZipArchiveWithLoggedReason_HistoryRow = Record<string, unknown> | undefined;

/**
 * Tests - Lib - Privacy - Privacy Module - Handles Validation Errors Open Review Extra Days And Refused View Cleanup.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Clock = Shared_Clock;

export type Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Fixture = Tests_Lib_Privacy_PrivacyModule_SetupFixture_Returns;

export type Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_LaterClock = Shared_Clock;

export type Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Summary = {
  locationsDeleted: number;
  photosDeleted: number;
  refusedDeleted: number;
  sessionsDeleted: number;
  skippedByHold: number;
  skippedByReview: number;
  viewsDeleted: number;
};

export type Tests_Lib_Privacy_PrivacyModule_HandlesValidationErrorsOpenReviewExtraDaysAndRefusedViewCleanup_Result = {
  deletedLocations: number;
  deletedOn: string;
  deletedPhotos: number;
  recordsKeptUntil: string | null;
  replyMessage: string;
};
