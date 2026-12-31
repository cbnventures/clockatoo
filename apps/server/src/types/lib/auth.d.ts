import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AccessLinkIssued,
  Shared_ActorContext,
  Shared_AppSettings,
  Shared_AuthenticatedDevice,
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_MatchedOfficeNetwork,
  Shared_PersonSummary,
  Shared_PhoneSignInResult,
  Shared_StaffSignInResult,
  Shared_UserSummary,
} from '../shared.d.ts';

/**
 * Lib - Auth - Authenticate Device.
 *
 * @since 1.0.0
 */
export type Lib_Auth_AuthenticateDevice_Database = Database;

export type Lib_Auth_AuthenticateDevice_RawToken = string | undefined;

export type Lib_Auth_AuthenticateDevice_Clock = Shared_Clock;

export type Lib_Auth_AuthenticateDevice_Returns = Shared_AuthenticatedDevice | undefined;

export type Lib_Auth_AuthenticateDevice_TokenHash = string;

export type Lib_Auth_AuthenticateDevice_Now = Date;

export type Lib_Auth_AuthenticateDevice_NowIso = string;

export type Lib_Auth_AuthenticateDevice_Row = Shared_DatabaseRow | undefined;

export type Lib_Auth_AuthenticateDevice_Settings = Shared_AppSettings;

export type Lib_Auth_AuthenticateDevice_NextExpiry = string;

export type Lib_Auth_AuthenticateDevice_Person = Shared_PersonSummary | undefined;

/**
 * Lib - Auth - Authenticate Staff Session.
 *
 * @since 1.0.0
 */
export type Lib_Auth_AuthenticateStaffSession_Database = Database;

export type Lib_Auth_AuthenticateStaffSession_RawToken = string | undefined;

export type Lib_Auth_AuthenticateStaffSession_Clock = Shared_Clock;

export type Lib_Auth_AuthenticateStaffSession_Returns = Shared_AuthenticatedStaff | undefined;

export type Lib_Auth_AuthenticateStaffSession_TokenHash = string;

export type Lib_Auth_AuthenticateStaffSession_Now = Date;

export type Lib_Auth_AuthenticateStaffSession_NowIso = string;

export type Lib_Auth_AuthenticateStaffSession_Row = Shared_DatabaseRow | undefined;

export type Lib_Auth_AuthenticateStaffSession_Settings = Shared_AppSettings;

export type Lib_Auth_AuthenticateStaffSession_IdleCandidateMs = number;

export type Lib_Auth_AuthenticateStaffSession_AbsoluteMs = number;

export type Lib_Auth_AuthenticateStaffSession_NextIdleIso = string;

export type Lib_Auth_AuthenticateStaffSession_Person = Shared_UserSummary | undefined;

/**
 * Lib - Auth - Create First Admin.
 *
 * @since 1.0.0
 */
export type Lib_Auth_CreateFirstAdmin_Database = Database;

export type Lib_Auth_CreateFirstAdmin_Input_DisplayName = string | undefined;

export type Lib_Auth_CreateFirstAdmin_Input_FirstName = string | undefined;

export type Lib_Auth_CreateFirstAdmin_Input_LastName = string | undefined;

export type Lib_Auth_CreateFirstAdmin_Input_Password = string;

export type Lib_Auth_CreateFirstAdmin_Input_SetupCode = string;

export type Lib_Auth_CreateFirstAdmin_Input_SignInName = string;

export type Lib_Auth_CreateFirstAdmin_Input = {
  displayName?: Lib_Auth_CreateFirstAdmin_Input_DisplayName;
  firstName?: Lib_Auth_CreateFirstAdmin_Input_FirstName;
  lastName?: Lib_Auth_CreateFirstAdmin_Input_LastName;
  password: Lib_Auth_CreateFirstAdmin_Input_Password;
  setupCode: Lib_Auth_CreateFirstAdmin_Input_SetupCode;
  signInName: Lib_Auth_CreateFirstAdmin_Input_SignInName;
};

export type Lib_Auth_CreateFirstAdmin_Clock = Shared_Clock;

export type Lib_Auth_CreateFirstAdmin_Returns = Promise<Shared_StaffSignInResult>;

export type Lib_Auth_CreateFirstAdmin_FirstName = string;

export type Lib_Auth_CreateFirstAdmin_LastName = string;

export type Lib_Auth_CreateFirstAdmin_DisplayName = string;

export type Lib_Auth_CreateFirstAdmin_SignInName = string;

export type Lib_Auth_CreateFirstAdmin_PasswordHash = string;

export type Lib_Auth_CreateFirstAdmin_NormalizedSetupCode = string | undefined;

export type Lib_Auth_CreateFirstAdmin_SetupHash = string;

export type Lib_Auth_CreateFirstAdmin_Now = Date;

export type Lib_Auth_CreateFirstAdmin_NowIso = string;

export type Lib_Auth_CreateFirstAdmin_AdminCountRow = Shared_DatabaseRow | undefined;

export type Lib_Auth_CreateFirstAdmin_LinkRow = Shared_DatabaseRow | undefined;

export type Lib_Auth_CreateFirstAdmin_PersonResult = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Auth_CreateFirstAdmin_PersonId = number;

export type Lib_Auth_CreateFirstAdmin_Person = Shared_UserSummary | undefined;

export type Lib_Auth_CreateFirstAdmin_Session = {
  sessionId: number;
  sessionToken: string;
};

/**
 * Lib - Auth - Create Staff Session.
 *
 * @since 1.0.0
 */
export type Lib_Auth_CreateStaffSession_Database = Database;

export type Lib_Auth_CreateStaffSession_PersonId = number;

export type Lib_Auth_CreateStaffSession_Clock = Shared_Clock;

export type Lib_Auth_CreateStaffSession_Returns_SessionId = number;

export type Lib_Auth_CreateStaffSession_Returns_SessionToken = string;

export type Lib_Auth_CreateStaffSession_Returns = {
  sessionId: Lib_Auth_CreateStaffSession_Returns_SessionId;
  sessionToken: Lib_Auth_CreateStaffSession_Returns_SessionToken;
};

export type Lib_Auth_CreateStaffSession_Settings = Shared_AppSettings;

export type Lib_Auth_CreateStaffSession_Now = Date;

export type Lib_Auth_CreateStaffSession_NowIso = string;

export type Lib_Auth_CreateStaffSession_IdleExpiresIso = string;

export type Lib_Auth_CreateStaffSession_AbsoluteExpiresIso = string;

export type Lib_Auth_CreateStaffSession_SessionToken = string;

export type Lib_Auth_CreateStaffSession_Result = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

/**
 * Lib - Auth - Dummy Password Hash.
 *
 * @since 1.0.0
 */
export type Lib_Auth_DummyPasswordHash = string;

/**
 * Lib - Auth - Find Matching Office Network.
 *
 * @since 1.0.0
 */
export type Lib_Auth_FindMatchingOfficeNetwork_Database = Database;

export type Lib_Auth_FindMatchingOfficeNetwork_ClientAddress = string | undefined;

export type Lib_Auth_FindMatchingOfficeNetwork_Returns = Shared_MatchedOfficeNetwork | undefined;

export type Lib_Auth_FindMatchingOfficeNetwork_Rows = Shared_DatabaseRows;

/**
 * Lib - Auth - Issue Phone Sign In Link.
 *
 * @since 1.0.0
 */
export type Lib_Auth_IssuePhoneSignInLink_Database = Database;

export type Lib_Auth_IssuePhoneSignInLink_PersonId = number;

export type Lib_Auth_IssuePhoneSignInLink_IssuedBy = number;

export type Lib_Auth_IssuePhoneSignInLink_Clock = Shared_Clock;

export type Lib_Auth_IssuePhoneSignInLink_Returns = Shared_AccessLinkIssued;

export type Lib_Auth_IssuePhoneSignInLink_Person = Shared_PersonSummary | undefined;

export type Lib_Auth_IssuePhoneSignInLink_Token = string;

export type Lib_Auth_IssuePhoneSignInLink_ExpiresAt = string;

/**
 * Lib - Auth - Issue Set Password Link.
 *
 * @since 1.0.0
 */
export type Lib_Auth_IssueSetPasswordLink_Database = Database;

export type Lib_Auth_IssueSetPasswordLink_PersonId = number;

export type Lib_Auth_IssueSetPasswordLink_IssuedBy = number | null;

export type Lib_Auth_IssueSetPasswordLink_Clock = Shared_Clock;

export type Lib_Auth_IssueSetPasswordLink_Returns = Shared_AccessLinkIssued;

export type Lib_Auth_IssueSetPasswordLink_Person = Shared_UserSummary | undefined;

export type Lib_Auth_IssueSetPasswordLink_Token = string;

export type Lib_Auth_IssueSetPasswordLink_ExpiresAt = string;

/**
 * Lib - Auth - Minimum Password Length.
 *
 * @since 1.0.0
 */
export type Lib_Auth_MinimumPasswordLength = number;

/**
 * Lib - Auth - Pair Own Device.
 *
 * @since 1.0.0
 */
export type Lib_Auth_PairOwnDevice_Database = Database;

export type Lib_Auth_PairOwnDevice_Input_ClientAddress = string | undefined;

export type Lib_Auth_PairOwnDevice_Input_Label = string | undefined;

export type Lib_Auth_PairOwnDevice_Input_PersonId = number;

export type Lib_Auth_PairOwnDevice_Input = {
  clientAddress: Lib_Auth_PairOwnDevice_Input_ClientAddress;
  label?: Lib_Auth_PairOwnDevice_Input_Label;
  personId: Lib_Auth_PairOwnDevice_Input_PersonId;
};

export type Lib_Auth_PairOwnDevice_Clock = Shared_Clock;

export type Lib_Auth_PairOwnDevice_Returns = Shared_PhoneSignInResult;

export type Lib_Auth_PairOwnDevice_MatchedNetwork = Shared_MatchedOfficeNetwork | undefined;

export type Lib_Auth_PairOwnDevice_Person = Shared_PersonSummary | undefined;

export type Lib_Auth_PairOwnDevice_Now = Date;

export type Lib_Auth_PairOwnDevice_NowIso = string;

export type Lib_Auth_PairOwnDevice_Settings = Shared_AppSettings;

export type Lib_Auth_PairOwnDevice_ExpiresAt = string;

export type Lib_Auth_PairOwnDevice_DeviceToken = string;

export type Lib_Auth_PairOwnDevice_Label = string;

export type Lib_Auth_PairOwnDevice_DeviceResult = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Auth_PairOwnDevice_DeviceId = number;

/**
 * Lib - Auth - Generate Setup Code.
 *
 * @since 1.0.0
 */
export type Lib_Auth_GenerateSetupCode_Characters = string;

export type Lib_Auth_GenerateSetupCode_Returns = string;

/**
 * Lib - Auth - Normalize Setup Code.
 *
 * @since 1.0.0
 */
export type Lib_Auth_NormalizeSetupCode_Value = string;

export type Lib_Auth_NormalizeSetupCode_Characters = string;

export type Lib_Auth_NormalizeSetupCode_Returns = string | undefined;

/**
 * Lib - Auth - Prepare First Admin Setup Claim.
 *
 * @since 1.0.0
 */
export type Lib_Auth_PrepareFirstAdminSetupClaim_Database = Database;

export type Lib_Auth_PrepareFirstAdminSetupClaim_Clock = Shared_Clock;

export type Lib_Auth_PrepareFirstAdminSetupClaim_Returns_Code = string;

export type Lib_Auth_PrepareFirstAdminSetupClaim_Returns_ExpiresAt = string;

export type Lib_Auth_PrepareFirstAdminSetupClaim_Returns = {
  code: Lib_Auth_PrepareFirstAdminSetupClaim_Returns_Code;
  expiresAt: Lib_Auth_PrepareFirstAdminSetupClaim_Returns_ExpiresAt;
} | undefined;

export type Lib_Auth_PrepareFirstAdminSetupClaim_AdminCountRow = Shared_DatabaseRow | undefined;

export type Lib_Auth_PrepareFirstAdminSetupClaim_Code = string;

export type Lib_Auth_PrepareFirstAdminSetupClaim_Now = Date;

export type Lib_Auth_PrepareFirstAdminSetupClaim_ExpiresAt = string;

/**
 * Lib - Auth - Prepare First Admin Setup Code.
 *
 * @since 1.0.0
 */
export type Lib_Auth_PrepareFirstAdminSetupCode_Database = Database;

export type Lib_Auth_PrepareFirstAdminSetupCode_Clock = Shared_Clock;

export type Lib_Auth_PrepareFirstAdminSetupCode_Claim = Lib_Auth_PrepareFirstAdminSetupClaim_Returns;

export type Lib_Auth_PrepareFirstAdminSetupCode_Returns = string | undefined;

/**
 * Lib - Auth - Setup Code Alphabet.
 *
 * @since 1.0.0
 */
export type Lib_Auth_SetupCodeAlphabet = string;

/**
 * Lib - Auth - Setup Code Duration Milliseconds.
 *
 * @since 1.0.0
 */
export type Lib_Auth_SetupCodeDurationMilliseconds = number;

/**
 * Lib - Auth - Redeem Phone Sign In Link.
 *
 * @since 1.0.0
 */
export type Lib_Auth_RedeemPhoneSignInLink_Database = Database;

export type Lib_Auth_RedeemPhoneSignInLink_Input_ClientAddress = string | undefined;

export type Lib_Auth_RedeemPhoneSignInLink_Input_Label = string | undefined;

export type Lib_Auth_RedeemPhoneSignInLink_Input_Token = string;

export type Lib_Auth_RedeemPhoneSignInLink_Input = {
  clientAddress: Lib_Auth_RedeemPhoneSignInLink_Input_ClientAddress;
  label?: Lib_Auth_RedeemPhoneSignInLink_Input_Label;
  token: Lib_Auth_RedeemPhoneSignInLink_Input_Token;
};

export type Lib_Auth_RedeemPhoneSignInLink_Clock = Shared_Clock;

export type Lib_Auth_RedeemPhoneSignInLink_Returns = Shared_PhoneSignInResult;

export type Lib_Auth_RedeemPhoneSignInLink_MatchedNetwork = Shared_MatchedOfficeNetwork | undefined;

export type Lib_Auth_RedeemPhoneSignInLink_Now = Date;

export type Lib_Auth_RedeemPhoneSignInLink_NowIso = string;

export type Lib_Auth_RedeemPhoneSignInLink_TokenHash = string;

export type Lib_Auth_RedeemPhoneSignInLink_LinkRow = Shared_DatabaseRow | undefined;

export type Lib_Auth_RedeemPhoneSignInLink_PersonId = number;

export type Lib_Auth_RedeemPhoneSignInLink_Person = Shared_PersonSummary | undefined;

export type Lib_Auth_RedeemPhoneSignInLink_Settings = Shared_AppSettings;

export type Lib_Auth_RedeemPhoneSignInLink_ExpiresAt = string;

export type Lib_Auth_RedeemPhoneSignInLink_DeviceToken = string;

export type Lib_Auth_RedeemPhoneSignInLink_Label = string;

export type Lib_Auth_RedeemPhoneSignInLink_DeviceResult = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_Auth_RedeemPhoneSignInLink_DeviceId = number;

/**
 * Lib - Auth - Redeem Set Password Link.
 *
 * @since 1.0.0
 */
export type Lib_Auth_RedeemSetPasswordLink_Database = Database;

export type Lib_Auth_RedeemSetPasswordLink_Input_Password = string;

export type Lib_Auth_RedeemSetPasswordLink_Input_SignInName = string | undefined;

export type Lib_Auth_RedeemSetPasswordLink_Input_Token = string;

export type Lib_Auth_RedeemSetPasswordLink_Input = {
  password: Lib_Auth_RedeemSetPasswordLink_Input_Password;
  signInName?: Lib_Auth_RedeemSetPasswordLink_Input_SignInName;
  token: Lib_Auth_RedeemSetPasswordLink_Input_Token;
};

export type Lib_Auth_RedeemSetPasswordLink_Clock = Shared_Clock;

export type Lib_Auth_RedeemSetPasswordLink_Returns = Promise<Shared_StaffSignInResult>;

export type Lib_Auth_RedeemSetPasswordLink_PasswordHash = string;

export type Lib_Auth_RedeemSetPasswordLink_Now = Date;

export type Lib_Auth_RedeemSetPasswordLink_NowIso = string;

export type Lib_Auth_RedeemSetPasswordLink_TokenHash = string;

export type Lib_Auth_RedeemSetPasswordLink_LinkRow = Shared_DatabaseRow | undefined;

export type Lib_Auth_RedeemSetPasswordLink_PersonId = number;

export type Lib_Auth_RedeemSetPasswordLink_Person = Shared_UserSummary | undefined;

export type Lib_Auth_RedeemSetPasswordLink_NextSignInName = string | null;

export type Lib_Auth_RedeemSetPasswordLink_UpdatedPerson = Shared_UserSummary | undefined;

export type Lib_Auth_RedeemSetPasswordLink_Session = {
  sessionId: number;
  sessionToken: string;
};

/**
 * Lib - Auth - Revoke Staff Session.
 *
 * @since 1.0.0
 */
export type Lib_Auth_RevokeStaffSession_Database = Database;

export type Lib_Auth_RevokeStaffSession_SessionId = number;

export type Lib_Auth_RevokeStaffSession_Clock = Shared_Clock;

export type Lib_Auth_RevokeStaffSession_Returns = void;

/**
 * Lib - Auth - Sign In With Password.
 *
 * @since 1.0.0
 */
export type Lib_Auth_SignInWithPassword_Database = Database;

export type Lib_Auth_SignInWithPassword_Input_Password = string;

export type Lib_Auth_SignInWithPassword_Input_SignInName = string;

export type Lib_Auth_SignInWithPassword_Input = {
  password: Lib_Auth_SignInWithPassword_Input_Password;
  signInName: Lib_Auth_SignInWithPassword_Input_SignInName;
};

export type Lib_Auth_SignInWithPassword_Clock = Shared_Clock;

export type Lib_Auth_SignInWithPassword_Returns = Promise<Shared_StaffSignInResult>;

export type Lib_Auth_SignInWithPassword_SignInName = string;

export type Lib_Auth_SignInWithPassword_Row = Shared_DatabaseRow | undefined;

export type Lib_Auth_SignInWithPassword_StoredHash = string;

export type Lib_Auth_SignInWithPassword_Valid = boolean;

export type Lib_Auth_SignInWithPassword_Person = Shared_UserSummary | undefined;

export type Lib_Auth_SignInWithPassword_Session = {
  sessionId: number;
  sessionToken: string;
};

/**
 * Lib - Auth - Sign Out Device.
 *
 * @since 1.0.0
 */
export type Lib_Auth_SignOutDevice_Database = Database;

export type Lib_Auth_SignOutDevice_PersonId = number;

export type Lib_Auth_SignOutDevice_DeviceId = number;

export type Lib_Auth_SignOutDevice_Context = Shared_ActorContext;

export type Lib_Auth_SignOutDevice_Returns = void;

export type Lib_Auth_SignOutDevice_Clock = Shared_Clock;

export type Lib_Auth_SignOutDevice_NowIso = string;

export type Lib_Auth_SignOutDevice_DeviceRow = Shared_DatabaseRow | undefined;

export type Lib_Auth_SignOutDevice_Person = Shared_PersonSummary | undefined;

export type Lib_Auth_SignOutDevice_PersonLabel = string;
