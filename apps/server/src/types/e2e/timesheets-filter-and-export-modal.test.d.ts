import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type {
  Download,
  Locator,
} from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_PayPeriodSummaries,
  Shared_PayPeriodSummary,
  Shared_PersonSummary,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

export type E2e_TimesheetsFilterAndExportModal_Directory = string;

export type E2e_TimesheetsFilterAndExportModal_Clock = Shared_Clock;

export type E2e_TimesheetsFilterAndExportModal_Database = Database;

export type E2e_TimesheetsFilterAndExportModal_MaybeServer = Server | undefined;

export type E2e_TimesheetsFilterAndExportModal_User = Shared_UserSummary;

export type E2e_TimesheetsFilterAndExportModal_Person = Shared_PersonSummary;

export type E2e_TimesheetsFilterAndExportModal_Periods = Shared_PayPeriodSummaries;

export type E2e_TimesheetsFilterAndExportModal_Period = Shared_PayPeriodSummary | undefined;

export type E2e_TimesheetsFilterAndExportModal_Config = Shared_ServerSettings;

export type E2e_TimesheetsFilterAndExportModal_App = Express;

export type E2e_TimesheetsFilterAndExportModal_Address = AddressInfo;

export type E2e_TimesheetsFilterAndExportModal_String = string;

export type E2e_TimesheetsFilterAndExportModal_Bool = boolean;

export type E2e_TimesheetsFilterAndExportModal_Locator = Locator;

export type E2e_TimesheetsFilterAndExportModal_Download = Download;

export type E2e_TimesheetsFilterAndExportModal_DownloadPromise = Promise<Download>;
