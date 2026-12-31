import brandMarkUrl from '@/web/assets/brand-mark.svg';

import type { Web_AppConfig } from '@/types/web/app-config.d.ts';

/**
 * App Config - App Config.
 *
 * Keeps product copy and storage keys outside the shared console foundation
 * so Clockatoo shares the exact shell and security kit with sibling consoles.
 *
 * @since 1.0.0
 */
export const appConfig: Web_AppConfig = {
  appName: 'Clockatoo',
  brandMarkUrl,
  brandName: 'Clockatoo',
  recoveryCodeFileName: 'clockatoo-recovery-codes.txt',
  roleLabels: {
    admin: 'Admin',
    employee: 'Employee',
    manager: 'Manager',
  },
  securityLabel: 'Sign-in and security',
  securitySurfaceName: 'console',
  storageKeys: {
    theme: 'clockatoo-theme',
  },
};
