import type { Shared_ServerSettings } from '../shared.d.ts';

/**
 * Tests - Config - Check Writable Directories.
 *
 * @since 1.0.0
 */
export type Tests_Config_CheckWritableDirectories_TemporaryDirectory = string;

export type Tests_Config_CheckWritableDirectories_TemporaryDirectories = Tests_Config_CheckWritableDirectories_TemporaryDirectory[];

export type Tests_Config_CheckWritableDirectories_Directory = string;

export type Tests_Config_CheckWritableDirectories_ReadOnlyDirectory = string;

/**
 * Tests - Config - Load Config - Accepts The Loopback Address.
 *
 * @since 1.0.0
 */
export type Tests_Config_LoadConfig_AcceptsTheLoopbackAddress_Config = Shared_ServerSettings;

/**
 * Tests - Config - Load Config - Ignores A Port Variable.
 *
 * @since 1.0.0
 */
export type Tests_Config_LoadConfig_IgnoresAPortVariable_Config = Shared_ServerSettings;

/**
 * Tests - Config - Load Config - Listens On All Addresses By Default.
 *
 * @since 1.0.0
 */
export type Tests_Config_LoadConfig_ListensOnAllAddressesByDefault_Config = Shared_ServerSettings;

export type Tests_Config_LoadConfig_ListensOnAllAddressesByDefault_EmptyConfig = Shared_ServerSettings;

/**
 * Tests - Config - Load Config - Parses Proxy And Deploy Settings.
 *
 * @since 1.0.0
 */
export type Tests_Config_LoadConfig_ParsesProxyAndDeploySettings_Config = Shared_ServerSettings;

/**
 * Tests - Config - Load Config - Warns When Forwarded Headers Are Enabled On All Interfaces.
 *
 * @since 1.0.0
 */
export type Tests_Config_LoadConfig_WarnsWhenForwardedHeadersAreEnabledOnAllInterfaces_Config = Shared_ServerSettings;

/**
 * Tests - Config - Load Config - Warns When Header Is Set Without Trusted Proxies.
 *
 * @since 1.0.0
 */
export type Tests_Config_LoadConfig_WarnsWhenHeaderIsSetWithoutTrustedProxies_Config = Shared_ServerSettings;
