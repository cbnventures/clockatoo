import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_PersonSummary,
  Shared_RuleSnapshot,
  Shared_RuleVersionRecord,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Time Rules - Time Rules Engine.
 *
 * @since 1.0.0
 */
export type Tests_Lib_TimeRules_TimeRulesEngine_Directory = string;

export type Tests_Lib_TimeRules_TimeRulesEngine_Clock = Shared_FakeClock;

export type Tests_Lib_TimeRules_TimeRulesEngine_Records = Database | undefined;

export type Tests_Lib_TimeRules_TimeRulesEngine_Db = Database;

export type Tests_Lib_TimeRules_TimeRulesEngine_Person = Shared_PersonSummary;

export type Tests_Lib_TimeRules_TimeRulesEngine_User = Shared_UserSummary;

export type Tests_Lib_TimeRules_TimeRulesEngine_RuleVersion = Shared_RuleVersionRecord;

export type Tests_Lib_TimeRules_TimeRulesEngine_RuleSnapshot = Shared_RuleSnapshot;

export type Tests_Lib_TimeRules_TimeRulesEngine_PayrollResult = ReturnType<typeof import('../../../lib/time-rules.js').computePersonPeriodPayroll>;

export type Tests_Lib_TimeRules_TimeRulesEngine_Number = number;

export type Tests_Lib_TimeRules_TimeRulesEngine_String = string;
