import type { Server } from 'node:http';

import type {
  BrowserContext,
  Locator,
  Page,
} from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type { Lib_RotatingQr_Payload } from '../lib/rotating-qr.d.ts';
import type {
  Shared_ActorContext,
  Shared_FakeClock,
  Shared_PersonSummary,
  Shared_StaffSignInResult,
} from '../shared.d.ts';

/**
 * E2e - Rotating Qr.
 *
 * @since 1.0.0
 */
export type E2e_RotatingQr_Directory = string;

export type E2e_RotatingQr_Clock = Shared_FakeClock;

export type E2e_RotatingQr_Database = Database;

export type E2e_RotatingQr_Server = Server | undefined;

export type E2e_RotatingQr_ActiveServer = Server;

export type E2e_RotatingQr_App = Express;

export type E2e_RotatingQr_FirstAdmin = Shared_StaffSignInResult;

export type E2e_RotatingQr_ActorContext = Shared_ActorContext;

export type E2e_RotatingQr_Address = ReturnType<Server['address']>;

export type E2e_RotatingQr_BaseUrl = string;

export type E2e_RotatingQr_String = string;

export type E2e_RotatingQr_Person = Shared_PersonSummary;

export type E2e_RotatingQr_Locator = Locator;

export type E2e_RotatingQr_Context = BrowserContext;

export type E2e_RotatingQr_Page = Page;

export type E2e_RotatingQr_QrPayload = Lib_RotatingQr_Payload;
