import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

export type E2e_SettingsNoSubnav_Directory = string;

export type E2e_SettingsNoSubnav_Clock = Shared_Clock;

export type E2e_SettingsNoSubnav_Database = Database;

export type E2e_SettingsNoSubnav_MaybeServer = Server | undefined;

export type E2e_SettingsNoSubnav_User = Shared_UserSummary;

export type E2e_SettingsNoSubnav_Config = Shared_ServerSettings;

export type E2e_SettingsNoSubnav_App = Express;

export type E2e_SettingsNoSubnav_Address = AddressInfo;

export type E2e_SettingsNoSubnav_String = string;

export type E2e_SettingsNoSubnavTest_PublicUrlInput = import('playwright-core').Locator;

export type E2e_SettingsNoSubnavTest_Field = {
  x: number;
  y: number;
  width: number;
  height: number;
} | null;

export type E2e_SettingsNoSubnavTest_RecordedAt = '2026-12-28T18:00:00.000Z';

export type E2e_SettingsNoSubnavTest_Flag = {
  breakDecision: null;
  decisionNote: null;
  id: number;
  kind: string;
  personDisplayName: string;
  personId: number;
  punch: {
    hasPhoto: boolean;
    id: number;
    kind: string;
    location: {
      accuracyM: number;
      distanceM: number;
      hasCoordinates: boolean;
      latitude: number;
      locationResult: string;
      longitude: number;
      officeLatitude: number;
      officeLongitude: number;
      officeName: string;
      officeRadiusM: number;
    };
    recordedAt: string;
  };
  raisedAt: string;
  state: string;
  timeEntry: {
    id: number;
    startAt: string;
    status: string;
    type: string;
    workDate: string;
  };
};

export type E2e_SettingsNoSubnavTest_Request = {
  id: number;
  kind: string;
  personDisplayName: string;
  punch: null;
  requestDate: string;
  requestEndAt: null;
  requestNote: string;
  requestSiteName: null;
  requestStartAt: null;
  requestType: string;
  timeEntry: null;
  breakDecision: null;
  decisionNote: null;
  personId: number;
  raisedAt: string;
  state: string;
};
