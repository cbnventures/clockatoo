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
import { LocationDiagram } from '../components/location-diagram.js';
import { PhotoModal } from '../components/photo-modal.js';
import {
  apiDownloadFile,
  apiRequest,
  clearFieldError,
  formatTimeInZone,
  issuesToFieldMap,
} from '../lib/api.js';
import {
  editReasonOptions,
  entryTypeOptions,
  formatDateTimeInZone,
  formatDecimalHours,
  formatHistorySummary,
  formatIsoDateToken,
  formatLocalTime24,
  formatSignedMinutes,
  formatTimeWithZone,
  formatWorkDateLabel,
  labelEntryType,
  labelExportFormat,
  labelFlagKind,
  labelPeriodState,
  labelReasonCode,
} from '../lib/formatters.js';
import { Icon } from '../primitives.tsx';
import { useDialogFocus } from '../use-dialog-focus.ts';
import { useEscapeKey } from '../use-escape-key.ts';

import type {
  Web_Views_PersonTimesheetView_AcceptFlagFn,
  Web_Views_PersonTimesheetView_ApproveFn,
  Web_Views_PersonTimesheetView_Bool,
  Web_Views_PersonTimesheetView_BoolRef,
  Web_Views_PersonTimesheetView_BoolState,
  Web_Views_PersonTimesheetView_ConsumedEditIdRef,
  Web_Views_PersonTimesheetView_DialogRef,
  Web_Views_PersonTimesheetView_DownloadBody,
  Web_Views_PersonTimesheetView_DownloadFn,
  Web_Views_PersonTimesheetView_DownloadResult,
  Web_Views_PersonTimesheetView_ErrorRef,
  Web_Views_PersonTimesheetView_ExportOverview,
  Web_Views_PersonTimesheetView_ExportOverviewResponse,
  Web_Views_PersonTimesheetView_ExportOverviewResult,
  Web_Views_PersonTimesheetView_ExportOverviewState,
  Web_Views_PersonTimesheetView_FieldErrorState,
  Web_Views_PersonTimesheetView_FieldMap,
  Web_Views_PersonTimesheetView_FirstPerson,
  Web_Views_PersonTimesheetView_FormMode,
  Web_Views_PersonTimesheetView_FormModeState,
  Web_Views_PersonTimesheetView_GenericResult,
  Web_Views_PersonTimesheetView_LoadLocationFn,
  Web_Views_PersonTimesheetView_LoadPeopleFn,
  Web_Views_PersonTimesheetView_LoadTimesheetFn,
  Web_Views_PersonTimesheetView_LocationEvidence,
  Web_Views_PersonTimesheetView_LocationItem,
  Web_Views_PersonTimesheetView_LocationMap,
  Web_Views_PersonTimesheetView_LocationMapState,
  Web_Views_PersonTimesheetView_LocationResponse,
  Web_Views_PersonTimesheetView_LocationResult,
  Web_Views_PersonTimesheetView_MessageState,
  Web_Views_PersonTimesheetView_Number,
  Web_Views_PersonTimesheetView_OpenFormFn,
  Web_Views_PersonTimesheetView_PeopleResponse,
  Web_Views_PersonTimesheetView_PeopleResult,
  Web_Views_PersonTimesheetView_PhotoState,
  Web_Views_PersonTimesheetView_PresetIssues,
  Web_Views_PersonTimesheetView_Props,
  Web_Views_PersonTimesheetView_Returns,
  Web_Views_PersonTimesheetView_SelectOptions,
  Web_Views_PersonTimesheetView_String,
  Web_Views_PersonTimesheetView_StringState,
  Web_Views_PersonTimesheetView_SubmitHandler,
  Web_Views_PersonTimesheetView_Timesheet,
  Web_Views_PersonTimesheetView_TimesheetResponse,
  Web_Views_PersonTimesheetView_TimesheetResult,
  Web_Views_PersonTimesheetView_TimesheetState,
  Web_Views_PersonTimesheetView_VoidFn,
} from '@/types/web/views/person-timesheet-view.d.ts';

/**
 * Person Timesheet View - Person Timesheet View.
 *
 * Shows one person's punches and time entries grouped by workweek for a pay
 * period, with on-demand audited location diagrams, photo inspection, reason-
 * tracked add/edit/void/clock-out forms, and the period edit trail.
 *
 * @param {Web_Views_PersonTimesheetView_Props} props - Props.
 *
 * @returns {Web_Views_PersonTimesheetView_Returns}
 *
 * @since 1.0.0
 */
export function PersonTimesheetView(props: Web_Views_PersonTimesheetView_Props): Web_Views_PersonTimesheetView_Returns {
  const selectedPersonIdState: Web_Views_PersonTimesheetView_StringState = useState((props['initialPersonId'] !== undefined) ? String(props['initialPersonId']) : '');
  const selectedPeriodIdState: Web_Views_PersonTimesheetView_StringState = useState((props['initialPayPeriodId'] !== undefined) ? String(props['initialPayPeriodId']) : '');
  const timesheetState: Web_Views_PersonTimesheetView_TimesheetState = useState<Web_Views_PersonTimesheetView_Timesheet>(undefined);
  const loadingState: Web_Views_PersonTimesheetView_BoolState = useState(true);
  const errorState: Web_Views_PersonTimesheetView_MessageState = useState<string | undefined>(undefined);
  const successState: Web_Views_PersonTimesheetView_MessageState = useState<string | undefined>(undefined);
  const photoState: Web_Views_PersonTimesheetView_PhotoState = useState<Web_Views_PersonTimesheetView_PhotoState[0]>(undefined);
  const locationsState: Web_Views_PersonTimesheetView_LocationMapState = useState<Web_Views_PersonTimesheetView_LocationMap>({});
  const formModeState: Web_Views_PersonTimesheetView_FormModeState = useState<Web_Views_PersonTimesheetView_FormMode>(undefined);
  const formErrorState: Web_Views_PersonTimesheetView_MessageState = useState<string | undefined>(undefined);
  const formErrorRef: Web_Views_PersonTimesheetView_ErrorRef = useRef<HTMLDivElement | null>(null);
  const typeState: Web_Views_PersonTimesheetView_StringState = useState('worked');
  const workDateState: Web_Views_PersonTimesheetView_StringState = useState('');
  const startTimeState: Web_Views_PersonTimesheetView_StringState = useState('08:00');
  const endTimeState: Web_Views_PersonTimesheetView_StringState = useState('17:00');
  const hoursState: Web_Views_PersonTimesheetView_StringState = useState('8');
  const siteNameState: Web_Views_PersonTimesheetView_StringState = useState('');
  const noteState: Web_Views_PersonTimesheetView_StringState = useState('');
  const missedBreakState: Web_Views_PersonTimesheetView_BoolState = useState(false);
  const reasonCodeState: Web_Views_PersonTimesheetView_StringState = useState('');
  const reasonNoteState: Web_Views_PersonTimesheetView_StringState = useState('');
  const fieldErrorsState: Web_Views_PersonTimesheetView_FieldErrorState = useState({});
  const consumedEditIdRef: Web_Views_PersonTimesheetView_ConsumedEditIdRef = useRef(undefined);
  const busyState: Web_Views_PersonTimesheetView_BoolState = useState(false);
  const downloadingState: Web_Views_PersonTimesheetView_BoolState = useState(false);
  const finalPayOpenState: Web_Views_PersonTimesheetView_BoolState = useState(false);
  const finalPayErrorState: Web_Views_PersonTimesheetView_MessageState = useState<string | undefined>(undefined);
  const finalPayErrorRef: Web_Views_PersonTimesheetView_ErrorRef = useRef<HTMLDivElement | null>(null);
  const exportOverviewState: Web_Views_PersonTimesheetView_ExportOverviewState = useState<Web_Views_PersonTimesheetView_ExportOverview>(undefined);
  const formDialogTitleId: Web_Views_PersonTimesheetView_String = useId();
  const finalPayDialogTitleId: Web_Views_PersonTimesheetView_String = useId();
  const formDialogOpen: Web_Views_PersonTimesheetView_Bool = formModeState[0] !== undefined;
  const formDialogRef: Web_Views_PersonTimesheetView_DialogRef = useDialogFocus(formDialogOpen);
  const formBackdropPointerDownRef: Web_Views_PersonTimesheetView_BoolRef = useRef(false);
  const finalPayBackdropPointerDownRef: Web_Views_PersonTimesheetView_BoolRef = useRef(false);

  /**
   * Person Timesheet View - Person Timesheet View - Close Form Modal.
   *
   * Closes the active Add/Edit/Void/Clock out modal unless a submission is in
   * flight, clearing inline field and modal errors.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeFormModal: Web_Views_PersonTimesheetView_VoidFn = () => {
    if (busyState[0] === true) {
      return;
    }

    formModeState[1](undefined);

    formErrorState[1](undefined);

    fieldErrorsState[1]({});

    return;
  };

  /**
   * Person Timesheet View - Person Timesheet View - Close Final Pay Modal.
   *
   * Closes the Final-pay export modal unless an export download is currently
   * in flight.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeFinalPayModal: Web_Views_PersonTimesheetView_VoidFn = () => {
    if (downloadingState[0] === true) {
      return;
    }

    finalPayOpenState[1](false);

    finalPayErrorState[1](undefined);

    return;
  };

  useEscapeKey(() => {
    closeFormModal();

    return;
  }, formDialogOpen);

  useEffect(() => {
    if (formErrorState[0] !== undefined && formErrorRef['current'] !== null) {
      formErrorRef['current'].focus();
    }

    return;
  }, [formErrorState[0]]);

  useEffect(() => {
    if (finalPayErrorState[0] !== undefined && finalPayErrorRef['current'] !== null) {
      finalPayErrorRef['current'].focus();
    }

    return;
  }, [finalPayErrorState[0]]);

  /**
   * Person Timesheet View - Person Timesheet View - Load Timesheet.
   *
   * Fetches one person's pay-period timesheet and updates the active period
   * selection while clearing cached on-demand location diagrams.
   *
   * @param {string} personId      - Person id.
   * @param {string} [payPeriodId] - Pay period id.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadTimesheet: Web_Views_PersonTimesheetView_LoadTimesheetFn = async (personId, payPeriodId) => {
    if (personId === '') {
      loadingState[1](false);

      return;
    }

    loadingState[1](true);

    const query: Web_Views_PersonTimesheetView_String = (payPeriodId !== undefined && payPeriodId !== '') ? `?payPeriodId=${encodeURIComponent(payPeriodId)}` : '';
    const result: Web_Views_PersonTimesheetView_TimesheetResult = await apiRequest<Web_Views_PersonTimesheetView_TimesheetResponse>(`/api/v1/people/${encodeURIComponent(personId)}/timesheet${query}`);

    loadingState[1](false);

    if (result['ok'] === true && result['data'] !== undefined) {
      timesheetState[1](result['data']);

      selectedPeriodIdState[1](String(result['data']['period']['id']));

      locationsState[1]({});

      errorState[1](undefined);

      const exportResult: Web_Views_PersonTimesheetView_ExportOverviewResult = await apiRequest<Web_Views_PersonTimesheetView_ExportOverviewResponse>(`/api/v1/periods/${encodeURIComponent(String(result['data']['period']['id']))}/exports`);

      if (exportResult['ok'] === true && exportResult['data'] !== undefined) {
        exportOverviewState[1](exportResult['data']);
      } else {
        exportOverviewState[1](undefined);
      }

      return;
    }

    errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load timesheet.');

    return;
  };

  /**
   * Person Timesheet View - Person Timesheet View - Load People.
   *
   * Loads the roster for the person picker and opens either the preselected
   * person or the first active person in the list.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadPeople: Web_Views_PersonTimesheetView_LoadPeopleFn = async () => {
    let nextPersonId: Web_Views_PersonTimesheetView_String = (props['initialPersonId'] !== undefined) ? String(props['initialPersonId']) : '';

    if (nextPersonId === '') {
      const result: Web_Views_PersonTimesheetView_PeopleResult = await apiRequest<Web_Views_PersonTimesheetView_PeopleResponse>('/api/v1/people');

      if (result['ok'] === false || result['data'] === undefined) {
        loadingState[1](false);

        errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load people.');

        return;
      }

      if (result['data']['people'].length > 0) {
        const firstPerson: Web_Views_PersonTimesheetView_FirstPerson = result['data']['people'][0];

        if (firstPerson !== undefined) {
          nextPersonId = String(firstPerson['id']);
        }
      }
    }

    selectedPersonIdState[1](nextPersonId);

    await loadTimesheet(nextPersonId, (props['initialPayPeriodId'] !== undefined) ? String(props['initialPayPeriodId']) : undefined);

    return;
  };

  /**
   * Person Timesheet View - Person Timesheet View - Open Form.
   *
   * Opens Add time, Edit, Void, or Clock out prefilled with the current pay
   * period's date or the selected time entry's values.
   *
   * @param {'add' | 'clock_out' | 'edit' | 'void'} mode    - Mode.
   * @param {Web_Shared_TimesheetEntryView}         [entry] - Entry.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const openForm: Web_Views_PersonTimesheetView_OpenFormFn = (mode, entry) => {
    formModeState[1]({
      entry,
      mode,
    });

    fieldErrorsState[1]({});

    formErrorState[1](undefined);

    errorState[1](undefined);

    successState[1](undefined);

    reasonNoteState[1]('');

    if (mode === 'add') {
      typeState[1]('worked');

      workDateState[1]((timesheetState[0] !== undefined) ? timesheetState[0]['period']['startDate'] : '');

      startTimeState[1]('08:00');

      endTimeState[1]('17:00');

      hoursState[1]('8');

      siteNameState[1]('');

      noteState[1]('');

      missedBreakState[1](false);

      reasonCodeState[1]('');

      return;
    }

    if (entry !== undefined) {
      typeState[1](entry['type']);

      workDateState[1](entry['workDate']);

      startTimeState[1]((entry['startAt'] !== null) ? formatLocalTime24(entry['startAt'], props['timeZone']) : '08:00');

      endTimeState[1]((entry['endAt'] !== null) ? formatLocalTime24(entry['endAt'], props['timeZone']) : formatLocalTime24(new Date().toISOString(), props['timeZone']));

      hoursState[1]((entry['minutes'] !== null) ? String(Number((entry['minutes'] / 60).toFixed(2))) : '8');

      siteNameState[1](entry['siteName'] ?? '');

      noteState[1](entry['note'] ?? '');

      missedBreakState[1](entry['missedMealBreak']);

      reasonCodeState[1]((mode === 'clock_out') ? 'forgot_clock_out' : '');
    }

    return;
  };

  useEffect(() => {
    loadPeople().catch(() => undefined);

    return;
  }, [
    props['initialPersonId'],
    props['initialPayPeriodId'],
    props['initialEditEntryId'],
  ]);

  useEffect(() => {
    if (props['initialEditEntryId'] === undefined) {
      Reflect.set(consumedEditIdRef, 'current', undefined);

      return;
    }

    if (
      consumedEditIdRef['current'] === props['initialEditEntryId']
      || timesheetState[0] === undefined
      || timesheetState[0]['canEdit'] === false
    ) {
      return;
    }

    for (const week of timesheetState[0]['weeks']) {
      for (const entry of week['entries']) {
        if (entry['id'] === props['initialEditEntryId'] && entry['status'] === 'active') {
          Reflect.set(consumedEditIdRef, 'current', props['initialEditEntryId']);

          openForm('edit', entry);

          return;
        }
      }
    }

    return;
  }, [
    props['initialEditEntryId'],
    timesheetState[0],
  ]);

  /**
   * Person Timesheet View - Person Timesheet View - Load Punch Location.
   *
   * Fetches one punch's location diagram on demand through GET
   * /api/v1/punches/:id/location so evidence_views logs actual views only.
   *
   * @param {number} punchId - Punch id.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadPunchLocation: Web_Views_PersonTimesheetView_LoadLocationFn = async (punchId) => {
    const result: Web_Views_PersonTimesheetView_LocationResult = await apiRequest<Web_Views_PersonTimesheetView_LocationResponse>(`/api/v1/punches/${String(punchId)}/location`);

    if (result['ok'] === true && result['data'] !== undefined) {
      const evidence: Web_Views_PersonTimesheetView_LocationItem = result['data']['location'];

      locationsState[1]((prev) => ({
        ...prev,
        [String(punchId)]: evidence,
      }));

      return;
    }

    errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load punch location.');

    return;
  };

  /**
   * Person Timesheet View - Person Timesheet View - Accept Flag.
   *
   * Accepts an open non-missing-clock-out flag straight from the entry row on
   * Person timesheet and refreshes the timesheet and Review badge.
   *
   * @param {number} flagId - Flag id.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const acceptFlag: Web_Views_PersonTimesheetView_AcceptFlagFn = async (flagId, breakDecision) => {
    busyState[1](true);

    errorState[1](undefined);

    const result: Web_Views_PersonTimesheetView_GenericResult = await apiRequest(`/api/v1/review-items/${String(flagId)}/accept`, {
      body: (breakDecision !== undefined) ? { breakDecision } : {},
      method: 'POST',
    });

    busyState[1](false);

    if (result === undefined || result['ok'] === false) {
      errorState[1]((result !== undefined && result['error'] !== undefined) ? result['error']['message'] : 'Could not update flag.');

      return;
    }

    if (breakDecision === 'keep_unpaid') {
      successState[1]('Kept short meal break unpaid.');
    } else if (breakDecision === 'pay') {
      successState[1]('Paid short meal break.');
    } else {
      successState[1]('Flag accepted.');
    }

    await loadTimesheet(selectedPersonIdState[0], selectedPeriodIdState[0]);

    await props.onSessionRefresh();

    return;
  };

  /**
   * Person Timesheet View - Person Timesheet View - Handle Approve Timesheet.
   *
   * Approves this person's timesheet for the currently selected open pay
   * period and refreshes approval status and badges.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleApproveTimesheet: Web_Views_PersonTimesheetView_ApproveFn = async () => {
    if (timesheetState[0] === undefined) {
      return;
    }

    busyState[1](true);

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_PersonTimesheetView_GenericResult = await apiRequest(
      `/api/v1/periods/${String(timesheetState[0]['period']['id'])}/people/${String(timesheetState[0]['person']['id'])}/approve`,
      {
        body: {},
        method: 'POST',
      },
    );

    busyState[1](false);

    if (result === undefined || result['ok'] === false) {
      errorState[1]((result !== undefined && result['error'] !== undefined) ? result['error']['message'] : 'Could not approve timesheet.');

      return;
    }

    successState[1](`Approved timesheet for ${timesheetState[0]['person']['displayName']}.`);

    await loadTimesheet(selectedPersonIdState[0], selectedPeriodIdState[0]);

    await props.onSessionRefresh();

    return;
  };

  /**
   * Person Timesheet View - Person Timesheet View - Handle Download Export.
   *
   * Downloads this person's Draft or Locked PDF timesheet or a single-person
   * final-pay spreadsheet export through POST /api/v1/periods/:id/exports/download.
   *
   * @param {'csv_daily' | 'csv_period' | 'csv_workweek' | 'pdf' | 'preset' | 'xlsx'} format   - Format.
   * @param {'adp_run' | 'paychex_flex' | 'quickbooks_payroll'}                       [preset] - Preset.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleDownloadExport: Web_Views_PersonTimesheetView_DownloadFn = async (format, preset) => {
    if (timesheetState[0] === undefined) {
      return;
    }

    downloadingState[1](true);

    errorState[1](undefined);

    successState[1](undefined);

    let fallbackName: Web_Views_PersonTimesheetView_String = 'timesheet.csv';

    if (format === 'pdf') {
      fallbackName = 'timesheet.pdf';
    } else if (format === 'xlsx') {
      fallbackName = 'timesheet.xlsx';
    }

    const body: Web_Views_PersonTimesheetView_DownloadBody = {
      format,
      personId: timesheetState[0]['person']['id'],
    };

    if (preset !== undefined) {
      Reflect.set(body, 'preset', preset);
    }

    const result: Web_Views_PersonTimesheetView_DownloadResult = await apiDownloadFile(
      `/api/v1/periods/${String(timesheetState[0]['period']['id'])}/exports/download`,
      body,
      fallbackName,
    );

    downloadingState[1](false);

    if (result['ok'] === false || result['data'] === undefined) {
      const message: Web_Views_PersonTimesheetView_String = (result['error'] !== undefined) ? result['error']['message'] : 'Could not build that export file.';

      if (finalPayOpenState[0] === true) {
        finalPayErrorState[1](message);
      } else {
        errorState[1](message);
      }

      return;
    }

    if (finalPayOpenState[0] === true) {
      finalPayOpenState[1](false);

      finalPayErrorState[1](undefined);
    }

    const docPart: Web_Views_PersonTimesheetView_String = (result['data']['exportId'] !== null) ? ` (Document #${String(result['data']['exportId'])})` : '';

    successState[1](`Downloaded ${result['data']['fileName']}${docPart}.`);

    return;
  };

  /**
   * Person Timesheet View - Person Timesheet View - Handle Form Submit.
   *
   * Validates the active Add, Edit, Void, or Clock out form and writes the
   * change through the time-entry endpoints with mandatory reason tracking.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleFormSubmit: Web_Views_PersonTimesheetView_SubmitHandler = async (event) => {
    event.preventDefault();

    const activeForm: Web_Views_PersonTimesheetView_FormMode = formModeState[0];

    if (activeForm === undefined) {
      return;
    }

    const nextErrors: Web_Views_PersonTimesheetView_FieldMap = {};

    if (reasonCodeState[0] === '') {
      Reflect.set(nextErrors, 'reasonCode', 'Choose one.');
    }

    if (reasonCodeState[0] === 'other' && reasonNoteState[0].trim() === '') {
      Reflect.set(nextErrors, 'reasonNote', 'Fill in this field.');
    }

    const isTimedType: Web_Views_PersonTimesheetView_Bool = (
      typeState[0] === 'worked'
      || typeState[0] === 'client_site'
      || typeState[0] === 'remote'
    );

    if (activeForm['mode'] !== 'void') {
      if (workDateState[0].trim() === '') {
        Reflect.set(nextErrors, 'workDate', 'Fill in this field.');
      }

      if (activeForm['mode'] === 'clock_out') {
        if (endTimeState[0].trim() === '') {
          Reflect.set(nextErrors, 'endTime', 'Fill in this field.');
        }
      } else if (isTimedType === true) {
        if (startTimeState[0].trim() === '') {
          Reflect.set(nextErrors, 'startTime', 'Fill in this field.');
        }

        if (endTimeState[0].trim() === '') {
          Reflect.set(nextErrors, 'endTime', 'Fill in this field.');
        }

        if (typeState[0] === 'client_site' && siteNameState[0].trim() === '') {
          Reflect.set(nextErrors, 'siteName', 'Fill in this field.');
        }
      } else {
        const parsedHours: Web_Views_PersonTimesheetView_Number = Number(hoursState[0]);

        if (hoursState[0].trim() === '' || Number.isFinite(parsedHours) === false) {
          Reflect.set(nextErrors, 'hours', 'Enter a number.');
        } else if (parsedHours < 0.25) {
          Reflect.set(nextErrors, 'hours', 'Enter 0.25 or more.');
        } else if (parsedHours > 24) {
          Reflect.set(nextErrors, 'hours', 'Enter 24 or less.');
        }
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorsState[1](nextErrors);

      formErrorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    fieldErrorsState[1]({});

    formErrorState[1](undefined);

    errorState[1](undefined);

    let result: Web_Views_PersonTimesheetView_GenericResult = undefined;
    let savedMessage: Web_Views_PersonTimesheetView_String = 'Timesheet updated.';

    if (activeForm['mode'] === 'add') {
      if (isTimedType === true) {
        result = await apiRequest('/api/v1/time-entries', {
          body: {
            endTime: endTimeState[0].trim(),
            missedMealBreak: (timesheetState[0] !== undefined && timesheetState[0]['mealDeductionEnabled'] === true) ? missedBreakState[0] : false,
            note: (noteState[0].trim() === '') ? null : noteState[0].trim(),
            personId: Number(selectedPersonIdState[0]),
            reasonCode: reasonCodeState[0],
            reasonNote: (reasonNoteState[0].trim() === '') ? null : reasonNoteState[0].trim(),
            siteName: (typeState[0] === 'client_site') ? siteNameState[0].trim() : null,
            startTime: startTimeState[0].trim(),
            type: typeState[0],
            workDate: workDateState[0].trim(),
          },
          method: 'POST',
        });
      } else {
        result = await apiRequest('/api/v1/time-entries', {
          body: {
            minutes: Math.round(Number(hoursState[0]) * 60),
            note: (noteState[0].trim() === '') ? null : noteState[0].trim(),
            personId: Number(selectedPersonIdState[0]),
            reasonCode: reasonCodeState[0],
            reasonNote: (reasonNoteState[0].trim() === '') ? null : reasonNoteState[0].trim(),
            type: typeState[0],
            workDate: workDateState[0].trim(),
          },
          method: 'POST',
        });
      }

      savedMessage = 'Added time entry.';
    } else if (activeForm['mode'] === 'edit' && activeForm['entry'] !== undefined) {
      if (isTimedType === true) {
        result = await apiRequest(`/api/v1/time-entries/${String(activeForm['entry']['id'])}`, {
          body: {
            endTime: endTimeState[0].trim(),
            missedMealBreak: (timesheetState[0] !== undefined && timesheetState[0]['mealDeductionEnabled'] === true) ? missedBreakState[0] : activeForm['entry']['missedMealBreak'],
            note: (noteState[0].trim() === '') ? null : noteState[0].trim(),
            reasonCode: reasonCodeState[0],
            reasonNote: (reasonNoteState[0].trim() === '') ? null : reasonNoteState[0].trim(),
            siteName: (typeState[0] === 'client_site') ? siteNameState[0].trim() : null,
            startTime: startTimeState[0].trim(),
            type: typeState[0],
            workDate: workDateState[0].trim(),
          },
          method: 'PATCH',
        });
      } else {
        result = await apiRequest(`/api/v1/time-entries/${String(activeForm['entry']['id'])}`, {
          body: {
            minutes: Math.round(Number(hoursState[0]) * 60),
            note: (noteState[0].trim() === '') ? null : noteState[0].trim(),
            reasonCode: reasonCodeState[0],
            reasonNote: (reasonNoteState[0].trim() === '') ? null : reasonNoteState[0].trim(),
            type: typeState[0],
            workDate: workDateState[0].trim(),
          },
          method: 'PATCH',
        });
      }

      savedMessage = 'Saved time entry changes.';
    } else if (activeForm['mode'] === 'void' && activeForm['entry'] !== undefined) {
      result = await apiRequest(`/api/v1/time-entries/${String(activeForm['entry']['id'])}/void`, {
        body: {
          reasonCode: reasonCodeState[0],
          reasonNote: (reasonNoteState[0].trim() === '') ? null : reasonNoteState[0].trim(),
        },
        method: 'POST',
      });
      savedMessage = 'Voided time entry.';
    } else if (activeForm['mode'] === 'clock_out' && activeForm['entry'] !== undefined) {
      result = await apiRequest(`/api/v1/time-entries/${String(activeForm['entry']['id'])}/clock-out`, {
        body: {
          endDate: workDateState[0].trim(),
          endTime: endTimeState[0].trim(),
          reasonCode: reasonCodeState[0],
          reasonNote: (reasonNoteState[0].trim() === '') ? null : reasonNoteState[0].trim(),
        },
        method: 'POST',
      });
      savedMessage = 'Saved clock-out.';
    } else {
      busyState[1](false);

      return;
    }

    busyState[1](false);

    if (result === undefined || result['ok'] === false) {
      formErrorState[1]((result !== undefined && result['error'] !== undefined) ? result['error']['message'] : 'Could not update timesheet.');

      fieldErrorsState[1](issuesToFieldMap((result !== undefined && result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    formModeState[1](undefined);

    formErrorState[1](undefined);

    successState[1](savedMessage);

    await loadTimesheet(selectedPersonIdState[0], selectedPeriodIdState[0]);

    await props.onSessionRefresh();

    return;
  };

  const timesheet: Web_Views_PersonTimesheetView_Timesheet = timesheetState[0];
  const periodOptions: Web_Views_PersonTimesheetView_SelectOptions = (timesheet === undefined) ? [] : timesheet['payPeriods'].map((period) => ({
    label: `${period['startDate']} to ${period['endDate']} (${labelPeriodState(period['state'], period['revision'])})`,
    value: String(period['id']),
  }));
  const isTimedSelected: Web_Views_PersonTimesheetView_Bool = (
    typeState[0] === 'worked'
    || typeState[0] === 'client_site'
    || typeState[0] === 'remote'
  );
  const isLocked: Web_Views_PersonTimesheetView_Bool = timesheet !== undefined && timesheet['period']['state'] === 'locked';
  const canFinalPay: Web_Views_PersonTimesheetView_Bool = (
    timesheet !== undefined
    && isLocked === false
    && timesheet['signoff']['approvedAt'] !== null
    && timesheet['hasOpenShift'] === false
    && timesheet['openPeriodFlagsCount'] === 0
    && timesheet['openPeriodFixRequestsCount'] === 0
  );
  const finalPayDialogOpen: Web_Views_PersonTimesheetView_Bool = (
    canFinalPay === true
    && finalPayOpenState[0] === true
    && timesheet !== undefined
  );
  const finalPayDialogRef: Web_Views_PersonTimesheetView_DialogRef = useDialogFocus(finalPayDialogOpen);

  useEscapeKey(() => {
    closeFinalPayModal();

    return;
  }, finalPayDialogOpen);
  const hasPayrollId: Web_Views_PersonTimesheetView_Bool = (
    timesheet !== undefined
    && timesheet['person']['payrollId'] !== null
    && timesheet['person']['payrollId'].trim() !== ''
  );
  const canEdit: Web_Views_PersonTimesheetView_Bool = (timesheet !== undefined) ? (timesheet['canEdit'] === true && isLocked === false) : false;
  const editDisabledReason: Web_Views_PersonTimesheetView_String = (isLocked === true) ? 'This pay period is locked.' : 'Managers cannot edit their own time. Ask an administrator.';
  let approvedBadgeLabel: Web_Views_PersonTimesheetView_String = 'Approved';

  if (timesheet !== undefined && timesheet['signoff']['approvedAt'] !== null) {
    if (timesheet['signoff']['approvedByName'] !== null) {
      approvedBadgeLabel = `Approved by ${timesheet['signoff']['approvedByName']}`;
    }

    if (timesheet['signoff']['ownTimesheet'] === true) {
      approvedBadgeLabel = `${approvedBadgeLabel} (own timesheet)`;
    }
  }
  const isOwnManagerView: Web_Views_PersonTimesheetView_Bool = (
    timesheet !== undefined
    && props['currentRole'] === 'manager'
    && timesheet['person']['id'] === props['currentPersonId']
  );
  let formTitle: Web_Views_PersonTimesheetView_String = 'Add time';
  let formSubmitLabel: Web_Views_PersonTimesheetView_String = 'Save';

  if (formModeState[0] !== undefined) {
    if (formModeState[0]['mode'] === 'add') {
      formTitle = 'Add time';
      formSubmitLabel = 'Add time';
    } else if (formModeState[0]['mode'] === 'edit') {
      formTitle = 'Edit time entry';
      formSubmitLabel = 'Save changes';
    } else if (formModeState[0]['mode'] === 'void') {
      formTitle = 'Void time entry';
      formSubmitLabel = 'Void entry';
    } else {
      formTitle = 'Clock out open shift';
      formSubmitLabel = 'Save clock-out';
    }
  }

  const showAddOrEditFields: Web_Views_PersonTimesheetView_Bool = (formModeState[0] !== undefined) ? (formModeState[0]['mode'] === 'add' || formModeState[0]['mode'] === 'edit') : false;

  if (busyState[0] === true) {
    formSubmitLabel = 'Saving...';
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
        (isOwnManagerView === true) && (
          <div className="banner banner-info banner-action-row" role="status">
            <span>Managers cannot edit their own time. Ask an administrator, or submit a fix request from My time.</span>
            <button
              className="button button-small button-secondary"
              onClick={() => {
                props.onOpenMyTime();

                return;
              }}
              type="button"
            >
              Open My time
            </button>
          </div>
        )
      }

      <section className="status-card">
        <div className="list-card-header">
          <div>
            {
              (props['onBackToTimesheets'] !== undefined) && (
                <div className="back-link-row">
                  <button
                    className="link-reset-button"
                    onClick={() => {
                      if (props['onBackToTimesheets'] !== undefined) {
                        props.onBackToTimesheets();
                      }

                      return;
                    }}
                    type="button"
                  >
                    &larr; Back to Timesheets
                  </button>
                </div>
              )
            }
            <h2 className="status-card-title">
              {(timesheet !== undefined) ? timesheet['person']['displayName'] : 'Person timesheet'}
            </h2>
            <p className="status-card-body">Inspect punches, workweeks, breaks, overtime, and edits for one pay period.</p>
          </div>

          <div className="button-row header-action-row">
            {
              timesheet !== undefined
              && timesheet['signoff']['approvedAt'] === null
              && (
                <button
                  className="button button-small button-primary"
                  disabled={timesheet['canApprove'] === false || busyState[0] === true}
                  onClick={() => {
                    handleApproveTimesheet().catch(() => undefined);

                    return;
                  }}
                  title={(timesheet['approveBlockReason'] !== null) ? timesheet['approveBlockReason'] : undefined}
                  type="button"
                >
                  Approve
                </button>
              )
            }

            {
              (timesheet !== undefined) && (
                <button
                  className="button button-small button-secondary"
                  disabled={downloadingState[0]}
                  onClick={() => {
                    handleDownloadExport('pdf').catch(() => undefined);

                    return;
                  }}
                  type="button"
                >
                  {(isLocked === true) ? 'Download PDF' : 'Download draft PDF'}
                </button>
              )
            }

            {
              (canFinalPay === true) && (
                <button
                  aria-haspopup="dialog"
                  className="button button-small button-secondary"
                  disabled={downloadingState[0]}
                  onClick={(event) => {
                    event['currentTarget'].focus();

                    finalPayErrorState[1](undefined);

                    finalPayOpenState[1](true);

                    return;
                  }}
                  type="button"
                >
                  Final pay
                </button>
              )
            }

            <button
              aria-haspopup="dialog"
              className="button button-small button-secondary"
              disabled={canEdit === false}
              onClick={(event) => {
                event['currentTarget'].focus();

                openForm('add');

                return;
              }}
              title={(canEdit === false) ? editDisabledReason : undefined}
              type="button"
            >
              Add time
            </button>
          </div>
        </div>

        {
          (timesheet !== undefined) && (
            <div className="badge-row header-badge-row">
              <span className={(isLocked === true) ? 'checklist-badge checklist-badge-done' : 'checklist-badge'}>
                {labelPeriodState(timesheet['period']['state'], timesheet['period']['revision'])}
              </span>
              {
                (timesheet['signoff']['confirmedAt'] !== null)
                  ? <span className="checklist-badge checklist-badge-done">{`Confirmed ${formatDateTimeInZone(timesheet['signoff']['confirmedAt'], props['timeZone'])}`}</span>
                  : <span className="checklist-badge">Not confirmed</span>
              }
              {
                (timesheet['signoff']['approvedAt'] !== null) && (
                  <span className="checklist-badge checklist-badge-done">
                    {approvedBadgeLabel}
                  </span>
                )
              }
              {
                (timesheet['hasWeekStillOpen'] === true) && (
                  <span className="checklist-badge badge-warning">Week still open</span>
                )
              }
              {
                (timesheet['hasWorkweekChanged'] === true) && (
                  <span className="checklist-badge badge-warning">Workweek changed</span>
                )
              }
            </div>
          )
        }

        <div className="form-grid-2 filter-form">
          <div className="field">
            <label htmlFor="ts-period-select">Pay period</label>
            <CustomSelect
              id="ts-period-select"
              label="Pay period"
              onChange={(nextPeriodId) => {
                selectedPeriodIdState[1](nextPeriodId);

                formModeState[1](undefined);

                loadTimesheet(selectedPersonIdState[0], nextPeriodId).catch(() => undefined);

                return;
              }}
              options={periodOptions}
              value={selectedPeriodIdState[0]}
            />
          </div>
        </div>

        {
          (timesheet !== undefined) && (
            <>
              <dl className="totals-strip totals-strip-6">
                <div>
                  <dt className="kv-label">Regular</dt>
                  <dd className="kv-value">{formatDecimalHours(timesheet['totals']['regularMinutes'])}</dd>
                </div>
                <div>
                  <dt className="kv-label">Weekly overtime</dt>
                  <dd className="kv-value">{formatDecimalHours(timesheet['totals']['weeklyOvertimeMinutes'])}</dd>
                </div>
                <div>
                  <dt className="kv-label">PTO</dt>
                  <dd className="kv-value">{formatDecimalHours(timesheet['totals']['ptoMinutes'])}</dd>
                </div>
                <div>
                  <dt className="kv-label">Sick</dt>
                  <dd className="kv-value">{formatDecimalHours(timesheet['totals']['sickMinutes'])}</dd>
                </div>
                <div>
                  <dt className="kv-label">Holiday</dt>
                  <dd className="kv-value">{formatDecimalHours(timesheet['totals']['holidayMinutes'])}</dd>
                </div>
                <div>
                  <dt className="kv-label">Total</dt>
                  <dd className="kv-value"><strong>{formatDecimalHours(timesheet['totals']['totalMinutes'])}</strong></dd>
                </div>
              </dl>

              <p className="list-card-meta">
                Weekly overtime counts hours worked past the weekly limit. Daily overtime, double time, and 7th-day premiums aren&apos;t calculated.
                {(timesheet['totals']['roundingDiffMinutes'] !== 0) ? ` Net rounding difference this period: ${formatSignedMinutes(timesheet['totals']['roundingDiffMinutes'])}.` : ''}
              </p>
            </>
          )
        }
      </section>

      {
        finalPayDialogOpen === true
        && timesheet !== undefined
        && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                finalPayBackdropPointerDownRef['current'] === true
                && event['target'] === event['currentTarget']
              ) {
                closeFinalPayModal();
              }

              finalPayBackdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_PersonTimesheetView_Bool = event['target'] === event['currentTarget'];

              finalPayBackdropPointerDownRef.current = isBackdrop;

              if (isBackdrop === true) {
                event.preventDefault();
              }

              return;
            }}
            role="presentation"
          >
            <section
              aria-labelledby={finalPayDialogTitleId}
              aria-modal="true"
              className="dialog dialog-form"
              ref={finalPayDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <div className="dialog-heading">
                <div>
                  <h2 id={finalPayDialogTitleId}>Final-pay export</h2>
                  <p>{`Export approved hours for ${timesheet['person']['displayName']} while this pay period is still open.`}</p>
                </div>
                <button
                  aria-label="Close"
                  className="icon-button"
                  disabled={downloadingState[0]}
                  onClick={() => {
                    closeFinalPayModal();

                    return;
                  }}
                  type="button"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              {
                (finalPayErrorState[0] !== undefined) && (
                  <div className="form-error" ref={finalPayErrorRef} role="alert" tabIndex={-1}>
                    <Icon name="warning" size={16} />
                    <span>{finalPayErrorState[0]}</span>
                  </div>
                )
              }

              {
                (hasPayrollId === false) && (
                  <p className="field-error" role="alert">
                    {`Add a Payroll ID for ${timesheet['person']['displayName']} in Settings \u2192 People before exporting final pay.`}
                  </p>
                )
              }

              {
                (hasPayrollId === true) && (
                  <div className="button-row">
                    <button
                      className="button button-small button-primary"
                      disabled={downloadingState[0]}
                      onClick={() => {
                        handleDownloadExport('csv_period').catch(() => undefined);

                        return;
                      }}
                      type="button"
                    >
                      Period totals CSV
                    </button>

                    <button
                      className="button button-small button-secondary"
                      disabled={downloadingState[0]}
                      onClick={() => {
                        handleDownloadExport('csv_workweek').catch(() => undefined);

                        return;
                      }}
                      type="button"
                    >
                      Workweek totals CSV
                    </button>

                    <button
                      className="button button-small button-secondary"
                      disabled={downloadingState[0]}
                      onClick={() => {
                        handleDownloadExport('csv_daily').catch(() => undefined);

                        return;
                      }}
                      type="button"
                    >
                      Daily lines CSV
                    </button>

                    <button
                      className="button button-small button-secondary"
                      disabled={downloadingState[0]}
                      onClick={() => {
                        handleDownloadExport('xlsx').catch(() => undefined);

                        return;
                      }}
                      type="button"
                    >
                      Excel workbook (.xlsx)
                    </button>

                    {
                      (exportOverviewState[0] !== undefined) && exportOverviewState[0]['enabledPresets'].map((preset) => {
                        const overview: Web_Views_PersonTimesheetView_ExportOverview = exportOverviewState[0];
                        const presetIssues: Web_Views_PersonTimesheetView_PresetIssues = (overview !== undefined) ? overview['presetIssues'][preset] : [];

                        return (
                          <button
                            className="button button-small button-secondary"
                            disabled={presetIssues.length > 0 || downloadingState[0] === true}
                            key={preset}
                            onClick={() => {
                              handleDownloadExport('preset', preset).catch(() => undefined);

                              return;
                            }}
                            title={(presetIssues.length > 0) ? presetIssues.join(' ') : undefined}
                            type="button"
                          >
                            {labelExportFormat('preset', preset, false)}
                          </button>
                        );
                      })
                    }
                  </div>
                )
              }

              <div className="dialog-actions">
                <button
                  className="button button-secondary"
                  disabled={downloadingState[0]}
                  onClick={() => {
                    closeFinalPayModal();

                    return;
                  }}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </section>
          </div>
        )
      }

      {
        (formModeState[0] !== undefined) && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                formBackdropPointerDownRef['current'] === true
                && event['target'] === event['currentTarget']
              ) {
                closeFormModal();
              }

              formBackdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_PersonTimesheetView_Bool = event['target'] === event['currentTarget'];

              formBackdropPointerDownRef.current = isBackdrop;

              if (isBackdrop === true) {
                event.preventDefault();
              }

              return;
            }}
            role="presentation"
          >
            <section
              aria-labelledby={formDialogTitleId}
              aria-modal="true"
              className="dialog dialog-form"
              ref={formDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <div className="dialog-heading">
                <div>
                  <h2 id={formDialogTitleId}>{formTitle}</h2>
                  {
                    (formModeState[0]['mode'] === 'void') && (
                      <p>Voiding removes this entry from payable totals while keeping a full record in History.</p>
                    )
                  }
                </div>
                <button
                  aria-label="Close"
                  className="icon-button"
                  disabled={busyState[0]}
                  onClick={() => {
                    closeFormModal();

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
                  handleFormSubmit(event).catch(() => undefined);

                  return;
                }}
              >
                {
                  (formErrorState[0] !== undefined) && (
                    <div className="form-error" ref={formErrorRef} role="alert" tabIndex={-1}>
                      <Icon name="warning" size={16} />
                      <span>{formErrorState[0]}</span>
                    </div>
                  )
                }
                {
                  (showAddOrEditFields === true) && (
                    <>
                      <div className="form-grid-2">
                        <div className="field">
                          <label htmlFor="ts-entry-type">Type</label>
                          <CustomSelect
                            id="ts-entry-type"
                            label="Type"
                            onChange={(nextValue) => {
                              typeState[1](nextValue);

                              return;
                            }}
                            options={entryTypeOptions}
                            value={typeState[0]}
                          />
                        </div>

                        <div className="field">
                          <label htmlFor="ts-entry-date">Date (YYYY-MM-DD)</label>
                          <input
                            aria-describedby={(fieldErrorsState[0]['workDate'] !== undefined) ? 'ts-entry-date-err' : undefined}
                            aria-invalid={(fieldErrorsState[0]['workDate'] !== undefined) ? 'true' : undefined}
                            id="ts-entry-date"
                            onChange={(event) => {
                              workDateState[1](event['target']['value']);

                              fieldErrorsState[1]((prev) => clearFieldError(prev, 'workDate'));

                              return;
                            }}
                            placeholder="e.g. 2026-12-25"
                            type="text"
                            value={workDateState[0]}
                          />
                          <FieldError id="ts-entry-date-err" message={fieldErrorsState[0]['workDate']} />
                        </div>
                      </div>

                      {
                        (isTimedSelected === true) && (
                          <div className="form-grid-2">
                            <div className="field">
                              <label htmlFor="ts-start-time">Start time</label>
                              <input
                                aria-describedby={(fieldErrorsState[0]['startTime'] !== undefined) ? 'ts-start-time-err' : undefined}
                                aria-invalid={(fieldErrorsState[0]['startTime'] !== undefined) ? 'true' : undefined}
                                id="ts-start-time"
                                onChange={(event) => {
                                  startTimeState[1](event['target']['value']);

                                  fieldErrorsState[1]((prev) => clearFieldError(prev, 'startTime'));

                                  return;
                                }}
                                placeholder="e.g. 8:00 AM or 08:00"
                                type="text"
                                value={startTimeState[0]}
                              />
                              <FieldError id="ts-start-time-err" message={fieldErrorsState[0]['startTime']} />
                            </div>

                            <div className="field">
                              <label htmlFor="ts-end-time">End time</label>
                              <input
                                aria-describedby={(fieldErrorsState[0]['endTime'] !== undefined) ? 'ts-end-time-err' : undefined}
                                aria-invalid={(fieldErrorsState[0]['endTime'] !== undefined) ? 'true' : undefined}
                                id="ts-end-time"
                                onChange={(event) => {
                                  endTimeState[1](event['target']['value']);

                                  fieldErrorsState[1]((prev) => clearFieldError(prev, 'endTime'));

                                  return;
                                }}
                                placeholder="e.g. 5:00 PM or 17:00"
                                type="text"
                                value={endTimeState[0]}
                              />
                              <FieldError id="ts-end-time-err" message={fieldErrorsState[0]['endTime']} />
                            </div>
                          </div>
                        )
                      }

                      {
                        (typeState[0] === 'client_site') && (
                          <div className="field">
                            <label htmlFor="ts-site-name">Client or site name</label>
                            <input
                              aria-describedby={(fieldErrorsState[0]['siteName'] !== undefined) ? 'ts-site-name-err' : undefined}
                              aria-invalid={(fieldErrorsState[0]['siteName'] !== undefined) ? 'true' : undefined}
                              id="ts-site-name"
                              onChange={(event) => {
                                siteNameState[1](event['target']['value']);

                                fieldErrorsState[1]((prev) => clearFieldError(prev, 'siteName'));

                                return;
                              }}
                              placeholder="e.g. North Plant"
                              type="text"
                              value={siteNameState[0]}
                            />
                            <FieldError id="ts-site-name-err" message={fieldErrorsState[0]['siteName']} />
                          </div>
                        )
                      }

                      {
                        (isTimedSelected === false) && (
                          <div className="field">
                            <label htmlFor="ts-hours">Hours</label>
                            <input
                              aria-describedby={(fieldErrorsState[0]['hours'] !== undefined) ? 'ts-hours-err' : undefined}
                              aria-invalid={(fieldErrorsState[0]['hours'] !== undefined) ? 'true' : undefined}
                              id="ts-hours"
                              onChange={(event) => {
                                hoursState[1](event['target']['value']);

                                fieldErrorsState[1]((prev) => clearFieldError(prev, 'hours'));

                                return;
                              }}
                              placeholder="e.g. 8"
                              type="text"
                              value={hoursState[0]}
                            />
                            <FieldError id="ts-hours-err" message={fieldErrorsState[0]['hours']} />
                          </div>
                        )
                      }

                      <div className="field">
                        <label htmlFor="ts-entry-note">Entry note (optional)</label>
                        <input
                          id="ts-entry-note"
                          onChange={(event) => {
                            noteState[1](event['target']['value']);

                            return;
                          }}
                          placeholder="e.g. Onsite inspection"
                          type="text"
                          value={noteState[0]}
                        />
                      </div>

                      {
                        isTimedSelected === true
                        && timesheet !== undefined
                        && timesheet['mealDeductionEnabled'] === true
                        && (
                          <label className="checkbox-label">
                            <input
                              checked={missedBreakState[0]}
                              onChange={(event) => {
                                missedBreakState[1](event['target']['checked']);

                                return;
                              }}
                              type="checkbox"
                            />
                            <span>I didn&apos;t get my full break (cancels automatic meal deduction)</span>
                          </label>
                        )
                      }
                    </>
                  )
                }

                {
                  (formModeState[0]['mode'] === 'clock_out') && (
                    <div className="form-grid-2">
                      <div className="field">
                        <label htmlFor="ts-co-date">End date (YYYY-MM-DD)</label>
                        <input
                          aria-describedby={(fieldErrorsState[0]['workDate'] !== undefined) ? 'ts-co-date-err' : undefined}
                          aria-invalid={(fieldErrorsState[0]['workDate'] !== undefined) ? 'true' : undefined}
                          id="ts-co-date"
                          onChange={(event) => {
                            workDateState[1](event['target']['value']);

                            fieldErrorsState[1]((prev) => clearFieldError(prev, 'workDate'));

                            return;
                          }}
                          placeholder="e.g. 2026-12-25"
                          type="text"
                          value={workDateState[0]}
                        />
                        <FieldError id="ts-co-date-err" message={fieldErrorsState[0]['workDate']} />
                      </div>

                      <div className="field">
                        <label htmlFor="ts-co-time">End time</label>
                        <input
                          aria-describedby={(fieldErrorsState[0]['endTime'] !== undefined) ? 'ts-co-time-err' : undefined}
                          aria-invalid={(fieldErrorsState[0]['endTime'] !== undefined) ? 'true' : undefined}
                          id="ts-co-time"
                          onChange={(event) => {
                            endTimeState[1](event['target']['value']);

                            fieldErrorsState[1]((prev) => clearFieldError(prev, 'endTime'));

                            return;
                          }}
                          placeholder="e.g. 5:30 PM or 17:30"
                          type="text"
                          value={endTimeState[0]}
                        />
                        <FieldError id="ts-co-time-err" message={fieldErrorsState[0]['endTime']} />
                      </div>
                    </div>
                  )
                }

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="ts-reason-code">Reason</label>
                    <CustomSelect
                      describedBy={(fieldErrorsState[0]['reasonCode'] !== undefined) ? 'ts-reason-code-err' : undefined}
                      id="ts-reason-code"
                      invalid={fieldErrorsState[0]['reasonCode'] !== undefined}
                      label="Reason"
                      onChange={(nextValue) => {
                        reasonCodeState[1](nextValue);

                        fieldErrorsState[1]((prev) => clearFieldError(prev, 'reasonCode'));

                        return;
                      }}
                      options={editReasonOptions}
                      value={reasonCodeState[0]}
                    />
                    <FieldError id="ts-reason-code-err" message={fieldErrorsState[0]['reasonCode']} />
                  </div>

                  <div className="field">
                    <label htmlFor="ts-reason-note">
                      {(reasonCodeState[0] === 'other') ? 'Reason note' : 'Reason note (optional)'}
                    </label>
                    <input
                      aria-describedby={(fieldErrorsState[0]['reasonNote'] !== undefined) ? 'ts-reason-note-err' : undefined}
                      aria-invalid={(fieldErrorsState[0]['reasonNote'] !== undefined) ? 'true' : undefined}
                      id="ts-reason-note"
                      onChange={(event) => {
                        reasonNoteState[1](event['target']['value']);

                        fieldErrorsState[1]((prev) => clearFieldError(prev, 'reasonNote'));

                        return;
                      }}
                      placeholder="e.g. Left at 5:30 PM, phone battery died"
                      type="text"
                      value={reasonNoteState[0]}
                    />
                    <FieldError id="ts-reason-note-err" message={fieldErrorsState[0]['reasonNote']} />
                  </div>
                </div>

                <div className="dialog-actions">
                  <button
                    className="button button-secondary"
                    disabled={busyState[0]}
                    onClick={() => {
                      closeFormModal();

                      return;
                    }}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button className="button button-primary" disabled={busyState[0]} type="submit">
                    {formSubmitLabel}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )
      }

      {
        loadingState[0] === true
        && timesheet === undefined
        && (
          <section className="status-card">
            <p className="status-card-body">Loading timesheet...</p>
          </section>
        )
      }

      {
        timesheet !== undefined
        && timesheet['weeks'].length === 0
        && (
          <section className="status-card">
            <p className="status-card-body">No time entries recorded in this pay period.</p>
          </section>
        )
      }

      {
        timesheet !== undefined
        && timesheet['weeks'].map((week) => {
          const transitionSelectedLabel: Web_Views_PersonTimesheetView_String = (
            week['transitionComparison'] !== undefined
            && week['transitionComparison'] !== null
            && week['transitionComparison']['selectedMethod'] === 'old_week'
          ) ? 'old week' : 'new week';

          return (
            <section className="status-card" key={`${week['weekStartDate']}-${week['weekEndDate']}`}>
              <div className="list-card-header">
                <div>
                  <h3 className="status-card-title">{`Week of ${formatIsoDateToken(week['weekStartDate'])} to ${formatIsoDateToken(week['weekEndDate'])}`}</h3>
                  <p className="status-card-body">
                    {`Regular ${formatDecimalHours(week['totals']['regularMinutes'])} · Weekly OT ${formatDecimalHours(week['totals']['weeklyOvertimeMinutes'])} · PTO ${formatDecimalHours(week['totals']['ptoMinutes'])} · Sick ${formatDecimalHours(week['totals']['sickMinutes'])} · Holiday ${formatDecimalHours(week['totals']['holidayMinutes'])} · Total ${formatDecimalHours(week['totals']['totalMinutes'])}`}
                  </p>
                  {
                    week['workweekChanged'] === true
                    && week['transitionComparison'] !== undefined
                    && week['transitionComparison'] !== null
                    && (
                      <p className="list-card-meta">
                        {`Workweek changed (29 CFR 778.302): overlap counted in ${transitionSelectedLabel} (${formatDecimalHours(week['transitionComparison']['oldWeekOvertimeMinutes'])} old vs ${formatDecimalHours(week['transitionComparison']['newWeekOvertimeMinutes'])} new overtime).`}
                      </p>
                    )
                  }
                </div>

                <div className="badge-row">
                  {
                    (week['weekStillOpen'] === true) && (
                      <span className="checklist-badge badge-warning">Week still open</span>
                    )
                  }
                  {
                    (week['workweekChanged'] === true) && (
                      <span className="checklist-badge badge-warning">Workweek changed</span>
                    )
                  }
                  {
                    week['dstWeekHours'] !== undefined
                    && week['dstWeekHours'] !== null
                    && (
                      <span className="checklist-badge">{`${String(week['dstWeekHours'])}-hour DST week`}</span>
                    )
                  }
                </div>
              </div>

              <div className="card-list">
                {week['entries'].map((entry) => {
                  const startLoc: Web_Views_PersonTimesheetView_LocationEvidence = (entry['startPunch'] !== null) ? locationsState[0][String(entry['startPunch']['id'])] : undefined;
                  const endLoc: Web_Views_PersonTimesheetView_LocationEvidence = (entry['endPunch'] !== null) ? locationsState[0][String(entry['endPunch']['id'])] : undefined;
                  const hasAnyPunch: Web_Views_PersonTimesheetView_Bool = entry['startPunch'] !== null || entry['endPunch'] !== null;
                  const isOpenShift: Web_Views_PersonTimesheetView_Bool = (
                    entry['status'] === 'active'
                    && entry['startAt'] !== null
                    && entry['endAt'] === null
                  );
                  let timeRangeText: Web_Views_PersonTimesheetView_String = formatDecimalHours(entry['durationMinutes']);

                  if (entry['startAt'] !== null && entry['endAt'] !== null) {
                    timeRangeText = `${formatTimeWithZone(entry['startAt'], props['timeZone'], entry['showTimeZoneAbbr'], entry['startZoneAbbr'])} to ${formatTimeWithZone(entry['endAt'], props['timeZone'], entry['showTimeZoneAbbr'], entry['endZoneAbbr'])} (${formatDecimalHours(entry['durationMinutes'])})`;
                  } else if (entry['startAt'] !== null) {
                    timeRangeText = `Clocked in since ${formatTimeWithZone(entry['startAt'], props['timeZone'], entry['showTimeZoneAbbr'], entry['startZoneAbbr'])}`;
                  }

                  return (
                    <article className={(entry['status'] === 'voided') ? 'list-card list-card-voided' : 'list-card'} key={entry['id']}>
                      <div className="list-card-header">
                        <div>
                          <strong className="list-card-title">
                            {`${formatWorkDateLabel(entry['workDate'])} · ${labelEntryType(entry['type'])}`}
                          </strong>
                          <p className="list-card-meta">{timeRangeText}</p>
                          {
                            entry['roundingDiffMinutes'] !== undefined
                            && entry['roundingDiffMinutes'] !== 0
                            && (
                              <p className="list-card-meta">
                                {`Rounding adjustment: ${formatSignedMinutes(entry['roundingDiffMinutes'])}`}
                              </p>
                            )
                          }
                          {
                            entry['paidBreakBeforeMinutes'] !== undefined
                            && entry['paidBreakBeforeMinutes'] > 0
                            && (
                              <p className="list-card-meta">
                                {`Includes ${String(entry['paidBreakBeforeMinutes'])} min paid break before this shift.`}
                              </p>
                            )
                          }
                          {
                            entry['unpaidBreakBeforeMinutes'] !== undefined
                            && entry['unpaidBreakBeforeMinutes'] > 0
                            && (
                              <p className="list-card-meta">
                                {`${String(entry['unpaidBreakBeforeMinutes'])} min unpaid break before this shift.`}
                              </p>
                            )
                          }
                          {
                            entry['mealDeductionMinutes'] !== undefined
                            && entry['mealDeductionMinutes'] > 0
                            && (
                              <p className="list-card-meta">
                                {`Automatic meal deduction: -${String(entry['mealDeductionMinutes'])} min.`}
                              </p>
                            )
                          }
                          {
                            (entry['mealDeductionCancelled'] === true) && (
                              <p className="list-card-meta">Meal deduction cancelled (did not get full break).</p>
                            )
                          }
                          {
                            (entry['siteName'] !== null) && (
                              <p className="list-card-meta">{`Site: ${entry['siteName']}`}</p>
                            )
                          }
                          {
                            (entry['note'] !== null) && (
                              <p className="list-card-meta">{entry['note']}</p>
                            )
                          }
                        </div>

                        <div className="badge-row">
                          {
                            (entry['status'] === 'voided') && (
                              <span className="checklist-badge">Voided</span>
                            )
                          }
                          {entry['openFlags'].map((flag) => (
                            <span className="checklist-badge badge-warning" key={flag['id']}>
                              {labelFlagKind(flag['kind'])}
                            </span>
                          ))}
                        </div>
                      </div>

                      {
                        (hasAnyPunch === true) && (
                          <div className="evidence-strip">
                            {
                              entry['startPunch'] !== null
                              && entry['startPunch']['hasPhoto'] === true
                              && (
                                <button
                                  aria-label={`View clock-in photo on ${entry['workDate']}`}
                                  className="photo-thumb-button"
                                  onClick={() => {
                                    if (entry['startPunch'] !== null) {
                                      photoState[1]({
                                        caption: `Clock in at ${formatTimeInZone(entry['startPunch']['recordedAt'], props['timeZone'])}`,
                                        punchId: entry['startPunch']['id'],
                                        title: `Clock-in photo for ${timesheet['person']['displayName']}`,
                                      });
                                    }

                                    return;
                                  }}
                                  type="button"
                                >
                                  <img
                                    alt={`Clock in on ${entry['workDate']}`}
                                    className="photo-thumb-compact"
                                    src={`/api/v1/punches/${String(entry['startPunch']['id'])}/photo`}
                                  />
                                </button>
                              )
                            }

                            {
                              entry['endPunch'] !== null
                              && entry['endPunch']['hasPhoto'] === true
                              && (
                                <button
                                  aria-label={`View clock-out photo on ${entry['workDate']}`}
                                  className="photo-thumb-button"
                                  onClick={() => {
                                    if (entry['endPunch'] !== null) {
                                      photoState[1]({
                                        caption: `Clock out at ${formatTimeInZone(entry['endPunch']['recordedAt'], props['timeZone'])}`,
                                        punchId: entry['endPunch']['id'],
                                        title: `Clock-out photo for ${timesheet['person']['displayName']}`,
                                      });
                                    }

                                    return;
                                  }}
                                  type="button"
                                >
                                  <img
                                    alt={`Clock out on ${entry['workDate']}`}
                                    className="photo-thumb-compact"
                                    src={`/api/v1/punches/${String(entry['endPunch']['id'])}/photo`}
                                  />
                                </button>
                              )
                            }

                            {
                              entry['startPunch'] !== null
                              && startLoc === undefined
                              && (
                                <button
                                  className="button button-small button-secondary"
                                  onClick={() => {
                                    if (entry['startPunch'] !== null) {
                                      loadPunchLocation(entry['startPunch']['id']).catch(() => undefined);
                                    }

                                    return;
                                  }}
                                  type="button"
                                >
                                  View clock-in location
                                </button>
                              )
                            }

                            {
                              entry['endPunch'] !== null
                              && endLoc === undefined
                              && (
                                <button
                                  className="button button-small button-secondary"
                                  onClick={() => {
                                    if (entry['endPunch'] !== null) {
                                      loadPunchLocation(entry['endPunch']['id']).catch(() => undefined);
                                    }

                                    return;
                                  }}
                                  type="button"
                                >
                                  View clock-out location
                                </button>
                              )
                            }

                            {
                              (startLoc !== undefined) && (
                                <LocationDiagram compact location={startLoc} />
                              )
                            }

                            {
                              (endLoc !== undefined) && (
                                <LocationDiagram compact location={endLoc} />
                              )
                            }
                          </div>
                        )
                      }

                      {
                        (entry['status'] === 'active') && (
                          <div className="button-row">
                            {
                              (isOpenShift === true) && (
                                <button
                                  aria-haspopup="dialog"
                                  className="button button-small button-primary"
                                  disabled={canEdit === false}
                                  onClick={(event) => {
                                    event['currentTarget'].focus();

                                    openForm('clock_out', entry);

                                    return;
                                  }}
                                  title={(canEdit === false) ? editDisabledReason : undefined}
                                  type="button"
                                >
                                  Clock out
                                </button>
                              )
                            }

                            <button
                              aria-haspopup="dialog"
                              className="button button-small button-secondary"
                              disabled={canEdit === false}
                              onClick={(event) => {
                                event['currentTarget'].focus();

                                openForm('edit', entry);

                                return;
                              }}
                              title={(canEdit === false) ? editDisabledReason : undefined}
                              type="button"
                            >
                              Edit
                            </button>

                            <button
                              aria-haspopup="dialog"
                              className="button button-small button-secondary"
                              disabled={canEdit === false}
                              onClick={(event) => {
                                event['currentTarget'].focus();

                                openForm('void', entry);

                                return;
                              }}
                              title={(canEdit === false) ? editDisabledReason : undefined}
                              type="button"
                            >
                              Void
                            </button>

                            {entry['openFlags'].filter((flag) => flag['kind'] !== 'missing_clock_out' && flag['kind'] !== 'fix_request').map((flag) => {
                              if (flag['kind'] === 'short_meal_break') {
                                return (
                                  <div className="inline-break-actions" key={flag['id']}>
                                    <button
                                      className="button button-small button-primary"
                                      disabled={canEdit === false || busyState[0] === true}
                                      onClick={() => {
                                        acceptFlag(flag['id'], 'pay').catch(() => undefined);

                                        return;
                                      }}
                                      title={(canEdit === false) ? editDisabledReason : undefined}
                                      type="button"
                                    >
                                      Pay this break
                                    </button>
                                    <button
                                      className="button button-small button-secondary"
                                      disabled={canEdit === false || busyState[0] === true}
                                      onClick={() => {
                                        acceptFlag(flag['id'], 'keep_unpaid').catch(() => undefined);

                                        return;
                                      }}
                                      title={(canEdit === false) ? editDisabledReason : undefined}
                                      type="button"
                                    >
                                      Keep unpaid: meal break, no work done
                                    </button>
                                  </div>
                                );
                              }

                              return (
                                <button
                                  className="button button-small button-secondary"
                                  disabled={canEdit === false || busyState[0] === true}
                                  key={flag['id']}
                                  onClick={() => {
                                    acceptFlag(flag['id']).catch(() => undefined);

                                    return;
                                  }}
                                  title={(canEdit === false) ? editDisabledReason : undefined}
                                  type="button"
                                >
                                  {`Accept: ${labelFlagKind(flag['kind'])}`}
                                </button>
                              );
                            })}
                          </div>
                        )
                      }
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })
      }

      {
        (timesheet !== undefined) && (
          <section className="status-card">
            <h3 className="status-card-title">Changes</h3>
            {
              (timesheet['changes'].length === 0) && (
                <p className="status-card-body">No edits or approvals recorded for this pay period.</p>
              )
            }
            {
              (timesheet['changes'].length > 0) && (
                <div className="card-list">
                  {timesheet['changes'].map((change) => {
                    const reasonLabel: Web_Views_PersonTimesheetView_String = labelReasonCode(change['reasonCode']);
                    let reasonLine: Web_Views_PersonTimesheetView_String = reasonLabel;

                    if (change['reasonNote'] !== null && change['reasonNote'] !== '') {
                      reasonLine = (reasonLabel !== '') ? `${reasonLabel}: ${change['reasonNote']}` : change['reasonNote'];
                    }

                    return (
                      <article className="list-card" key={change['id']}>
                        <strong className="list-card-title">{formatHistorySummary(change['summary'])}</strong>
                        <p className="list-card-meta">
                          {`${formatDateTimeInZone(change['occurredAt'], props['timeZone'])} · ${change['actorLabel']}`}
                        </p>
                        {
                          (reasonLine !== '') && (
                            <p className="list-card-meta">
                              {`Reason: ${reasonLine}`}
                            </p>
                          )
                        }
                      </article>
                    );
                  })}
                </div>
              )
            }
          </section>
        )
      }

      <PhotoModal
        onClose={() => {
          photoState[1](undefined);

          return;
        }}
        target={photoState[0]}
      />
    </div>
  );
}
