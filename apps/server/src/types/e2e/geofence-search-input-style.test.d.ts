import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Locator } from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

export type E2e_GeofenceSearchInputStyle_Directory = string;

export type E2e_GeofenceSearchInputStyle_Clock = Shared_Clock;

export type E2e_GeofenceSearchInputStyle_Database = Database;

export type E2e_GeofenceSearchInputStyle_MaybeServer = Server | undefined;

export type E2e_GeofenceSearchInputStyle_User = Shared_UserSummary;

export type E2e_GeofenceSearchInputStyle_Config = Shared_ServerSettings;

export type E2e_GeofenceSearchInputStyle_App = Express;

export type E2e_GeofenceSearchInputStyle_Address = AddressInfo;

export type E2e_GeofenceSearchInputStyle_String = string;

export type E2e_GeofenceSearchInputStyle_ComputedStyle = CSSStyleDeclaration;

export type E2e_GeofenceSearchInputStyle_Rect = DOMRect;

export type E2e_GeofenceSearchInputStyle_Metrics = {
  borderRadius: string;
  borderTopColor: string;
  height: number;
};

export type E2e_GeofenceSearchInputStyle_Number = number;

export type E2e_GeofenceSearchInputStyle_Locator = Locator;
