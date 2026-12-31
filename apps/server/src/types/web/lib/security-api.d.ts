import type {
  Web_Shared_ApiError_Issues,
  Web_Shared_ApiResult,
} from '@/types/web/shared.d.ts';

/**
 * Security API.
 *
 * @since 1.0.0
 */
export type Web_Lib_SecurityApi_Passkey = {
  createdAt: string;
  hostname: string | null;
  id: string;
  lastUsedAt: string | null;
  name: string;
};

export type Web_Lib_SecurityApi_AccountSecurity = {
  displayName: string;
  hostname: string;
  passkeys: Web_Lib_SecurityApi_Passkey[];
  passkeysAvailable: boolean;
  recoveryCodesRemaining: number;
  role: 'admin' | 'employee' | 'manager';
  totpEnabled: boolean;
  username: string;
};

export type Web_Lib_SecurityApi_TotpSetupPayload = {
  expiresAt: string;
  qrCode: string;
  secret: string;
  uri: string;
};

export type Web_Lib_SecurityApi_RecoveryCodesPayload = {
  recoveryCodes: string[];
};

export type Web_Lib_SecurityApi_PasskeyOptionsPayload = {
  ceremonyId: string;
  options: Record<string, unknown>;
};

export type Web_Lib_SecurityApi_SecurityApiError_Message = string;

export type Web_Lib_SecurityApi_SecurityApiError_Status = number;

export type Web_Lib_SecurityApi_SecurityApiError_Code = string;

export type Web_Lib_SecurityApi_SecurityApiError_Issues = NonNullable<Web_Shared_ApiError_Issues>;

export type Web_Lib_SecurityApi_IssueFor_Error = unknown;

export type Web_Lib_SecurityApi_IssueFor_Field = string;

export type Web_Lib_SecurityApi_IssueFor_Match = NonNullable<Web_Shared_ApiError_Issues>[number] | undefined;

export type Web_Lib_SecurityApi_IssueFor_Returns = string;

export type Web_Lib_SecurityApi_SummaryFor_Error = unknown;

export type Web_Lib_SecurityApi_SummaryFor_FieldNames = string[];

export type Web_Lib_SecurityApi_SummaryFor_Fallback = string;

export type Web_Lib_SecurityApi_SummaryFor_Returns = string;

export type Web_Lib_SecurityApi_GetAccountSecurity_Result = Web_Shared_ApiResult<Web_Lib_SecurityApi_AccountSecurity>;

export type Web_Lib_SecurityApi_GetAccountSecurity_Returns = Promise<Web_Lib_SecurityApi_AccountSecurity>;

export type Web_Lib_SecurityApi_ChangePassword_CurrentPassword = string;

export type Web_Lib_SecurityApi_ChangePassword_NewPassword = string;

export type Web_Lib_SecurityApi_ChangePassword_Result = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Lib_SecurityApi_ChangePassword_Returns = Promise<void>;

export type Web_Lib_SecurityApi_ChangeUsername_Username = string;

export type Web_Lib_SecurityApi_ChangeUsername_Password = string;

export type Web_Lib_SecurityApi_ChangeUsername_Result = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Lib_SecurityApi_ChangeUsername_Returns = Promise<void>;

export type Web_Lib_SecurityApi_StartTotpSetup_Password = string;

export type Web_Lib_SecurityApi_StartTotpSetup_Result = Web_Shared_ApiResult<Web_Lib_SecurityApi_TotpSetupPayload>;

export type Web_Lib_SecurityApi_StartTotpSetup_Returns = Promise<Web_Lib_SecurityApi_TotpSetupPayload>;

export type Web_Lib_SecurityApi_EnableTotp_Code = string;

export type Web_Lib_SecurityApi_EnableTotp_Result = Web_Shared_ApiResult<Web_Lib_SecurityApi_RecoveryCodesPayload>;

export type Web_Lib_SecurityApi_EnableTotp_Returns = Promise<Web_Lib_SecurityApi_RecoveryCodesPayload>;

export type Web_Lib_SecurityApi_DisableTotp_Password = string;

export type Web_Lib_SecurityApi_DisableTotp_Result = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Lib_SecurityApi_DisableTotp_Returns = Promise<void>;

export type Web_Lib_SecurityApi_RegenerateRecoveryCodes_Password = string;

export type Web_Lib_SecurityApi_RegenerateRecoveryCodes_Result = Web_Shared_ApiResult<Web_Lib_SecurityApi_RecoveryCodesPayload>;

export type Web_Lib_SecurityApi_RegenerateRecoveryCodes_Returns = Promise<Web_Lib_SecurityApi_RecoveryCodesPayload>;

export type Web_Lib_SecurityApi_AddPasskey_Name = string;

export type Web_Lib_SecurityApi_AddPasskey_Password = string;

export type Web_Lib_SecurityApi_AddPasskey_OptionsResult = Web_Shared_ApiResult<Web_Lib_SecurityApi_PasskeyOptionsPayload>;

export type Web_Lib_SecurityApi_AddPasskey_Credential = Record<string, unknown>;

export type Web_Lib_SecurityApi_AddPasskey_VerifyResult = Web_Shared_ApiResult<Web_Lib_SecurityApi_Passkey>;

export type Web_Lib_SecurityApi_AddPasskey_Returns = Promise<Web_Lib_SecurityApi_Passkey>;

export type Web_Lib_SecurityApi_RemovePasskey_PasskeyId = string;

export type Web_Lib_SecurityApi_RemovePasskey_Password = string;

export type Web_Lib_SecurityApi_RemovePasskey_Result = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Lib_SecurityApi_RemovePasskey_Returns = Promise<void>;

export type Web_Lib_SecurityApi_SubmitSecondFactor_ChallengeId = string;

export type Web_Lib_SecurityApi_SubmitSecondFactor_Code = string;

export type Web_Lib_SecurityApi_SubmitSecondFactor_Result = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Lib_SecurityApi_SubmitSecondFactor_Returns = Promise<void>;

export type Web_Lib_SecurityApi_SignInWithPasskey_OptionsResult = Web_Shared_ApiResult<Web_Lib_SecurityApi_PasskeyOptionsPayload>;

export type Web_Lib_SecurityApi_SignInWithPasskey_Credential = Record<string, unknown>;

export type Web_Lib_SecurityApi_SignInWithPasskey_VerifyResult = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Lib_SecurityApi_SignInWithPasskey_Returns = Promise<void>;
