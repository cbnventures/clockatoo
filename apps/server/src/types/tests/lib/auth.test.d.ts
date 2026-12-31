import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_AccessLinkIssued,
  Shared_AuthenticatedDevice,
  Shared_AuthenticatedStaff,
  Shared_FakeClock,
  Shared_PersonSummary,
  Shared_PhoneSignInResult,
  Shared_StaffSignInResult,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Auth - Authentication.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Auth_Authentication_Directory = string;

export type Tests_Lib_Auth_Authentication_Database = Database | undefined;

export type Tests_Lib_Auth_Authentication_ActiveDatabase = Database;

export type Tests_Lib_Auth_Authentication_Clock = Shared_FakeClock;

/**
 * Tests - Lib - Auth - Authentication - Creates The First Admin From The One Time Setup Code And Refuses Reuse.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Auth_Authentication_CreatesTheFirstAdminFromTheOneTimeSetupCodeAndRefusesReuse_SetupCode = string | undefined;

export type Tests_Lib_Auth_Authentication_CreatesTheFirstAdminFromTheOneTimeSetupCodeAndRefusesReuse_Created = Shared_StaffSignInResult;

export type Tests_Lib_Auth_Authentication_CreatesTheFirstAdminFromTheOneTimeSetupCodeAndRefusesReuse_Staff = Shared_AuthenticatedStaff | undefined;

/**
 * Tests - Lib - Auth - Authentication - Formats Normalizes And Expires Setup Codes Like The Fleet.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_Code = string;

export type Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_ExpiredClaim = {
  code: string;
  expiresAt: string;
} | undefined;

export type Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_Claim = {
  code: string;
  expiresAt: string;
} | undefined;

export type Tests_Lib_Auth_Authentication_FormatsNormalizesAndExpiresSetupCodesLikeTheFleet_Created = Shared_StaffSignInResult;

/**
 * Tests - Lib - Auth - Authentication - Issues And Redeems One Time Password Links And Revokes Prior Sessions.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_SetupCode = string;

export type Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Admin = Shared_StaffSignInResult;

export type Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Manager = Shared_UserSummary;

export type Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Link = Shared_AccessLinkIssued;

export type Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_Redeemed = Shared_StaffSignInResult;

export type Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_FirstSession = Shared_AuthenticatedStaff | undefined;

export type Tests_Lib_Auth_Authentication_IssuesAndRedeemsOneTimePasswordLinksAndRevokesPriorSessions_PriorDevice = string;

/**
 * Tests - Lib - Auth - Authentication - Requires Office Network And 15 Minute Expiry For Phone Sign In Links.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_SetupCode = string;

export type Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Admin = Shared_StaffSignInResult;

export type Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Employee = Shared_PersonSummary;

export type Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Link = Shared_AccessLinkIssued;

export type Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_Redeemed = Shared_PhoneSignInResult;

export type Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_DeviceAuth = Shared_AuthenticatedDevice | undefined;

export type Tests_Lib_Auth_Authentication_RequiresOfficeNetworkAnd15MinuteExpiryForPhoneSignInLinks_ExpiredLink = Shared_AccessLinkIssued;

/**
 * Tests - Lib - Auth - Authentication - Signs Staff In With Password Enforces Idle And Absolute Expiry And Signs Out.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_SetupCode = string;

export type Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_Admin = Shared_StaffSignInResult;

export type Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_SignedIn = Shared_StaffSignInResult;

export type Tests_Lib_Auth_Authentication_SignsStaffInWithPasswordEnforcesIdleAndAbsoluteExpiryAndSignsOut_ActiveSession = Shared_AuthenticatedStaff | undefined;
