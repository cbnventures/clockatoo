import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { Locator } from '@playwright/test';
import type { Express } from 'express';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_NoticeVersion,
  Shared_PersonSummary,
  Shared_ServerSettings,
  Shared_UserSummary,
} from '../shared.d.ts';

export type E2e_SidebarAndTemplateVars_Directory = string;

export type E2e_SidebarAndTemplateVars_Clock = Shared_Clock;

export type E2e_SidebarAndTemplateVars_Database = Database;

export type E2e_SidebarAndTemplateVars_MaybeServer = Server | undefined;

export type E2e_SidebarAndTemplateVars_User = Shared_UserSummary;

export type E2e_SidebarAndTemplateVars_Person = Shared_PersonSummary;

export type E2e_SidebarAndTemplateVars_NoticeVersion = Shared_NoticeVersion;

export type E2e_SidebarAndTemplateVars_LayoutCheck = {
  sidebarBottom: number;
  sidebarLeft: number;
  sidebarRight: number;
  sidebarTop: number;
  textareaBottom: number;
  textareaLeft: number;
  textareaRight: number;
  textareaTop: number;
};

export type E2e_SidebarAndTemplateVars_Config = Shared_ServerSettings;

export type E2e_SidebarAndTemplateVars_App = Express;

export type E2e_SidebarAndTemplateVars_Address = AddressInfo;

export type E2e_SidebarAndTemplateVars_String = string;

export type E2e_SidebarAndTemplateVars_Locator = Locator;

export type E2e_SidebarAndTemplateVars_MaybeElement = Element | null;

export type E2e_SidebarAndTemplateVars_Elements = Element[];

export type E2e_SidebarAndTemplateVars_Style = CSSStyleDeclaration;

export type E2e_SidebarAndTemplateVars_Rect = DOMRect;

export type E2e_SidebarAndTemplateVars_Bool = boolean;

export type E2e_SidebarAndTemplateVars_Number = number;

export type E2e_SidebarAndTemplateVars_SidebarStyle = {
  borderRightColor: string;
  borderRightStyle: string;
  borderRightWidth: string;
  mainBackground: string;
  sidebarBackground: string;
};

export type E2e_SidebarAndTemplateVars_BoxMetrics = {
  bottom: number;
  height: number;
  left: number;
  right: number;
  text: string;
  top: number;
};

export type E2e_SidebarAndTemplateVars_BoxList = E2e_SidebarAndTemplateVars_BoxMetrics[];

export type E2e_SidebarAndTemplateVars_GridCheck = {
  containerRight: number;
  items: E2e_SidebarAndTemplateVars_BoxList;
  overlapCount: number;
};

export type E2e_SidebarAndTemplateVars_MaybeBox = E2e_SidebarAndTemplateVars_BoxMetrics | undefined;
