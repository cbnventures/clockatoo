import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import {
  CustomSelect,
  FieldError,
} from '../components/form-controls.js';
import {
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
} from '../lib/api.js';
import {
  formatIsoDateToken,
  labelWeekday,
  labelWorkweekHour,
  payPeriodTypeOptions,
  roundingOptions,
  weekdayOptions,
  workweekHourOptions,
} from '../lib/formatters.js';
import { Icon } from '../primitives.tsx';
import { useDialogFocus } from '../use-dialog-focus.ts';
import { useEscapeKey } from '../use-escape-key.ts';

import type {
  Web_Views_RulesView_Bool,
  Web_Views_RulesView_BoolRef,
  Web_Views_RulesView_BoolState,
  Web_Views_RulesView_Data,
  Web_Views_RulesView_DataState,
  Web_Views_RulesView_DialogRef,
  Web_Views_RulesView_ErrorRef,
  Web_Views_RulesView_FieldErrorState,
  Web_Views_RulesView_FieldMap,
  Web_Views_RulesView_GenericResult,
  Web_Views_RulesView_MessageState,
  Web_Views_RulesView_Number,
  Web_Views_RulesView_Props,
  Web_Views_RulesView_Returns,
  Web_Views_RulesView_RulesResponse,
  Web_Views_RulesView_RulesResult,
  Web_Views_RulesView_SelectOptions,
  Web_Views_RulesView_String,
  Web_Views_RulesView_StringState,
  Web_Views_RulesView_SubmitHandler,
  Web_Views_RulesView_ValidateIntRange_Max,
  Web_Views_RulesView_ValidateIntRange_Min,
  Web_Views_RulesView_ValidateIntRange_Parsed,
  Web_Views_RulesView_ValidateIntRange_Returns,
  Web_Views_RulesView_ValidateIntRange_Value,
  Web_Views_RulesView_Versions,
  Web_Views_RulesView_VoidAsync,
  Web_Views_RulesView_VoidFn,
} from '@/types/web/views/rules-view.d.ts';

/**
 * Rules View - Capture Action Options.
 *
 * Choices for handling blocked or failed camera/GPS capture and outside-area
 * punches in Settings -> Rules.
 *
 * @since 1.0.0
 */
const captureActionOptions: Web_Views_RulesView_SelectOptions = [
  {
    label: 'Refuse with help steps',
    value: 'refuse',
  },
  {
    label: 'Accept and flag for review',
    value: 'accept_and_flag',
  },
];

/**
 * Rules View - Confirmation Options.
 *
 * Choices for whether employee confirmation is optional or required before
 * approving a timesheet.
 *
 * @since 1.0.0
 */
const confirmationOptions: Web_Views_RulesView_SelectOptions = [
  {
    label: 'Not required (optional)',
    value: 'false',
  },
  {
    label: 'Required before approval',
    value: 'true',
  },
];

/**
 * Rules View - Rules View.
 *
 * Renders Settings -> Rules covering pay period schedules, future-only
 * workweek-start changes under 29 CFR 778.302, dated overtime/break/meal/
 * rounding rules with state warnings, and flag/approval settings.
 *
 * @param {Web_Views_RulesView_Props} props - Props.
 *
 * @returns {Web_Views_RulesView_Returns}
 *
 * @since 1.0.0
 */
export function RulesView(props: Web_Views_RulesView_Props): Web_Views_RulesView_Returns {
  const isAdmin: Web_Views_RulesView_Bool = props['currentRole'] === 'admin';
  const dataState: Web_Views_RulesView_DataState = useState<Web_Views_RulesView_Data>(undefined);
  const loadingState: Web_Views_RulesView_BoolState = useState(true);
  const busyState: Web_Views_RulesView_BoolState = useState(false);
  const errorState: Web_Views_RulesView_MessageState = useState<string | undefined>(undefined);
  const successState: Web_Views_RulesView_MessageState = useState<string | undefined>(undefined);

  // Pay period form state.
  const payPeriodTypeState: Web_Views_RulesView_StringState = useState('biweekly');
  const payPeriodAnchorState: Web_Views_RulesView_StringState = useState('');
  const payPeriodErrorsState: Web_Views_RulesView_FieldErrorState = useState({});

  // Workweek change form state.
  const workweekFormOpenState: Web_Views_RulesView_BoolState = useState(false);
  const workweekErrorState: Web_Views_RulesView_MessageState = useState<string | undefined>(undefined);
  const workweekErrorRef: Web_Views_RulesView_ErrorRef = useRef<HTMLDivElement | null>(null);
  const newWorkweekDayState: Web_Views_RulesView_StringState = useState('0');
  const newWorkweekHourState: Web_Views_RulesView_StringState = useState('0');
  const workweekEffectiveDateState: Web_Views_RulesView_StringState = useState('');
  const workweekReasonState: Web_Views_RulesView_StringState = useState('');
  const workweekErrorsState: Web_Views_RulesView_FieldErrorState = useState({});
  const workweekDialogTitleId: Web_Views_RulesView_String = useId();
  const workweekDialogOpen: Web_Views_RulesView_Bool = workweekFormOpenState[0] === true && isAdmin === true;
  const workweekDialogRef: Web_Views_RulesView_DialogRef = useDialogFocus(workweekDialogOpen);
  const workweekBackdropPointerDownRef: Web_Views_RulesView_BoolRef = useRef(false);

  /**
   * Rules View - Rules View - Close Workweek Modal.
   *
   * Closes the Change workweek start modal unless a submission is in flight,
   * clearing inline field and modal errors.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeWorkweekModal: Web_Views_RulesView_VoidFn = () => {
    if (busyState[0] === true) {
      return;
    }

    workweekFormOpenState[1](false);

    workweekErrorState[1](undefined);

    workweekErrorsState[1]({});

    return;
  };

  useEscapeKey(() => {
    closeWorkweekModal();

    return;
  }, workweekDialogOpen);

  useEffect(() => {
    if (workweekErrorState[0] !== undefined && workweekErrorRef['current'] !== null) {
      workweekErrorRef['current'].focus();
    }

    return;
  }, [workweekErrorState[0]]);

  // Dated time-rules form state.
  const weeklyOvertimeState: Web_Views_RulesView_StringState = useState('40');
  const paidShortBreakState: Web_Views_RulesView_StringState = useState('20');
  const shortMealUpperState: Web_Views_RulesView_StringState = useState('30');
  const mealDeductionEnabledState: Web_Views_RulesView_BoolState = useState(false);
  const mealDeductionMinutesState: Web_Views_RulesView_StringState = useState('30');
  const mealDeductionThresholdState: Web_Views_RulesView_StringState = useState('6');
  const roundingMinutesState: Web_Views_RulesView_StringState = useState('0');
  const timeRuleEffectiveDateState: Web_Views_RulesView_StringState = useState('');
  const timeRuleErrorsState: Web_Views_RulesView_FieldErrorState = useState({});

  // Flags and approval form state.
  const confirmRequiredState: Web_Views_RulesView_StringState = useState('false');
  const nearOvertimeState: Web_Views_RulesView_StringState = useState('36');
  const missingClockOutState: Web_Views_RulesView_StringState = useState('12');
  const shortShiftState: Web_Views_RulesView_StringState = useState('15');
  const unclearAccuracyState: Web_Views_RulesView_StringState = useState('100');
  const doubleTapState: Web_Views_RulesView_StringState = useState('60');
  const blockedCaptureState: Web_Views_RulesView_StringState = useState('refuse');
  const failedCaptureState: Web_Views_RulesView_StringState = useState('accept_and_flag');
  const outsideAreaActionState: Web_Views_RulesView_StringState = useState('accept_and_flag');
  const flagOutsideState: Web_Views_RulesView_BoolState = useState(true);
  const flagUnclearState: Web_Views_RulesView_BoolState = useState(true);
  const flagNoLocationState: Web_Views_RulesView_BoolState = useState(true);
  const flagNoPhotoState: Web_Views_RulesView_BoolState = useState(true);
  const flagShortShiftState: Web_Views_RulesView_BoolState = useState(true);
  const flagLongShiftState: Web_Views_RulesView_BoolState = useState(true);
  const flagsErrorsState: Web_Views_RulesView_FieldErrorState = useState({});

  /**
   * Rules View - Rules View - Load Rules.
   *
   * Fetches current rules, defaults, upcoming rule_versions, and next workweek
   * start date from GET /api/v1/rules and hydrates every form control.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadRules: Web_Views_RulesView_VoidAsync = async () => {
    loadingState[1](true);

    const result: Web_Views_RulesView_RulesResult = await apiRequest<Web_Views_RulesView_RulesResponse>('/api/v1/rules');

    loadingState[1](false);

    if (result['ok'] === true && result['data'] !== undefined) {
      const payload: Web_Views_RulesView_RulesResponse = result['data'];

      dataState[1](payload);

      payPeriodTypeState[1](payload['settings']['pay_period_type']);

      payPeriodAnchorState[1](payload['settings']['pay_period_anchor_date'] ?? '');

      newWorkweekDayState[1](String(payload['latestRules']['workweek_start_day']));

      newWorkweekHourState[1](String(payload['latestRules']['workweek_start_hour']));

      weeklyOvertimeState[1](String(payload['latestRules']['weekly_overtime_hours']));

      paidShortBreakState[1](String(payload['latestRules']['paid_short_break_minutes']));

      shortMealUpperState[1](String(payload['latestRules']['short_meal_break_upper_minutes']));

      mealDeductionEnabledState[1](payload['latestRules']['meal_deduction_enabled']);

      mealDeductionMinutesState[1](String(payload['latestRules']['meal_deduction_minutes']));

      mealDeductionThresholdState[1](String(payload['latestRules']['meal_deduction_threshold_hours']));

      roundingMinutesState[1](String(payload['latestRules']['rounding_minutes']));

      timeRuleEffectiveDateState[1](payload['nextWorkweekStartDate']);

      confirmRequiredState[1](String(payload['settings']['employee_confirmation_required']));

      nearOvertimeState[1](String(payload['settings']['near_overtime_hours']));

      missingClockOutState[1](String(payload['settings']['missing_clock_out_hours']));

      shortShiftState[1](String(payload['settings']['short_shift_minutes']));

      unclearAccuracyState[1](String(payload['settings']['location_unclear_accuracy_m']));

      doubleTapState[1](String(payload['settings']['double_tap_guard_seconds']));

      blockedCaptureState[1](payload['settings']['blocked_capture_action']);

      failedCaptureState[1](payload['settings']['failed_capture_action']);

      outsideAreaActionState[1](payload['settings']['outside_area_action']);

      flagOutsideState[1](payload['settings']['flag_outside_area_enabled']);

      flagUnclearState[1](payload['settings']['flag_location_unclear_enabled']);

      flagNoLocationState[1](payload['settings']['flag_no_location_enabled']);

      flagNoPhotoState[1](payload['settings']['flag_no_photo_enabled']);

      flagShortShiftState[1](payload['settings']['flag_short_shift_enabled']);

      flagLongShiftState[1](payload['settings']['flag_long_shift_enabled']);

      errorState[1](undefined);

      return;
    }

    errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load rules.');

    return;
  };

  useEffect(() => {
    loadRules().catch(() => undefined);

    return;
  }, []);

  /**
   * Rules View - Rules View - Handle Save Pay Period.
   *
   * Saves pay period schedule changes through PATCH /api/v1/settings so the
   * current pay period stays intact and the new schedule starts next period.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSavePayPeriod: Web_Views_RulesView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_RulesView_FieldMap = {};
    const needsAnchor: Web_Views_RulesView_Bool = payPeriodTypeState[0] === 'weekly' || payPeriodTypeState[0] === 'biweekly';

    if (needsAnchor === true && payPeriodAnchorState[0].trim() === '') {
      Reflect.set(nextErrors, 'pay_period_anchor_date', 'Fill in this field.');
    }

    if (Object.keys(nextErrors).length > 0) {
      payPeriodErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    payPeriodErrorsState[1]({});

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_RulesView_GenericResult = await apiRequest('/api/v1/settings', {
      body: {
        pay_period_anchor_date: (payPeriodAnchorState[0].trim() === '') ? null : payPeriodAnchorState[0].trim(),
        pay_period_type: payPeriodTypeState[0],
      },
      method: 'PATCH',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save pay period schedule.');

      payPeriodErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    successState[1]('Saved pay period schedule. Changes take effect starting from the next period.');

    await loadRules();

    await props.onSessionRefresh();

    return;
  };

  /**
   * Rules View - Rules View - Handle Schedule Workweek Change.
   *
   * Validates the required written reason and future start date and posts a
   * dated workweek-start change to POST /api/v1/rules/versions.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleScheduleWorkweekChange: Web_Views_RulesView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_RulesView_FieldMap = {};

    if (workweekEffectiveDateState[0].trim() === '') {
      Reflect.set(nextErrors, 'effectiveDate', 'Fill in this field.');
    }

    if (workweekReasonState[0].trim() === '') {
      Reflect.set(nextErrors, 'reason', 'Fill in this field.');
    }

    if (Object.keys(nextErrors).length > 0) {
      workweekErrorsState[1](nextErrors);

      workweekErrorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    workweekErrorsState[1]({});

    workweekErrorState[1](undefined);

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_RulesView_GenericResult = await apiRequest('/api/v1/rules/versions', {
      body: {
        effectiveDate: workweekEffectiveDateState[0].trim(),
        patch: {
          workweek_start_day: Number(newWorkweekDayState[0]),
          workweek_start_hour: Number(newWorkweekHourState[0]),
        },
        reason: workweekReasonState[0].trim(),
      },
      method: 'POST',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      workweekErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not schedule workweek change.');

      workweekErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    workweekFormOpenState[1](false);

    workweekErrorState[1](undefined);

    workweekReasonState[1]('');

    workweekEffectiveDateState[1]('');

    successState[1]('Scheduled workweek start change. The transition week will calculate overtime both ways.');

    await loadRules();

    return;
  };

  /**
   * Rules View - Rules View - Handle Save Dated Time Rules.
   *
   * Validates overtime, break, meal deduction, and rounding fields and saves a
   * future dated rule version without altering past workweeks.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSaveDatedTimeRules: Web_Views_RulesView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_RulesView_FieldMap = {};
    const overtimeNum: Web_Views_RulesView_Number = Number(weeklyOvertimeState[0]);
    const shortBreakNum: Web_Views_RulesView_Number = Number(paidShortBreakState[0]);
    const mealUpperNum: Web_Views_RulesView_Number = Number(shortMealUpperState[0]);
    const mealDeductMin: Web_Views_RulesView_Number = Number(mealDeductionMinutesState[0]);
    const mealDeductHours: Web_Views_RulesView_Number = Number(mealDeductionThresholdState[0]);
    const overtimeErr: Web_Views_RulesView_ValidateIntRange_Returns = validateIntRange(weeklyOvertimeState[0], 1, 40);
    const shortBreakErr: Web_Views_RulesView_ValidateIntRange_Returns = validateIntRange(paidShortBreakState[0], 20, 60);
    const mealUpperErr: Web_Views_RulesView_ValidateIntRange_Returns = validateIntRange(shortMealUpperState[0], 30, 60);
    const mealDeductMinErr: Web_Views_RulesView_ValidateIntRange_Returns = validateIntRange(mealDeductionMinutesState[0], 30, 60);
    const mealDeductHoursErr: Web_Views_RulesView_ValidateIntRange_Returns = validateIntRange(mealDeductionThresholdState[0], 4, 12);

    if (overtimeErr !== undefined) {
      Reflect.set(nextErrors, 'weekly_overtime_hours', overtimeErr);
    }

    if (shortBreakErr !== undefined) {
      Reflect.set(nextErrors, 'paid_short_break_minutes', shortBreakErr);
    }

    if (mealUpperErr !== undefined) {
      Reflect.set(nextErrors, 'short_meal_break_upper_minutes', mealUpperErr);
    } else if (mealUpperNum < shortBreakNum) {
      Reflect.set(nextErrors, 'short_meal_break_upper_minutes', 'Must be at least the paid short break length.');
    }

    if (mealDeductMinErr !== undefined) {
      Reflect.set(nextErrors, 'meal_deduction_minutes', mealDeductMinErr);
    }

    if (mealDeductHoursErr !== undefined) {
      Reflect.set(nextErrors, 'meal_deduction_threshold_hours', mealDeductHoursErr);
    }

    if (Object.keys(nextErrors).length > 0) {
      timeRuleErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    timeRuleErrorsState[1]({});

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_RulesView_GenericResult = await apiRequest('/api/v1/rules/versions', {
      body: {
        effectiveDate: (timeRuleEffectiveDateState[0].trim() === '') ? undefined : timeRuleEffectiveDateState[0].trim(),
        patch: {
          meal_deduction_enabled: mealDeductionEnabledState[0],
          meal_deduction_minutes: mealDeductMin,
          meal_deduction_threshold_hours: mealDeductHours,
          paid_short_break_minutes: shortBreakNum,
          rounding_minutes: Number(roundingMinutesState[0]),
          short_meal_break_upper_minutes: mealUpperNum,
          weekly_overtime_hours: overtimeNum,
        },
      },
      method: 'POST',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save time rules.');

      timeRuleErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    successState[1]('Scheduled updated time rules starting from the next workweek. Past weeks stay unchanged.');

    await loadRules();

    return;
  };

  /**
   * Rules View - Rules View - Handle Save Flags And Approval.
   *
   * Saves flag toggles, thresholds, capture policies, and employee confirmation
   * preference through PATCH /api/v1/settings.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSaveFlagsAndApproval: Web_Views_RulesView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_RulesView_FieldMap = {};
    const nearOtNum: Web_Views_RulesView_Number = Number(nearOvertimeState[0]);
    const missingHoursNum: Web_Views_RulesView_Number = Number(missingClockOutState[0]);
    const shortShiftNum: Web_Views_RulesView_Number = Number(shortShiftState[0]);
    const unclearNum: Web_Views_RulesView_Number = Number(unclearAccuracyState[0]);
    const doubleTapNum: Web_Views_RulesView_Number = Number(doubleTapState[0]);
    const nearOtErr: Web_Views_RulesView_ValidateIntRange_Returns = validateIntRange(nearOvertimeState[0], 1, 40);
    const missingHoursErr: Web_Views_RulesView_ValidateIntRange_Returns = validateIntRange(missingClockOutState[0], 4, 24);
    const shortShiftErr: Web_Views_RulesView_ValidateIntRange_Returns = validateIntRange(shortShiftState[0], 1, 60);
    const unclearErr: Web_Views_RulesView_ValidateIntRange_Returns = validateIntRange(unclearAccuracyState[0], 10, 1000);
    const doubleTapErr: Web_Views_RulesView_ValidateIntRange_Returns = validateIntRange(doubleTapState[0], 0, 600);

    if (nearOtErr !== undefined) {
      Reflect.set(nextErrors, 'near_overtime_hours', nearOtErr);
    }

    if (missingHoursErr !== undefined) {
      Reflect.set(nextErrors, 'missing_clock_out_hours', missingHoursErr);
    }

    if (shortShiftErr !== undefined) {
      Reflect.set(nextErrors, 'short_shift_minutes', shortShiftErr);
    }

    if (unclearErr !== undefined) {
      Reflect.set(nextErrors, 'location_unclear_accuracy_m', unclearErr);
    }

    if (doubleTapErr !== undefined) {
      Reflect.set(nextErrors, 'double_tap_guard_seconds', doubleTapErr);
    }

    if (Object.keys(nextErrors).length > 0) {
      flagsErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    flagsErrorsState[1]({});

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_RulesView_GenericResult = await apiRequest('/api/v1/settings', {
      body: {
        blocked_capture_action: blockedCaptureState[0],
        double_tap_guard_seconds: doubleTapNum,
        employee_confirmation_required: confirmRequiredState[0] === 'true',
        failed_capture_action: failedCaptureState[0],
        flag_location_unclear_enabled: flagUnclearState[0],
        flag_long_shift_enabled: flagLongShiftState[0],
        flag_no_location_enabled: flagNoLocationState[0],
        flag_no_photo_enabled: flagNoPhotoState[0],
        flag_outside_area_enabled: flagOutsideState[0],
        flag_short_shift_enabled: flagShortShiftState[0],
        location_unclear_accuracy_m: unclearNum,
        missing_clock_out_hours: missingHoursNum,
        near_overtime_hours: nearOtNum,
        outside_area_action: outsideAreaActionState[0],
        short_shift_minutes: shortShiftNum,
      },
      method: 'PATCH',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save flag and approval rules.');

      flagsErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    successState[1]('Saved flag and approval settings.');

    await loadRules();

    return;
  };

  const payload: Web_Views_RulesView_Data = dataState[0];
  const scheduledVersions: Web_Views_RulesView_Versions = (payload === undefined) ? [] : payload['versions'].filter((ver) => ver['effectiveDate'] !== '1970-01-01');
  const needsAnchorDate: Web_Views_RulesView_Bool = payPeriodTypeState[0] === 'weekly' || payPeriodTypeState[0] === 'biweekly';

  if (loadingState[0] === true && payload === undefined) {
    return (
      <section className="status-card">
        <h2 className="status-card-title">Rules</h2>
        <p className="status-card-body">Loading time, pay period, and approval rules...</p>
      </section>
    );
  }

  return (
    <div className="section-stack">
      {
        (errorState[0] !== undefined) && (
          <div className="banner banner-error" role="alert">{errorState[0]}</div>
        )
      }

      {
        (successState[0] !== undefined) && (
          <div className="banner banner-success" role="status">{successState[0]}</div>
        )
      }

      {
        (isAdmin === false) && (
          <div className="banner banner-info" role="status">
            Only an administrator can change rules. You are viewing the current settings in read-only mode.
          </div>
        )
      }

      <section className="status-card">
        <h2 className="status-card-title">Pay period</h2>
        <p className="status-card-body">
          Separate from the workweek. Changing the schedule takes effect starting from the next pay period without altering existing periods.
        </p>

        <form
          className="form-stack"
          noValidate
          onSubmit={(event) => {
            handleSavePayPeriod(event).catch(() => undefined);

            return;
          }}
        >
          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-pay-period-type">Pay period schedule</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        payPeriodTypeState[1]('biweekly');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <CustomSelect
                disabled={isAdmin === false}
                id="rules-pay-period-type"
                label="Pay period schedule"
                onChange={(nextValue) => {
                  payPeriodTypeState[1](nextValue);

                  return;
                }}
                options={payPeriodTypeOptions}
                value={payPeriodTypeState[0]}
              />
              <p className="list-card-meta">Default: Every 2 weeks.</p>
            </div>

            <div className="field">
              <label htmlFor="rules-pay-period-anchor">
                {(needsAnchorDate === true) ? 'Anchor start date (YYYY-MM-DD)' : 'Anchor start date (not needed for this schedule)'}
              </label>
              <input
                aria-describedby={(payPeriodErrorsState[0]['pay_period_anchor_date'] !== undefined) ? 'rules-anchor-err' : undefined}
                aria-invalid={(payPeriodErrorsState[0]['pay_period_anchor_date'] !== undefined) ? 'true' : undefined}
                disabled={isAdmin === false || needsAnchorDate === false}
                id="rules-pay-period-anchor"
                onChange={(event) => {
                  payPeriodAnchorState[1](event['target']['value']);

                  payPeriodErrorsState[1]((prev) => clearFieldError(prev, 'pay_period_anchor_date'));

                  return;
                }}
                placeholder="e.g. 2026-12-06"
                type="text"
                value={payPeriodAnchorState[0]}
              />
              <FieldError id="rules-anchor-err" message={payPeriodErrorsState[0]['pay_period_anchor_date']} />
              <p className="list-card-meta">Used for weekly and every-2-weeks periods.</p>
            </div>
          </div>

          {
            (isAdmin === true) && (
              <div className="button-row">
                <button className="button button-primary" disabled={busyState[0]} type="submit">
                  {(busyState[0] === true) ? 'Saving...' : 'Save pay period'}
                </button>
              </div>
            )
          }
        </form>
      </section>

      <section className="status-card">
        <div className="list-card-header">
          <div>
            <h2 className="status-card-title">Workweek start</h2>
            {
              (payload !== undefined) && (
                <p className="status-card-body">
                  {`Active now: ${labelWeekday(payload['activeRules']['workweek_start_day'])} at ${labelWorkweekHour(payload['activeRules']['workweek_start_hour'])} (Default: Sunday at 12:00 AM).`}
                </p>
              )
            }
          </div>

          {
            (isAdmin === true) && (
              <button
                aria-haspopup="dialog"
                className="button button-small button-secondary"
                disabled={busyState[0]}
                onClick={(event) => {
                  event['currentTarget'].focus();

                  workweekFormOpenState[1](true);

                  workweekErrorState[1](undefined);

                  workweekErrorsState[1]({});

                  return;
                }}
                type="button"
              >
                Change workweek start
              </button>
            )
          }
        </div>

        <p className="list-card-meta">
          Overtime is measured per workweek, so the workweek start should stay fixed and only change for a lasting business reason. A change needs a written reason and a future start date. During the transition week, overlap hours are calculated both ways and the higher overtime total is paid (29 CFR 778.302).
        </p>
      </section>

      {
        (workweekDialogOpen === true) && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                workweekBackdropPointerDownRef['current'] === true
                && event['target'] === event['currentTarget']
              ) {
                closeWorkweekModal();
              }

              workweekBackdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_RulesView_Bool = event['target'] === event['currentTarget'];

              workweekBackdropPointerDownRef.current = isBackdrop;

              if (isBackdrop === true) {
                event.preventDefault();
              }

              return;
            }}
            role="presentation"
          >
            <section
              aria-labelledby={workweekDialogTitleId}
              aria-modal="true"
              className="dialog dialog-form"
              ref={workweekDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <div className="dialog-heading">
                <div>
                  <h2 id={workweekDialogTitleId}>Change workweek start</h2>
                  <p>Schedule a future workweek start change with a written business reason.</p>
                </div>
                <button
                  aria-label="Close"
                  className="icon-button"
                  disabled={busyState[0]}
                  onClick={() => {
                    closeWorkweekModal();

                    return;
                  }}
                  type="button"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              <form
                className="form-stack"
                noValidate
                onSubmit={(event) => {
                  handleScheduleWorkweekChange(event).catch(() => undefined);

                  return;
                }}
              >
                {
                  (workweekErrorState[0] !== undefined) && (
                    <div className="form-error" ref={workweekErrorRef} role="alert" tabIndex={-1}>
                      <Icon name="warning" size={16} />
                      <span>{workweekErrorState[0]}</span>
                    </div>
                  )
                }

                <div className="form-grid-2">
                  <div className="field">
                    <div className="field-label-row">
                      <label htmlFor="rules-ww-day">New start day</label>
                      <button
                        className="link-reset-button"
                        onClick={() => {
                          newWorkweekDayState[1]('0');

                          return;
                        }}
                        type="button"
                      >
                        Back to default
                      </button>
                    </div>
                    <CustomSelect
                      id="rules-ww-day"
                      label="New start day"
                      onChange={(nextValue) => {
                        newWorkweekDayState[1](nextValue);

                        return;
                      }}
                      options={weekdayOptions}
                      value={newWorkweekDayState[0]}
                    />
                  </div>

                  <div className="field">
                    <div className="field-label-row">
                      <label htmlFor="rules-ww-hour">New start hour</label>
                      <button
                        className="link-reset-button"
                        onClick={() => {
                          newWorkweekHourState[1]('0');

                          return;
                        }}
                        type="button"
                      >
                        Back to default
                      </button>
                    </div>
                    <CustomSelect
                      id="rules-ww-hour"
                      label="New start hour"
                      onChange={(nextValue) => {
                        newWorkweekHourState[1](nextValue);

                        return;
                      }}
                      options={workweekHourOptions}
                      value={newWorkweekHourState[0]}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="rules-ww-date">Future start date (YYYY-MM-DD)</label>
                  <input
                    aria-describedby={(workweekErrorsState[0]['effectiveDate'] !== undefined) ? 'rules-ww-date-err' : undefined}
                    aria-invalid={(workweekErrorsState[0]['effectiveDate'] !== undefined) ? 'true' : undefined}
                    id="rules-ww-date"
                    onChange={(event) => {
                      workweekEffectiveDateState[1](event['target']['value']);

                      workweekErrorsState[1]((prev) => clearFieldError(prev, 'effectiveDate'));

                      return;
                    }}
                    placeholder="e.g. 2027-01-06"
                    type="text"
                    value={workweekEffectiveDateState[0]}
                  />
                  <FieldError id="rules-ww-date-err" message={workweekErrorsState[0]['effectiveDate']} />
                </div>

                <div className="field">
                  <label htmlFor="rules-ww-reason">Business reason</label>
                  <input
                    aria-describedby={(workweekErrorsState[0]['reason'] !== undefined) ? 'rules-ww-reason-err' : undefined}
                    aria-invalid={(workweekErrorsState[0]['reason'] !== undefined) ? 'true' : undefined}
                    id="rules-ww-reason"
                    onChange={(event) => {
                      workweekReasonState[1](event['target']['value']);

                      workweekErrorsState[1]((prev) => clearFieldError(prev, 'reason'));

                      return;
                    }}
                    placeholder="e.g. Align workweek with Monday to Sunday shop schedule"
                    type="text"
                    value={workweekReasonState[0]}
                  />
                  <FieldError id="rules-ww-reason-err" message={workweekErrorsState[0]['reason']} />
                </div>

                <div className="dialog-actions">
                  <button
                    className="button button-secondary"
                    disabled={busyState[0]}
                    onClick={() => {
                      closeWorkweekModal();

                      return;
                    }}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button className="button button-primary" disabled={busyState[0]} type="submit">
                    {(busyState[0] === true) ? 'Scheduling...' : 'Schedule workweek change'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )
      }

      <section className="status-card">
        <h2 className="status-card-title">Overtime, breaks, meal deduction, and rounding</h2>
        <p className="status-card-body">
          Changes take effect at a future workweek start and never rewrite past weeks.
        </p>

        <form
          className="form-stack"
          noValidate
          onSubmit={(event) => {
            handleSaveDatedTimeRules(event).catch(() => undefined);

            return;
          }}
        >
          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-weekly-ot">Weekly overtime after (hours)</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        weeklyOvertimeState[1]('40');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <input
                aria-describedby={(timeRuleErrorsState[0]['weekly_overtime_hours'] !== undefined) ? 'rules-ot-err' : undefined}
                aria-invalid={(timeRuleErrorsState[0]['weekly_overtime_hours'] !== undefined) ? 'true' : undefined}
                disabled={isAdmin === false}
                id="rules-weekly-ot"
                onChange={(event) => {
                  weeklyOvertimeState[1](event['target']['value']);

                  timeRuleErrorsState[1]((prev) => clearFieldError(prev, 'weekly_overtime_hours'));

                  return;
                }}
                placeholder="e.g. 40"
                type="text"
                value={weeklyOvertimeState[0]}
              />
              <FieldError id="rules-ot-err" message={timeRuleErrorsState[0]['weekly_overtime_hours']} />
              <p className="list-card-meta">
                Default: 40 hours. Weekly overtime counts hours worked past the weekly limit. Daily overtime, double time, and 7th-day premiums aren&apos;t calculated.
              </p>
            </div>

            <div className="field">
              <label htmlFor="rules-effective-date">Effective workweek start (YYYY-MM-DD)</label>
              <input
                aria-describedby={(timeRuleErrorsState[0]['effectiveDate'] !== undefined) ? 'rules-eff-err' : undefined}
                aria-invalid={(timeRuleErrorsState[0]['effectiveDate'] !== undefined) ? 'true' : undefined}
                disabled={isAdmin === false}
                id="rules-effective-date"
                onChange={(event) => {
                  timeRuleEffectiveDateState[1](event['target']['value']);

                  timeRuleErrorsState[1]((prev) => clearFieldError(prev, 'effectiveDate'));

                  return;
                }}
                placeholder="e.g. 2026-12-27"
                type="text"
                value={timeRuleEffectiveDateState[0]}
              />
              <FieldError id="rules-eff-err" message={timeRuleErrorsState[0]['effectiveDate']} />
              <p className="list-card-meta">
                {(payload !== undefined) ? `Next workweek starts ${formatIsoDateToken(payload['nextWorkweekStartDate'])}.` : 'Must match a future workweek start date.'}
              </p>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-paid-short-break">Paid short breaks up to (minutes)</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        paidShortBreakState[1]('20');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <input
                aria-describedby={(timeRuleErrorsState[0]['paid_short_break_minutes'] !== undefined) ? 'rules-psb-err' : undefined}
                aria-invalid={(timeRuleErrorsState[0]['paid_short_break_minutes'] !== undefined) ? 'true' : undefined}
                disabled={isAdmin === false}
                id="rules-paid-short-break"
                onChange={(event) => {
                  paidShortBreakState[1](event['target']['value']);

                  timeRuleErrorsState[1]((prev) => clearFieldError(prev, 'paid_short_break_minutes'));

                  return;
                }}
                placeholder="e.g. 20"
                type="text"
                value={paidShortBreakState[0]}
              />
              <FieldError id="rules-psb-err" message={timeRuleErrorsState[0]['paid_short_break_minutes']} />
              <p className="list-card-meta">
                Default: 20 minutes (20 to 60). Gaps of 20 minutes or less between two shifts on one workday are paid (29 CFR 785.18). For nursing breaks, stay clocked in or add the time back as paid until a dedicated break type is available.
              </p>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-short-meal-upper">Short meal break review under (minutes)</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        shortMealUpperState[1]('30');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <input
                aria-describedby={(timeRuleErrorsState[0]['short_meal_break_upper_minutes'] !== undefined) ? 'rules-smu-err' : undefined}
                aria-invalid={(timeRuleErrorsState[0]['short_meal_break_upper_minutes'] !== undefined) ? 'true' : undefined}
                disabled={isAdmin === false}
                id="rules-short-meal-upper"
                onChange={(event) => {
                  shortMealUpperState[1](event['target']['value']);

                  timeRuleErrorsState[1]((prev) => clearFieldError(prev, 'short_meal_break_upper_minutes'));

                  return;
                }}
                placeholder="e.g. 30"
                type="text"
                value={shortMealUpperState[0]}
              />
              <FieldError id="rules-smu-err" message={timeRuleErrorsState[0]['short_meal_break_upper_minutes']} />
              <p className="list-card-meta">
                Default: 30 minutes (30 to 60). Unpaid gaps between paid short breaks and this limit land in Review so a manager chooses &quot;Pay this break&quot; or &quot;Keep unpaid: meal break, no work done&quot;. To skip review, raise paid short breaks to match.
              </p>
            </div>
          </div>

          <div className="rules-subsection">
            <div className="field-label-row">
              <label className="checkbox-label">
                <input
                  checked={mealDeductionEnabledState[0]}
                  disabled={isAdmin === false}
                  onChange={(event) => {
                    mealDeductionEnabledState[1](event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>Automatic meal deduction (Default: Off)</span>
              </label>
              {
                (isAdmin === true) && (
                  <button
                    className="link-reset-button"
                    onClick={() => {
                      mealDeductionEnabledState[1](false);

                      mealDeductionMinutesState[1]('30');

                      mealDeductionThresholdState[1]('6');

                      return;
                    }}
                    type="button"
                  >
                    Back to default
                  </button>
                )
              }
            </div>
            <p className="list-card-meta">
              Deducts meal time automatically from shifts longer than the threshold, except on workdays that already have a recorded unpaid break longer than the paid short break. Each affected shift offers &quot;I didn&apos;t get my full break&quot; at clock-out and through Request a fix. Some states, including California, require meal periods to be punched.
            </p>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="rules-meal-minutes">Deduct (minutes)</label>
                <input
                  aria-describedby={(timeRuleErrorsState[0]['meal_deduction_minutes'] !== undefined) ? 'rules-meal-min-err' : undefined}
                  aria-invalid={(timeRuleErrorsState[0]['meal_deduction_minutes'] !== undefined) ? 'true' : undefined}
                  disabled={isAdmin === false || mealDeductionEnabledState[0] === false}
                  id="rules-meal-minutes"
                  onChange={(event) => {
                    mealDeductionMinutesState[1](event['target']['value']);

                    timeRuleErrorsState[1]((prev) => clearFieldError(prev, 'meal_deduction_minutes'));

                    return;
                  }}
                  placeholder="e.g. 30"
                  type="text"
                  value={mealDeductionMinutesState[0]}
                />
                <FieldError id="rules-meal-min-err" message={timeRuleErrorsState[0]['meal_deduction_minutes']} />
                <p className="list-card-meta">Default: 30 minutes (30 to 60).</p>
              </div>

              <div className="field">
                <label htmlFor="rules-meal-hours">For shifts longer than (hours)</label>
                <input
                  aria-describedby={(timeRuleErrorsState[0]['meal_deduction_threshold_hours'] !== undefined) ? 'rules-meal-hr-err' : undefined}
                  aria-invalid={(timeRuleErrorsState[0]['meal_deduction_threshold_hours'] !== undefined) ? 'true' : undefined}
                  disabled={isAdmin === false || mealDeductionEnabledState[0] === false}
                  id="rules-meal-hours"
                  onChange={(event) => {
                    mealDeductionThresholdState[1](event['target']['value']);

                    timeRuleErrorsState[1]((prev) => clearFieldError(prev, 'meal_deduction_threshold_hours'));

                    return;
                  }}
                  placeholder="e.g. 6"
                  type="text"
                  value={mealDeductionThresholdState[0]}
                />
                <FieldError id="rules-meal-hr-err" message={timeRuleErrorsState[0]['meal_deduction_threshold_hours']} />
                <p className="list-card-meta">Default: 6 hours (4 to 12).</p>
              </div>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-rounding">Rounding</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        roundingMinutesState[1]('0');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <CustomSelect
                disabled={isAdmin === false}
                id="rules-rounding"
                label="Rounding"
                onChange={(nextValue) => {
                  roundingMinutesState[1](nextValue);

                  return;
                }}
                options={roundingOptions}
                value={roundingMinutesState[0]}
              />
              <p className="list-card-meta">
                Default: Off (exact minutes). Neutral rounding applies only to the first clock-in and last clock-out of a workday, never meal breaks. Some states, including California, restrict rounding when exact punch times are recorded.
              </p>
            </div>
          </div>

          {
            (isAdmin === true) && (
              <div className="button-row">
                <button className="button button-primary" disabled={busyState[0]} type="submit">
                  {(busyState[0] === true) ? 'Scheduling...' : 'Save time rules for next workweek'}
                </button>
              </div>
            )
          }
        </form>

        {
          (scheduledVersions.length > 0) && (
            <div className="rules-versions-block">
              <h3 className="help-box-title">Scheduled and dated rule versions</h3>
              <div className="card-list">
                {scheduledVersions.map((ver) => {
                  const roundingLabel: Web_Views_RulesView_String = (ver['rules']['rounding_minutes'] === 0) ? 'Off' : `${String(ver['rules']['rounding_minutes'])} min`;
                  const mealLabel: Web_Views_RulesView_String = (ver['rules']['meal_deduction_enabled'] === true) ? `${String(ver['rules']['meal_deduction_minutes'])} min over ${String(ver['rules']['meal_deduction_threshold_hours'])} h` : 'Off';
                  const summaryParts: Web_Views_RulesView_String = `Workweek ${labelWeekday(ver['rules']['workweek_start_day'])} ${labelWorkweekHour(ver['rules']['workweek_start_hour'])} · Weekly OT ${String(ver['rules']['weekly_overtime_hours'])} h · Paid short break ${String(ver['rules']['paid_short_break_minutes'])} min · Short meal upper ${String(ver['rules']['short_meal_break_upper_minutes'])} min · Rounding ${roundingLabel} · Meal deduction ${mealLabel}`;

                  return (
                    <article className="list-card" key={ver['id']}>
                      <strong className="list-card-title">{`Effective ${formatIsoDateToken(ver['effectiveDate'])}`}</strong>
                      <p className="list-card-meta">{summaryParts}</p>
                      {
                        (ver['reason'] !== null) && (
                          <p className="list-card-meta">{`Reason: ${ver['reason']}`}</p>
                        )
                      }
                    </article>
                  );
                })}
              </div>
            </div>
          )
        }
      </section>

      <section className="status-card">
        <h2 className="status-card-title">Flags and approval</h2>
        <p className="status-card-body">
          Choose which flags land in Review, their thresholds, and whether employee confirmation is required before approval.
        </p>

        <form
          className="form-stack"
          noValidate
          onSubmit={(event) => {
            handleSaveFlagsAndApproval(event).catch(() => undefined);

            return;
          }}
        >
          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-confirm-required">Employee confirmation before approval</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        confirmRequiredState[1]('false');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <CustomSelect
                disabled={isAdmin === false}
                id="rules-confirm-required"
                label="Employee confirmation before approval"
                onChange={(nextValue) => {
                  confirmRequiredState[1](nextValue);

                  return;
                }}
                options={confirmationOptions}
                value={confirmRequiredState[0]}
              />
              <p className="list-card-meta">Default: Not required. Timesheets show &quot;Not confirmed&quot; when skipped.</p>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-near-ot">Near-overtime badge on Today (hours)</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        nearOvertimeState[1]('36');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <input
                aria-describedby={(flagsErrorsState[0]['near_overtime_hours'] !== undefined) ? 'rules-near-ot-err' : undefined}
                aria-invalid={(flagsErrorsState[0]['near_overtime_hours'] !== undefined) ? 'true' : undefined}
                disabled={isAdmin === false}
                id="rules-near-ot"
                onChange={(event) => {
                  nearOvertimeState[1](event['target']['value']);

                  flagsErrorsState[1]((prev) => clearFieldError(prev, 'near_overtime_hours'));

                  return;
                }}
                placeholder="e.g. 36"
                type="text"
                value={nearOvertimeState[0]}
              />
              <FieldError id="rules-near-ot-err" message={flagsErrorsState[0]['near_overtime_hours']} />
              <p className="list-card-meta">Default: 36 hours (1 up to weekly overtime limit).</p>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-missing-co">Missing clock-out (hours)</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        missingClockOutState[1]('12');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <input
                aria-describedby={(flagsErrorsState[0]['missing_clock_out_hours'] !== undefined) ? 'rules-mco-err' : undefined}
                aria-invalid={(flagsErrorsState[0]['missing_clock_out_hours'] !== undefined) ? 'true' : undefined}
                disabled={isAdmin === false}
                id="rules-missing-co"
                onChange={(event) => {
                  missingClockOutState[1](event['target']['value']);

                  flagsErrorsState[1]((prev) => clearFieldError(prev, 'missing_clock_out_hours'));

                  return;
                }}
                placeholder="e.g. 12"
                type="text"
                value={missingClockOutState[0]}
              />
              <FieldError id="rules-mco-err" message={flagsErrorsState[0]['missing_clock_out_hours']} />
              <p className="list-card-meta">Default: 12 hours (4 to 24).</p>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-short-shift">Short shift under (minutes)</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        shortShiftState[1]('15');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <input
                aria-describedby={(flagsErrorsState[0]['short_shift_minutes'] !== undefined) ? 'rules-ss-err' : undefined}
                aria-invalid={(flagsErrorsState[0]['short_shift_minutes'] !== undefined) ? 'true' : undefined}
                disabled={isAdmin === false}
                id="rules-short-shift"
                onChange={(event) => {
                  shortShiftState[1](event['target']['value']);

                  flagsErrorsState[1]((prev) => clearFieldError(prev, 'short_shift_minutes'));

                  return;
                }}
                placeholder="e.g. 15"
                type="text"
                value={shortShiftState[0]}
              />
              <FieldError id="rules-ss-err" message={flagsErrorsState[0]['short_shift_minutes']} />
              <p className="list-card-meta">Default: 15 minutes (1 to 60).</p>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-unclear-acc">Location unclear over (meters)</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        unclearAccuracyState[1]('100');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <input
                aria-describedby={(flagsErrorsState[0]['location_unclear_accuracy_m'] !== undefined) ? 'rules-acc-err' : undefined}
                aria-invalid={(flagsErrorsState[0]['location_unclear_accuracy_m'] !== undefined) ? 'true' : undefined}
                disabled={isAdmin === false}
                id="rules-unclear-acc"
                onChange={(event) => {
                  unclearAccuracyState[1](event['target']['value']);

                  flagsErrorsState[1]((prev) => clearFieldError(prev, 'location_unclear_accuracy_m'));

                  return;
                }}
                placeholder="e.g. 100"
                type="text"
                value={unclearAccuracyState[0]}
              />
              <FieldError id="rules-acc-err" message={flagsErrorsState[0]['location_unclear_accuracy_m']} />
              <p className="list-card-meta">Default: 100 m (10 to 1000).</p>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-double-tap">Double-tap guard (seconds)</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        doubleTapState[1]('60');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <input
                aria-describedby={(flagsErrorsState[0]['double_tap_guard_seconds'] !== undefined) ? 'rules-dt-err' : undefined}
                aria-invalid={(flagsErrorsState[0]['double_tap_guard_seconds'] !== undefined) ? 'true' : undefined}
                disabled={isAdmin === false}
                id="rules-double-tap"
                onChange={(event) => {
                  doubleTapState[1](event['target']['value']);

                  flagsErrorsState[1]((prev) => clearFieldError(prev, 'double_tap_guard_seconds'));

                  return;
                }}
                placeholder="e.g. 60"
                type="text"
                value={doubleTapState[0]}
              />
              <FieldError id="rules-dt-err" message={flagsErrorsState[0]['double_tap_guard_seconds']} />
              <p className="list-card-meta">Default: 60 seconds (0 to 600).</p>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-blocked-action">Camera or location blocked</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        blockedCaptureState[1]('refuse');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <CustomSelect
                disabled={isAdmin === false}
                id="rules-blocked-action"
                label="Camera or location blocked"
                onChange={(nextValue) => {
                  blockedCaptureState[1](nextValue);

                  return;
                }}
                options={captureActionOptions}
                value={blockedCaptureState[0]}
              />
              <p className="list-card-meta">Default: Refuse with help steps.</p>
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-failed-action">Camera or location failed</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        failedCaptureState[1]('accept_and_flag');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <CustomSelect
                disabled={isAdmin === false}
                id="rules-failed-action"
                label="Camera or location failed"
                onChange={(nextValue) => {
                  failedCaptureState[1](nextValue);

                  return;
                }}
                options={captureActionOptions}
                value={failedCaptureState[0]}
              />
              <p className="list-card-meta">Default: Accept and flag for review.</p>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <div className="field-label-row">
                <label htmlFor="rules-outside-action">Outside office area</label>
                {
                  (isAdmin === true) && (
                    <button
                      className="link-reset-button"
                      onClick={() => {
                        outsideAreaActionState[1]('accept_and_flag');

                        return;
                      }}
                      type="button"
                    >
                      Back to default
                    </button>
                  )
                }
              </div>
              <CustomSelect
                disabled={isAdmin === false}
                id="rules-outside-action"
                label="Outside office area"
                onChange={(nextValue) => {
                  outsideAreaActionState[1](nextValue);

                  return;
                }}
                options={captureActionOptions}
                value={outsideAreaActionState[0]}
              />
              <p className="list-card-meta">Default: Accept and flag for review.</p>
            </div>
          </div>

          <div className="checkbox-stack">
            <p className="subheading">Optional review flags (Missing clock-out, Notice not acknowledged, and Short meal break stay on)</p>
            <div className="checkbox-grid">
              <label className="checkbox-label">
                <input
                  checked={flagOutsideState[0]}
                  disabled={isAdmin === false}
                  onChange={(event) => {
                    flagOutsideState[1](event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>Outside office area (Default: On)</span>
              </label>
              <label className="checkbox-label">
                <input
                  checked={flagUnclearState[0]}
                  disabled={isAdmin === false}
                  onChange={(event) => {
                    flagUnclearState[1](event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>Location unclear (Default: On)</span>
              </label>
              <label className="checkbox-label">
                <input
                  checked={flagNoLocationState[0]}
                  disabled={isAdmin === false}
                  onChange={(event) => {
                    flagNoLocationState[1](event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>No location (Default: On)</span>
              </label>
              <label className="checkbox-label">
                <input
                  checked={flagNoPhotoState[0]}
                  disabled={isAdmin === false}
                  onChange={(event) => {
                    flagNoPhotoState[1](event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>No photo (Default: On)</span>
              </label>
              <label className="checkbox-label">
                <input
                  checked={flagShortShiftState[0]}
                  disabled={isAdmin === false}
                  onChange={(event) => {
                    flagShortShiftState[1](event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>Short shift (Default: On)</span>
              </label>
              <label className="checkbox-label">
                <input
                  checked={flagLongShiftState[0]}
                  disabled={isAdmin === false}
                  onChange={(event) => {
                    flagLongShiftState[1](event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>Long shift (Default: On)</span>
              </label>
            </div>
          </div>

          {
            (isAdmin === true) && (
              <div className="button-row">
                <button className="button button-primary" disabled={busyState[0]} type="submit">
                  {(busyState[0] === true) ? 'Saving...' : 'Save flags and approval'}
                </button>
              </div>
            )
          }
        </form>
      </section>
    </div>
  );
}

/**
 * Rules View - Validate Int Range.
 *
 * Checks an integer text input against inclusive bounds using the canonical
 * form validation messages shared across server and client validation.
 *
 * @param {Web_Views_RulesView_ValidateIntRange_Value} value - Value.
 * @param {Web_Views_RulesView_ValidateIntRange_Min}   min   - Min.
 * @param {Web_Views_RulesView_ValidateIntRange_Max}   max   - Max.
 *
 * @returns {Web_Views_RulesView_ValidateIntRange_Returns}
 *
 * @since 1.0.0
 */
function validateIntRange(value: Web_Views_RulesView_ValidateIntRange_Value, min: Web_Views_RulesView_ValidateIntRange_Min, max: Web_Views_RulesView_ValidateIntRange_Max): Web_Views_RulesView_ValidateIntRange_Returns {
  if (value.trim() === '') {
    return 'Fill in this field.';
  }

  const parsed: Web_Views_RulesView_ValidateIntRange_Parsed = Number(value);

  if (Number.isInteger(parsed) === false) {
    return 'Enter a number.';
  }

  if (parsed < min) {
    return `Enter ${String(min)} or more.`;
  }

  if (parsed > max) {
    return `Enter ${String(max)} or less.`;
  }

  return undefined;
}
