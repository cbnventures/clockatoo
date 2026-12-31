import type { Express } from 'express';
import type {
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_NoticeAcknowledgment,
  Shared_NoticeAcknowledgmentStatuses,
  Shared_NoticePreview,
  Shared_NoticeVersion,
  Shared_NoticeVersions,
  Shared_RequestContext,
  Shared_ServerSettings,
  Shared_SetupChecklist,
} from '../shared.d.ts';

/**
 * Routes - Notice - Acknowledge Input.
 *
 * @since 1.0.0
 */
export type Routes_Notice_AcknowledgeInput_Version = string;

export type Routes_Notice_AcknowledgeInput = {
  version: Routes_Notice_AcknowledgeInput_Version;
};

export type Routes_Notice_AcknowledgeSchema = ZodType<Routes_Notice_AcknowledgeInput>;

/**
 * Routes - Notice - Publish Input.
 *
 * @since 1.0.0
 */
export type Routes_Notice_PublishInput_TemplateMarkdown = string | null | undefined;

export type Routes_Notice_PublishInput = {
  templateMarkdown?: Routes_Notice_PublishInput_TemplateMarkdown;
};

export type Routes_Notice_PublishSchema = ZodType<Routes_Notice_PublishInput>;

/**
 * Routes - Notice - Register Notice Routes.
 *
 * @since 1.0.0
 */
export type Routes_Notice_RegisterNoticeRoutes_App = Express;

export type Routes_Notice_RegisterNoticeRoutes_Options_Clock = Shared_Clock;

export type Routes_Notice_RegisterNoticeRoutes_Options_Config = Shared_ServerSettings;

export type Routes_Notice_RegisterNoticeRoutes_Options_Evidence = Database | undefined;

export type Routes_Notice_RegisterNoticeRoutes_Options_Records = Database | undefined;

export type Routes_Notice_RegisterNoticeRoutes_Options = {
  clock: Routes_Notice_RegisterNoticeRoutes_Options_Clock;
  config: Routes_Notice_RegisterNoticeRoutes_Options_Config;
  evidence: Routes_Notice_RegisterNoticeRoutes_Options_Evidence;
  records: Routes_Notice_RegisterNoticeRoutes_Options_Records;
};

export type Routes_Notice_RegisterNoticeRoutes_Returns = void;

export type Routes_Notice_RegisterNoticeRoutes_Records = Database | undefined;

export type Routes_Notice_RegisterNoticeRoutes_Context = Shared_RequestContext;

export type Routes_Notice_RegisterNoticeRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Notice_RegisterNoticeRoutes_PersonId = number | undefined;

export type Routes_Notice_RegisterNoticeRoutes_DeviceId = number | undefined;

export type Routes_Notice_RegisterNoticeRoutes_Settings = Shared_AppSettings;

export type Routes_Notice_RegisterNoticeRoutes_Latest = Shared_NoticeVersion | null;

export type Routes_Notice_RegisterNoticeRoutes_Acknowledged = boolean;

export type Routes_Notice_RegisterNoticeRoutes_AckParsed = ZodSafeParseResult<Routes_Notice_AcknowledgeInput>;

export type Routes_Notice_RegisterNoticeRoutes_Ack = Shared_NoticeAcknowledgment;

export type Routes_Notice_RegisterNoticeRoutes_Instance = Shared_DatabaseRow | undefined;

export type Routes_Notice_RegisterNoticeRoutes_Preview = Shared_NoticePreview;

export type Routes_Notice_RegisterNoticeRoutes_Versions = Shared_NoticeVersions;

export type Routes_Notice_RegisterNoticeRoutes_Acknowledgments = Shared_NoticeAcknowledgmentStatuses;

export type Routes_Notice_RegisterNoticeRoutes_PublishParsed = ZodSafeParseResult<Routes_Notice_PublishInput>;

export type Routes_Notice_RegisterNoticeRoutes_ActorLabel = string;

export type Routes_Notice_RegisterNoticeRoutes_Published = Shared_NoticeVersion;

export type Routes_Notice_RegisterNoticeRoutes_SetupChecklist = Shared_SetupChecklist;

export type Routes_Notice_RegisterNoticeRoutes_Message = string;
