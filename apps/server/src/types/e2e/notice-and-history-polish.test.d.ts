import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Locator } from '@playwright/test';

import type { createApp } from '../../app.js';
import type { loadConfig } from '../../config.js';
import type { Runner as Database } from '../../lib/database.js';
import type { Shared_Clock } from '../shared.d.ts';

/**
 * E2e - Notice And History Polish.
 *
 * @since 1.0.0
 */
export type E2e_NoticeAndHistoryPolish_Address = AddressInfo | string | null;

export type E2e_NoticeAndHistoryPolish_App = ReturnType<typeof createApp>;

export type E2e_NoticeAndHistoryPolish_Bool = boolean;

export type E2e_NoticeAndHistoryPolish_Box = {
  height: number;
  width: number;
  x: number;
  y: number;
} | null;

export type E2e_NoticeAndHistoryPolish_Clock = Shared_Clock;

export type E2e_NoticeAndHistoryPolish_Config = ReturnType<typeof loadConfig>;

export type E2e_NoticeAndHistoryPolish_Database = Database;

export type E2e_NoticeAndHistoryPolish_Directory = string;

export type E2e_NoticeAndHistoryPolish_Locator = Locator;

export type E2e_NoticeAndHistoryPolish_MaybeServer = Server | undefined;

export type E2e_NoticeAndHistoryPolish_String = string;

export type E2e_NoticeAndHistoryPolish_VersionRow = {
  version: string;
};

export type E2e_NoticeAndHistoryPolish_User = {
  id: number;
};
