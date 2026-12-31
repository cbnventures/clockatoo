import type { Server } from 'node:http';

import type { Locator } from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_FakeClock,
  Shared_StaffSignInResult,
  Shared_UserSummary,
} from '../shared.d.ts';

/**
 * E2e - Users And People.
 *
 * @since 1.0.0
 */
export type E2e_UsersAndPeople_Directory = string;

export type E2e_UsersAndPeople_Clock = Shared_FakeClock;

export type E2e_UsersAndPeople_Database = Database;

export type E2e_UsersAndPeople_Server = Server | undefined;

export type E2e_UsersAndPeople_ActiveServer = Server;

export type E2e_UsersAndPeople_App = Express;

export type E2e_UsersAndPeople_FirstAdmin = Shared_StaffSignInResult;

export type E2e_UsersAndPeople_User = Shared_UserSummary;

export type E2e_UsersAndPeople_ActorContext = Shared_ActorContext;

export type E2e_UsersAndPeople_Address = ReturnType<Server['address']>;

export type E2e_UsersAndPeople_BaseUrl = string;

export type E2e_UsersAndPeople_String = string;

export type E2e_UsersAndPeople_Locator = Locator;

export type E2e_UsersAndPeople_Bool = boolean;
