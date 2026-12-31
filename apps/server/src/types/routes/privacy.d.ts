import type { Express } from 'express';
import type {
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Lib_Privacy_DeletePersonEvidenceNow_Returns,
  Lib_Privacy_ExportPersonEvidenceArchive_Returns,
  Lib_Privacy_GetActiveLegalHoldScope_Returns,
  Lib_Privacy_ListLegalHolds_Hold,
  Lib_Privacy_ListLegalHolds_Returns,
  Lib_Privacy_PreviewRetentionDeletion_Returns,
} from '../lib/privacy.d.ts';
import type {
  Shared_AppSettings,
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_RequestContext,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Routes - Privacy - Export Evidence Schema.
 *
 * @since 1.0.0
 */
export type Routes_Privacy_ExportEvidenceInput = {
  reason: string;
};

export type Routes_Privacy_ExportEvidenceSchema = ZodType<Routes_Privacy_ExportEvidenceInput>;

/**
 * Routes - Privacy - Lift Hold Schema.
 *
 * @since 1.0.0
 */
export type Routes_Privacy_LiftHoldInput = {
  reason: string;
};

export type Routes_Privacy_LiftHoldSchema = ZodType<Routes_Privacy_LiftHoldInput>;

/**
 * Routes - Privacy - Place Hold Schema.
 *
 * @since 1.0.0
 */
export type Routes_Privacy_PlaceHoldInput = {
  personId?: number | null | undefined;
  reason: string;
  scope: 'everyone' | 'person';
};

export type Routes_Privacy_PlaceHoldSchema = ZodType<Routes_Privacy_PlaceHoldInput>;

/**
 * Routes - Privacy - Retention Preview Schema.
 *
 * @since 1.0.0
 */
export type Routes_Privacy_RetentionPreviewInput = {
  location_retention_days?: number | undefined;
  photo_retention_days?: number | undefined;
  refused_log_retention_days?: number | undefined;
  review_extra_days?: number | undefined;
  view_log_retention_days?: number | undefined;
};

export type Routes_Privacy_RetentionPreviewSchema = ZodType<Routes_Privacy_RetentionPreviewInput>;

/**
 * Routes - Privacy - Classify Domain Error.
 *
 * @since 1.0.0
 */
export type Routes_Privacy_ClassifyDomainError_Error = unknown;

export type Routes_Privacy_ClassifyDomainError_Fallback = string;

export type Routes_Privacy_ClassifyDomainError_Returns = {
  message: string;
  status: number;
};

export type Routes_Privacy_ClassifyDomainError_RawMessage = string;

/**
 * Routes - Privacy - Register Privacy Routes.
 *
 * @since 1.0.0
 */
export type Routes_Privacy_RegisterPrivacyRoutes_App = Express;

export type Routes_Privacy_RegisterPrivacyRoutes_Options = {
  clock: Shared_Clock;
  config: Shared_ServerSettings;
  evidence: Database | undefined;
  records: Database | undefined;
};

export type Routes_Privacy_RegisterPrivacyRoutes_Returns = void;

export type Routes_Privacy_RegisterPrivacyRoutes_Records = Database | undefined;

export type Routes_Privacy_RegisterPrivacyRoutes_Context = Shared_RequestContext;

export type Routes_Privacy_RegisterPrivacyRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Privacy_RegisterPrivacyRoutes_Settings = Shared_AppSettings;

export type Routes_Privacy_RegisterPrivacyRoutes_HoldScope = Lib_Privacy_GetActiveLegalHoldScope_Returns;

export type Routes_Privacy_RegisterPrivacyRoutes_Holds = Lib_Privacy_ListLegalHolds_Returns;

export type Routes_Privacy_RegisterPrivacyRoutes_PreviewParsed = ZodSafeParseResult<Routes_Privacy_RetentionPreviewInput>;

export type Routes_Privacy_RegisterPrivacyRoutes_Preview = Lib_Privacy_PreviewRetentionDeletion_Returns;

export type Routes_Privacy_RegisterPrivacyRoutes_PlaceParsed = ZodSafeParseResult<Routes_Privacy_PlaceHoldInput>;

export type Routes_Privacy_RegisterPrivacyRoutes_LiftParsed = ZodSafeParseResult<Routes_Privacy_LiftHoldInput>;

export type Routes_Privacy_RegisterPrivacyRoutes_ExportParsed = ZodSafeParseResult<Routes_Privacy_ExportEvidenceInput>;

export type Routes_Privacy_RegisterPrivacyRoutes_Hold = Lib_Privacy_ListLegalHolds_Hold;

export type Routes_Privacy_RegisterPrivacyRoutes_HoldId = number | undefined;

export type Routes_Privacy_RegisterPrivacyRoutes_PersonId = number | undefined;

export type Routes_Privacy_RegisterPrivacyRoutes_ActorLabel = string;

export type Routes_Privacy_RegisterPrivacyRoutes_DeleteResult = Lib_Privacy_DeletePersonEvidenceNow_Returns;

export type Routes_Privacy_RegisterPrivacyRoutes_Archive = Lib_Privacy_ExportPersonEvidenceArchive_Returns;

export type Routes_Privacy_RegisterPrivacyRoutes_Classified = Routes_Privacy_ClassifyDomainError_Returns;
