import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Express } from 'express';

import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_Clock,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../../shared.d.ts';

export type Tests_Routes_Branding_App = Express;

export type Tests_Routes_Branding_Clock = Shared_Clock;

export type Tests_Routes_Branding_Config = Shared_ServerSettings;

export type Tests_Routes_Branding_Database = Database;

export type Tests_Routes_Branding_Directory = string;

export type Tests_Routes_Branding_Server = Server;

export type Tests_Routes_Branding_MaybeServer = Server | undefined;

export type Tests_Routes_Branding_Address = AddressInfo;

export type Tests_Routes_Branding_String = string;

export type Tests_Routes_Branding_Number = number;

export type Tests_Routes_Branding_User = Shared_UserSummary;

export type Tests_Routes_Branding_Response = Response;

export type Tests_Routes_Branding_Json = Record<string, unknown>;

export type Tests_Routes_Branding_CookieMap = Record<string, string>;

export type Tests_Routes_Branding_Buffer = Buffer;

export type Tests_Routes_Branding_ChainResult = {
  checkedCount: number;
  valid: boolean;
};
