/**
 * App Config.
 *
 * @since 1.0.0
 */
export type Web_AppConfig_StorageKeys = {
  theme: string;
};

export type Web_AppConfig = {
  appName: string;
  brandMarkUrl: string;
  brandName: string;
  recoveryCodeFileName: string;
  roleLabels: Record<string, string>;
  securityLabel: string;
  securitySurfaceName: string;
  storageKeys: Web_AppConfig_StorageKeys;
};
