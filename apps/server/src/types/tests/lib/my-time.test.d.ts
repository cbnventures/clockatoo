import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_DatabaseRows,
  Shared_FakeClock,
  Shared_HistoryRecords,
  Shared_PersonSummary,
  Shared_ReviewItemRecords,
  Shared_TimesheetTotals,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - My Time - My Time.
 *
 * @since 1.0.0
 */
export type Tests_Lib_MyTime_MyTime_Directory = string;

export type Tests_Lib_MyTime_MyTime_Clock = Shared_FakeClock;

export type Tests_Lib_MyTime_MyTime_Records = Database | undefined;

export type Tests_Lib_MyTime_MyTime_Evidence = Database | undefined;

/**
 * Tests - Lib - My Time - My Time - Returns Own Entries Edit Trail And Fix Requests Without Logging Evidence Views.
 *
 * @since 1.0.0
 */
export type Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Admin = Shared_UserSummary;

export type Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Jane = Shared_PersonSummary;

export type Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Sam = Shared_PersonSummary;

export type Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Link = {
  expiresAt: string;
  token: string;
};

export type Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Device = {
  deviceId: number;
  deviceToken: string;
  label: string;
  person: Shared_PersonSummary;
};

export type Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Result = {
  editTrail: Shared_HistoryRecords;
  fixRequests: Shared_ReviewItemRecords;
  mealDeductionEnabled: boolean;
  totals: Shared_TimesheetTotals;
};

export type Tests_Lib_MyTime_MyTime_ReturnsOwnEntriesEditTrailAndFixRequestsWithoutLoggingEvidenceViews_Views = Shared_DatabaseRows;
