import type { Express } from 'express';
import type {
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_RequestContext,
  Shared_ServerSettings,
  Shared_UserRole,
  Shared_UserStatus,
  Shared_UserSummary,
} from '../shared.d.ts';

/**
 * Routes - Users.
 *
 * @since 1.0.0
 */
export type Routes_Users_CreateInput = {
  displayName: string;
  role: Shared_UserRole;
  username: string;
};

export type Routes_Users_CreateSchema = ZodType<Routes_Users_CreateInput>;

export type Routes_Users_UpdateInput = {
  displayName?: string | undefined;
  role?: Shared_UserRole | undefined;
  status?: Shared_UserStatus | undefined;
  username?: string | undefined;
};

export type Routes_Users_UpdateSchema = ZodType<Routes_Users_UpdateInput>;

export type Routes_Users_RegisterUsersRoutes_App = Express;

export type Routes_Users_RegisterUsersRoutes_Options = {
  clock: Shared_Clock;
  config: Shared_ServerSettings;
  records: Database | undefined;
};

export type Routes_Users_RegisterUsersRoutes_Returns = void;

export type Routes_Users_RegisterUsersRoutes_Records = Database | undefined;

export type Routes_Users_RegisterUsersRoutes_Context = Shared_RequestContext;

export type Routes_Users_RegisterUsersRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_Users_RegisterUsersRoutes_CreateParsed = ZodSafeParseResult<Routes_Users_CreateInput>;

export type Routes_Users_RegisterUsersRoutes_UpdateParsed = ZodSafeParseResult<Routes_Users_UpdateInput>;

export type Routes_Users_RegisterUsersRoutes_ActorContext = Shared_ActorContext;

export type Routes_Users_RegisterUsersRoutes_ActorLabel = string;

export type Routes_Users_RegisterUsersRoutes_User = Shared_UserSummary;

export type Routes_Users_RegisterUsersRoutes_UserId = number;

export type Routes_Users_RegisterUsersRoutes_Message = string;

export type Routes_Users_RegisterUsersRoutes_Link = {
  expiresAt: string;
  token: string;
};

export type Routes_Users_RegisterUsersRoutes_Url = string;
