import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Locator } from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_PersonSummary,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

export type E2e_ReviewFilterAlignment_Address = AddressInfo;

export type E2e_ReviewFilterAlignment_App = Express;

export type E2e_ReviewFilterAlignment_Box = {
  bottom: number;
  height: number;
  left: number;
  right: number;
  top: number;
  width: number;
};

export type E2e_ReviewFilterAlignment_BoxPromise = Promise<E2e_ReviewFilterAlignment_Box>;

export type E2e_ReviewFilterAlignment_Clock = Shared_Clock;

export type E2e_ReviewFilterAlignment_Config = Shared_ServerSettings;

export type E2e_ReviewFilterAlignment_Database = Database;

export type E2e_ReviewFilterAlignment_Directory = string;

export type E2e_ReviewFilterAlignment_Locator = Locator;

export type E2e_ReviewFilterAlignment_MaybeServer = Server | undefined;

export type E2e_ReviewFilterAlignment_Overflow = {
  innerWidth: number;
  scrollWidth: number;
};

export type E2e_ReviewFilterAlignment_Person = Shared_PersonSummary;

export type E2e_ReviewFilterAlignment_Rect = DOMRect;

export type E2e_ReviewFilterAlignment_String = string;

export type E2e_ReviewFilterAlignment_User = Shared_UserSummary;

export type E2e_ReviewFilterAlignment_Viewport = {
  height: number;
  width: number;
};

export type E2e_ReviewFilterAlignment_Viewports = E2e_ReviewFilterAlignment_Viewport[];
