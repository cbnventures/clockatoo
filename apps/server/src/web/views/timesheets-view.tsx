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
  apiDownloadFile,
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
} from '../lib/api.js';
import {
  formatDateTimeInZone,
  formatDecimalHours,
  formatIsoDateToken,
  formatSignedDecimalHours,
  labelExportFormat,
  labelPeriodState,
} from '../lib/formatters.js';
import { Icon } from '../primitives.tsx';
import { useDialogFocus } from '../use-dialog-focus.ts';
import { useEscapeKey } from '../use-escape-key.ts';

import type {
  Web_Views_TimesheetsView_ApprovedPersonMaybe,
  Web_Views_TimesheetsView_ApproveReadyResponse,
  Web_Views_TimesheetsView_ApproveReadyResult,
  Web_Views_TimesheetsView_Board,
  Web_Views_TimesheetsView_BoardResponse,
  Web_Views_TimesheetsView_BoardResult,
  Web_Views_TimesheetsView_BoardState,
  Web_Views_TimesheetsView_Bool,
  Web_Views_TimesheetsView_BoolRef,
  Web_Views_TimesheetsView_BoolState,
  Web_Views_TimesheetsView_DialogRef,
  Web_Views_TimesheetsView_DownloadBody,
  Web_Views_TimesheetsView_DownloadFn,
  Web_Views_TimesheetsView_DownloadResult,
  Web_Views_TimesheetsView_ErrorRef,
  Web_Views_TimesheetsView_ExportOverview,
  Web_Views_TimesheetsView_ExportOverviewResponse,
  Web_Views_TimesheetsView_ExportOverviewResult,
  Web_Views_TimesheetsView_ExportOverviewState,
  Web_Views_TimesheetsView_FieldErrorState,
  Web_Views_TimesheetsView_FieldMap,
  Web_Views_TimesheetsView_GenericResult,
  Web_Views_TimesheetsView_Issues,
  Web_Views_TimesheetsView_LoadBoardFn,
  Web_Views_TimesheetsView_LoadExportOverviewFn,
  Web_Views_TimesheetsView_MessageState,
  Web_Views_TimesheetsView_Number,
  Web_Views_TimesheetsView_PeriodMaybe,
  Web_Views_TimesheetsView_PeriodsResponse,
  Web_Views_TimesheetsView_PeriodsResult,
  Web_Views_TimesheetsView_PersonActionFn,
  Web_Views_TimesheetsView_Props,
  Web_Views_TimesheetsView_Returns,
  Web_Views_TimesheetsView_SelectOptions,
  Web_Views_TimesheetsView_String,
  Web_Views_TimesheetsView_StringMaybe,
  Web_Views_TimesheetsView_StringState,
  Web_Views_TimesheetsView_SubmitHandler,
  Web_Views_TimesheetsView_VoidAsync,
  Web_Views_TimesheetsView_VoidFn,
} from '@/types/web/views/timesheets-view.d.ts';

/**
 * Timesheets View - Timesheets View.
 *
 * Displays the pay-period Timesheets overview with per-person Regular, Weekly
 * overtime, PTO, Sick, Holiday, and Total hours, confirmation and approval
 * status, Approve all ready, Lock period, and Admin-only Reopen with reason.
 *
 * @param {Web_Views_TimesheetsView_Props} props - Props.
 *
 * @returns {Web_Views_TimesheetsView_Returns}
 *
 * @since 1.0.0
 */
export function TimesheetsView(props: Web_Views_TimesheetsView_Props): Web_Views_TimesheetsView_Returns {
  const boardState: Web_Views_TimesheetsView_BoardState = useState<Web_Views_TimesheetsView_Board>(undefined);
  const selectedPeriodIdState: Web_Views_TimesheetsView_StringState = useState((props['initialPayPeriodId'] !== undefined) ? String(props['initialPayPeriodId']) : '');
  const needsApprovalState: Web_Views_TimesheetsView_BoolState = useState(false);
  const loadingState: Web_Views_TimesheetsView_BoolState = useState(true);
  const busyState: Web_Views_TimesheetsView_BoolState = useState(false);
  const errorState: Web_Views_TimesheetsView_MessageState = useState<string | undefined>(undefined);
  const successState: Web_Views_TimesheetsView_MessageState = useState<string | undefined>(undefined);
  const reopenOpenState: Web_Views_TimesheetsView_BoolState = useState(false);
  const reopenReasonState: Web_Views_TimesheetsView_StringState = useState('');
  const reopenErrorState: Web_Views_TimesheetsView_MessageState = useState<string | undefined>(undefined);
  const reopenErrorRef: Web_Views_TimesheetsView_ErrorRef = useRef<HTMLDivElement | null>(null);
  const fieldErrorsState: Web_Views_TimesheetsView_FieldErrorState = useState({});
  const exportOverviewState: Web_Views_TimesheetsView_ExportOverviewState = useState<Web_Views_TimesheetsView_ExportOverview>(undefined);
  const exportOpenState: Web_Views_TimesheetsView_BoolState = useState(false);
  const finalPayPersonIdState: Web_Views_TimesheetsView_StringState = useState('');
  const downloadingState: Web_Views_TimesheetsView_BoolState = useState(false);
  const exportDialogTitleId: Web_Views_TimesheetsView_String = useId();
  const reopenDialogTitleId: Web_Views_TimesheetsView_String = useId();
  const exportDialogOpen: Web_Views_TimesheetsView_Bool = exportOpenState[0] === true && exportOverviewState[0] !== undefined;
  const exportDialogRef: Web_Views_TimesheetsView_DialogRef = useDialogFocus(exportDialogOpen);
  const exportBackdropPointerDownRef: Web_Views_TimesheetsView_BoolRef = useRef(false);
  const reopenDialogRef: Web_Views_TimesheetsView_DialogRef = useDialogFocus(reopenOpenState[0]);
  const reopenBackdropPointerDownRef: Web_Views_TimesheetsView_BoolRef = useRef(false);

  /**
   * Timesheets View - Timesheets View - Close Reopen Modal.
   *
   * Closes the Reopen locked pay period modal unless a submission is in
   * flight, clearing inline field and modal errors.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeReopenModal: Web_Views_TimesheetsView_VoidFn = () => {
    if (busyState[0] === true) {
      return;
    }

    reopenOpenState[1](false);

    reopenErrorState[1](undefined);

    fieldErrorsState[1]({});

    return;
  };

  useEscapeKey(() => {
    closeReopenModal();

    return;
  }, reopenOpenState[0]);

  useEffect(() => {
    if (reopenErrorState[0] !== undefined && reopenErrorRef['current'] !== null) {
      reopenErrorRef['current'].focus();
    }

    return;
  }, [reopenErrorState[0]]);

  /**
   * Timesheets View - Timesheets View - Close Export Modal.
   *
   * Closes the Export payroll files modal unless a file download is currently
   * in flight.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeExportModal: Web_Views_TimesheetsView_VoidFn = () => {
    if (downloadingState[0] === true) {
      return;
    }

    exportOpenState[1](false);

    return;
  };

  useEscapeKey(() => {
    closeExportModal();

    return;
  }, exportDialogOpen);

  /**
   * Timesheets View - Timesheets View - Load Export Overview.
   *
   * Fetches pay-period export readiness, missing Payroll IDs, final-pay
   * eligible people, Revision 2+ diffs, and recent export logs.
   *
   * @param {string} payPeriodId - Pay period id.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadExportOverview: Web_Views_TimesheetsView_LoadExportOverviewFn = async (payPeriodId) => {
    const result: Web_Views_TimesheetsView_ExportOverviewResult = await apiRequest<Web_Views_TimesheetsView_ExportOverviewResponse>(`/api/v1/periods/${encodeURIComponent(payPeriodId)}/exports`);

    if (result['ok'] === true && result['data'] !== undefined) {
      exportOverviewState[1](result['data']);

      const approvedList: Web_Views_TimesheetsView_ApprovedPersonMaybe = result['data']['approvedPeopleForFinalPay'].find((item) => item['hasPayrollId'] === true) ?? result['data']['approvedPeopleForFinalPay'][0];

      finalPayPersonIdState[1]((approvedList !== undefined) ? String(approvedList['personId']) : '');
    }

    return;
  };

  /**
   * Timesheets View - Timesheets View - Load Board.
   *
   * Resolves the target pay period ID (defaulting to the latest period) and
   * fetches per-person totals, flags, signoffs, and revision history.
   *
   * @param {string}  [payPeriodId]   - Pay period id.
   * @param {boolean} [needsApproval] - Needs approval.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadBoard: Web_Views_TimesheetsView_LoadBoardFn = async (payPeriodId, needsApproval) => {
    loadingState[1](true);

    let targetId: Web_Views_TimesheetsView_String = (payPeriodId !== undefined && payPeriodId !== '') ? payPeriodId : selectedPeriodIdState[0];

    if (targetId === '') {
      const periodsResult: Web_Views_TimesheetsView_PeriodsResult = await apiRequest<Web_Views_TimesheetsView_PeriodsResponse>('/api/v1/periods');

      if (periodsResult['ok'] === false || periodsResult['data'] === undefined) {
        loadingState[1](false);

        errorState[1]((periodsResult['error'] !== undefined) ? periodsResult['error']['message'] : 'Could not load pay periods.');

        return;
      }

      const firstPeriod: Web_Views_TimesheetsView_PeriodMaybe = periodsResult['data']['periods'][0];

      if (firstPeriod === undefined) {
        loadingState[1](false);

        errorState[1]('No pay periods exist yet.');

        return;
      }

      targetId = String(firstPeriod['id']);
    }

    const filterNeedsApproval: Web_Views_TimesheetsView_Bool = (needsApproval !== undefined) ? needsApproval : needsApprovalState[0];
    const query: Web_Views_TimesheetsView_String = (filterNeedsApproval === true) ? '?needsApproval=true' : '';
    const result: Web_Views_TimesheetsView_BoardResult = await apiRequest<Web_Views_TimesheetsView_BoardResponse>(`/api/v1/periods/${encodeURIComponent(targetId)}/timesheets${query}`);

    loadingState[1](false);

    if (result['ok'] === true && result['data'] !== undefined) {
      boardState[1](result['data']);

      selectedPeriodIdState[1](String(result['data']['period']['id']));

      errorState[1](undefined);

      await loadExportOverview(String(result['data']['period']['id']));

      return;
    }

    errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load timesheets.');

    return;
  };

  useEffect(() => {
    loadBoard((props['initialPayPeriodId'] !== undefined) ? String(props['initialPayPeriodId']) : undefined).catch(() => undefined);

    return;
  }, [props['initialPayPeriodId']]);

  /**
   * Timesheets View - Timesheets View - Handle Approve Person.
   *
   * Approves one person's timesheet in the selected pay period and refreshes
   * the overview table and period lock readiness.
   *
   * @param {number} personId    - Person id.
   * @param {string} displayName - Display name.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleApprovePerson: Web_Views_TimesheetsView_PersonActionFn = async (personId, displayName) => {
    if (selectedPeriodIdState[0] === '') {
      return;
    }

    busyState[1](true);

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_TimesheetsView_GenericResult = await apiRequest(
      `/api/v1/periods/${encodeURIComponent(selectedPeriodIdState[0])}/people/${String(personId)}/approve`,
      {
        body: {},
        method: 'POST',
      },
    );

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not approve timesheet.');

      return;
    }

    successState[1](`Approved timesheet for ${displayName}.`);

    await loadBoard(selectedPeriodIdState[0]);

    await props.onSessionRefresh();

    return;
  };

  /**
   * Timesheets View - Timesheets View - Handle Approve All Ready.
   *
   * Approves every employee in this pay period who confirmed their hours and
   * has no open flags, fix requests, or open shifts.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleApproveAllReady: Web_Views_TimesheetsView_VoidAsync = async () => {
    if (selectedPeriodIdState[0] === '') {
      return;
    }

    busyState[1](true);

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_TimesheetsView_ApproveReadyResult = await apiRequest<Web_Views_TimesheetsView_ApproveReadyResponse>(
      `/api/v1/periods/${encodeURIComponent(selectedPeriodIdState[0])}/approve-ready`,
      {
        body: {},
        method: 'POST',
      },
    );

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not approve ready timesheets.');

      return;
    }

    const approvedCount: Web_Views_TimesheetsView_Number = (result['data'] !== undefined) ? result['data']['count'] : 0;

    successState[1]((approvedCount === 1) ? 'Approved 1 ready timesheet.' : `Approved ${String(approvedCount)} ready timesheets.`);

    await loadBoard(selectedPeriodIdState[0]);

    await props.onSessionRefresh();

    return;
  };

  /**
   * Timesheets View - Timesheets View - Handle Lock Period.
   *
   * Locks the selected pay period once everyone with time is approved, writing
   * an immutable revision snapshot and blocking further edits.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleLockPeriod: Web_Views_TimesheetsView_VoidAsync = async () => {
    if (selectedPeriodIdState[0] === '') {
      return;
    }

    busyState[1](true);

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_TimesheetsView_GenericResult = await apiRequest(
      `/api/v1/periods/${encodeURIComponent(selectedPeriodIdState[0])}/lock`,
      {
        body: {},
        method: 'POST',
      },
    );

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not lock pay period.');

      return;
    }

    successState[1]('Pay period locked.');

    await loadBoard(selectedPeriodIdState[0]);

    await props.onSessionRefresh();

    return;
  };

  /**
   * Timesheets View - Timesheets View - Handle Reopen Submit.
   *
   * Validates the mandatory written reopen reason and reopens a locked pay
   * period for administrators while keeping unaffected approvals intact.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleReopenSubmit: Web_Views_TimesheetsView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_TimesheetsView_FieldMap = {};

    if (reopenReasonState[0].trim() === '') {
      Reflect.set(nextErrors, 'reason', 'Fill in this field.');
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorsState[1](nextErrors);

      reopenErrorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    fieldErrorsState[1]({});

    reopenErrorState[1](undefined);

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_TimesheetsView_GenericResult = await apiRequest(
      `/api/v1/periods/${encodeURIComponent(selectedPeriodIdState[0])}/reopen`,
      {
        body: {
          reason: reopenReasonState[0].trim(),
        },
        method: 'POST',
      },
    );

    busyState[1](false);

    if (result['ok'] === false) {
      reopenErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not reopen pay period.');

      fieldErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    reopenOpenState[1](false);

    reopenErrorState[1](undefined);

    reopenReasonState[1]('');

    successState[1]('Pay period reopened. Existing approvals stay in place until a person\'s time changes.');

    await loadBoard(selectedPeriodIdState[0]);

    await props.onSessionRefresh();

    return;
  };

  /**
   * Timesheets View - Timesheets View - Handle Download Export.
   *
   * Triggers a CSRF-protected file download for a standard CSV, Excel
   * workbook, or payroll preset and refreshes the recent exports list.
   *
   * @param {'csv_daily' | 'csv_period' | 'csv_workweek' | 'pdf' | 'preset' | 'xlsx'} format     - Format.
   * @param {'adp_run' | 'paychex_flex' | 'quickbooks_payroll'}                       [preset]   - Preset.
   * @param {number}                                                                  [personId] - Person id.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleDownloadExport: Web_Views_TimesheetsView_DownloadFn = async (format, preset, personId) => {
    if (selectedPeriodIdState[0] === '') {
      return;
    }

    downloadingState[1](true);

    errorState[1](undefined);

    successState[1](undefined);

    const body: Web_Views_TimesheetsView_DownloadBody = { format };

    if (preset !== undefined) {
      Reflect.set(body, 'preset', preset);
    }

    if (personId !== undefined) {
      Reflect.set(body, 'personId', personId);
    }

    const fallbackName: Web_Views_TimesheetsView_String = (format === 'xlsx') ? 'timesheets.xlsx' : 'timesheets.csv';
    const result: Web_Views_TimesheetsView_DownloadResult = await apiDownloadFile(
      `/api/v1/periods/${encodeURIComponent(selectedPeriodIdState[0])}/exports/download`,
      body,
      fallbackName,
    );

    downloadingState[1](false);

    if (result['ok'] === false || result['data'] === undefined) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not build that export file.');

      return;
    }

    const docPart: Web_Views_TimesheetsView_String = (result['data']['exportId'] !== null) ? ` (Document #${String(result['data']['exportId'])})` : '';

    successState[1](`Downloaded ${result['data']['fileName']}${docPart}.`);

    await loadExportOverview(selectedPeriodIdState[0]);

    return;
  };

  const board: Web_Views_TimesheetsView_Board = boardState[0];
  const exportOverview: Web_Views_TimesheetsView_ExportOverview = exportOverviewState[0];
  const finalPayOptions: Web_Views_TimesheetsView_SelectOptions = (exportOverview === undefined) ? [] : exportOverview['approvedPeopleForFinalPay'].map((person) => ({
    label: (person['hasPayrollId'] === true) ? `${person['displayName']} (ID: ${person['payrollId'] ?? ''})` : `${person['displayName']} (missing Payroll ID)`,
    value: String(person['personId']),
  }));
  const selectedFinalPayPerson: Web_Views_TimesheetsView_ApprovedPersonMaybe = (exportOverview === undefined) ? undefined : exportOverview['approvedPeopleForFinalPay'].find((person) => String(person['personId']) === finalPayPersonIdState[0]);
  const hoursFormatSummary: Web_Views_TimesheetsView_String = (exportOverview !== undefined && exportOverview['settings']['export_hours_format'] === 'hours_minutes') ? 'Hours and minutes (8:15)' : 'Decimal (8.25)';
  const enabledPresetIssues: Web_Views_TimesheetsView_Issues = (exportOverview === undefined) ? [] : exportOverview['enabledPresets'].flatMap((preset) => exportOverview['presetIssues'][preset]);
  const periodOptions: Web_Views_TimesheetsView_SelectOptions = (board === undefined) ? [] : board['payPeriods'].map((period) => ({
    label: `${period['startDate']} to ${period['endDate']} (${labelPeriodState(period['state'], period['revision'])})`,
    value: String(period['id']),
  }));
  const isLocked: Web_Views_TimesheetsView_Bool = board !== undefined && board['period']['state'] === 'locked';
  const approveReadyDisabled: Web_Views_TimesheetsView_Bool = (
    board === undefined
    || isLocked === true
    || board['readyCount'] === 0
    || busyState[0] === true
  );
  let approveReadyTitle: Web_Views_TimesheetsView_StringMaybe = undefined;

  if (isLocked === true) {
    approveReadyTitle = 'This pay period is locked.';
  } else if (board !== undefined && board['readyCount'] === 0) {
    approveReadyTitle = 'No confirmed timesheets are waiting for approval.';
  }

  let lockedByClause: Web_Views_TimesheetsView_String = '';

  if (
    board !== undefined
    && board['period']['lockedByName'] !== undefined
    && board['period']['lockedByName'] !== null
  ) {
    lockedByClause = ` by ${board['period']['lockedByName']}`;
  }

  const lockDisabled: Web_Views_TimesheetsView_Bool = (
    board === undefined
    || board['canLock'] === false
    || busyState[0] === true
  );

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

      <section className="status-card">
        <div className="list-card-header">
          <div>
            <h2 className="status-card-title">Timesheets</h2>
            <p className="status-card-body">Review everyone&apos;s hours for one pay period, approve ready sheets, and lock payroll.</p>
          </div>

          {
            (board !== undefined) && (
              <div className="badge-row">
                <span className={(isLocked === true) ? 'checklist-badge checklist-badge-done' : 'checklist-badge'}>
                  {labelPeriodState(board['period']['state'], board['period']['revision'])}
                </span>
                {
                  (board['hasWeekStillOpen'] === true) && (
                    <span className="checklist-badge badge-warning">Week still open</span>
                  )
                }
                {
                  (board['hasWorkweekChanged'] === true) && (
                    <span className="checklist-badge badge-warning">Workweek changed</span>
                  )
                }
                {
                  (board['hasDstChangeNight'] === true) && (
                    <span className="checklist-badge">DST change night</span>
                  )
                }
              </div>
            )
          }
        </div>

        <div className="timesheets-toolbar filter-form">
          <div className="field timesheets-period-picker">
            <label htmlFor="timesheets-period-select">Pay period</label>
            <CustomSelect
              id="timesheets-period-select"
              label="Pay period"
              onChange={(nextId) => {
                selectedPeriodIdState[1](nextId);

                reopenOpenState[1](false);

                loadBoard(nextId, needsApprovalState[0]).catch(() => undefined);

                return;
              }}
              options={periodOptions}
              value={selectedPeriodIdState[0]}
            />
          </div>

          <div className="timesheets-toolbar-actions">
            <button
              className="button button-small button-secondary"
              disabled={approveReadyDisabled}
              onClick={() => {
                handleApproveAllReady().catch(() => undefined);

                return;
              }}
              title={approveReadyTitle}
              type="button"
            >
              {(board !== undefined && board['readyCount'] > 0) ? `Approve all ready (${String(board['readyCount'])})` : 'Approve all ready'}
            </button>

            {
              (isLocked === false) && (
                <button
                  className="button button-small button-primary"
                  disabled={lockDisabled}
                  onClick={() => {
                    handleLockPeriod().catch(() => undefined);

                    return;
                  }}
                  title={(board !== undefined && board['lockBlockReason'] !== null) ? board['lockBlockReason'] : undefined}
                  type="button"
                >
                  Lock period
                </button>
              )
            }

            {
              isLocked === true
              && props['currentRole'] === 'admin'
              && (
                <button
                  aria-haspopup="dialog"
                  className="button button-small button-secondary"
                  disabled={busyState[0]}
                  onClick={(event) => {
                    event['currentTarget'].focus();

                    reopenOpenState[1](true);

                    reopenErrorState[1](undefined);

                    fieldErrorsState[1]({});

                    errorState[1](undefined);

                    return;
                  }}
                  type="button"
                >
                  Reopen period
                </button>
              )
            }

            {
              (board !== undefined) && (
                <button
                  aria-haspopup="dialog"
                  className="button button-small button-secondary"
                  disabled={busyState[0] === true || exportOverview === undefined}
                  onClick={(event) => {
                    event['currentTarget'].focus();

                    exportOpenState[1](true);

                    errorState[1](undefined);

                    return;
                  }}
                  type="button"
                >
                  Export
                </button>
              )
            }
          </div>
        </div>

        <p className="list-card-meta">
          Weekly overtime counts hours worked past the weekly limit. Daily overtime, double time, and 7th-day premiums aren&apos;t calculated.
        </p>

        {
          board !== undefined
          && isLocked === true
          && board['period']['lockedAt'] !== undefined
          && board['period']['lockedAt'] !== null
          && (
            <p className="list-card-meta">
              {`Locked ${formatDateTimeInZone(board['period']['lockedAt'], props['timeZone'])}${lockedByClause}.`}
            </p>
          )
        }
      </section>

      {
        exportDialogOpen === true
        && exportOverview !== undefined
        && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                exportBackdropPointerDownRef.current === true
                && event['target'] === event['currentTarget']
              ) {
                closeExportModal();
              }

              exportBackdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_TimesheetsView_Bool = event['target'] === event['currentTarget'];

              exportBackdropPointerDownRef.current = isBackdrop;

              if (isBackdrop === true) {
                event.preventDefault();
              }

              return;
            }}
            role="presentation"
          >
            <section
              aria-labelledby={exportDialogTitleId}
              aria-modal="true"
              className="dialog dialog-form timesheets-export-dialog"
              ref={exportDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <div className="dialog-heading">
                <div>
                  <h2 id={exportDialogTitleId}>Export payroll files</h2>
                  <p>
                    {
                      (isLocked === true)
                        ? `${labelPeriodState(exportOverview['period']['state'], exportOverview['period']['revision'])}. Download standard spreadsheets or enabled payroll service files.`
                        : 'Lock this pay period to export full payroll files for everyone. You can export final pay for one approved person below, or download a draft PDF from any person\'s timesheet.'
                    }
                  </p>
                </div>
                <button
                  aria-label="Close"
                  className="icon-button"
                  disabled={downloadingState[0]}
                  onClick={() => {
                    closeExportModal();

                    return;
                  }}
                  type="button"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              <div className="dialog-body">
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
                  isLocked === true
                  && exportOverview['missingPayrollIds'].length > 0
                  && (
                    <div className="banner banner-error" role="alert">
                      {`Add a Payroll ID in Settings \u2192 People before exporting: ${exportOverview['missingPayrollIds'].map((item) => item['displayName']).join(', ')}.`}
                    </div>
                  )
                }

                {
                  (isLocked === true) && (
                    <div className="section-stack">
                      <div className="rules-subsection">
                        <h4 className="subsection-title">Standard files</h4>
                        <div className="button-row">
                          <button
                            className="button button-small button-primary"
                            disabled={exportOverview['canExportFullPeriod'] === false || downloadingState[0] === true}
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
                            disabled={exportOverview['canExportFullPeriod'] === false || downloadingState[0] === true}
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
                            disabled={exportOverview['canExportFullPeriod'] === false || downloadingState[0] === true}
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
                            disabled={exportOverview['canExportFullPeriod'] === false || downloadingState[0] === true}
                            onClick={() => {
                              handleDownloadExport('xlsx').catch(() => undefined);

                              return;
                            }}
                            type="button"
                          >
                            Excel workbook (.xlsx)
                          </button>
                        </div>
                        <p className="list-card-meta">
                          {`Standard CSV dates: ${exportOverview['settings']['export_csv_date_format']} · Excel and PDF hours: ${hoursFormatSummary}. Change in Settings \u2192 Exports.`}
                        </p>
                      </div>

                      <div className="rules-subsection">
                        <h4 className="subsection-title">Payroll presets</h4>
                        {
                          (exportOverview['enabledPresets'].length === 0) && (
                            <p className="list-card-meta">
                              No payroll presets are turned on. Turn on QuickBooks Payroll, RUN Powered by ADP, or Paychex Flex in Settings &rarr; Exports.
                            </p>
                          )
                        }
                        {
                          (enabledPresetIssues.length > 0) && (
                            <div className="banner banner-info" role="status">
                              {enabledPresetIssues.join(' ')}
                            </div>
                          )
                        }
                        {
                          (exportOverview['enabledPresets'].length > 0) && (
                            <div className="button-row">
                              {exportOverview['enabledPresets'].map((preset) => {
                                const issues: Web_Views_TimesheetsView_Issues = exportOverview['presetIssues'][preset];
                                const disabled: Web_Views_TimesheetsView_Bool = (
                                  exportOverview['canExportFullPeriod'] === false
                                  || issues.length > 0
                                  || downloadingState[0] === true
                                );

                                return (
                                  <button
                                    className="button button-small button-secondary"
                                    disabled={disabled}
                                    key={preset}
                                    onClick={() => {
                                      handleDownloadExport('preset', preset).catch(() => undefined);

                                      return;
                                    }}
                                    title={(issues.length > 0) ? issues.join(' ') : undefined}
                                    type="button"
                                  >
                                    {labelExportFormat('preset', preset, false)}
                                  </button>
                                );
                              })}
                            </div>
                          )
                        }
                      </div>
                    </div>
                  )
                }

                {
                  (isLocked === false) && (
                    <div className="rules-subsection">
                      <h4 className="subsection-title">Final-pay export (one approved person)</h4>
                      {
                        (exportOverview['approvedPeopleForFinalPay'].length === 0) && (
                          <p className="list-card-meta">
                            Approve a person&apos;s timesheet first (with no open shifts, flags, or fix requests) to export final pay before locking this period.
                          </p>
                        )
                      }
                      {
                        (exportOverview['approvedPeopleForFinalPay'].length > 0) && (
                          <>
                            <div className="field">
                              <label htmlFor="export-final-pay-person">Approved person</label>
                              <CustomSelect
                                id="export-final-pay-person"
                                label="Approved person"
                                onChange={(nextValue) => {
                                  finalPayPersonIdState[1](nextValue);

                                  return;
                                }}
                                options={finalPayOptions}
                                value={finalPayPersonIdState[0]}
                              />
                            </div>

                            {
                              selectedFinalPayPerson !== undefined
                              && selectedFinalPayPerson['hasPayrollId'] === false
                              && (
                                <p className="field-error" role="alert">
                                  {`Add a Payroll ID for ${selectedFinalPayPerson['displayName']} in Settings \u2192 People before exporting final pay.`}
                                </p>
                              )
                            }

                            {
                              selectedFinalPayPerson !== undefined
                              && selectedFinalPayPerson['hasPayrollId'] === true
                              && (
                                <div className="button-row">
                                  <button
                                    className="button button-small button-primary"
                                    disabled={downloadingState[0]}
                                    onClick={() => {
                                      handleDownloadExport('csv_period', undefined, selectedFinalPayPerson['personId']).catch(() => undefined);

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
                                      handleDownloadExport('csv_workweek', undefined, selectedFinalPayPerson['personId']).catch(() => undefined);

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
                                      handleDownloadExport('csv_daily', undefined, selectedFinalPayPerson['personId']).catch(() => undefined);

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
                                      handleDownloadExport('xlsx', undefined, selectedFinalPayPerson['personId']).catch(() => undefined);

                                      return;
                                    }}
                                    type="button"
                                  >
                                    Excel workbook (.xlsx)
                                  </button>

                                  {exportOverview['enabledPresets'].map((preset) => (
                                    <button
                                      className="button button-small button-secondary"
                                      disabled={exportOverview['presetIssues'][preset].length > 0 || downloadingState[0] === true}
                                      key={preset}
                                      onClick={() => {
                                        handleDownloadExport('preset', preset, selectedFinalPayPerson['personId']).catch(() => undefined);

                                        return;
                                      }}
                                      title={(exportOverview['presetIssues'][preset].length > 0) ? exportOverview['presetIssues'][preset].join(' ') : undefined}
                                      type="button"
                                    >
                                      {labelExportFormat('preset', preset, false)}
                                    </button>
                                  ))}
                                </div>
                              )
                            }
                          </>
                        )
                      }
                    </div>
                  )
                }

                {
                  (exportOverview['recentExports'].length > 0) && (
                    <div className="rules-versions-block">
                      <h4 className="subsection-title">Recent exports for this period</h4>
                      <div className="card-list">
                        {exportOverview['recentExports'].slice(0, 8).map((item) => {
                          const personSuffix: Web_Views_TimesheetsView_String = (item['personDisplayName'] !== null && item['personDisplayName'] !== '') ? ` · ${item['personDisplayName']}` : '';

                          return (
                            <article className="list-card" key={item['id']}>
                              <div className="list-card-header">
                                <strong className="list-card-title">
                                  {`Document #${String(item['id'])} · ${labelExportFormat(item['format'], item['preset'], item['isDraft'])}`}
                                </strong>
                                <div className="badge-row">
                                  <span className={(item['isDraft'] === true) ? 'checklist-badge badge-warning' : 'checklist-badge checklist-badge-done'}>
                                    {(item['isDraft'] === true) ? 'Draft' : `Revision ${String(item['revision'])}`}
                                  </span>
                                </div>
                              </div>
                              <p className="list-card-meta">
                                {`${formatDateTimeInZone(item['generatedAt'], props['timeZone'])} by ${item['generatedByName']}${personSuffix}`}
                              </p>
                              <p className="export-meta-hash">
                                {`${item['fileName']} · sha256: ${item['fileSha256'].slice(0, 12)}`}
                              </p>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  )
                }
              </div>

              <div className="dialog-actions">
                <button
                  className="button button-secondary"
                  disabled={downloadingState[0]}
                  onClick={() => {
                    closeExportModal();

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
        (reopenOpenState[0] === true) && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                reopenBackdropPointerDownRef['current'] === true
                && event['target'] === event['currentTarget']
              ) {
                closeReopenModal();
              }

              reopenBackdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_TimesheetsView_Bool = event['target'] === event['currentTarget'];

              reopenBackdropPointerDownRef.current = isBackdrop;

              if (isBackdrop === true) {
                event.preventDefault();
              }

              return;
            }}
            role="presentation"
          >
            <section
              aria-labelledby={reopenDialogTitleId}
              aria-modal="true"
              className="dialog dialog-form"
              ref={reopenDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <div className="dialog-heading">
                <div>
                  <h2 id={reopenDialogTitleId}>Reopen locked pay period</h2>
                  <p>
                    Reopening allows edits again while keeping existing approvals intact unless a person&apos;s hours change. Locking again creates the next revision.
                  </p>
                </div>
                <button
                  aria-label="Close"
                  className="icon-button"
                  disabled={busyState[0]}
                  onClick={() => {
                    closeReopenModal();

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
                  handleReopenSubmit(event).catch(() => undefined);

                  return;
                }}
              >
                {
                  (reopenErrorState[0] !== undefined) && (
                    <div className="form-error" ref={reopenErrorRef} role="alert" tabIndex={-1}>
                      <Icon name="warning" size={16} />
                      <span>{reopenErrorState[0]}</span>
                    </div>
                  )
                }

                <div className="field">
                  <label htmlFor="reopen-reason-input">Reason for reopening</label>
                  <input
                    aria-describedby={(fieldErrorsState[0]['reason'] !== undefined) ? 'reopen-reason-err' : undefined}
                    aria-invalid={(fieldErrorsState[0]['reason'] !== undefined) ? 'true' : undefined}
                    id="reopen-reason-input"
                    onChange={(event) => {
                      reopenReasonState[1](event['target']['value']);

                      fieldErrorsState[1]((prev) => clearFieldError(prev, 'reason'));

                      return;
                    }}
                    placeholder="e.g. Correct missed Monday clock-out before payroll"
                    type="text"
                    value={reopenReasonState[0]}
                  />
                  <FieldError id="reopen-reason-err" message={fieldErrorsState[0]['reason']} />
                </div>

                <div className="dialog-actions">
                  <button
                    className="button button-secondary"
                    disabled={busyState[0]}
                    onClick={() => {
                      closeReopenModal();

                      return;
                    }}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button className="button button-primary" disabled={busyState[0]} type="submit">
                    {(busyState[0] === true) ? 'Reopening...' : 'Reopen period'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )
      }

      {
        loadingState[0] === true
        && board === undefined
        && (
          <section className="status-card">
            <p className="status-card-body">Loading timesheets...</p>
          </section>
        )
      }

      {
        (board !== undefined) && (
          <section className="status-card">
            <div className="list-card-header timesheets-table-header">
              <h3 className="status-card-title">
                {`Period ${formatIsoDateToken(board['period']['startDate'])} to ${formatIsoDateToken(board['period']['endDate'])}`}
              </h3>

              <div aria-label="Filter timesheets" className="filter-pill-row" role="group">
                <button
                  aria-pressed={needsApprovalState[0] === false}
                  className={(needsApprovalState[0] === false) ? 'filter-pill filter-pill-active' : 'filter-pill'}
                  onClick={() => {
                    if (needsApprovalState[0] === false) {
                      return;
                    }

                    needsApprovalState[1](false);

                    loadBoard(selectedPeriodIdState[0], false).catch(() => undefined);

                    return;
                  }}
                  type="button"
                >
                  All
                </button>

                <button
                  aria-pressed={needsApprovalState[0] === true}
                  className={(needsApprovalState[0] === true) ? 'filter-pill filter-pill-active' : 'filter-pill'}
                  onClick={() => {
                    if (needsApprovalState[0] === true) {
                      return;
                    }

                    needsApprovalState[1](true);

                    loadBoard(selectedPeriodIdState[0], true).catch(() => undefined);

                    return;
                  }}
                  type="button"
                >
                  Needs approval
                </button>
              </div>
            </div>

            {
              (board['rows'].length === 0) && (
                <p className="status-card-body">
                  {(needsApprovalState[0] === true) ? 'Everyone with hours in this period is approved.' : 'No people found for this pay period.'}
                </p>
              )
            }

            {
              (board['rows'].length > 0) && (
                <>
                  <div className="desktop-table-wrap timesheets-desktop-table">
                    <table className="data-table timesheets-table">
                      <thead>
                        <tr>
                          <th>Person</th>
                          <th className="num-col">Regular</th>
                          <th className="num-col">Weekly OT</th>
                          <th className="num-col">PTO</th>
                          <th className="num-col">Sick</th>
                          <th className="num-col">Holiday</th>
                          <th className="num-col">Total</th>
                          <th className="num-col">Open</th>
                          <th>Confirmed</th>
                          <th>Approved</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {board['rows'].map((row) => {
                          const openCount: Web_Views_TimesheetsView_Number = row['openFlagsCount'] + row['openFixRequestsCount'] + ((row['hasOpenShift'] === true) ? 1 : 0);

                          return (
                            <tr key={row['personId']}>
                              <td>
                                <strong>{row['displayName']}</strong>
                                {
                                  (row['payrollId'] !== null) && (
                                    <span className="table-subtext">{`ID: ${row['payrollId']}`}</span>
                                  )
                                }
                                {
                                  (row['overtimeEligible'] === false) && (
                                    <span className="table-subtext">Overtime off</span>
                                  )
                                }
                              </td>
                              <td className="num-col">{formatDecimalHours(row['totals']['regularMinutes'])}</td>
                              <td className="num-col">{formatDecimalHours(row['totals']['weeklyOvertimeMinutes'])}</td>
                              <td className="num-col">{formatDecimalHours(row['totals']['ptoMinutes'])}</td>
                              <td className="num-col">{formatDecimalHours(row['totals']['sickMinutes'])}</td>
                              <td className="num-col">{formatDecimalHours(row['totals']['holidayMinutes'])}</td>
                              <td className="num-col"><strong>{formatDecimalHours(row['totals']['totalMinutes'])}</strong></td>
                              <td className="num-col">
                                {(openCount > 0) ? <span className="checklist-badge badge-warning">{String(openCount)}</span> : '0'}
                              </td>
                              <td>
                                {
                                  (row['signoff']['confirmedAt'] !== null)
                                    ? <span className="checklist-badge checklist-badge-done">Confirmed</span>
                                    : <span className="table-muted">Not confirmed</span>
                                }
                              </td>
                              <td>
                                {
                                  (row['signoff']['approvedAt'] !== null) && (
                                    <span className="checklist-badge checklist-badge-done">
                                      {(row['signoff']['ownTimesheet'] === true) ? 'Approved (own)' : 'Approved'}
                                    </span>
                                  )
                                }
                                {
                                  (row['signoff']['approvedAt'] === null) && (
                                    <span className="table-muted">Pending</span>
                                  )
                                }
                              </td>
                              <td>
                                <div className="table-action-row">
                                  <button
                                    className="button button-small button-secondary"
                                    onClick={() => {
                                      props.onOpenPersonTimesheet(row['personId'], board['period']['id']);

                                      return;
                                    }}
                                    type="button"
                                  >
                                    Open
                                  </button>

                                  {
                                    (row['signoff']['approvedAt'] === null) && (
                                      <button
                                        className="button button-small button-primary"
                                        disabled={row['canApprove'] === false || busyState[0] === true}
                                        onClick={() => {
                                          handleApprovePerson(row['personId'], row['displayName']).catch(() => undefined);

                                          return;
                                        }}
                                        title={(row['approveBlockReason'] !== null) ? row['approveBlockReason'] : undefined}
                                        type="button"
                                      >
                                        Approve
                                      </button>
                                    )
                                  }
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="mobile-card-list timesheets-mobile-cards">
                    {board['rows'].map((row) => {
                      const openCount: Web_Views_TimesheetsView_Number = row['openFlagsCount'] + row['openFixRequestsCount'] + ((row['hasOpenShift'] === true) ? 1 : 0);

                      return (
                        <article className="list-card" key={row['personId']}>
                          <div className="list-card-header">
                            <div>
                              <strong className="list-card-title">{row['displayName']}</strong>
                              {
                                (row['payrollId'] !== null) && (
                                  <p className="list-card-meta">{`Payroll ID: ${row['payrollId']}`}</p>
                                )
                              }
                            </div>

                            <div className="badge-row">
                              {
                                (openCount > 0) && (
                                  <span className="checklist-badge badge-warning">{`${String(openCount)} open`}</span>
                                )
                              }
                              {
                                (row['signoff']['confirmedAt'] !== null)
                                  ? <span className="checklist-badge checklist-badge-done">Confirmed</span>
                                  : <span className="checklist-badge">Not confirmed</span>
                              }
                              {
                                (row['signoff']['approvedAt'] !== null) && (
                                  <span className="checklist-badge checklist-badge-done">
                                    {(row['signoff']['ownTimesheet'] === true) ? 'Approved (own)' : 'Approved'}
                                  </span>
                                )
                              }
                            </div>
                          </div>

                          <dl className="totals-strip totals-strip-compact">
                            <div>
                              <dt className="kv-label">Regular</dt>
                              <dd className="kv-value">{formatDecimalHours(row['totals']['regularMinutes'])}</dd>
                            </div>
                            <div>
                              <dt className="kv-label">Weekly OT</dt>
                              <dd className="kv-value">{formatDecimalHours(row['totals']['weeklyOvertimeMinutes'])}</dd>
                            </div>
                            <div>
                              <dt className="kv-label">Time off</dt>
                              <dd className="kv-value">
                                {formatDecimalHours(row['totals']['ptoMinutes'] + row['totals']['sickMinutes'] + row['totals']['holidayMinutes'])}
                              </dd>
                            </div>
                            <div>
                              <dt className="kv-label">Total</dt>
                              <dd className="kv-value"><strong>{formatDecimalHours(row['totals']['totalMinutes'])}</strong></dd>
                            </div>
                          </dl>

                          <div className="button-row">
                            <button
                              className="button button-small button-secondary"
                              onClick={() => {
                                props.onOpenPersonTimesheet(row['personId'], board['period']['id']);

                                return;
                              }}
                              type="button"
                            >
                              Open timesheet
                            </button>

                            {
                              (row['signoff']['approvedAt'] === null) && (
                                <button
                                  className="button button-small button-primary"
                                  disabled={row['canApprove'] === false || busyState[0] === true}
                                  onClick={() => {
                                    handleApprovePerson(row['personId'], row['displayName']).catch(() => undefined);

                                    return;
                                  }}
                                  title={(row['approveBlockReason'] !== null) ? row['approveBlockReason'] : undefined}
                                  type="button"
                                >
                                  Approve
                                </button>
                              )
                            }
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )
            }
          </section>
        )
      }

      {
        exportOverview !== undefined
        && exportOverview['revisionDiff'] !== null
        && (
          <section className="status-card">
            <div className="list-card-header">
              <div>
                <h3 className="status-card-title">
                  {`Changes since revision ${String(exportOverview['revisionDiff']['previousRevision'])}`}
                </h3>
                <p className="status-card-body">
                  {`Per-person, per-workweek hour differences between Revision ${String(exportOverview['revisionDiff']['previousRevision'])} and Revision ${String(exportOverview['revisionDiff']['currentRevision'])}.`}
                </p>
              </div>
              <span className="checklist-badge checklist-badge-done">
                {`Revision ${String(exportOverview['revisionDiff']['previousRevision'])} \u2192 ${String(exportOverview['revisionDiff']['currentRevision'])}`}
              </span>
            </div>

            {
              (exportOverview['revisionDiff']['rows'].length === 0) && (
                <p className="status-card-body">
                  {`No hour totals changed since revision ${String(exportOverview['revisionDiff']['previousRevision'])}.`}
                </p>
              )
            }

            {
              (exportOverview['revisionDiff']['rows'].length > 0) && (
                <>
                  <div className="desktop-table-wrap timesheets-desktop-table">
                    <table className="data-table timesheets-table">
                      <thead>
                        <tr>
                          <th>Person</th>
                          <th>Workweek</th>
                          <th className="num-col">Regular</th>
                          <th className="num-col">Weekly OT</th>
                          <th className="num-col">Time off</th>
                          <th className="num-col">Total</th>
                          <th>Summary</th>
                        </tr>
                      </thead>
                      <tbody>
                        {exportOverview['revisionDiff']['rows'].map((diffRow) => {
                          const timeOffDelta: Web_Views_TimesheetsView_Number = diffRow['ptoDeltaMinutes'] + diffRow['sickDeltaMinutes'] + diffRow['holidayDeltaMinutes'];

                          return (
                            <tr key={`${String(diffRow['personId'])}:${diffRow['weekStartDate']}`}>
                              <td>
                                <strong>{diffRow['displayName']}</strong>
                                {
                                  (diffRow['payrollId'] !== null) && (
                                    <span className="table-subtext">{`ID: ${diffRow['payrollId']}`}</span>
                                  )
                                }
                              </td>
                              <td>{`${formatIsoDateToken(diffRow['weekStartDate'])} to ${formatIsoDateToken(diffRow['weekEndDate'])}`}</td>
                              <td className="num-col">{formatSignedDecimalHours(diffRow['regularDeltaMinutes'])}</td>
                              <td className="num-col">{formatSignedDecimalHours(diffRow['weeklyOvertimeDeltaMinutes'])}</td>
                              <td className="num-col">{formatSignedDecimalHours(timeOffDelta)}</td>
                              <td className="num-col"><strong>{formatSignedDecimalHours(diffRow['totalDeltaMinutes'])}</strong></td>
                              <td>{diffRow['summary']}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="mobile-card-list timesheets-mobile-cards">
                    {exportOverview['revisionDiff']['rows'].map((diffRow) => (
                      <article className="list-card" key={`${String(diffRow['personId'])}:${diffRow['weekStartDate']}`}>
                        <strong className="list-card-title">{diffRow['displayName']}</strong>
                        <p className="list-card-meta">
                          {`Week ${formatIsoDateToken(diffRow['weekStartDate'])} to ${formatIsoDateToken(diffRow['weekEndDate'])}`}
                        </p>
                        <p className="status-card-body">{diffRow['summary']}</p>
                      </article>
                    ))}
                  </div>
                </>
              )
            }
          </section>
        )
      }

      {
        board !== undefined
        && board['revisions'].length > 0
        && (
          <section className="status-card">
            <h3 className="status-card-title">Locked revisions</h3>
            <div className="card-list">
              {board['revisions'].map((rev) => (
                <article className="list-card" key={rev['id']}>
                  <strong className="list-card-title">{`Revision ${String(rev['revision'])}`}</strong>
                  <p className="list-card-meta">
                    {`Locked ${formatDateTimeInZone(rev['lockedAt'], props['timeZone'])} by ${rev['lockedByName']}`}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )
      }
    </div>
  );
}
