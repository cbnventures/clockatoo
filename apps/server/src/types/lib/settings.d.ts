import type { z } from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_SetupChecklist,
} from '../shared.d.ts';

/**
 * Lib - Settings - Default App Settings.
 *
 * @since 1.0.0
 */
export type Lib_Settings_DefaultAppSettings = Shared_AppSettings;

/**
 * Lib - Settings - Format Friendly Time Zone.
 *
 * @since 1.0.0
 */
export type Lib_Settings_FormatFriendlyTimeZone_TimeZone = string;

export type Lib_Settings_FormatFriendlyTimeZone_Instant = Date;

export type Lib_Settings_FormatFriendlyTimeZone_Returns = string;

export type Lib_Settings_FormatFriendlyTimeZone_LongParts = Intl.DateTimeFormatPart[];

export type Lib_Settings_FormatFriendlyTimeZone_ShortParts = Intl.DateTimeFormatPart[];

export type Lib_Settings_FormatFriendlyTimeZone_LongPart = Intl.DateTimeFormatPart | undefined;

export type Lib_Settings_FormatFriendlyTimeZone_ShortPart = Intl.DateTimeFormatPart | undefined;

export type Lib_Settings_FormatFriendlyTimeZone_LongName = string | undefined;

export type Lib_Settings_FormatFriendlyTimeZone_ShortName = string | undefined;

/**
 * Lib - Settings - Get All Settings.
 *
 * @since 1.0.0
 */
export type Lib_Settings_GetAllSettings_Database = Database;

export type Lib_Settings_GetAllSettings_Returns = Shared_AppSettings;

export type Lib_Settings_GetAllSettings_Rows = Shared_DatabaseRows;

export type Lib_Settings_GetAllSettings_Stored = Record<string, unknown>;

export type Lib_Settings_GetAllSettings_Key = string;

/**
 * Lib - Settings - Get Setup Checklist.
 *
 * @since 1.0.0
 */
export type Lib_Settings_GetSetupChecklist_Database = Database;

export type Lib_Settings_GetSetupChecklist_Returns = Shared_SetupChecklist;

export type Lib_Settings_GetSetupChecklist_Settings = Shared_AppSettings;

export type Lib_Settings_GetSetupChecklist_CompanyAndTimeZone = boolean;

export type Lib_Settings_GetSetupChecklist_PayPeriod = boolean;

export type Lib_Settings_GetSetupChecklist_NetworkRow = Shared_DatabaseRow | undefined;

export type Lib_Settings_GetSetupChecklist_OfficeNetwork = boolean;

export type Lib_Settings_GetSetupChecklist_LocationRow = Shared_DatabaseRow | undefined;

export type Lib_Settings_GetSetupChecklist_OfficeLocation = boolean;

export type Lib_Settings_GetSetupChecklist_NoticeRow = Shared_DatabaseRow | undefined;

export type Lib_Settings_GetSetupChecklist_StaffNotice = boolean;

/**
 * Lib - Settings - Initialize Settings.
 *
 * @since 1.0.0
 */
export type Lib_Settings_InitializeSettings_Database = Database;

export type Lib_Settings_InitializeSettings_Options_SeedFile = string | undefined;

export type Lib_Settings_InitializeSettings_Options_DevelopmentDefaults = boolean | undefined;

export type Lib_Settings_InitializeSettings_Options = {
  developmentDefaults?: Lib_Settings_InitializeSettings_Options_DevelopmentDefaults;
  seedFile?: Lib_Settings_InitializeSettings_Options_SeedFile;
};

export type Lib_Settings_InitializeSettings_Returns = void;

export type Lib_Settings_InitializeSettings_SeedValues = Record<string, unknown>;

export type Lib_Settings_InitializeSettings_RawSeed = string;

export type Lib_Settings_InitializeSettings_ParsedSeed = unknown;

export type Lib_Settings_InitializeSettings_ValidatedSeed = {
  [Key in keyof Shared_AppSettings]?: Shared_AppSettings[Key] | undefined;
};

export type Lib_Settings_InitializeSettings_ExistingRows = Shared_DatabaseRows;

export type Lib_Settings_InitializeSettings_ExistingKeys = Set<string>;

export type Lib_Settings_InitializeSettings_PrivacyContactRow = Shared_DatabaseRow | undefined;

export type Lib_Settings_InitializeSettings_Value = unknown;

export type Lib_Settings_InitializeSettings_OfficeCountRow = Shared_DatabaseRow | undefined;

export type Lib_Settings_InitializeSettings_OfficeResult = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

/**
 * Lib - Settings - Is Iso Date.
 *
 * @since 1.0.0
 */
export type Lib_Settings_IsIsoDate_Value = string;

export type Lib_Settings_IsIsoDate_Returns = boolean;

export type Lib_Settings_IsIsoDate_Parts = string[];

export type Lib_Settings_IsIsoDate_Year = number;

export type Lib_Settings_IsIsoDate_Month = number;

export type Lib_Settings_IsIsoDate_Day = number;

export type Lib_Settings_IsIsoDate_Check = Date;

/**
 * Lib - Settings - Is Valid Time Zone.
 *
 * @since 1.0.0
 */
export type Lib_Settings_IsValidTimeZone_Value = string;

export type Lib_Settings_IsValidTimeZone_Returns = boolean;

/**
 * Lib - Settings - Notice Affecting Keys.
 *
 * @since 1.0.0
 */
export type Lib_Settings_NoticeAffectingKey = keyof Shared_AppSettings;

export type Lib_Settings_NoticeAffectingKeys = Lib_Settings_NoticeAffectingKey[];

/**
 * Lib - Settings - Setting Schemas.
 *
 * @since 1.0.0
 */
export type Lib_Settings_SettingSchemas = z.ZodObject<{ [Key in keyof Shared_AppSettings]: z.ZodType<Shared_AppSettings[Key]> }>;

/**
 * Lib - Settings - Update Settings.
 *
 * @since 1.0.0
 */
export type Lib_Settings_UpdateSettings_Database = Database;

export type Lib_Settings_UpdateSettings_Patch = {
  [Key in keyof Shared_AppSettings]?: Shared_AppSettings[Key] | undefined;
};

export type Lib_Settings_UpdateSettings_Context_ActorId = number;

export type Lib_Settings_UpdateSettings_Context_ActorLabel = string;

export type Lib_Settings_UpdateSettings_Context_Clock = Shared_Clock | undefined;

export type Lib_Settings_UpdateSettings_Context_OnNoticeSettingsChanged_NextSettings = Shared_AppSettings;

export type Lib_Settings_UpdateSettings_Context_OnNoticeSettingsChanged = (nextSettings: Lib_Settings_UpdateSettings_Context_OnNoticeSettingsChanged_NextSettings) => void;

export type Lib_Settings_UpdateSettings_Context = {
  actorId: Lib_Settings_UpdateSettings_Context_ActorId;
  actorLabel: Lib_Settings_UpdateSettings_Context_ActorLabel;
  clock?: Lib_Settings_UpdateSettings_Context_Clock;
  onNoticeSettingsChanged?: Lib_Settings_UpdateSettings_Context_OnNoticeSettingsChanged;
};

export type Lib_Settings_UpdateSettings_Returns = Shared_AppSettings;

export type Lib_Settings_UpdateSettings_Clock = Shared_Clock;

export type Lib_Settings_UpdateSettings_Current = Shared_AppSettings;

export type Lib_Settings_UpdateSettings_Merged = Shared_AppSettings;

export type Lib_Settings_UpdateSettings_CorrelationId = string;

export type Lib_Settings_UpdateSettings_OccurredAt = string;

export type Lib_Settings_UpdateSettings_ChangedKeys = string[];

export type Lib_Settings_UpdateSettings_PreviousJson = string;

export type Lib_Settings_UpdateSettings_NextJson = string;

export type Lib_Settings_UpdateSettings_NoticeAffected = boolean;

export type Lib_Settings_UpdateSettings_Bool = boolean;

export type Lib_Settings_UpdateSettings_CountRow = Shared_DatabaseRow | undefined;

export type Lib_Settings_UpdateSettings_TodayDate = string;

export type Lib_Settings_Origin = string | null;

export type Lib_Settings_GetPublicBaseUrl_Returns = string | undefined;

export type Lib_Settings_Database = import('../../lib/database.js').Runner | undefined;

export type Lib_Settings_Row = import('./database.js').Lib_Database_Runner_Get_Returns;

export type Lib_Settings_Result = import('zod').ZodSafeParseResult<string | null>;
