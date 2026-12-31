import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type {
  APIResponse,
  Browser,
  CDPSession,
  Locator,
  Page,
} from '@playwright/test';

import type { createFakeClock } from '../../lib/clock.js';
import type { Runner as Database } from '../../lib/database.js';

/**
 * E2e - Setup Wizard.
 *
 * @since 1.0.0
 */
export type E2e_SetupWizard_Address = AddressInfo | string | null;

export type E2e_SetupWizard_ApiResponse = APIResponse;

export type E2e_SetupWizard_BaseUrl = string;

export type E2e_SetupWizard_Clock = ReturnType<typeof createFakeClock>;

export type E2e_SetupWizard_Database = Database;

export type E2e_SetupWizard_Directory = string;

export type E2e_SetupWizard_ExpectWizardToFit_Returns = Promise<void>;

export type E2e_SetupWizard_Page = Page;

export type E2e_SetupWizard_Server = Server | undefined;

export type E2e_SetupWizard_SetupCode = string;

export type E2e_SetupWizard_Step = string;

export type E2e_SetupWizard_ExerciseMapTouch = (browser: Browser, page: Page, baseUrl: string, browserName: string) => Promise<void>;

export type E2e_SetupWizard_TouchPoints = {
  id: number;
  x: number;
  y: number;
}[];

export type E2e_SetupWizard_MoveTouches = (x: number, y: number, midGesture: () => Promise<void>, twoFingers?: boolean) => Promise<void>;

export type E2e_SetupWizard_Cdp = CDPSession | null;

export type E2e_SetupWizard_Bounds = Awaited<ReturnType<Locator['boundingBox']>>;

export type E2e_SetupWizard_Hit = Element | null;

export type E2e_SetupWizard_Locator = Locator;

export type E2e_SetupWizard_Number = number;
