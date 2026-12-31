import { apiRequest } from '@/web/lib/api.ts';
import {
  createPasskey,
  getPasskey,
} from '@/web/passkeys.ts';

import type {
  Web_Lib_SecurityApi_AccountSecurity,
  Web_Lib_SecurityApi_AddPasskey_Credential,
  Web_Lib_SecurityApi_AddPasskey_Name,
  Web_Lib_SecurityApi_AddPasskey_OptionsResult,
  Web_Lib_SecurityApi_AddPasskey_Password,
  Web_Lib_SecurityApi_AddPasskey_Returns,
  Web_Lib_SecurityApi_AddPasskey_VerifyResult,
  Web_Lib_SecurityApi_ChangePassword_CurrentPassword,
  Web_Lib_SecurityApi_ChangePassword_NewPassword,
  Web_Lib_SecurityApi_ChangePassword_Result,
  Web_Lib_SecurityApi_ChangePassword_Returns,
  Web_Lib_SecurityApi_ChangeUsername_Password,
  Web_Lib_SecurityApi_ChangeUsername_Result,
  Web_Lib_SecurityApi_ChangeUsername_Returns,
  Web_Lib_SecurityApi_ChangeUsername_Username,
  Web_Lib_SecurityApi_DisableTotp_Password,
  Web_Lib_SecurityApi_DisableTotp_Result,
  Web_Lib_SecurityApi_DisableTotp_Returns,
  Web_Lib_SecurityApi_EnableTotp_Code,
  Web_Lib_SecurityApi_EnableTotp_Result,
  Web_Lib_SecurityApi_EnableTotp_Returns,
  Web_Lib_SecurityApi_GetAccountSecurity_Result,
  Web_Lib_SecurityApi_GetAccountSecurity_Returns,
  Web_Lib_SecurityApi_IssueFor_Error,
  Web_Lib_SecurityApi_IssueFor_Field,
  Web_Lib_SecurityApi_IssueFor_Match,
  Web_Lib_SecurityApi_IssueFor_Returns,
  Web_Lib_SecurityApi_Passkey,
  Web_Lib_SecurityApi_PasskeyOptionsPayload,
  Web_Lib_SecurityApi_RecoveryCodesPayload,
  Web_Lib_SecurityApi_RegenerateRecoveryCodes_Password,
  Web_Lib_SecurityApi_RegenerateRecoveryCodes_Result,
  Web_Lib_SecurityApi_RegenerateRecoveryCodes_Returns,
  Web_Lib_SecurityApi_RemovePasskey_PasskeyId,
  Web_Lib_SecurityApi_RemovePasskey_Password,
  Web_Lib_SecurityApi_RemovePasskey_Result,
  Web_Lib_SecurityApi_RemovePasskey_Returns,
  Web_Lib_SecurityApi_SecurityApiError_Code,
  Web_Lib_SecurityApi_SecurityApiError_Issues,
  Web_Lib_SecurityApi_SecurityApiError_Message,
  Web_Lib_SecurityApi_SecurityApiError_Status,
  Web_Lib_SecurityApi_SignInWithPasskey_Credential,
  Web_Lib_SecurityApi_SignInWithPasskey_OptionsResult,
  Web_Lib_SecurityApi_SignInWithPasskey_Returns,
  Web_Lib_SecurityApi_SignInWithPasskey_VerifyResult,
  Web_Lib_SecurityApi_StartTotpSetup_Password,
  Web_Lib_SecurityApi_StartTotpSetup_Result,
  Web_Lib_SecurityApi_StartTotpSetup_Returns,
  Web_Lib_SecurityApi_SubmitSecondFactor_ChallengeId,
  Web_Lib_SecurityApi_SubmitSecondFactor_Code,
  Web_Lib_SecurityApi_SubmitSecondFactor_Result,
  Web_Lib_SecurityApi_SubmitSecondFactor_Returns,
  Web_Lib_SecurityApi_SummaryFor_Error,
  Web_Lib_SecurityApi_SummaryFor_Fallback,
  Web_Lib_SecurityApi_SummaryFor_FieldNames,
  Web_Lib_SecurityApi_SummaryFor_Returns,
  Web_Lib_SecurityApi_TotpSetupPayload,
} from '@/types/web/lib/security-api.d.ts';

/**
 * Security API.
 *
 * Wraps server validation issues and error codes from account security calls
 * so inline form errors and toasts share one consistent structure.
 *
 * @since 1.0.0
 */
export class SecurityApiError extends Error {
  /**
   * Security API - Code.
   *
   * Machine-readable error code returned by the server envelope.
   * Callers inspect this code to distinguish auth and validation failures.
   *
   * @since 1.0.0
   */
  public readonly code: Web_Lib_SecurityApi_SecurityApiError_Code;

  /**
   * Security API - Issues.
   *
   * Per-field validation issues attached to the server error response.
   * Forms render these messages directly beside their matching inputs.
   *
   * @since 1.0.0
   */
  public readonly issues: Web_Lib_SecurityApi_SecurityApiError_Issues;

  /**
   * Security API - Status.
   *
   * HTTP status code returned by the failing account security request.
   * Distinguishes authentication failures from validation or conflict errors.
   *
   * @since 1.0.0
   */
  public readonly status: Web_Lib_SecurityApi_SecurityApiError_Status;

  /**
   * Security API - Constructor.
   *
   * Constructs a typed security API error carrying the message, HTTP status,
   * server code, and optional per-field validation issues.
   *
   * @param {Web_Lib_SecurityApi_SecurityApiError_Message} message - Message.
   * @param {Web_Lib_SecurityApi_SecurityApiError_Status}  status  - Status.
   * @param {Web_Lib_SecurityApi_SecurityApiError_Code}    code    - Code.
   * @param {Web_Lib_SecurityApi_SecurityApiError_Issues}  issues  - Issues.
   *
   * @since 1.0.0
   */
  public constructor(
    message: Web_Lib_SecurityApi_SecurityApiError_Message,
    status: Web_Lib_SecurityApi_SecurityApiError_Status,
    code: Web_Lib_SecurityApi_SecurityApiError_Code,
    issues: Web_Lib_SecurityApi_SecurityApiError_Issues = [],
  ) {
    super(message);

    this.code = code;
    this.issues = issues;
    this.status = status;

    return;
  }
}

/**
 * Security API - Issue For.
 *
 * Finds the first inline validation message for a single field name so forms
 * can show server errors right beneath their corresponding input.
 *
 * @param {Web_Lib_SecurityApi_IssueFor_Error} error - Error.
 * @param {Web_Lib_SecurityApi_IssueFor_Field} field - Field.
 *
 * @returns {Web_Lib_SecurityApi_IssueFor_Returns}
 *
 * @since 1.0.0
 */
export const issueFor = (error: Web_Lib_SecurityApi_IssueFor_Error, field: Web_Lib_SecurityApi_IssueFor_Field): Web_Lib_SecurityApi_IssueFor_Returns => {
  if (error instanceof SecurityApiError === false) {
    return '';
  }

  const match: Web_Lib_SecurityApi_IssueFor_Match = error['issues'].find((issue) => issue['field'] === field);

  return (match === undefined) ? '' : match['message'];
};

/**
 * Security API - Summary For.
 *
 * Returns a banner or toast message only when the error is not already shown
 * next to one of the form's inline fields.
 *
 * @param {Web_Lib_SecurityApi_SummaryFor_Error}      error      - Error.
 * @param {Web_Lib_SecurityApi_SummaryFor_FieldNames} fieldNames - Field names.
 * @param {Web_Lib_SecurityApi_SummaryFor_Fallback}   fallback   - Fallback.
 *
 * @returns {Web_Lib_SecurityApi_SummaryFor_Returns}
 *
 * @since 1.0.0
 */
export const summaryFor = (error: Web_Lib_SecurityApi_SummaryFor_Error, fieldNames: Web_Lib_SecurityApi_SummaryFor_FieldNames, fallback: Web_Lib_SecurityApi_SummaryFor_Fallback): Web_Lib_SecurityApi_SummaryFor_Returns => {
  if (error === null || error === undefined) {
    return '';
  }

  if (error instanceof SecurityApiError) {
    if (error['issues'].length > 0 && error['issues'].every((issue) => fieldNames.includes(issue['field']) === true) === true) {
      return '';
    }

    return (error['message'] === '') ? fallback : error['message'];
  }

  if (error instanceof Error) {
    return (error['message'] === '') ? fallback : error['message'];
  }

  return fallback;
};

/**
 * Security API - Get Account Security.
 *
 * Loads authenticator status, recovery code count, passkeys, and host
 * passkey availability for the signed-in staff account.
 *
 * @returns {Web_Lib_SecurityApi_GetAccountSecurity_Returns}
 *
 * @since 1.0.0
 */
export const getAccountSecurity = async (): Web_Lib_SecurityApi_GetAccountSecurity_Returns => {
  const result: Web_Lib_SecurityApi_GetAccountSecurity_Result = await apiRequest<Web_Lib_SecurityApi_AccountSecurity>('/api/v1/auth/security');

  if (result['ok'] === false || result['data'] === undefined) {
    throw new SecurityApiError(
      (result['error'] !== undefined) ? result['error']['message'] : 'Could not load sign-in settings.',
      result['status'],
      (result['error'] !== undefined) ? result['error']['code'] : 'request_failed',
      (result['error'] !== undefined && result['error']['issues'] !== undefined) ? result['error']['issues'] : [],
    );
  }

  return result['data'];
};

/**
 * Security API - Change Password.
 *
 * Updates the signed-in staff member's password and revokes all other active
 * staff sessions on the server.
 *
 * @param {Web_Lib_SecurityApi_ChangePassword_CurrentPassword} currentPassword - Current password.
 * @param {Web_Lib_SecurityApi_ChangePassword_NewPassword}     newPassword     - New password.
 *
 * @returns {Web_Lib_SecurityApi_ChangePassword_Returns}
 *
 * @since 1.0.0
 */
export const changePassword = async (currentPassword: Web_Lib_SecurityApi_ChangePassword_CurrentPassword, newPassword: Web_Lib_SecurityApi_ChangePassword_NewPassword): Web_Lib_SecurityApi_ChangePassword_Returns => {
  const result: Web_Lib_SecurityApi_ChangePassword_Result = await apiRequest('/api/v1/auth/password', {
    body: {
      currentPassword,
      newPassword,
    },
    method: 'POST',
  });

  if (result['ok'] === false) {
    throw new SecurityApiError(
      (result['error'] !== undefined) ? result['error']['message'] : 'Could not change the password.',
      result['status'],
      (result['error'] !== undefined) ? result['error']['code'] : 'request_failed',
      (result['error'] !== undefined && result['error']['issues'] !== undefined) ? result['error']['issues'] : [],
    );
  }

  return;
};

/**
 * Security API - Change Username.
 *
 * Updates the signed-in administrator's username after verifying their current
 * password on the server.
 *
 * @param {Web_Lib_SecurityApi_ChangeUsername_Username} username - Username.
 * @param {Web_Lib_SecurityApi_ChangeUsername_Password} password - Password.
 *
 * @returns {Web_Lib_SecurityApi_ChangeUsername_Returns}
 *
 * @since 1.0.0
 */
export const changeUsername = async (username: Web_Lib_SecurityApi_ChangeUsername_Username, password: Web_Lib_SecurityApi_ChangeUsername_Password): Web_Lib_SecurityApi_ChangeUsername_Returns => {
  const result: Web_Lib_SecurityApi_ChangeUsername_Result = await apiRequest('/api/v1/auth/username', {
    body: {
      password,
      username: username.trim(),
    },
    method: 'POST',
  });

  if (result['ok'] === false) {
    throw new SecurityApiError(
      (result['error'] !== undefined) ? result['error']['message'] : 'Could not change the username.',
      result['status'],
      (result['error'] !== undefined) ? result['error']['code'] : 'request_failed',
      (result['error'] !== undefined && result['error']['issues'] !== undefined) ? result['error']['issues'] : [],
    );
  }

  return;
};

/**
 * Security API - Start Totp Setup.
 *
 * Confirms the current password and starts a 10-minute authenticator setup
 * returning the QR data URL and manual Base32 secret.
 *
 * @param {Web_Lib_SecurityApi_StartTotpSetup_Password} password - Password.
 *
 * @returns {Web_Lib_SecurityApi_StartTotpSetup_Returns}
 *
 * @since 1.0.0
 */
export const startTotpSetup = async (password: Web_Lib_SecurityApi_StartTotpSetup_Password): Web_Lib_SecurityApi_StartTotpSetup_Returns => {
  const result: Web_Lib_SecurityApi_StartTotpSetup_Result = await apiRequest<Web_Lib_SecurityApi_TotpSetupPayload>('/api/v1/auth/totp/setup', {
    body: { password },
    method: 'POST',
  });

  if (result['ok'] === false || result['data'] === undefined) {
    throw new SecurityApiError(
      (result['error'] !== undefined) ? result['error']['message'] : 'Could not start authenticator setup.',
      result['status'],
      (result['error'] !== undefined) ? result['error']['code'] : 'request_failed',
      (result['error'] !== undefined && result['error']['issues'] !== undefined) ? result['error']['issues'] : [],
    );
  }

  return result['data'];
};

/**
 * Security API - Enable Totp.
 *
 * Confirms the 6-digit code from the authenticator app and returns ten
 * single-use recovery codes.
 *
 * @param {Web_Lib_SecurityApi_EnableTotp_Code} code - Code.
 *
 * @returns {Web_Lib_SecurityApi_EnableTotp_Returns}
 *
 * @since 1.0.0
 */
export const enableTotp = async (code: Web_Lib_SecurityApi_EnableTotp_Code): Web_Lib_SecurityApi_EnableTotp_Returns => {
  const result: Web_Lib_SecurityApi_EnableTotp_Result = await apiRequest<Web_Lib_SecurityApi_RecoveryCodesPayload>('/api/v1/auth/totp/enable', {
    body: { code: code.trim() },
    method: 'POST',
  });

  if (result['ok'] === false || result['data'] === undefined) {
    throw new SecurityApiError(
      (result['error'] !== undefined) ? result['error']['message'] : 'Could not turn on the authenticator app.',
      result['status'],
      (result['error'] !== undefined) ? result['error']['code'] : 'request_failed',
      (result['error'] !== undefined && result['error']['issues'] !== undefined) ? result['error']['issues'] : [],
    );
  }

  return result['data'];
};

/**
 * Security API - Disable Totp.
 *
 * Turns off authenticator 2FA after confirming the current password and
 * invalidates all existing recovery codes.
 *
 * @param {Web_Lib_SecurityApi_DisableTotp_Password} password - Password.
 *
 * @returns {Web_Lib_SecurityApi_DisableTotp_Returns}
 *
 * @since 1.0.0
 */
export const disableTotp = async (password: Web_Lib_SecurityApi_DisableTotp_Password): Web_Lib_SecurityApi_DisableTotp_Returns => {
  const result: Web_Lib_SecurityApi_DisableTotp_Result = await apiRequest('/api/v1/auth/totp/disable', {
    body: { password },
    method: 'POST',
  });

  if (result['ok'] === false) {
    throw new SecurityApiError(
      (result['error'] !== undefined) ? result['error']['message'] : 'Could not turn off the authenticator app.',
      result['status'],
      (result['error'] !== undefined) ? result['error']['code'] : 'request_failed',
      (result['error'] !== undefined && result['error']['issues'] !== undefined) ? result['error']['issues'] : [],
    );
  }

  return;
};

/**
 * Security API - Regenerate Recovery Codes.
 *
 * Issues ten fresh single-use recovery codes after confirming the current
 * password and invalidating the previous set.
 *
 * @param {Web_Lib_SecurityApi_RegenerateRecoveryCodes_Password} password - Password.
 *
 * @returns {Web_Lib_SecurityApi_RegenerateRecoveryCodes_Returns}
 *
 * @since 1.0.0
 */
export const regenerateRecoveryCodes = async (password: Web_Lib_SecurityApi_RegenerateRecoveryCodes_Password): Web_Lib_SecurityApi_RegenerateRecoveryCodes_Returns => {
  const result: Web_Lib_SecurityApi_RegenerateRecoveryCodes_Result = await apiRequest<Web_Lib_SecurityApi_RecoveryCodesPayload>('/api/v1/auth/recovery-codes', {
    body: { password },
    method: 'POST',
  });

  if (result['ok'] === false || result['data'] === undefined) {
    throw new SecurityApiError(
      (result['error'] !== undefined) ? result['error']['message'] : 'Could not make new recovery codes.',
      result['status'],
      (result['error'] !== undefined) ? result['error']['code'] : 'request_failed',
      (result['error'] !== undefined && result['error']['issues'] !== undefined) ? result['error']['issues'] : [],
    );
  }

  return result['data'];
};

/**
 * Security API - Add Passkey.
 *
 * Runs the two-step WebAuthn registration ceremony with the browser and saves
 * the verified passkey on the server.
 *
 * @param {Web_Lib_SecurityApi_AddPasskey_Name}     name     - Name.
 * @param {Web_Lib_SecurityApi_AddPasskey_Password} password - Password.
 *
 * @returns {Web_Lib_SecurityApi_AddPasskey_Returns}
 *
 * @since 1.0.0
 */
export const addPasskey = async (name: Web_Lib_SecurityApi_AddPasskey_Name, password: Web_Lib_SecurityApi_AddPasskey_Password): Web_Lib_SecurityApi_AddPasskey_Returns => {
  const optionsResult: Web_Lib_SecurityApi_AddPasskey_OptionsResult = await apiRequest<Web_Lib_SecurityApi_PasskeyOptionsPayload>('/api/v1/auth/passkeys/register/options', {
    body: {
      name,
      password,
    },
    method: 'POST',
  });

  if (optionsResult['ok'] === false || optionsResult['data'] === undefined) {
    throw new SecurityApiError(
      (optionsResult['error'] !== undefined) ? optionsResult['error']['message'] : 'Could not start passkey registration.',
      optionsResult['status'],
      (optionsResult['error'] !== undefined) ? optionsResult['error']['code'] : 'request_failed',
      (optionsResult['error'] !== undefined && optionsResult['error']['issues'] !== undefined) ? optionsResult['error']['issues'] : [],
    );
  }

  const credential: Web_Lib_SecurityApi_AddPasskey_Credential = await createPasskey(optionsResult['data']['options']);
  const verifyResult: Web_Lib_SecurityApi_AddPasskey_VerifyResult = await apiRequest<Web_Lib_SecurityApi_Passkey>('/api/v1/auth/passkeys/register/verify', {
    body: {
      ceremonyId: optionsResult['data']['ceremonyId'],
      credential,
    },
    method: 'POST',
  });

  if (verifyResult['ok'] === false || verifyResult['data'] === undefined) {
    throw new SecurityApiError(
      (verifyResult['error'] !== undefined) ? verifyResult['error']['message'] : 'Could not verify the passkey.',
      verifyResult['status'],
      (verifyResult['error'] !== undefined) ? verifyResult['error']['code'] : 'request_failed',
      (verifyResult['error'] !== undefined && verifyResult['error']['issues'] !== undefined) ? verifyResult['error']['issues'] : [],
    );
  }

  return verifyResult['data'];
};

/**
 * Security API - Remove Passkey.
 *
 * Removes one registered passkey after confirming the account password so
 * that credential stops working immediately.
 *
 * @param {Web_Lib_SecurityApi_RemovePasskey_PasskeyId} passkeyId - Passkey id.
 * @param {Web_Lib_SecurityApi_RemovePasskey_Password}  password  - Password.
 *
 * @returns {Web_Lib_SecurityApi_RemovePasskey_Returns}
 *
 * @since 1.0.0
 */
export const removePasskey = async (passkeyId: Web_Lib_SecurityApi_RemovePasskey_PasskeyId, password: Web_Lib_SecurityApi_RemovePasskey_Password): Web_Lib_SecurityApi_RemovePasskey_Returns => {
  const result: Web_Lib_SecurityApi_RemovePasskey_Result = await apiRequest(`/api/v1/auth/passkeys/${encodeURIComponent(passkeyId)}`, {
    body: { password },
    method: 'DELETE',
  });

  if (result['ok'] === false) {
    throw new SecurityApiError(
      (result['error'] !== undefined) ? result['error']['message'] : 'Could not remove that passkey.',
      result['status'],
      (result['error'] !== undefined) ? result['error']['code'] : 'request_failed',
      (result['error'] !== undefined && result['error']['issues'] !== undefined) ? result['error']['issues'] : [],
    );
  }

  return;
};

/**
 * Security API - Submit Second Factor.
 *
 * Completes staff sign-in using a 6-digit TOTP code or single-use recovery
 * code against the pending sign-in challenge.
 *
 * @param {Web_Lib_SecurityApi_SubmitSecondFactor_ChallengeId} challengeId - Challenge id.
 * @param {Web_Lib_SecurityApi_SubmitSecondFactor_Code}        code        - Code.
 *
 * @returns {Web_Lib_SecurityApi_SubmitSecondFactor_Returns}
 *
 * @since 1.0.0
 */
export const submitSecondFactor = async (challengeId: Web_Lib_SecurityApi_SubmitSecondFactor_ChallengeId, code: Web_Lib_SecurityApi_SubmitSecondFactor_Code): Web_Lib_SecurityApi_SubmitSecondFactor_Returns => {
  const result: Web_Lib_SecurityApi_SubmitSecondFactor_Result = await apiRequest('/api/v1/auth/login/second-factor', {
    body: {
      challengeId,
      code: code.trim(),
    },
    method: 'POST',
  });

  if (result['ok'] === false) {
    throw new SecurityApiError(
      (result['error'] !== undefined) ? result['error']['message'] : 'That code does not match. Try again.',
      result['status'],
      (result['error'] !== undefined) ? result['error']['code'] : 'request_failed',
      (result['error'] !== undefined && result['error']['issues'] !== undefined) ? result['error']['issues'] : [],
    );
  }

  return;
};

/**
 * Security API - Sign In With Passkey.
 *
 * Runs the two-step WebAuthn sign-in ceremony for a staff account and sets
 * the staff session cookie on verification.
 *
 * @returns {Web_Lib_SecurityApi_SignInWithPasskey_Returns}
 *
 * @since 1.0.0
 */
export const signInWithPasskey = async (): Web_Lib_SecurityApi_SignInWithPasskey_Returns => {
  const optionsResult: Web_Lib_SecurityApi_SignInWithPasskey_OptionsResult = await apiRequest<Web_Lib_SecurityApi_PasskeyOptionsPayload>('/api/v1/auth/passkeys/login/options', {
    body: {},
    method: 'POST',
  });

  if (optionsResult['ok'] === false || optionsResult['data'] === undefined) {
    throw new SecurityApiError(
      (optionsResult['error'] !== undefined) ? optionsResult['error']['message'] : 'Could not start passkey sign-in.',
      optionsResult['status'],
      (optionsResult['error'] !== undefined) ? optionsResult['error']['code'] : 'request_failed',
      (optionsResult['error'] !== undefined && optionsResult['error']['issues'] !== undefined) ? optionsResult['error']['issues'] : [],
    );
  }

  const credential: Web_Lib_SecurityApi_SignInWithPasskey_Credential = await getPasskey(optionsResult['data']['options']);
  const verifyResult: Web_Lib_SecurityApi_SignInWithPasskey_VerifyResult = await apiRequest('/api/v1/auth/passkeys/login/verify', {
    body: {
      ceremonyId: optionsResult['data']['ceremonyId'],
      credential,
    },
    method: 'POST',
  });

  if (verifyResult['ok'] === false) {
    throw new SecurityApiError(
      (verifyResult['error'] !== undefined) ? verifyResult['error']['message'] : 'Passkey sign-in failed. Try again.',
      verifyResult['status'],
      (verifyResult['error'] !== undefined) ? verifyResult['error']['code'] : 'request_failed',
      (verifyResult['error'] !== undefined && verifyResult['error']['issues'] !== undefined) ? verifyResult['error']['issues'] : [],
    );
  }

  return;
};
