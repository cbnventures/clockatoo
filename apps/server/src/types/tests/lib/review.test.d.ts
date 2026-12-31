import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_HistoryVerification,
  Shared_PersonSummary,
  Shared_ReviewItemRecord,
  Shared_TimeEntryRecord,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Review - Review Queue And Fix Requests.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Review_ReviewQueueAndFixRequests_Directory = string;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_Clock = Shared_FakeClock;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_Records = Database | undefined;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_Evidence = Database | undefined;

/**
 * Tests - Lib - Review - Review Queue And Fix Requests - Handles Flags Bulk Accept Fix Requests Approval Decline And Role Limits.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Db = Database;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Admin = Shared_UserSummary;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Manager = Shared_UserSummary;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Employee = Shared_PersonSummary;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Link = {
  expiresAt: string;
  token: string;
};

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Device = {
  deviceId: number;
  deviceToken: string;
  label: string;
  person: Shared_PersonSummary;
};

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Request = Shared_ReviewItemRecord;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Queue = {
  items: Shared_ReviewItemRecord[];
  openCounts: {
    flags: number;
    refusedToday: number;
    requests: number;
    total: number;
  };
  refusedPunches: unknown[];
};

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_FlagItem = Shared_ReviewItemRecord | undefined;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Approved = {
  entry: Shared_TimeEntryRecord;
  item: Shared_ReviewItemRecord;
};

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Declined = Shared_ReviewItemRecord;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_BulkResult = {
  acceptedIds: number[];
  count: number;
};

export type Tests_Lib_Review_ReviewQueueAndFixRequests_HandlesFlagsBulkAcceptFixRequestsApprovalDeclineAndRoleLimits_Verification = Shared_HistoryVerification;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_ShortMealBreak_HistoryRow = Record<string, unknown> | undefined;

export type Tests_Lib_Review_ReviewQueueAndFixRequests_ShortMealBreak_Items = Shared_ReviewItemRecord[];
