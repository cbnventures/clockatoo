import type { Runner as Database } from '../../../lib/database.js';
import type { Lib_Auth_CreateFirstAdmin_Returns } from '../../lib/auth.d.ts';
import type { Lib_Security_AccountSecuritySummary } from '../../lib/security.d.ts';
import type { Shared_FakeClock } from '../../shared.d.ts';

/**
 * Tests - Lib - Security - Security.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Security_Security_Directory = string;

export type Tests_Lib_Security_Security_Database = Database | undefined;

export type Tests_Lib_Security_Security_ActiveDatabase = Database;

export type Tests_Lib_Security_Security_Clock = Shared_FakeClock;

export type Tests_Lib_Security_Security_SetupCode = string;

export type Tests_Lib_Security_Security_Admin = Awaited<Lib_Auth_CreateFirstAdmin_Returns>;

export type Tests_Lib_Security_Security_OtherSession = Awaited<Lib_Auth_CreateFirstAdmin_Returns>;

export type Tests_Lib_Security_Security_Secret = string;

export type Tests_Lib_Security_Security_Step = number;

export type Tests_Lib_Security_Security_RecoveryCodes = string[];

export type Tests_Lib_Security_Security_Summary = Lib_Security_AccountSecuritySummary;

export type Tests_Lib_Security_Security_FirstPasskey = Lib_Security_AccountSecuritySummary['passkeys'][number] | undefined;

export type Tests_Lib_Security_Security_Challenge = string;

export type Tests_Lib_Security_Security_Code = string;
