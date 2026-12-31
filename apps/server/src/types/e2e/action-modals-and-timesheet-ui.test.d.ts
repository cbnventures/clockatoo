import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Locator } from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_PersonSummary,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

/**
 * E2e - Action Modals And Timesheet UI.
 *
 * @since 1.0.0
 */
export type E2e_ActionModalsAndTimesheetUi_Directory = string;

export type E2e_ActionModalsAndTimesheetUi_Clock = Shared_FakeClock;

export type E2e_ActionModalsAndTimesheetUi_Database = Database;

export type E2e_ActionModalsAndTimesheetUi_MaybeServer = Server | undefined;

export type E2e_ActionModalsAndTimesheetUi_User = Shared_UserSummary;

export type E2e_ActionModalsAndTimesheetUi_Person = Shared_PersonSummary;

export type E2e_ActionModalsAndTimesheetUi_Config = Shared_ServerSettings;

export type E2e_ActionModalsAndTimesheetUi_App = Express;

export type E2e_ActionModalsAndTimesheetUi_Address = AddressInfo;

export type E2e_ActionModalsAndTimesheetUi_String = string;

export type E2e_ActionModalsAndTimesheetUi_Locator = Locator;

export type E2e_ActionModalsAndTimesheetUi_Period = number;
