import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_DatabaseRows,
  Shared_FakeClock,
  Shared_PersonSummary,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Today - Today Board.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Today_TodayBoard_Directory = string;

export type Tests_Lib_Today_TodayBoard_Clock = Shared_FakeClock;

export type Tests_Lib_Today_TodayBoard_Records = Database | undefined;

export type Tests_Lib_Today_TodayBoard_Evidence = Database | undefined;

/**
 * Tests - Lib - Today - Today Board - Summarizes Live Status Hours Near Overtime Refused Count And Logs Location Views.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Admin = Shared_UserSummary;

export type Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Manager = Shared_UserSummary;

export type Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Employee = Shared_PersonSummary;

export type Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Link = {
  expiresAt: string;
  token: string;
};

export type Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Device = {
  deviceId: number;
  deviceToken: string;
  label: string;
  person: Shared_PersonSummary;
};

export type Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Board = {
  cards: {
    displayName: string;
    latestPunch: {
      hasPhoto: boolean;
      location: {
        hasCoordinates: boolean;
      } | null;
    } | null;
    minutesToday: number;
    openFlags: unknown[];
    overtimeStatus: string;
    personId: number;
    status: string;
    workweekWorkedMinutes: number;
  }[];
  clockedInCount: number;
  needsReviewCount: number;
  refusedTodayCount: number;
  totalCount: number;
};

export type Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_EmployeeCard = Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_Board['cards'][number] | undefined;

export type Tests_Lib_Today_TodayBoard_SummarizesLiveStatusHoursNearOvertimeRefusedCountAndLogsLocationViews_ViewRows = Shared_DatabaseRows;
