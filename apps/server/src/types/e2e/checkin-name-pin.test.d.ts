import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Page } from '@playwright/test';

import type { createFakeClock } from '../../lib/clock.js';
import type { Runner as Database } from '../../lib/database.js';
import type { Shared_ActorContext } from '../shared.d.ts';

/**
 * E2e - Checkin Name Pin.
 *
 * @since 1.0.0
 */
export type E2e_CheckinNamePin_ActorContext = Shared_ActorContext;

export type E2e_CheckinNamePin_Address = AddressInfo | string | null;

export type E2e_CheckinNamePin_BaseUrl = string;

export type E2e_CheckinNamePin_Clock = ReturnType<typeof createFakeClock>;

export type E2e_CheckinNamePin_ComputedStyle = CSSStyleDeclaration;

export type E2e_CheckinNamePin_Database = Database;

export type E2e_CheckinNamePin_Directory = string;

export type E2e_CheckinNamePin_InputStyle = {
  fontSize: string;
  letterSpacing: string;
  paddingLeft: string;
  textAlign: string;
};

export type E2e_CheckinNamePin_Number = number;

export type E2e_CheckinNamePin_Page = Page;

export type E2e_CheckinNamePin_Person = {
  id: number;
};

export type E2e_CheckinNamePin_Server = Server | undefined;

export type E2e_CheckinNamePin_SetupCode = string;

export type E2e_CheckinNamePin_String = string;

export type E2e_CheckinNamePin_Viewport = {
  height: number;
  width: number;
};

export type E2e_CheckinNamePin_Viewports = E2e_CheckinNamePin_Viewport[];

export type E2e_CheckinNamePin_VoidAsync = Promise<void>;
