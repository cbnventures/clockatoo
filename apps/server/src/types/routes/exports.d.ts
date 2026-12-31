import type { Express } from 'express';
import type { z } from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_ExportDownloadResult,
  Shared_ExportFormat,
  Shared_ExportOverview,
  Shared_RequestContext,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Routes - Exports - Download Schema.
 *
 * @since 1.0.0
 */
export type Routes_Exports_DownloadSchema = z.ZodType<{
  format: Shared_ExportFormat;
  personId?: number | undefined;
  preset?: 'adp_run' | 'paychex_flex' | 'quickbooks_payroll' | undefined;
}>;

/**
 * Routes - Exports - Register Export Routes.
 *
 * @since 1.0.0
 */
export type Routes_Exports_RegisterExportRoutes_App = Express;

export type Routes_Exports_RegisterExportRoutes_Options = {
  clock: Shared_Clock;
  config: Shared_ServerSettings;
  records: Database | undefined;
};

export type Routes_Exports_RegisterExportRoutes_Returns = void;

export type Routes_Exports_RegisterExportRoutes_Records = Database | undefined;

export type Routes_Exports_RegisterExportRoutes_Context = Shared_RequestContext;

export type Routes_Exports_RegisterExportRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Exports_RegisterExportRoutes_Settings = Shared_AppSettings;

export type Routes_Exports_RegisterExportRoutes_Id = number | undefined;

export type Routes_Exports_RegisterExportRoutes_Overview = Shared_ExportOverview;

export type Routes_Exports_RegisterExportRoutes_Parsed = z.ZodSafeParseResult<z.infer<Routes_Exports_DownloadSchema>>;

export type Routes_Exports_RegisterExportRoutes_ActorLabel = string;

export type Routes_Exports_RegisterExportRoutes_Download = Shared_ExportDownloadResult;

export type Routes_Exports_RegisterExportRoutes_Message = string;

export type Routes_Exports_RegisterExportRoutes_Status = number;
