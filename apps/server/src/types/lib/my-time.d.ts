import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AppSettings,
  Shared_Clock,
  Shared_DatabaseRows,
  Shared_HistoryRecords,
  Shared_PayPeriodSummaries,
  Shared_PayPeriodSummary,
  Shared_PeriodPersonSignoff,
  Shared_PersonSummary,
  Shared_ReviewItemRecords,
  Shared_TimesheetTotals,
  Shared_TimesheetWeekGroups,
} from '../shared.d.ts';

/**
 * Lib - My Time - Get My Time.
 *
 * @since 1.0.0
 */
export type Lib_MyTime_GetMyTime_Records = Database;

export type Lib_MyTime_GetMyTime_Evidence = Database | undefined;

export type Lib_MyTime_GetMyTime_Person = Shared_PersonSummary;

export type Lib_MyTime_GetMyTime_PayPeriodId = number | undefined;

export type Lib_MyTime_GetMyTime_Clock = Shared_Clock;

export type Lib_MyTime_GetMyTime_Returns_CanConfirm = boolean;

export type Lib_MyTime_GetMyTime_Returns_ConfirmationClearedByEdit = boolean;

export type Lib_MyTime_GetMyTime_Returns_EditTrail = Shared_HistoryRecords;

export type Lib_MyTime_GetMyTime_Returns_EmployeeConfirmationRequired = boolean;

export type Lib_MyTime_GetMyTime_Returns_FixRequests = Shared_ReviewItemRecords;

export type Lib_MyTime_GetMyTime_Returns_HasDstChangeNight = boolean;

export type Lib_MyTime_GetMyTime_Returns_HasWeekStillOpen = boolean;

export type Lib_MyTime_GetMyTime_Returns_HasWorkweekChanged = boolean;

export type Lib_MyTime_GetMyTime_Returns_MealDeductionEnabled = boolean;

export type Lib_MyTime_GetMyTime_Returns_PayPeriods = Shared_PayPeriodSummaries;

export type Lib_MyTime_GetMyTime_Returns_Period = Shared_PayPeriodSummary;

export type Lib_MyTime_GetMyTime_Returns_Person = Shared_PersonSummary;

export type Lib_MyTime_GetMyTime_Returns_Signoff = Shared_PeriodPersonSignoff;

export type Lib_MyTime_GetMyTime_Returns_Totals = Shared_TimesheetTotals;

export type Lib_MyTime_GetMyTime_Returns_Weeks = Shared_TimesheetWeekGroups;

export type Lib_MyTime_GetMyTime_Returns = {
  canConfirm: Lib_MyTime_GetMyTime_Returns_CanConfirm;
  confirmationClearedByEdit: Lib_MyTime_GetMyTime_Returns_ConfirmationClearedByEdit;
  editTrail: Lib_MyTime_GetMyTime_Returns_EditTrail;
  employeeConfirmationRequired: Lib_MyTime_GetMyTime_Returns_EmployeeConfirmationRequired;
  fixRequests: Lib_MyTime_GetMyTime_Returns_FixRequests;
  hasDstChangeNight: Lib_MyTime_GetMyTime_Returns_HasDstChangeNight;
  hasWeekStillOpen: Lib_MyTime_GetMyTime_Returns_HasWeekStillOpen;
  hasWorkweekChanged: Lib_MyTime_GetMyTime_Returns_HasWorkweekChanged;
  mealDeductionEnabled: Lib_MyTime_GetMyTime_Returns_MealDeductionEnabled;
  payPeriods: Lib_MyTime_GetMyTime_Returns_PayPeriods;
  period: Lib_MyTime_GetMyTime_Returns_Period;
  person: Lib_MyTime_GetMyTime_Returns_Person;
  signoff: Lib_MyTime_GetMyTime_Returns_Signoff;
  totals: Lib_MyTime_GetMyTime_Returns_Totals;
  weeks: Lib_MyTime_GetMyTime_Returns_Weeks;
};

export type Lib_MyTime_GetMyTime_Settings = Shared_AppSettings;

export type Lib_MyTime_GetMyTime_Timesheet = {
  hasDstChangeNight: boolean;
  hasWeekStillOpen: boolean;
  hasWorkweekChanged: boolean;
  mealDeductionEnabled: boolean;
  payPeriods: Shared_PayPeriodSummaries;
  period: Shared_PayPeriodSummary;
  person: Shared_PersonSummary;
  signoff: Shared_PeriodPersonSignoff;
  totals: Shared_TimesheetTotals;
  weeks: Shared_TimesheetWeekGroups;
};

export type Lib_MyTime_GetMyTime_EditTrail = Shared_HistoryRecords;

export type Lib_MyTime_GetMyTime_RequestRows = Shared_DatabaseRows;

export type Lib_MyTime_GetMyTime_FixRequests = Shared_ReviewItemRecords;

export type Lib_MyTime_GetMyTime_Bool = boolean;
