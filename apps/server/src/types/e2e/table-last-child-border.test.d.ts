import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_PersonSummary,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

export type E2e_TableLastChildBorder_Directory = string;

export type E2e_TableLastChildBorder_Clock = Shared_Clock;

export type E2e_TableLastChildBorder_Database = Database;

export type E2e_TableLastChildBorder_MaybeServer = Server | undefined;

export type E2e_TableLastChildBorder_User = Shared_UserSummary;

export type E2e_TableLastChildBorder_Person = Shared_PersonSummary;

export type E2e_TableLastChildBorder_Config = Shared_ServerSettings;

export type E2e_TableLastChildBorder_App = Express;

export type E2e_TableLastChildBorder_Address = AddressInfo;

export type E2e_TableLastChildBorder_String = string;

export type E2e_TableLastChildBorder_StyleCheck = {
  borderBottomStyle: string;
  borderBottomWidth: string;
};

export type E2e_TableLastChildBorder_ComputedStyle = CSSStyleDeclaration;
