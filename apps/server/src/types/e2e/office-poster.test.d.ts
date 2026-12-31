import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type {
  Cookie,
  Page,
} from '@playwright/test';

import type { loadConfig } from '../../config.js';
import type { createFakeClock } from '../../lib/clock.js';
import type { Runner as Database } from '../../lib/database.js';

/**
 * E2e - Office Poster.
 *
 * Verifies the printable poster through the real sign-in, Settings, and check-in flows.
 *
 * @since 1.0.0
 */
export type E2e_OfficePoster_Directory = string;

export type E2e_OfficePoster_Clock = ReturnType<typeof createFakeClock>;

export type E2e_OfficePoster_Records = Database | undefined;

export type E2e_OfficePoster_Evidence = Database | undefined;

export type E2e_OfficePoster_Server = Server | undefined;

export type E2e_OfficePoster_BaseUrl = string;

export type E2e_OfficePoster_SetupCode = string;

export type E2e_OfficePoster_Config = ReturnType<typeof loadConfig>;

export type E2e_OfficePoster_Address = AddressInfo | string | null;

export type E2e_OfficePoster_Page = Page;

export type E2e_OfficePoster_PosterPopup = Promise<Page>;

export type E2e_OfficePoster_Cookie = Cookie | undefined;
