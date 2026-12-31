import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_Clock,
  Shared_UserSummary,
} from '../shared.d.ts';
import type { Lib_Passkeys_StoredPasskey } from './passkeys.d.ts';

/**
 * Lib - Security - Shared Types.
 *
 * @since 1.0.0
 */
export type Lib_Security_PasskeySummary = {
  createdAt: string;
  hostname: string;
  id: string;
  lastUsedAt: string | null;
  name: string;
};

export type Lib_Security_AccountSecuritySummary = {
  displayName: string;
  passkeys: Lib_Security_PasskeySummary[];
  recoveryCodesRemaining: number;
  role: Shared_UserSummary['role'];
  totpEnabled: boolean;
  username: string;
};

export type Lib_Security_WebauthnCeremony = {
  challenge: string;
  id: string;
  kind: 'authentication' | 'registration';
  name: string | undefined;
  origin: string;
  personId: number | undefined;
  rpId: string;
};

/**
 * Lib - Security - Change Own Password.
 *
 * @since 1.0.0
 */
export type Lib_Security_ChangeOwnPassword_Database = Database;

export type Lib_Security_ChangeOwnPassword_Input = {
  currentPassword: string;
  currentSessionId: number;
  newPassword: string;
  personId: number;
};

export type Lib_Security_ChangeOwnPassword_Clock = Shared_Clock;

export type Lib_Security_ChangeOwnPassword_Returns = Promise<void>;

export type Lib_Security_ChangeOwnPassword_Row = Record<string, unknown> | undefined;

export type Lib_Security_ChangeOwnPassword_Valid = boolean;

export type Lib_Security_ChangeOwnPassword_NewHash = string;

export type Lib_Security_ChangeOwnPassword_NowIso = string;

export type Lib_Security_ChangeOwnPassword_Person = Shared_UserSummary | undefined;

/**
 * Lib - Security - Change Own Username.
 *
 * @since 1.0.0
 */
export type Lib_Security_ChangeOwnUsername_Database = Database;

export type Lib_Security_ChangeOwnUsername_Input = {
  newUsername: string;
  password: string;
  personId: number;
};

export type Lib_Security_ChangeOwnUsername_Clock = Shared_Clock;

export type Lib_Security_ChangeOwnUsername_Returns = Promise<string>;

export type Lib_Security_ChangeOwnUsername_Trimmed = string;

export type Lib_Security_ChangeOwnUsername_Row = Record<string, unknown> | undefined;

export type Lib_Security_ChangeOwnUsername_Valid = boolean;

export type Lib_Security_ChangeOwnUsername_NowIso = string;

export type Lib_Security_ChangeOwnUsername_Person = Shared_UserSummary | undefined;

export type Lib_Security_ChangeOwnUsername_Conflict = Record<string, unknown> | undefined;

export type Lib_Security_ChangeOwnUsername_SyncDisplayName = boolean;

export type Lib_Security_ChangeOwnUsername_ActorName = string;

/**
 * Lib - Security - Confirm Person Password.
 *
 * @since 1.0.0
 */
export type Lib_Security_ConfirmPersonPassword_Database = Database;

export type Lib_Security_ConfirmPersonPassword_PersonId = number;

export type Lib_Security_ConfirmPersonPassword_Password = string;

export type Lib_Security_ConfirmPersonPassword_Returns = Promise<boolean>;

export type Lib_Security_ConfirmPersonPassword_Row = Record<string, unknown> | undefined;

/**
 * Lib - Security - Create Passkey.
 *
 * @since 1.0.0
 */
export type Lib_Security_CreatePasskey_Database = Database;

export type Lib_Security_CreatePasskey_Input = {
  backedUp: boolean;
  counter: number;
  deviceType: 'multiDevice' | 'singleDevice';
  hostname: string;
  id: string;
  name: string;
  personId: number;
  publicKey: Uint8Array;
  transports: string[];
};

export type Lib_Security_CreatePasskey_Clock = Shared_Clock;

export type Lib_Security_CreatePasskey_Returns = 'conflict' | 'created' | 'not-found';

export type Lib_Security_CreatePasskey_NowIso = string;

export type Lib_Security_CreatePasskey_Person = Shared_UserSummary | undefined;

export type Lib_Security_CreatePasskey_Existing = Record<string, unknown> | undefined;

/**
 * Lib - Security - Create Second Factor Challenge.
 *
 * @since 1.0.0
 */
export type Lib_Security_CreateSecondFactorChallenge_Database = Database;

export type Lib_Security_CreateSecondFactorChallenge_PersonId = number;

export type Lib_Security_CreateSecondFactorChallenge_Clock = Shared_Clock;

export type Lib_Security_CreateSecondFactorChallenge_Returns = string;

export type Lib_Security_CreateSecondFactorChallenge_ChallengeId = string;

export type Lib_Security_CreateSecondFactorChallenge_ExpiresAt = string;

/**
 * Lib - Security - Create Webauthn Ceremony.
 *
 * @since 1.0.0
 */
export type Lib_Security_CreateWebauthnCeremony_Database = Database;

export type Lib_Security_CreateWebauthnCeremony_Input = {
  challenge: string;
  kind: 'authentication' | 'registration';
  name?: string | undefined;
  origin: string;
  personId?: number | undefined;
  rpId: string;
};

export type Lib_Security_CreateWebauthnCeremony_Clock = Shared_Clock;

export type Lib_Security_CreateWebauthnCeremony_Returns = string;

export type Lib_Security_CreateWebauthnCeremony_CeremonyId = string;

export type Lib_Security_CreateWebauthnCeremony_ExpiresAt = string;

/**
 * Lib - Security - Disable Totp.
 *
 * @since 1.0.0
 */
export type Lib_Security_DisableTotp_Database = Database;

export type Lib_Security_DisableTotp_PersonId = number;

export type Lib_Security_DisableTotp_Clock = Shared_Clock;

export type Lib_Security_DisableTotp_Returns = 'disabled' | 'not-found';

export type Lib_Security_DisableTotp_NowIso = string;

export type Lib_Security_DisableTotp_Existing = Record<string, unknown> | undefined;

export type Lib_Security_DisableTotp_Person = Shared_UserSummary | undefined;

/**
 * Lib - Security - Enable Totp.
 *
 * @since 1.0.0
 */
export type Lib_Security_EnableTotp_Database = Database;

export type Lib_Security_EnableTotp_PersonId = number;

export type Lib_Security_EnableTotp_Secret = string;

export type Lib_Security_EnableTotp_MatchedStep = number;

export type Lib_Security_EnableTotp_Clock = Shared_Clock;

export type Lib_Security_EnableTotp_Returns = string[] | undefined;

export type Lib_Security_EnableTotp_NowIso = string;

export type Lib_Security_EnableTotp_Person = Shared_UserSummary | undefined;

export type Lib_Security_EnableTotp_Codes = string[];

/**
 * Lib - Security - Generate Recovery Codes.
 *
 * @since 1.0.0
 */
export type Lib_Security_GenerateRecoveryCodes_Returns = string[];

export type Lib_Security_GenerateRecoveryCodes_Alphabet = string;

export type Lib_Security_GenerateRecoveryCodes_Codes = string[];

export type Lib_Security_GenerateRecoveryCodes_Part = string;

/**
 * Lib - Security - Get Account Security.
 *
 * @since 1.0.0
 */
export type Lib_Security_GetAccountSecurity_Database = Database;

export type Lib_Security_GetAccountSecurity_PersonId = number;

export type Lib_Security_GetAccountSecurity_Returns = Lib_Security_AccountSecuritySummary;

export type Lib_Security_GetAccountSecurity_Person = Shared_UserSummary | undefined;

export type Lib_Security_GetAccountSecurity_TotpRow = Record<string, unknown> | undefined;

export type Lib_Security_GetAccountSecurity_RecoveryRow = Record<string, unknown> | undefined;

export type Lib_Security_GetAccountSecurity_Passkeys = Lib_Security_PasskeySummary[];

/**
 * Lib - Security - Get Passkey By Id.
 *
 * @since 1.0.0
 */
export type Lib_Security_GetPasskeyById_Database = Database;

export type Lib_Security_GetPasskeyById_PasskeyId = string;

export type Lib_Security_GetPasskeyById_Returns = Lib_Passkeys_StoredPasskey | undefined;

export type Lib_Security_GetPasskeyById_Row = Record<string, unknown> | undefined;

/**
 * Lib - Security - Get Totp Enrollment.
 *
 * @since 1.0.0
 */
export type Lib_Security_GetTotpEnrollment_Database = Database;

export type Lib_Security_GetTotpEnrollment_PersonId = number;

export type Lib_Security_GetTotpEnrollment_Clock = Shared_Clock;

export type Lib_Security_GetTotpEnrollment_Returns = string | undefined;

export type Lib_Security_GetTotpEnrollment_NowIso = string;

export type Lib_Security_GetTotpEnrollment_Row = Record<string, unknown> | undefined;

/**
 * Lib - Security - Has Totp.
 *
 * @since 1.0.0
 */
export type Lib_Security_HasTotp_Database = Database;

export type Lib_Security_HasTotp_PersonId = number;

export type Lib_Security_HasTotp_Returns = boolean;

export type Lib_Security_HasTotp_Row = Record<string, unknown> | undefined;

/**
 * Lib - Security - List Passkeys.
 *
 * @since 1.0.0
 */
export type Lib_Security_ListPasskeys_Database = Database;

export type Lib_Security_ListPasskeys_PersonId = number;

export type Lib_Security_ListPasskeys_Returns = Lib_Passkeys_StoredPasskey[];

export type Lib_Security_ListPasskeys_Rows = Record<string, unknown>[];

/**
 * Lib - Security - Map Passkey Row.
 *
 * @since 1.0.0
 */
export type Lib_Security_MapPasskeyRow_Row = Record<string, unknown>;

export type Lib_Security_MapPasskeyRow_Returns = Lib_Passkeys_StoredPasskey;

export type Lib_Security_MapPasskeyRow_Parsed = unknown;

export type Lib_Security_MapPasskeyRow_Transports = string[];

/**
 * Lib - Security - Normalize Recovery Code.
 *
 * @since 1.0.0
 */
export type Lib_Security_NormalizeRecoveryCode_Code = string;

export type Lib_Security_NormalizeRecoveryCode_Returns = string;

/**
 * Lib - Security - Record Passkey Use.
 *
 * @since 1.0.0
 */
export type Lib_Security_RecordPasskeyUse_Database = Database;

export type Lib_Security_RecordPasskeyUse_PasskeyId = string;

export type Lib_Security_RecordPasskeyUse_Counter = number;

export type Lib_Security_RecordPasskeyUse_BackedUp = boolean;

export type Lib_Security_RecordPasskeyUse_DeviceType = 'multiDevice' | 'singleDevice';

export type Lib_Security_RecordPasskeyUse_Clock = Shared_Clock;

export type Lib_Security_RecordPasskeyUse_Returns = void;

export type Lib_Security_RecordPasskeyUse_NowIso = string;

/**
 * Lib - Security - Remove Passkey.
 *
 * @since 1.0.0
 */
export type Lib_Security_RemovePasskey_Database = Database;

export type Lib_Security_RemovePasskey_PersonId = number;

export type Lib_Security_RemovePasskey_PasskeyId = string;

export type Lib_Security_RemovePasskey_Clock = Shared_Clock;

export type Lib_Security_RemovePasskey_Returns = 'not-found' | 'removed';

export type Lib_Security_RemovePasskey_NowIso = string;

export type Lib_Security_RemovePasskey_Existing = Record<string, unknown> | undefined;

export type Lib_Security_RemovePasskey_Person = Shared_UserSummary | undefined;

/**
 * Lib - Security - Replace Recovery Codes.
 *
 * @since 1.0.0
 */
export type Lib_Security_ReplaceRecoveryCodes_Database = Database;

export type Lib_Security_ReplaceRecoveryCodes_PersonId = number;

export type Lib_Security_ReplaceRecoveryCodes_Clock = Shared_Clock;

export type Lib_Security_ReplaceRecoveryCodes_Returns = string[] | undefined;

export type Lib_Security_ReplaceRecoveryCodes_NowIso = string;

export type Lib_Security_ReplaceRecoveryCodes_Person = Shared_UserSummary | undefined;

export type Lib_Security_ReplaceRecoveryCodes_Codes = string[];

/**
 * Lib - Security - Start Totp Enrollment.
 *
 * @since 1.0.0
 */
export type Lib_Security_StartTotpEnrollment_Database = Database;

export type Lib_Security_StartTotpEnrollment_PersonId = number;

export type Lib_Security_StartTotpEnrollment_Secret = string;

export type Lib_Security_StartTotpEnrollment_Clock = Shared_Clock;

export type Lib_Security_StartTotpEnrollment_Returns = string;

export type Lib_Security_StartTotpEnrollment_ExpiresAt = string;

/**
 * Lib - Security - Store Recovery Codes.
 *
 * @since 1.0.0
 */
export type Lib_Security_StoreRecoveryCodes_Database = Database;

export type Lib_Security_StoreRecoveryCodes_PersonId = number;

export type Lib_Security_StoreRecoveryCodes_Codes = string[];

export type Lib_Security_StoreRecoveryCodes_Returns = void;

/**
 * Lib - Security - Take Webauthn Ceremony.
 *
 * @since 1.0.0
 */
export type Lib_Security_TakeWebauthnCeremony_Database = Database;

export type Lib_Security_TakeWebauthnCeremony_CeremonyId = string;

export type Lib_Security_TakeWebauthnCeremony_Kind = 'authentication' | 'registration';

export type Lib_Security_TakeWebauthnCeremony_Clock = Shared_Clock;

export type Lib_Security_TakeWebauthnCeremony_Returns = Lib_Security_WebauthnCeremony | undefined;

export type Lib_Security_TakeWebauthnCeremony_NowIso = string;

export type Lib_Security_TakeWebauthnCeremony_Row = Record<string, unknown> | undefined;

/**
 * Lib - Security - Verify Second Factor Challenge.
 *
 * @since 1.0.0
 */
export type Lib_Security_VerifySecondFactorChallenge_Database = Database;

export type Lib_Security_VerifySecondFactorChallenge_ChallengeId = string;

export type Lib_Security_VerifySecondFactorChallenge_Code = string;

export type Lib_Security_VerifySecondFactorChallenge_Clock = Shared_Clock;

export type Lib_Security_VerifySecondFactorChallenge_Returns = number | undefined;

export type Lib_Security_VerifySecondFactorChallenge_NowIso = string;

export type Lib_Security_VerifySecondFactorChallenge_Row = Record<string, unknown> | undefined;

export type Lib_Security_VerifySecondFactorChallenge_PersonId = number;

export type Lib_Security_VerifySecondFactorChallenge_TotpRow = Record<string, unknown> | undefined;

export type Lib_Security_VerifySecondFactorChallenge_Trimmed = string;

export type Lib_Security_VerifySecondFactorChallenge_MatchedStep = number | undefined;

export type Lib_Security_VerifySecondFactorChallenge_LastUsedStep = number | null;

export type Lib_Security_VerifySecondFactorChallenge_Normalized = string;

export type Lib_Security_VerifySecondFactorChallenge_RecoveryRow = Record<string, unknown> | undefined;
