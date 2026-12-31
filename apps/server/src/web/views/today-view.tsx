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
  apiRequest,
  clearFieldError,
  formatTimeInZone,
  issuesToFieldMap,
} from '../lib/api.js';
import {
  editReasonOptions,
  entryTypeOptions,
  formatDecimalHours,
  formatLocalTime24,
  labelFlagKind,
} from '../lib/formatters.js';
import { Icon } from '../primitives.tsx';
import { useDialogFocus } from '../use-dialog-focus.ts';
import { useEscapeKey } from '../use-escape-key.ts';

import type {
  Web_Views_TodayView_ActionTarget,
  Web_Views_TodayView_ActionTargetState,
  Web_Views_TodayView_Board,
  Web_Views_TodayView_BoardResponse,
  Web_Views_TodayView_BoardResult,
  Web_Views_TodayView_BoardState,
  Web_Views_TodayView_Bool,
  Web_Views_TodayView_BoolRef,
  Web_Views_TodayView_BoolState,
  Web_Views_TodayView_DialogRef,
  Web_Views_TodayView_ErrorRef,
  Web_Views_TodayView_FieldErrorState,
  Web_Views_TodayView_FieldMap,
  Web_Views_TodayView_FilterMode,
  Web_Views_TodayView_FilterState,
  Web_Views_TodayView_FlagCounts,
  Web_Views_TodayView_GenericResult,
  Web_Views_TodayView_GroupOpenFlags_Flags,
  Web_Views_TodayView_GroupOpenFlags_Returns,
  Web_Views_TodayView_LoadBoardFn,
  Web_Views_TodayView_MessageState,
  Web_Views_TodayView_Number,
  Web_Views_TodayView_OpenActionFn,
  Web_Views_TodayView_PhotoState,
  Web_Views_TodayView_String,
  Web_Views_TodayView_StringState,
  Web_Views_TodayView_SubmitHandler,
  Web_Views_TodayView_TodayView_Props,
  Web_Views_TodayView_TodayView_Returns,
  Web_Views_TodayView_VoidFn,
} from '@/types/web/views/today-view.d.ts';

/**
 * Today View - Today View.
 *
 * Displays today's board with one card per active person, live status, hours
 * today and this workweek, near-overtime indicators, latest photo viewer,
 * self-drawn location diagram, refused-punch banner, and quick actions.
 *
 * @param {Web_Views_TodayView_TodayView_Props} props - Props.
 *
 * @returns {Web_Views_TodayView_TodayView_Returns}
 *
 * @since 1.0.0
 */
export function TodayView(props: Web_Views_TodayView_TodayView_Props): Web_Views_TodayView_TodayView_Returns {
  const filterState: Web_Views_TodayView_FilterState = useState<Web_Views_TodayView_FilterMode>('all');
  const boardState: Web_Views_TodayView_BoardState = useState<Web_Views_TodayView_BoardResponse | undefined>(undefined);
  const loadingState: Web_Views_TodayView_BoolState = useState(true);
  const errorState: Web_Views_TodayView_MessageState = useState<string | undefined>(undefined);
  const successState: Web_Views_TodayView_MessageState = useState<string | undefined>(undefined);
  const photoState: Web_Views_TodayView_PhotoState = useState<Web_Views_TodayView_PhotoState[0]>(undefined);
  const actionState: Web_Views_TodayView_ActionTargetState = useState<Web_Views_TodayView_ActionTarget>(undefined);
  const typeState: Web_Views_TodayView_StringState = useState('worked');
  const workDateState: Web_Views_TodayView_StringState = useState('');
  const startTimeState: Web_Views_TodayView_StringState = useState('08:00');
  const endTimeState: Web_Views_TodayView_StringState = useState('17:00');
  const hoursState: Web_Views_TodayView_StringState = useState('8');
  const siteNameState: Web_Views_TodayView_StringState = useState('');
  const reasonCodeState: Web_Views_TodayView_StringState = useState('');
  const reasonNoteState: Web_Views_TodayView_StringState = useState('');
  const entryNoteState: Web_Views_TodayView_StringState = useState('');
  const fieldErrorsState: Web_Views_TodayView_FieldErrorState = useState({});
  const actionErrorState: Web_Views_TodayView_MessageState = useState<string | undefined>(undefined);
  const busyState: Web_Views_TodayView_BoolState = useState(false);
  const actionDialogTitleId: Web_Views_TodayView_String = useId();
  const actionDialogOpen: Web_Views_TodayView_Bool = actionState[0] !== undefined;
  const actionDialogRef: Web_Views_TodayView_DialogRef = useDialogFocus(actionDialogOpen);
  const backdropPointerDownRef: Web_Views_TodayView_BoolRef = useRef(false);
  const actionErrorRef: Web_Views_TodayView_ErrorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      actionDialogOpen === true
      && actionErrorState[0] !== undefined
      && actionErrorRef.current !== null
    ) {
      actionErrorRef.current.focus();
    }

    return;
  }, [
    actionDialogOpen,
    actionErrorState[0],
  ]);

  /**
   * Today View - Today View - Close Action Modal.
   *
   * Closes the Add time or Clock out modal dialog and clears transient form
   * errors unless a submission is currently in flight.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeActionModal: Web_Views_TodayView_VoidFn = () => {
    if (busyState[0] === true) {
      return;
    }

    actionState[1](undefined);

    actionErrorState[1](undefined);

    fieldErrorsState[1]({});

    return;
  };

  useEscapeKey(() => {
    closeActionModal();

    return;
  }, actionDialogOpen);

  /**
   * Today View - Today View - Load Board.
   *
   * Fetches today's cards and counts from GET /api/v1/today using only the
   * non-personal filter code in the query string.
   *
   * @param {Web_Views_TodayView_FilterMode} [nextFilter] - Next filter.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadBoard: Web_Views_TodayView_LoadBoardFn = async (nextFilter) => {
    const activeFilter: Web_Views_TodayView_FilterMode = nextFilter ?? filterState[0];

    loadingState[1](true);

    const result: Web_Views_TodayView_BoardResult = await apiRequest<Web_Views_TodayView_BoardResponse>(`/api/v1/today?filter=${encodeURIComponent(activeFilter)}`);

    loadingState[1](false);

    if (result['ok'] === true && result['data'] !== undefined) {
      boardState[1](result['data']);

      errorState[1](undefined);

      props.onSessionRefresh().catch(() => undefined);

      return;
    }

    errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load Today board.');

    return;
  };

  useEffect(() => {
    loadBoard().catch(() => undefined);

    return;
  }, []);

  /**
   * Today View - Today View - Open Quick Action.
   *
   * Opens either the Clock out or Add time inline form prefilled with today's
   * company date and current company time.
   *
   * @param {Web_Shared_TodayPersonCard} card - Card.
   * @param {'add' | 'clock_out'}        mode - Mode.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const openQuickAction: Web_Views_TodayView_OpenActionFn = (card, mode) => {
    const todayDate: Web_Views_TodayView_String = (boardState[0] !== undefined) ? boardState[0]['todayDate'] : '';

    actionState[1]({
      card,
      mode,
    });

    typeState[1]('worked');

    workDateState[1](todayDate);

    startTimeState[1]('08:00');

    endTimeState[1](formatLocalTime24(new Date().toISOString(), props['timeZone']));

    hoursState[1]('8');

    siteNameState[1]('');

    reasonCodeState[1]((mode === 'clock_out') ? 'forgot_clock_out' : '');

    reasonNoteState[1]('');

    entryNoteState[1]('');

    fieldErrorsState[1]({});

    actionErrorState[1](undefined);

    errorState[1](undefined);

    successState[1](undefined);

    return;
  };

  /**
   * Today View - Today View - Handle Action Submit.
   *
   * Validates the Clock out or Add time form inline and submits it to the
   * server with required reason tracking.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleActionSubmit: Web_Views_TodayView_SubmitHandler = async (event) => {
    event.preventDefault();

    const target: Web_Views_TodayView_ActionTarget = actionState[0];

    if (target === undefined || busyState[0] === true) {
      return;
    }

    const nextErrors: Web_Views_TodayView_FieldMap = {};

    if (reasonCodeState[0] === '') {
      Reflect.set(nextErrors, 'reasonCode', 'Choose one.');
    }

    if (reasonCodeState[0] === 'other' && reasonNoteState[0].trim() === '') {
      Reflect.set(nextErrors, 'reasonNote', 'Fill in this field.');
    }

    if (workDateState[0].trim() === '') {
      Reflect.set(nextErrors, 'workDate', 'Fill in this field.');
    }

    const isTimedType: Web_Views_TodayView_Bool = (
      typeState[0] === 'worked'
      || typeState[0] === 'client_site'
      || typeState[0] === 'remote'
    );

    if (target['mode'] === 'clock_out') {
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
      const parsedHours: Web_Views_TodayView_Number = Number(hoursState[0]);

      if (hoursState[0].trim() === '' || Number.isFinite(parsedHours) === false) {
        Reflect.set(nextErrors, 'hours', 'Enter a number.');
      } else if (parsedHours < 0.25) {
        Reflect.set(nextErrors, 'hours', 'Enter 0.25 or more.');
      } else if (parsedHours > 24) {
        Reflect.set(nextErrors, 'hours', 'Enter 24 or less.');
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorsState[1](nextErrors);

      actionErrorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    fieldErrorsState[1]({});

    actionErrorState[1](undefined);

    let result: Web_Views_TodayView_GenericResult = undefined;

    if (target['mode'] === 'clock_out' && target['card']['openEntryId'] !== null) {
      result = await apiRequest(`/api/v1/time-entries/${String(target['card']['openEntryId'])}/clock-out`, {
        body: {
          endDate: workDateState[0].trim(),
          endTime: endTimeState[0].trim(),
          reasonCode: reasonCodeState[0],
          reasonNote: (reasonNoteState[0].trim() === '') ? null : reasonNoteState[0].trim(),
        },
        method: 'POST',
      });
    } else if (isTimedType === true) {
      result = await apiRequest('/api/v1/time-entries', {
        body: {
          endTime: endTimeState[0].trim(),
          note: (entryNoteState[0].trim() === '') ? null : entryNoteState[0].trim(),
          personId: target['card']['personId'],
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
      const minutes: Web_Views_TodayView_Number = Math.round(Number(hoursState[0]) * 60);

      result = await apiRequest('/api/v1/time-entries', {
        body: {
          minutes,
          note: (entryNoteState[0].trim() === '') ? null : entryNoteState[0].trim(),
          personId: target['card']['personId'],
          reasonCode: reasonCodeState[0],
          reasonNote: (reasonNoteState[0].trim() === '') ? null : reasonNoteState[0].trim(),
          type: typeState[0],
          workDate: workDateState[0].trim(),
        },
        method: 'POST',
      });
    }

    busyState[1](false);

    if (result === undefined || result['ok'] === false) {
      actionErrorState[1]((result !== undefined && result['error'] !== undefined) ? result['error']['message'] : 'Could not save time entry.');

      fieldErrorsState[1](issuesToFieldMap((result !== undefined && result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    actionState[1](undefined);

    actionErrorState[1](undefined);

    successState[1]((target['mode'] === 'clock_out') ? `Clocked out ${target['card']['displayName']}.` : `Added time for ${target['card']['displayName']}.`);

    await loadBoard();

    await props.onSessionRefresh();

    return;
  };

  const board: Web_Views_TodayView_Board = boardState[0];
  let submitButtonLabel: Web_Views_TodayView_String = 'Add time';

  if (busyState[0] === true) {
    submitButtonLabel = 'Saving...';
  } else if (actionState[0] !== undefined && actionState[0]['mode'] === 'clock_out') {
    submitButtonLabel = 'Save clock-out';
  }
  const isTimedSelected: Web_Views_TodayView_Bool = (
    typeState[0] === 'worked'
    || typeState[0] === 'client_site'
    || typeState[0] === 'remote'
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

      {
        board !== undefined
        && board['refusedTodayCount'] > 0
        && (
          <div className="banner banner-info banner-action-row" role="status">
            <span>
              {(board['refusedTodayCount'] === 1) ? '1 punch refused today.' : `${String(board['refusedTodayCount'])} punches refused today.`}
            </span>
            <button
              className="button button-small button-secondary"
              onClick={() => {
                props.onOpenReviewRefused();

                return;
              }}
              type="button"
            >
              Open Review
            </button>
          </div>
        )
      }

      <section className="status-card">
        <div className="list-card-header list-card-header-nowrap">
          <h2 className="status-card-title">Today</h2>
          <button
            className="button button-small button-secondary"
            onClick={() => {
              loadBoard().catch(() => undefined);

              return;
            }}
            type="button"
          >
            Refresh
          </button>
        </div>
        {
          (board !== undefined) && (
            <>
              <p className="status-card-body">
                {`${board['todayDate'].replaceAll('-', '\u2011')} · Workweek starting ${board['workweekStartDate'].replaceAll('-', '\u2011')}`}
              </p>
              <dl className="details-bar">
                <div>
                  <dt>Clocked in</dt>
                  <dd>
                    <span className="status-dot status-success" />
                    {String(board['clockedInCount'])}
                    {' '}
                    <small>{`of ${String(board['totalCount'])} active`}</small>
                  </dd>
                </div>
                <div>
                  <dt>Needs review</dt>
                  <dd>
                    <span className={(board['needsReviewCount'] > 0) ? 'status-dot status-warning' : 'status-dot'} />
                    {String(board['needsReviewCount'])}
                    {' '}
                    <small>open items</small>
                  </dd>
                </div>
                <div>
                  <dt>Refused today</dt>
                  <dd>
                    {String(board['refusedTodayCount'])}
                    {' '}
                    <small>attempts</small>
                  </dd>
                </div>
              </dl>
            </>
          )
        }

        <div aria-label="Filter people on Today" className="filter-pill-row" role="group">
          <button
            aria-pressed={filterState[0] === 'all'}
            className={(filterState[0] === 'all') ? 'filter-pill filter-pill-active' : 'filter-pill'}
            onClick={() => {
              filterState[1]('all');

              loadBoard('all').catch(() => undefined);

              return;
            }}
            type="button"
          >
            {(board !== undefined) ? `Everyone (${String(board['totalCount'])})` : 'Everyone'}
          </button>

          <button
            aria-pressed={filterState[0] === 'clocked_in'}
            className={(filterState[0] === 'clocked_in') ? 'filter-pill filter-pill-active' : 'filter-pill'}
            onClick={() => {
              filterState[1]('clocked_in');

              loadBoard('clocked_in').catch(() => undefined);

              return;
            }}
            type="button"
          >
            {(board !== undefined) ? `Clocked in (${String(board['clockedInCount'])})` : 'Clocked in'}
          </button>

          <button
            aria-pressed={filterState[0] === 'needs_review'}
            className={(filterState[0] === 'needs_review') ? 'filter-pill filter-pill-active' : 'filter-pill'}
            onClick={() => {
              filterState[1]('needs_review');

              loadBoard('needs_review').catch(() => undefined);

              return;
            }}
            type="button"
          >
            {(board !== undefined) ? `Needs review (${String(board['needsReviewCount'])})` : 'Needs review'}
          </button>
        </div>
      </section>

      {
        (actionState[0] !== undefined) && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                backdropPointerDownRef.current === true
                && event['target'] === event['currentTarget']
              ) {
                closeActionModal();
              }

              backdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_TodayView_Bool = event['target'] === event['currentTarget'];

              backdropPointerDownRef.current = isBackdrop;

              if (isBackdrop === true) {
                event.preventDefault();
              }

              return;
            }}
            role="presentation"
          >
            <section
              aria-labelledby={actionDialogTitleId}
              aria-modal="true"
              className="dialog dialog-form"
              ref={actionDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <div className="dialog-heading">
                <h2 id={actionDialogTitleId}>
                  {(actionState[0]['mode'] === 'clock_out') ? `Clock out ${actionState[0]['card']['displayName']}` : `Add time for ${actionState[0]['card']['displayName']}`}
                </h2>
                <button
                  aria-label="Close"
                  className="icon-button"
                  disabled={busyState[0]}
                  onClick={() => {
                    closeActionModal();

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
                  handleActionSubmit(event).catch(() => undefined);

                  return;
                }}
              >
                {
                  (actionErrorState[0] !== undefined) && (
                    <div className="form-error" ref={actionErrorRef} role="alert" tabIndex={-1}>
                      <Icon name="warning" size={16} />
                      <span>{actionErrorState[0]}</span>
                    </div>
                  )
                }
                {
                  (actionState[0]['mode'] === 'add') && (
                    <div className="form-grid-2">
                      <div className="field">
                        <label htmlFor="today-entry-type">Type</label>
                        <CustomSelect
                          id="today-entry-type"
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
                        <label htmlFor="today-entry-date">Date (YYYY-MM-DD)</label>
                        <input
                          aria-describedby={(fieldErrorsState[0]['workDate'] !== undefined) ? 'today-entry-date-err' : undefined}
                          aria-invalid={(fieldErrorsState[0]['workDate'] !== undefined) ? 'true' : undefined}
                          id="today-entry-date"
                          onChange={(event) => {
                            workDateState[1](event['target']['value']);

                            fieldErrorsState[1]((prev) => clearFieldError(prev, 'workDate'));

                            return;
                          }}
                          placeholder="e.g. 2026-12-25"
                          type="text"
                          value={workDateState[0]}
                        />
                        <FieldError id="today-entry-date-err" message={fieldErrorsState[0]['workDate']} />
                      </div>
                    </div>
                  )
                }

                {
                  (actionState[0]['mode'] === 'clock_out') && (
                    <div className="form-grid-2">
                      <div className="field">
                        <label htmlFor="today-clockout-date">End date (YYYY-MM-DD)</label>
                        <input
                          aria-describedby={(fieldErrorsState[0]['workDate'] !== undefined) ? 'today-clockout-date-err' : undefined}
                          aria-invalid={(fieldErrorsState[0]['workDate'] !== undefined) ? 'true' : undefined}
                          id="today-clockout-date"
                          onChange={(event) => {
                            workDateState[1](event['target']['value']);

                            fieldErrorsState[1]((prev) => clearFieldError(prev, 'workDate'));

                            return;
                          }}
                          placeholder="e.g. 2026-12-25"
                          type="text"
                          value={workDateState[0]}
                        />
                        <FieldError id="today-clockout-date-err" message={fieldErrorsState[0]['workDate']} />
                      </div>

                      <div className="field">
                        <label htmlFor="today-clockout-time">End time</label>
                        <input
                          aria-describedby={(fieldErrorsState[0]['endTime'] !== undefined) ? 'today-clockout-time-err' : undefined}
                          aria-invalid={(fieldErrorsState[0]['endTime'] !== undefined) ? 'true' : undefined}
                          id="today-clockout-time"
                          onChange={(event) => {
                            endTimeState[1](event['target']['value']);

                            fieldErrorsState[1]((prev) => clearFieldError(prev, 'endTime'));

                            return;
                          }}
                          placeholder="e.g. 5:30 PM or 17:30"
                          type="text"
                          value={endTimeState[0]}
                        />
                        <FieldError id="today-clockout-time-err" message={fieldErrorsState[0]['endTime']} />
                      </div>
                    </div>
                  )
                }

                {
                  actionState[0]['mode'] === 'add'
                  && isTimedSelected === true
                  && (
                    <div className="form-grid-2">
                      <div className="field">
                        <label htmlFor="today-add-start">Start time</label>
                        <input
                          aria-describedby={(fieldErrorsState[0]['startTime'] !== undefined) ? 'today-add-start-err' : undefined}
                          aria-invalid={(fieldErrorsState[0]['startTime'] !== undefined) ? 'true' : undefined}
                          id="today-add-start"
                          onChange={(event) => {
                            startTimeState[1](event['target']['value']);

                            fieldErrorsState[1]((prev) => clearFieldError(prev, 'startTime'));

                            return;
                          }}
                          placeholder="e.g. 8:00 AM or 08:00"
                          type="text"
                          value={startTimeState[0]}
                        />
                        <FieldError id="today-add-start-err" message={fieldErrorsState[0]['startTime']} />
                      </div>

                      <div className="field">
                        <label htmlFor="today-add-end">End time</label>
                        <input
                          aria-describedby={(fieldErrorsState[0]['endTime'] !== undefined) ? 'today-add-end-err' : undefined}
                          aria-invalid={(fieldErrorsState[0]['endTime'] !== undefined) ? 'true' : undefined}
                          id="today-add-end"
                          onChange={(event) => {
                            endTimeState[1](event['target']['value']);

                            fieldErrorsState[1]((prev) => clearFieldError(prev, 'endTime'));

                            return;
                          }}
                          placeholder="e.g. 5:00 PM or 17:00"
                          type="text"
                          value={endTimeState[0]}
                        />
                        <FieldError id="today-add-end-err" message={fieldErrorsState[0]['endTime']} />
                      </div>
                    </div>
                  )
                }

                {
                  actionState[0]['mode'] === 'add'
                  && typeState[0] === 'client_site'
                  && (
                    <div className="field">
                      <label htmlFor="today-add-site">Client or site name</label>
                      <input
                        aria-describedby={(fieldErrorsState[0]['siteName'] !== undefined) ? 'today-add-site-err' : undefined}
                        aria-invalid={(fieldErrorsState[0]['siteName'] !== undefined) ? 'true' : undefined}
                        id="today-add-site"
                        onChange={(event) => {
                          siteNameState[1](event['target']['value']);

                          fieldErrorsState[1]((prev) => clearFieldError(prev, 'siteName'));

                          return;
                        }}
                        placeholder="e.g. North Plant"
                        type="text"
                        value={siteNameState[0]}
                      />
                      <FieldError id="today-add-site-err" message={fieldErrorsState[0]['siteName']} />
                    </div>
                  )
                }

                {
                  actionState[0]['mode'] === 'add'
                  && isTimedSelected === false
                  && (
                    <div className="field">
                      <label htmlFor="today-add-hours">Hours</label>
                      <input
                        aria-describedby={(fieldErrorsState[0]['hours'] !== undefined) ? 'today-add-hours-err' : undefined}
                        aria-invalid={(fieldErrorsState[0]['hours'] !== undefined) ? 'true' : undefined}
                        id="today-add-hours"
                        onChange={(event) => {
                          hoursState[1](event['target']['value']);

                          fieldErrorsState[1]((prev) => clearFieldError(prev, 'hours'));

                          return;
                        }}
                        placeholder="e.g. 8"
                        type="text"
                        value={hoursState[0]}
                      />
                      <FieldError id="today-add-hours-err" message={fieldErrorsState[0]['hours']} />
                    </div>
                  )
                }

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="today-action-reason">Reason</label>
                    <CustomSelect
                      describedBy={(fieldErrorsState[0]['reasonCode'] !== undefined) ? 'today-action-reason-err' : undefined}
                      id="today-action-reason"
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
                    <FieldError id="today-action-reason-err" message={fieldErrorsState[0]['reasonCode']} />
                  </div>

                  <div className="field">
                    <label htmlFor="today-action-note">
                      {(reasonCodeState[0] === 'other') ? 'Reason note' : 'Reason note (optional)'}
                    </label>
                    <input
                      aria-describedby={(fieldErrorsState[0]['reasonNote'] !== undefined) ? 'today-action-note-err' : undefined}
                      aria-invalid={(fieldErrorsState[0]['reasonNote'] !== undefined) ? 'true' : undefined}
                      id="today-action-note"
                      onChange={(event) => {
                        reasonNoteState[1](event['target']['value']);

                        fieldErrorsState[1]((prev) => clearFieldError(prev, 'reasonNote'));

                        return;
                      }}
                      placeholder="e.g. Left at 5:30 PM, phone battery died"
                      type="text"
                      value={reasonNoteState[0]}
                    />
                    <FieldError id="today-action-note-err" message={fieldErrorsState[0]['reasonNote']} />
                  </div>
                </div>

                {
                  (actionState[0]['mode'] === 'add') && (
                    <div className="field">
                      <label htmlFor="today-entry-note">Entry note (optional)</label>
                      <input
                        id="today-entry-note"
                        onChange={(event) => {
                          entryNoteState[1](event['target']['value']);

                          return;
                        }}
                        placeholder="e.g. Remote project work"
                        type="text"
                        value={entryNoteState[0]}
                      />
                    </div>
                  )
                }

                <div className="dialog-actions">
                  <button
                    className="button button-secondary"
                    disabled={busyState[0]}
                    onClick={() => {
                      closeActionModal();

                      return;
                    }}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button className="button button-primary" disabled={busyState[0]} type="submit">
                    {submitButtonLabel}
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
            <p className="status-card-body">Loading today&apos;s board...</p>
          </section>
        )
      }

      {
        board !== undefined
        && board['cards'].length === 0
        && (
          <section className="status-card">
            <p className="status-card-body">No people match this filter.</p>
          </section>
        )
      }

      {
        board !== undefined
        && board['cards'].length > 0
        && (
          <div className="card-list">
            {board['cards'].map((card) => {
              const cannotEditOwn: Web_Views_TodayView_Bool = props['currentRole'] === 'manager' && card['personId'] === props['currentPersonId'];
              let statusLabel: Web_Views_TodayView_String = 'Not in today';

              if (card['status'] === 'clocked_in' && card['clockedInSince'] !== null) {
                statusLabel = `Clocked in since ${formatTimeInZone(card['clockedInSince'], props['timeZone'])}`;
              } else if (card['status'] === 'clocked_out' && card['clockedOutAt'] !== null) {
                statusLabel = `Clocked out at ${formatTimeInZone(card['clockedOutAt'], props['timeZone'])}`;
              }

              return (
                <article className="status-card" key={card['personId']}>
                  <div className="list-card-header">
                    <div>
                      <h3 className="status-card-title">{card['displayName']}</h3>
                      <p className="status-card-body">{statusLabel}</p>
                    </div>

                    <div className="badge-row">
                      {
                        (card['status'] === 'clocked_in') && (
                          <span className="checklist-badge checklist-badge-done">In</span>
                        )
                      }
                      {
                        (card['overtimeStatus'] === 'near_overtime') && (
                          <span className="checklist-badge badge-warning">Near overtime</span>
                        )
                      }
                      {
                        (card['overtimeStatus'] === 'in_overtime') && (
                          <span className="checklist-badge badge-alert">In overtime</span>
                        )
                      }
                    </div>
                  </div>

                  <dl className="kv-grid today-metrics-grid">
                    <div>
                      <dt className="kv-label">Hours today</dt>
                      <dd className="kv-value">{formatDecimalHours(card['minutesToday'])}</dd>
                    </div>
                    <div>
                      <dt className="kv-label">Hours this week</dt>
                      <dd className="kv-value">{formatDecimalHours(card['workweekWorkedMinutes'])}</dd>
                    </div>
                    <div>
                      <dt className="kv-label">Needs review</dt>
                      <dd className="kv-value">
                        {(card['openFlags'].length === 0) ? 'None' : String(card['openFlags'].length)}
                      </dd>
                    </div>
                  </dl>

                  {
                    (card['openFlags'].length > 0) && (
                      <div className="badge-row today-flag-row">
                        {groupOpenFlags(card['openFlags']).map((flag) => (
                          <span className="checklist-badge badge-warning" key={flag['kind']}>
                            {(flag['count'] > 1) ? `${labelFlagKind(flag['kind'])} (${String(flag['count'])})` : labelFlagKind(flag['kind'])}
                          </span>
                        ))}
                      </div>
                    )
                  }

                  {
                    (card['latestPunch'] !== null) && (
                      <div className="evidence-strip">
                        {
                          (card['latestPunch']['hasPhoto'] === true) && (
                            <button
                              aria-label={`View latest punch photo for ${card['displayName']}`}
                              className="photo-thumb-button"
                              onClick={() => {
                                if (card['latestPunch'] !== null) {
                                  const punchKindLabel: Web_Views_TodayView_String = (card['latestPunch']['kind'] === 'in') ? 'Clock in' : 'Clock out';

                                  photoState[1]({
                                    caption: `${punchKindLabel} at ${formatTimeInZone(card['latestPunch']['recordedAt'], props['timeZone'])}`,
                                    punchId: card['latestPunch']['id'],
                                    title: `Punch photo for ${card['displayName']}`,
                                  });
                                }

                                return;
                              }}
                              type="button"
                            >
                              <img
                                alt={`Latest punch for ${card['displayName']}`}
                                className="photo-thumb-compact"
                                src={`/api/v1/punches/${String(card['latestPunch']['id'])}/photo`}
                              />
                            </button>
                          )
                        }

                        {
                          (card['latestPunch']['location'] !== null) && (
                            <LocationDiagram compact location={card['latestPunch']['location']} />
                          )
                        }
                      </div>
                    )
                  }

                  <div className="button-row">
                    {
                      (card['openEntryId'] !== null) && (
                        <button
                          className="button button-small button-primary"
                          disabled={cannotEditOwn}
                          onClick={(event) => {
                            event['currentTarget'].focus();

                            openQuickAction(card, 'clock_out');

                            return;
                          }}
                          title={(cannotEditOwn === true) ? 'Managers cannot edit their own time. Ask an administrator.' : undefined}
                          type="button"
                        >
                          Clock out
                        </button>
                      )
                    }

                    <button
                      className="button button-small button-secondary"
                      disabled={cannotEditOwn}
                      onClick={(event) => {
                        event['currentTarget'].focus();

                        openQuickAction(card, 'add');

                        return;
                      }}
                      title={(cannotEditOwn === true) ? 'Managers cannot edit their own time. Ask an administrator.' : undefined}
                      type="button"
                    >
                      Add time
                    </button>

                    <button
                      className="button button-small button-secondary"
                      onClick={() => {
                        props.onOpenTimesheet(card['personId']);

                        return;
                      }}
                      type="button"
                    >
                      Open timesheet
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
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

/**
 * Today View - Group Open Flags.
 *
 * Aggregates identical open flag kinds on one person's Today card into one
 * compact badge with a count when more than one open flag shares a kind.
 *
 * @param {Web_Views_TodayView_GroupOpenFlags_Flags} flags - Flags.
 *
 * @returns {Web_Views_TodayView_GroupOpenFlags_Returns}
 *
 * @since 1.0.0
 */
function groupOpenFlags(flags: Web_Views_TodayView_GroupOpenFlags_Flags): Web_Views_TodayView_GroupOpenFlags_Returns {
  const counts: Web_Views_TodayView_FlagCounts = new Map();

  for (const flag of flags) {
    counts.set(flag['kind'], (counts.get(flag['kind']) ?? 0) + 1);
  }

  return [...counts.entries()].map((entry) => ({
    count: entry[1],
    kind: entry[0],
  }));
}
