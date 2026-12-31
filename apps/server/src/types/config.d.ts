import type {
  Shared_BindAddress,
  Shared_ClientIpHeader,
  Shared_ServerPort,
  Shared_ServerSettings,
} from './shared.d.ts';

/**
 * Config - Allowed Bind Addresses.
 *
 * @since 1.0.0
 */
export type Config_AllowedBindAddress = Shared_BindAddress;

export type Config_AllowedBindAddresses = Config_AllowedBindAddress[];

/**
 * Config - Allowed Client Ip Headers.
 *
 * @since 1.0.0
 */
export type Config_AllowedClientIpHeader = Shared_ClientIpHeader;

export type Config_AllowedClientIpHeaders = Config_AllowedClientIpHeader[];

/**
 * Config - Check Writable Directories.
 *
 * @since 1.0.0
 */
export type Config_CheckWritableDirectories_Directory = string;

export type Config_CheckWritableDirectories_Directories = Config_CheckWritableDirectories_Directory[];

export type Config_CheckWritableDirectories_Returns = void;

export type Config_CheckWritableDirectories_Unwritable = Config_CheckWritableDirectories_Directory[];

/**
 * Config - Load Config.
 *
 * @since 1.0.0
 */
export type Config_LoadConfig_Environment = Record<string, string | undefined>;

export type Config_LoadConfig_Returns = Shared_ServerSettings;

export type Config_LoadConfig_BindAddress = Shared_BindAddress;

export type Config_LoadConfig_TrustedProxies = string[];

export type Config_LoadConfig_ClientIpHeaderRaw = string | undefined;

export type Config_LoadConfig_ClientIpHeaderExplicit = boolean;

export type Config_LoadConfig_ClientIpHeader = Shared_ClientIpHeader;

export type Config_LoadConfig_Warnings = string[];

export type Config_LoadConfig_NodeEnvironment = string;

/**
 * Config - Read Allow Insecure Http.
 *
 * @since 1.0.0
 */
export type Config_ReadAllowInsecureHttp_Value = string | undefined;

export type Config_ReadAllowInsecureHttp_Returns = boolean;

export type Config_ReadAllowInsecureHttp_Lower = string;

/**
 * Config - Read Backup Keep Days.
 *
 * @since 1.0.0
 */
export type Config_ReadBackupKeepDays_Value = string | undefined;

export type Config_ReadBackupKeepDays_Returns = number;

export type Config_ReadBackupKeepDays_Trimmed = string;

export type Config_ReadBackupKeepDays_Parsed = number;

/**
 * Config - Read Bind Address.
 *
 * @since 1.0.0
 */
export type Config_ReadBindAddress_Value = string | undefined;

export type Config_ReadBindAddress_Returns = Shared_BindAddress;

export type Config_ReadBindAddress_BindAddress = Shared_BindAddress | undefined;

/**
 * Config - Read Client Ip Header.
 *
 * @since 1.0.0
 */
export type Config_ReadClientIpHeader_Value = string | undefined;

export type Config_ReadClientIpHeader_Returns = Shared_ClientIpHeader;

export type Config_ReadClientIpHeader_Lower = string;

export type Config_ReadClientIpHeader_Header = Shared_ClientIpHeader | undefined;

/**
 * Config - Read Directory.
 *
 * @since 1.0.0
 */
export type Config_ReadDirectory_Value = string | undefined;

export type Config_ReadDirectory_Fallback = string;

export type Config_ReadDirectory_Returns = string;

export type Config_ReadDirectory_Trimmed = string;

/**
 * Config - Read Optional Path.
 *
 * @since 1.0.0
 */
export type Config_ReadMapUrl_Returns = string | null;

export type Config_ReadOptionalPath_Value = string | undefined;

export type Config_ReadOptionalPath_Returns = string | undefined;

export type Config_ReadOptionalPath_Trimmed = string;

/**
 * Config - Read Public Base Url.
 *
 * @since 1.0.0
 */
export type Config_ReadPublicBaseUrl_Value = string | undefined;

export type Config_ReadPublicBaseUrl_Returns = string | undefined;

export type Config_ReadPublicBaseUrl_Parsed = URL;

/**
 * Config - Read Trusted Proxies.
 *
 * @since 1.0.0
 */
export type Config_ReadTrustedProxies_Value = string | undefined;

export type Config_ReadTrustedProxies_Returns = string[];

export type Config_ReadTrustedProxies_Trimmed = string;

export type Config_ReadTrustedProxies_RawEntries = string[];

export type Config_ReadTrustedProxies_Normalized = string[];

export type Config_ReadTrustedProxies_Candidate = string;

export type Config_ReadTrustedProxies_Result = {
  cidr: string;
  valid: true;
} | {
  reason: 'invalid' | 'too_broad';
  valid: false;
};

/**
 * Config - Server Port.
 *
 * @since 1.0.0
 */
export type Config_ServerPort = Shared_ServerPort;
