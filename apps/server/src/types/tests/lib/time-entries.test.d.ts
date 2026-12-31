import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_FakeClock,
  Shared_HistoryVerification,
  Shared_PersonSummary,
  Shared_PunchLocationEvidence,
  Shared_TimeEntryRecord,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Time Entries - Time Entries.
 *
 * @since 1.0.0
 */
export type Tests_Lib_TimeEntries_TimeEntries_Directory = string;

export type Tests_Lib_TimeEntries_TimeEntries_Clock = Shared_FakeClock;

export type Tests_Lib_TimeEntries_TimeEntries_Records = Database | undefined;

export type Tests_Lib_TimeEntries_TimeEntries_Evidence = Database | undefined;

export type Tests_Lib_TimeEntries_TimeEntries_Admin = Shared_UserSummary | undefined;

export type Tests_Lib_TimeEntries_TimeEntries_Manager = Shared_UserSummary | undefined;

export type Tests_Lib_TimeEntries_TimeEntries_Employee = Shared_PersonSummary | undefined;

/**
 * Tests - Lib - Time Entries - Time Entries - Adds Manager Entries With Reasons Enforces Overlap And Blocks Manager Own Time.
 *
 * @since 1.0.0
 */
export type Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_Db = Database;

export type Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_ManagerPerson = Shared_UserSummary;

export type Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_EmployeePerson = Shared_PersonSummary;

export type Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_ClientSite = Shared_TimeEntryRecord;

export type Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_Pto = Shared_TimeEntryRecord;

export type Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_AdminOwn = Shared_TimeEntryRecord;

export type Tests_Lib_TimeEntries_TimeEntries_AddsManagerEntriesWithReasonsEnforcesOverlapAndBlocksManagerOwnTime_Verification = Shared_HistoryVerification;

/**
 * Tests - Lib - Time Entries - Time Entries - Edits And Voids Entries With Correlated History Never Touching Punches And Clears Flags.
 *
 * @since 1.0.0
 */
export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_DeviceLink = {
  expiresAt: string;
  token: string;
};

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_SignedIn = {
  deviceId: number;
  deviceToken: string;
  label: string;
  person: Shared_PersonSummary;
};

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_PunchIn = {
  outcome: string;
  punch?: {
    id: number;
  };
  timeEntryId?: number;
};

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_EntryId = number;

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_PunchId = number;

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_ClockedOut = Shared_TimeEntryRecord;

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Edited = Shared_TimeEntryRecord;

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Voided = Shared_TimeEntryRecord;

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_EditRows = Shared_DatabaseRows;

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_OpenFlags = Shared_DatabaseRows;

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_PunchRow = Shared_DatabaseRow | undefined;

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_Timesheet = {
  canEdit: boolean;
  changes: unknown[];
  totals: {
    holidayMinutes: number;
    ptoMinutes: number;
    sickMinutes: number;
    totalMinutes: number;
    workedMinutes: number;
  };
  weeks: unknown[];
};

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_LocManager = Shared_PunchLocationEvidence | 'forbidden' | 'not_found';

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_LocEmployee = Shared_PunchLocationEvidence | 'forbidden' | 'not_found';

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_LocForbidden = Shared_PunchLocationEvidence | 'forbidden' | 'not_found';

export type Tests_Lib_TimeEntries_TimeEntries_EditsAndVoidsEntriesWithCorrelatedHistoryNeverTouchingPunchesAndClearsFlags_ViewRows = Shared_DatabaseRows;
