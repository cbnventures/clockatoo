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
  formatDateTimeInZone,
  formatLocalTime24,
  formatWorkDateLabel,
  labelEntryType,
  labelFlagKind,
  labelRefusalReason,
} from '../lib/formatters.js';
import { Icon } from '../primitives.tsx';
import { useDialogFocus } from '../use-dialog-focus.ts';
import { useEscapeKey } from '../use-escape-key.ts';

import type {
  Web_Views_ReviewView_ActiveAction,
  Web_Views_ReviewView_ActiveActionState,
  Web_Views_ReviewView_Bool,
  Web_Views_ReviewView_BoolRef,
  Web_Views_ReviewView_BoolState,
  Web_Views_ReviewView_DialogRef,
  Web_Views_ReviewView_ErrorRef,
  Web_Views_ReviewView_FieldErrorState,
  Web_Views_ReviewView_FieldMap,
  Web_Views_ReviewView_GenericResult,
  Web_Views_ReviewView_IdsState,
  Web_Views_ReviewView_ItemIds,
  Web_Views_ReviewView_KindFilter,
  Web_Views_ReviewView_KindState,
  Web_Views_ReviewView_LoadPeopleFn,
  Web_Views_ReviewView_LoadQueueFn,
  Web_Views_ReviewView_MessageState,
  Web_Views_ReviewView_OpenActionFn,
  Web_Views_ReviewView_PeopleResponse,
  Web_Views_ReviewView_PeopleResult,
  Web_Views_ReviewView_PeopleState,
  Web_Views_ReviewView_PhotoState,
  Web_Views_ReviewView_Props,
  Web_Views_ReviewView_Queue,
  Web_Views_ReviewView_QueueResponse,
  Web_Views_ReviewView_QueueResult,
  Web_Views_ReviewView_QueueState,
  Web_Views_ReviewView_Returns,
  Web_Views_ReviewView_SearchParams,
  Web_Views_ReviewView_SelectOptions,
  Web_Views_ReviewView_StateFilter,
  Web_Views_ReviewView_StateFilterState,
  Web_Views_ReviewView_String,
  Web_Views_ReviewView_StringState,
  Web_Views_ReviewView_SubmitHandler,
  Web_Views_ReviewView_ToggleSelectFn,
  Web_Views_ReviewView_VoidFn,
} from '@/types/web/views/review-view.d.ts';

/**
 * Review View - Review View.
 *
 * Displays flagged punches, missing clock-outs, employee fix requests, and
 * info-only refused punches with filters, bulk flag acceptance, and inline
 * resolution forms for Managers and Administrators.
 *
 * @param {Web_Views_ReviewView_Props} props - Props.
 *
 * @returns {Web_Views_ReviewView_Returns}
 *
 * @since 1.0.0
 */
export function ReviewView(props: Web_Views_ReviewView_Props): Web_Views_ReviewView_Returns {
  const kindState: Web_Views_ReviewView_KindState = useState<Web_Views_ReviewView_KindFilter>(props['initialKind'] ?? 'all');
  const stateFilterState: Web_Views_ReviewView_StateFilterState = useState<Web_Views_ReviewView_StateFilter>('open');
  const personIdState: Web_Views_ReviewView_StringState = useState('');
  const startDateState: Web_Views_ReviewView_StringState = useState('');
  const endDateState: Web_Views_ReviewView_StringState = useState('');
  const peopleState: Web_Views_ReviewView_PeopleState = useState<Web_Views_ReviewView_PeopleState[0]>([]);
  const queueState: Web_Views_ReviewView_QueueState = useState<Web_Views_ReviewView_Queue>(undefined);
  const loadingState: Web_Views_ReviewView_BoolState = useState(true);
  const errorState: Web_Views_ReviewView_MessageState = useState<string | undefined>(undefined);
  const successState: Web_Views_ReviewView_MessageState = useState<string | undefined>(undefined);
  const selectedIdsState: Web_Views_ReviewView_IdsState = useState<Web_Views_ReviewView_ItemIds>([]);
  const bulkNoteState: Web_Views_ReviewView_StringState = useState('');
  const photoState: Web_Views_ReviewView_PhotoState = useState<Web_Views_ReviewView_PhotoState[0]>(undefined);
  const activeActionState: Web_Views_ReviewView_ActiveActionState = useState<Web_Views_ReviewView_ActiveAction>(undefined);
  const actionErrorState: Web_Views_ReviewView_MessageState = useState<string | undefined>(undefined);
  const actionErrorRef: Web_Views_ReviewView_ErrorRef = useRef<HTMLDivElement | null>(null);
  const decisionNoteState: Web_Views_ReviewView_StringState = useState('');
  const clockOutDateState: Web_Views_ReviewView_StringState = useState('');
  const clockOutTimeState: Web_Views_ReviewView_StringState = useState('');
  const reasonCodeState: Web_Views_ReviewView_StringState = useState('forgot_clock_out');
  const reasonNoteState: Web_Views_ReviewView_StringState = useState('');
  const fieldErrorsState: Web_Views_ReviewView_FieldErrorState = useState({});
  const busyState: Web_Views_ReviewView_BoolState = useState(false);
  const actionDialogTitleId: Web_Views_ReviewView_String = useId();
  const actionDialogOpen: Web_Views_ReviewView_Bool = activeActionState[0] !== undefined;
  const actionDialogRef: Web_Views_ReviewView_DialogRef = useDialogFocus(actionDialogOpen);
  const actionBackdropPointerDownRef: Web_Views_ReviewView_BoolRef = useRef(false);

  /**
   * Review View - Review View - Close Action Modal.
   *
   * Closes the active Review action dialog unless a submission is in flight,
   * clearing inline field and modal errors.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeActionModal: Web_Views_ReviewView_VoidFn = () => {
    if (busyState[0] === true) {
      return;
    }

    activeActionState[1](undefined);

    actionErrorState[1](undefined);

    fieldErrorsState[1]({});

    return;
  };

  useEscapeKey(() => {
    closeActionModal();

    return;
  }, actionDialogOpen);

  useEffect(() => {
    if (actionErrorState[0] !== undefined && actionErrorRef['current'] !== null) {
      actionErrorRef['current'].focus();
    }

    return;
  }, [actionErrorState[0]]);

  /**
   * Review View - Review View - Load People.
   *
   * Fetches active and archived people so managers can narrow Review items by
   * opaque numeric person ID without placing names in the URL.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadPeople: Web_Views_ReviewView_LoadPeopleFn = async () => {
    const result: Web_Views_ReviewView_PeopleResult = await apiRequest<Web_Views_ReviewView_PeopleResponse>('/api/v1/people');

    if (result['ok'] === true && result['data'] !== undefined) {
      peopleState[1](result['data']['people']);
    }

    return;
  };

  /**
   * Review View - Review View - Load Queue.
   *
   * Requests filtered flags, fix requests, and refused punches from
   * GET /api/v1/review and clears stale bulk selections.
   *
   * @param {object} [overrides] - Overrides.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadQueue: Web_Views_ReviewView_LoadQueueFn = async (overrides) => {
    const kind: Web_Views_ReviewView_KindFilter = (overrides !== undefined && overrides['kind'] !== undefined) ? overrides['kind'] : kindState[0];
    const state: Web_Views_ReviewView_StateFilter = (overrides !== undefined && overrides['state'] !== undefined) ? overrides['state'] : stateFilterState[0];
    const personId: Web_Views_ReviewView_String = (overrides !== undefined && overrides['personId'] !== undefined) ? overrides['personId'] : personIdState[0];
    const startDate: Web_Views_ReviewView_String = (overrides !== undefined && overrides['startDate'] !== undefined) ? overrides['startDate'] : startDateState[0];
    const endDate: Web_Views_ReviewView_String = (overrides !== undefined && overrides['endDate'] !== undefined) ? overrides['endDate'] : endDateState[0];
    const params: Web_Views_ReviewView_SearchParams = new URLSearchParams();

    params.set('kind', kind);

    params.set('state', state);

    if (personId.trim() !== '') {
      params.set('personId', personId.trim());
    }

    if (startDate.trim() !== '') {
      params.set('startDate', startDate.trim());
    }

    if (endDate.trim() !== '') {
      params.set('endDate', endDate.trim());
    }

    loadingState[1](true);

    const result: Web_Views_ReviewView_QueueResult = await apiRequest<Web_Views_ReviewView_QueueResponse>(`/api/v1/review?${params.toString()}`);

    loadingState[1](false);

    if (result['ok'] === true && result['data'] !== undefined) {
      queueState[1](result['data']);

      selectedIdsState[1]([]);

      errorState[1](undefined);

      return;
    }

    errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load Review queue.');

    return;
  };

  useEffect(() => {
    loadPeople().catch(() => undefined);

    loadQueue({ kind: props['initialKind'] ?? 'all' }).catch(() => undefined);

    return;
  }, [props['initialKind']]);

  /**
   * Review View - Review View - Toggle Select.
   *
   * Adds or removes an eligible open flag ID from the current bulk-accept
   * selection list without mutating prior state.
   *
   * @param {number} itemId - Item id.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const toggleSelect: Web_Views_ReviewView_ToggleSelectFn = (itemId) => {
    selectedIdsState[1]((previous) => {
      if (previous.includes(itemId) === true) {
        return previous.filter((id) => id !== itemId);
      }

      return [
        ...previous,
        itemId,
      ];
    });

    return;
  };

  /**
   * Review View - Review View - Open Action.
   *
   * Opens the inline Accept, Approve, Decline, or Clock out panel for a review
   * item and clears previous form errors.
   *
   * @param {Web_Shared_ReviewItemRecord}                    item - Item.
   * @param {'accept' | 'approve' | 'clock_out' | 'decline'} mode - Mode.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const openAction: Web_Views_ReviewView_OpenActionFn = (item, mode, breakDecision) => {
    activeActionState[1]({
      breakDecision,
      item,
      mode,
    });

    decisionNoteState[1]('');

    clockOutDateState[1]((item['timeEntry'] !== null) ? item['timeEntry']['workDate'] : '');

    clockOutTimeState[1](formatLocalTime24(new Date().toISOString(), props['timeZone']));

    reasonCodeState[1]('forgot_clock_out');

    reasonNoteState[1]('');

    fieldErrorsState[1]({});

    actionErrorState[1](undefined);

    errorState[1](undefined);

    successState[1](undefined);

    return;
  };

  /**
   * Review View - Review View - Handle Filter Submit.
   *
   * Applies date and person filter fields to the Review queue without native
   * HTML5 constraint bubbles.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleFilterSubmit: Web_Views_ReviewView_SubmitHandler = async (event) => {
    event.preventDefault();

    await loadQueue();

    return;
  };

  /**
   * Review View - Review View - Handle Bulk Accept.
   *
   * Submits all selected open flags together with an optional shared note to
   * POST /api/v1/review-items/bulk-accept.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleBulkAccept: Web_Views_ReviewView_SubmitHandler = async (event) => {
    event.preventDefault();

    if (selectedIdsState[0].length === 0) {
      return;
    }

    busyState[1](true);

    errorState[1](undefined);

    const result: Web_Views_ReviewView_GenericResult = await apiRequest('/api/v1/review-items/bulk-accept', {
      body: {
        decisionNote: (bulkNoteState[0].trim() === '') ? null : bulkNoteState[0].trim(),
        itemIds: selectedIdsState[0],
      },
      method: 'POST',
    });

    busyState[1](false);

    if (result === undefined || result['ok'] === false) {
      errorState[1]((result !== undefined && result['error'] !== undefined) ? result['error']['message'] : 'Could not accept selected flags.');

      return;
    }

    bulkNoteState[1]('');

    const acceptedCount: Web_Views_ReviewView_String = (selectedIdsState[0].length === 1) ? '1 flag' : `${String(selectedIdsState[0].length)} flags`;

    successState[1](`Accepted ${acceptedCount}.`);

    await loadQueue();

    await props.onSessionRefresh();

    return;
  };

  /**
   * Review View - Review View - Handle Action Submit.
   *
   * Validates and submits the active Accept, Approve, Decline, or Clock out
   * form for one Review item.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleActionSubmit: Web_Views_ReviewView_SubmitHandler = async (event) => {
    event.preventDefault();

    const active: Web_Views_ReviewView_ActiveAction = activeActionState[0];

    if (active === undefined) {
      return;
    }

    const nextErrors: Web_Views_ReviewView_FieldMap = {};

    if (active['mode'] === 'decline' && decisionNoteState[0].trim() === '') {
      Reflect.set(nextErrors, 'decisionNote', 'Fill in this field.');
    }

    if (active['mode'] === 'clock_out') {
      if (clockOutDateState[0].trim() === '') {
        Reflect.set(nextErrors, 'endDate', 'Fill in this field.');
      }

      if (clockOutTimeState[0].trim() === '') {
        Reflect.set(nextErrors, 'endTime', 'Fill in this field.');
      }

      if (reasonCodeState[0] === '') {
        Reflect.set(nextErrors, 'reasonCode', 'Choose one.');
      }

      if (reasonCodeState[0] === 'other' && reasonNoteState[0].trim() === '') {
        Reflect.set(nextErrors, 'reasonNote', 'Fill in this field.');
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

    errorState[1](undefined);

    let result: Web_Views_ReviewView_GenericResult = undefined;
    let doneMessage: Web_Views_ReviewView_String = 'Updated review item.';

    if (active['mode'] === 'accept') {
      result = await apiRequest(`/api/v1/review-items/${String(active['item']['id'])}/accept`, {
        body: {
          breakDecision: active['breakDecision'],
          decisionNote: (decisionNoteState[0].trim() === '') ? null : decisionNoteState[0].trim(),
        },
        method: 'POST',
      });

      if (active['breakDecision'] === 'keep_unpaid') {
        doneMessage = `Kept short meal break unpaid for ${active['item']['personDisplayName']}.`;
      } else if (active['breakDecision'] === 'pay') {
        doneMessage = `Paid short meal break for ${active['item']['personDisplayName']}.`;
      } else {
        doneMessage = `Accepted flag for ${active['item']['personDisplayName']}.`;
      }
    } else if (active['mode'] === 'approve') {
      result = await apiRequest(`/api/v1/review-items/${String(active['item']['id'])}/approve`, {
        body: {
          decisionNote: (decisionNoteState[0].trim() === '') ? null : decisionNoteState[0].trim(),
        },
        method: 'POST',
      });
      doneMessage = `Approved fix request for ${active['item']['personDisplayName']}.`;
    } else if (active['mode'] === 'decline') {
      result = await apiRequest(`/api/v1/review-items/${String(active['item']['id'])}/decline`, {
        body: {
          decisionNote: decisionNoteState[0].trim(),
        },
        method: 'POST',
      });
      doneMessage = `Declined fix request for ${active['item']['personDisplayName']}.`;
    } else if (active['item']['timeEntryId'] !== null) {
      result = await apiRequest(`/api/v1/time-entries/${String(active['item']['timeEntryId'])}/clock-out`, {
        body: {
          endDate: clockOutDateState[0].trim(),
          endTime: clockOutTimeState[0].trim(),
          reasonCode: reasonCodeState[0],
          reasonNote: (reasonNoteState[0].trim() === '') ? null : reasonNoteState[0].trim(),
        },
        method: 'POST',
      });
      doneMessage = `Clocked out ${active['item']['personDisplayName']}.`;
    } else {
      busyState[1](false);

      actionErrorState[1]('This flag is missing its linked shift.');

      return;
    }

    busyState[1](false);

    if (result === undefined || result['ok'] === false) {
      actionErrorState[1]((result !== undefined && result['error'] !== undefined) ? result['error']['message'] : 'Could not save review decision.');

      fieldErrorsState[1](issuesToFieldMap((result !== undefined && result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    activeActionState[1](undefined);

    actionErrorState[1](undefined);

    successState[1](doneMessage);

    await loadQueue();

    await props.onSessionRefresh();

    return;
  };

  const queue: Web_Views_ReviewView_Queue = queueState[0];
  const personOptions: Web_Views_ReviewView_SelectOptions = [
    {
      label: 'Everyone',
      value: '',
    },
    ...peopleState[0].map((person) => ({
      label: person['displayName'],
      value: String(person['id']),
    })),
  ];
  let actionHeading: Web_Views_ReviewView_String = 'Review item';
  let actionSubmitLabel: Web_Views_ReviewView_String = 'Save';

  if (activeActionState[0] !== undefined) {
    const targetName: Web_Views_ReviewView_String = activeActionState[0]['item']['personDisplayName'];

    if (activeActionState[0]['mode'] === 'accept') {
      if (activeActionState[0]['breakDecision'] === 'keep_unpaid') {
        actionHeading = `Keep short meal break unpaid for ${targetName}`;
        actionSubmitLabel = 'Keep unpaid: meal break, no work done';
      } else if (activeActionState[0]['breakDecision'] === 'pay') {
        actionHeading = `Pay short meal break for ${targetName}`;
        actionSubmitLabel = 'Pay this break';
      } else {
        actionHeading = `Accept flag for ${targetName}`;
        actionSubmitLabel = 'Accept flag';
      }
    } else if (activeActionState[0]['mode'] === 'approve') {
      actionHeading = `Approve fix request for ${targetName}`;
      actionSubmitLabel = 'Approve request';
    } else if (activeActionState[0]['mode'] === 'decline') {
      actionHeading = `Decline fix request for ${targetName}`;
      actionSubmitLabel = 'Decline request';
    } else {
      actionHeading = `Clock out ${targetName}`;
      actionSubmitLabel = 'Save clock-out';
    }
  }

  const showRefusedSection: Web_Views_ReviewView_Bool = kindState[0] === 'all' || kindState[0] === 'refused';
  const hasSelectedShortMealBreak: Web_Views_ReviewView_Bool = (
    queue !== undefined
    && queue['items'].some((item) => item['kind'] === 'short_meal_break' && selectedIdsState[0].includes(item['id']) === true)
  );

  if (busyState[0] === true) {
    actionSubmitLabel = 'Saving...';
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

      <section className="status-card">
        <div className="list-card-header">
          <div>
            <h2 className="status-card-title">Review</h2>
            <p className="status-card-body">Check flagged punches, open shifts, fix requests, and refused attempts.</p>
          </div>
          <button
            className="button button-small button-secondary"
            onClick={() => {
              loadQueue().catch(() => undefined);

              return;
            }}
            type="button"
          >
            Refresh
          </button>
        </div>

        <div aria-label="Review item type" className="filter-pill-row" role="group">
          <button
            aria-pressed={kindState[0] === 'all'}
            className={(kindState[0] === 'all') ? 'filter-pill filter-pill-active' : 'filter-pill'}
            onClick={() => {
              kindState[1]('all');

              loadQueue({ kind: 'all' }).catch(() => undefined);

              return;
            }}
            type="button"
          >
            {(queue !== undefined) ? `All (${String(queue['openCounts']['total'])})` : 'All'}
          </button>

          <button
            aria-pressed={kindState[0] === 'flags'}
            className={(kindState[0] === 'flags') ? 'filter-pill filter-pill-active' : 'filter-pill'}
            onClick={() => {
              kindState[1]('flags');

              loadQueue({ kind: 'flags' }).catch(() => undefined);

              return;
            }}
            type="button"
          >
            {(queue !== undefined) ? `Flags (${String(queue['openCounts']['flags'])})` : 'Flags'}
          </button>

          <button
            aria-pressed={kindState[0] === 'requests'}
            className={(kindState[0] === 'requests') ? 'filter-pill filter-pill-active' : 'filter-pill'}
            onClick={() => {
              kindState[1]('requests');

              loadQueue({ kind: 'requests' }).catch(() => undefined);

              return;
            }}
            type="button"
          >
            {(queue !== undefined) ? `Fix requests (${String(queue['openCounts']['requests'])})` : 'Fix requests'}
          </button>

          <button
            aria-pressed={kindState[0] === 'refused'}
            className={(kindState[0] === 'refused') ? 'filter-pill filter-pill-active' : 'filter-pill'}
            onClick={() => {
              kindState[1]('refused');

              loadQueue({ kind: 'refused' }).catch(() => undefined);

              return;
            }}
            type="button"
          >
            {(queue !== undefined) ? `Refused today (${String(queue['openCounts']['refusedToday'])})` : 'Refused'}
          </button>
        </div>

        <form
          className="form-stack filter-form"
          noValidate
          onSubmit={(event) => {
            handleFilterSubmit(event).catch(() => undefined);

            return;
          }}
        >
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="review-filter-state">Status</label>
              <CustomSelect
                id="review-filter-state"
                label="Status"
                onChange={(nextValue) => {
                  const nextState: Web_Views_ReviewView_StateFilter = (nextValue === 'all') ? 'all' : 'open';

                  stateFilterState[1](nextState);

                  loadQueue({ state: nextState }).catch(() => undefined);

                  return;
                }}
                options={[
                  {
                    label: 'Open only',
                    value: 'open',
                  },
                  {
                    label: 'Open and closed',
                    value: 'all',
                  },
                ]}
                value={stateFilterState[0]}
              />
            </div>

            <div className="field">
              <label htmlFor="review-filter-person">Person</label>
              <CustomSelect
                id="review-filter-person"
                label="Person"
                onChange={(nextValue) => {
                  personIdState[1](nextValue);

                  loadQueue({ personId: nextValue }).catch(() => undefined);

                  return;
                }}
                options={personOptions}
                value={personIdState[0]}
              />
            </div>

            <div className="field">
              <label htmlFor="review-filter-start">Start date (YYYY-MM-DD)</label>
              <input
                id="review-filter-start"
                onChange={(event) => {
                  startDateState[1](event['target']['value']);

                  return;
                }}
                placeholder="e.g. 2026-12-01"
                type="text"
                value={startDateState[0]}
              />
            </div>

            <div className="field">
              <label htmlFor="review-filter-end">End date (YYYY-MM-DD)</label>
              <input
                id="review-filter-end"
                onChange={(event) => {
                  endDateState[1](event['target']['value']);

                  return;
                }}
                placeholder="e.g. 2026-12-31"
                type="text"
                value={endDateState[0]}
              />
            </div>
          </div>

          <div className="button-row">
            <button className="button button-small button-secondary" type="submit">
              Apply dates
            </button>
            <button
              className="button button-small button-secondary"
              onClick={() => {
                personIdState[1]('');

                startDateState[1]('');

                endDateState[1]('');

                stateFilterState[1]('open');

                loadQueue({
                  endDate: '',
                  personId: '',
                  startDate: '',
                  state: 'open',
                }).catch(() => undefined);

                return;
              }}
              type="button"
            >
              Reset
            </button>
          </div>
        </form>
      </section>

      {
        (selectedIdsState[0].length > 0) && (
          <section className="status-card highlight-card">
            <form
              className="form-stack"
              noValidate
              onSubmit={(event) => {
                handleBulkAccept(event).catch(() => undefined);

                return;
              }}
            >
              <div className="list-card-header">
                <h3 className="status-card-title">
                  {(selectedIdsState[0].length === 1) ? '1 flag selected' : `${String(selectedIdsState[0].length)} flags selected`}
                </h3>
                <button
                  className="button button-small button-secondary"
                  onClick={() => {
                    selectedIdsState[1]([]);

                    return;
                  }}
                  type="button"
                >
                  Clear selection
                </button>
              </div>

              <div className="field">
                <label htmlFor="review-bulk-note">Shared note (optional)</label>
                <input
                  id="review-bulk-note"
                  onChange={(event) => {
                    bulkNoteState[1](event['target']['value']);

                    return;
                  }}
                  placeholder="e.g. Approved outdoor work area"
                  type="text"
                  value={bulkNoteState[0]}
                />
              </div>

              <div className="button-row">
                <button className="button button-primary" disabled={busyState[0]} type="submit">
                  {(busyState[0] === true) ? 'Saving...' : 'Accept selected'}
                </button>
              </div>
              {
                (hasSelectedShortMealBreak === true) && (
                  <p className="list-card-meta">
                    Selected short meal breaks will be paid. To keep a break unpaid, review that item on its own.
                  </p>
                )
              }
            </form>
          </section>
        )
      }

      {
        (activeActionState[0] !== undefined) && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                actionBackdropPointerDownRef['current'] === true
                && event['target'] === event['currentTarget']
              ) {
                closeActionModal();
              }

              actionBackdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_ReviewView_Bool = event['target'] === event['currentTarget'];

              actionBackdropPointerDownRef.current = isBackdrop;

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
                <div>
                  <h2 id={actionDialogTitleId}>{actionHeading}</h2>
                  {
                    (activeActionState[0]['mode'] === 'decline') && (
                      <p>Decline only when the times are wrong.</p>
                    )
                  }
                </div>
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
                  (activeActionState[0]['mode'] !== 'clock_out') && (
                    <div className="field">
                      <label htmlFor="review-decision-note">
                        {(activeActionState[0]['mode'] === 'decline') ? 'Reason for declining' : 'Note (optional)'}
                      </label>
                      <input
                        aria-describedby={(fieldErrorsState[0]['decisionNote'] !== undefined) ? 'review-decision-note-err' : undefined}
                        aria-invalid={(fieldErrorsState[0]['decisionNote'] !== undefined) ? 'true' : undefined}
                        id="review-decision-note"
                        onChange={(event) => {
                          decisionNoteState[1](event['target']['value']);

                          fieldErrorsState[1]((prev) => clearFieldError(prev, 'decisionNote'));

                          return;
                        }}
                        placeholder={(activeActionState[0]['mode'] === 'decline') ? 'e.g. Shift ended at 4:30 PM on dispatch log' : 'e.g. Verified with supervisor'}
                        type="text"
                        value={decisionNoteState[0]}
                      />
                      <FieldError id="review-decision-note-err" message={fieldErrorsState[0]['decisionNote']} />
                    </div>
                  )
                }

                {
                  (activeActionState[0]['mode'] === 'clock_out') && (
                    <>
                      <div className="form-grid-2">
                        <div className="field">
                          <label htmlFor="review-co-date">End date (YYYY-MM-DD)</label>
                          <input
                            aria-describedby={(fieldErrorsState[0]['endDate'] !== undefined) ? 'review-co-date-err' : undefined}
                            aria-invalid={(fieldErrorsState[0]['endDate'] !== undefined) ? 'true' : undefined}
                            id="review-co-date"
                            onChange={(event) => {
                              clockOutDateState[1](event['target']['value']);

                              fieldErrorsState[1]((prev) => clearFieldError(prev, 'endDate'));

                              return;
                            }}
                            placeholder="e.g. 2026-12-25"
                            type="text"
                            value={clockOutDateState[0]}
                          />
                          <FieldError id="review-co-date-err" message={fieldErrorsState[0]['endDate']} />
                        </div>

                        <div className="field">
                          <label htmlFor="review-co-time">End time</label>
                          <input
                            aria-describedby={(fieldErrorsState[0]['endTime'] !== undefined) ? 'review-co-time-err' : undefined}
                            aria-invalid={(fieldErrorsState[0]['endTime'] !== undefined) ? 'true' : undefined}
                            id="review-co-time"
                            onChange={(event) => {
                              clockOutTimeState[1](event['target']['value']);

                              fieldErrorsState[1]((prev) => clearFieldError(prev, 'endTime'));

                              return;
                            }}
                            placeholder="e.g. 5:30 PM or 17:30"
                            type="text"
                            value={clockOutTimeState[0]}
                          />
                          <FieldError id="review-co-time-err" message={fieldErrorsState[0]['endTime']} />
                        </div>
                      </div>

                      <div className="form-grid-2">
                        <div className="field">
                          <label htmlFor="review-co-reason">Reason</label>
                          <CustomSelect
                            describedBy={(fieldErrorsState[0]['reasonCode'] !== undefined) ? 'review-co-reason-err' : undefined}
                            id="review-co-reason"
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
                          <FieldError id="review-co-reason-err" message={fieldErrorsState[0]['reasonCode']} />
                        </div>

                        <div className="field">
                          <label htmlFor="review-co-note">
                            {(reasonCodeState[0] === 'other') ? 'Reason note' : 'Reason note (optional)'}
                          </label>
                          <input
                            aria-describedby={(fieldErrorsState[0]['reasonNote'] !== undefined) ? 'review-co-note-err' : undefined}
                            aria-invalid={(fieldErrorsState[0]['reasonNote'] !== undefined) ? 'true' : undefined}
                            id="review-co-note"
                            onChange={(event) => {
                              reasonNoteState[1](event['target']['value']);

                              fieldErrorsState[1]((prev) => clearFieldError(prev, 'reasonNote'));

                              return;
                            }}
                            placeholder="e.g. Confirmed departure time with supervisor"
                            type="text"
                            value={reasonNoteState[0]}
                          />
                          <FieldError id="review-co-note-err" message={fieldErrorsState[0]['reasonNote']} />
                        </div>
                      </div>
                    </>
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
                    {actionSubmitLabel}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )
      }

      {
        loadingState[0] === true
        && queue === undefined
        && (
          <section className="status-card">
            <p className="status-card-body">Loading Review items...</p>
          </section>
        )
      }

      {
        queue !== undefined
        && kindState[0] !== 'refused'
        && (
          <section className="status-card">
            <h3 className="status-card-title">
              {(kindState[0] === 'requests') ? 'Fix requests' : 'Flags and fix requests'}
            </h3>

            {
              (queue['items'].length === 0) && (
                <p className="status-card-body">Nothing needs review for these filters.</p>
              )
            }

            {
              (queue['items'].length > 0) && (
                <div className="card-list review-card-grid">
                  {queue['items'].map((item) => {
                    const cannotEditOwn: Web_Views_ReviewView_Bool = props['currentRole'] === 'manager' && item['personId'] === props['currentPersonId'];
                    const canBulkSelect: Web_Views_ReviewView_Bool = (
                      item['state'] === 'open'
                      && item['kind'] !== 'missing_clock_out'
                      && item['kind'] !== 'fix_request'
                      && cannotEditOwn === false
                    );
                    const isSelected: Web_Views_ReviewView_Bool = selectedIdsState[0].includes(item['id']);
                    const hasGapWindow: Web_Views_ReviewView_Bool = (
                      item['gapStartAt'] !== undefined
                      && item['gapStartAt'] !== null
                      && item['gapEndAt'] !== undefined
                      && item['gapEndAt'] !== null
                    );
                    const gapWindowText: Web_Views_ReviewView_String = (
                      hasGapWindow === true
                      && item['gapStartAt'] !== undefined
                      && item['gapStartAt'] !== null
                      && item['gapEndAt'] !== undefined
                      && item['gapEndAt'] !== null
                    ) ? ` (${formatTimeInZone(item['gapStartAt'], props['timeZone'])} to ${formatTimeInZone(item['gapEndAt'], props['timeZone'])})` : '';
                    let stateBadgeClass: Web_Views_ReviewView_String = 'checklist-badge badge-warning';
                    let stateBadgeLabel: Web_Views_ReviewView_String = 'Open';

                    if (item['state'] === 'accepted') {
                      stateBadgeClass = 'checklist-badge checklist-badge-done';

                      if (item['kind'] === 'fix_request') {
                        stateBadgeLabel = 'Approved';
                      } else if (item['kind'] === 'short_meal_break') {
                        stateBadgeLabel = (item['breakDecision'] === 'keep_unpaid') ? 'Kept unpaid' : 'Paid break';
                      } else {
                        stateBadgeLabel = 'Accepted';
                      }
                    } else if (item['state'] === 'resolved') {
                      stateBadgeClass = 'checklist-badge checklist-badge-done';
                      stateBadgeLabel = 'Resolved';
                    } else if (item['state'] === 'declined') {
                      stateBadgeClass = 'checklist-badge badge-alert';
                      stateBadgeLabel = 'Declined';
                    }

                    return (
                      <article className="list-card review-queue-card" key={item['id']}>
                        <div className="list-card-header">
                          <div className="review-item-heading">
                            {
                              (canBulkSelect === true) && (
                                <input
                                  aria-label={`Select ${labelFlagKind(item['kind'])} for ${item['personDisplayName']}`}
                                  checked={isSelected}
                                  className="review-checkbox"
                                  onChange={() => {
                                    toggleSelect(item['id']);

                                    return;
                                  }}
                                  type="checkbox"
                                />
                              )
                            }
                            <div>
                              <strong className="list-card-title">{item['personDisplayName']}</strong>
                              <p className="list-card-meta">
                                {`${labelFlagKind(item['kind'])} · ${formatDateTimeInZone(item['raisedAt'], props['timeZone'])}`}
                              </p>
                            </div>
                          </div>

                          <span className={stateBadgeClass}>
                            {stateBadgeLabel}
                          </span>
                        </div>

                        {
                          (item['kind'] === 'fix_request') && (
                            <div className="review-detail-block">
                              <p className="list-card-meta">
                                {`${labelEntryType(item['requestType'] ?? 'worked')} · ${formatWorkDateLabel(item['requestDate'] ?? '')}`}
                                {
                                  (item['requestStartAt'] !== null && item['requestEndAt'] !== null)
                                    ? ` · ${formatTimeInZone(item['requestStartAt'], props['timeZone'])} to ${formatTimeInZone(item['requestEndAt'], props['timeZone'])}`
                                    : ''
                                }
                              </p>
                              {
                                (item['requestSiteName'] !== null) && (
                                  <p className="list-card-meta">{`Site: ${item['requestSiteName']}`}</p>
                                )
                              }
                              {
                                (item['requestNote'] !== null) && (
                                  <p className="review-note-text">{item['requestNote']}</p>
                                )
                              }
                              {
                                (item['requestMissedMealBreak'] === true) && (
                                  <p className="list-card-meta">Employee reported missing their full meal break.</p>
                                )
                              }
                            </div>
                          )
                        }

                        {
                          item['kind'] !== 'fix_request'
                          && item['timeEntry'] !== null
                          && (
                            <div className="review-detail-block">
                              <p className="list-card-meta">
                                {`${labelEntryType(item['timeEntry']['type'])} · ${formatWorkDateLabel(item['timeEntry']['workDate'])}`}
                                {
                                  (item['timeEntry']['startAt'] !== null)
                                    ? ` · Started ${formatTimeInZone(item['timeEntry']['startAt'], props['timeZone'])}`
                                    : ''
                                }
                              </p>
                              {
                                item['kind'] === 'short_meal_break'
                                && item['gapMinutes'] !== undefined
                                && item['gapMinutes'] !== null
                                && (
                                  <p className="list-card-meta">
                                    {`${String(item['gapMinutes'])} min unpaid gap${gapWindowText}`}
                                  </p>
                                )
                              }
                            </div>
                          )
                        }

                        {
                          (item['decisionNote'] !== null) && (
                            <p className="list-card-meta">{`Decision note: ${item['decisionNote']}`}</p>
                          )
                        }

                        {
                          (item['punch'] !== null) && (
                            <div className="evidence-strip review-card-evidence">
                              {
                                (item['punch']['hasPhoto'] === true) && (
                                  <button
                                    aria-label={`View punch photo for ${item['personDisplayName']}`}
                                    className="photo-thumb-button"
                                    onClick={() => {
                                      if (item['punch'] !== null) {
                                        const punchKindLabel: Web_Views_ReviewView_String = (item['punch']['kind'] === 'in') ? 'Clock in' : 'Clock out';

                                        photoState[1]({
                                          caption: `${punchKindLabel} at ${formatTimeInZone(item['punch']['recordedAt'], props['timeZone'])}`,
                                          punchId: item['punch']['id'],
                                          title: `Punch photo for ${item['personDisplayName']}`,
                                        });
                                      }

                                      return;
                                    }}
                                    type="button"
                                  >
                                    <img
                                      alt={`Punch capture for ${item['personDisplayName']}`}
                                      className="photo-thumb-compact"
                                      src={`/api/v1/punches/${String(item['punch']['id'])}/photo`}
                                    />
                                  </button>
                                )
                              }

                              {
                                (item['punch']['location'] !== null) && (
                                  <LocationDiagram compact location={item['punch']['location']} />
                                )
                              }
                            </div>
                          )
                        }

                        <div className="button-row review-card-actions">
                          {
                            item['state'] === 'open'
                            && item['kind'] === 'fix_request'
                            && (
                              <>
                                <button
                                  aria-haspopup="dialog"
                                  className="button button-small button-primary"
                                  disabled={cannotEditOwn}
                                  onClick={(event) => {
                                    event['currentTarget'].focus();

                                    openAction(item, 'approve');

                                    return;
                                  }}
                                  title={(cannotEditOwn === true) ? 'Managers cannot edit their own time. Ask an administrator.' : undefined}
                                  type="button"
                                >
                                  Approve
                                </button>
                                <button
                                  aria-haspopup="dialog"
                                  className="button button-small button-secondary"
                                  disabled={cannotEditOwn}
                                  onClick={(event) => {
                                    event['currentTarget'].focus();

                                    openAction(item, 'decline');

                                    return;
                                  }}
                                  title={(cannotEditOwn === true) ? 'Managers cannot edit their own time. Ask an administrator.' : undefined}
                                  type="button"
                                >
                                  Decline
                                </button>
                              </>
                            )
                          }

                          {
                            item['state'] === 'open'
                            && item['kind'] === 'missing_clock_out'
                            && (
                              <button
                                aria-haspopup="dialog"
                                className="button button-small button-primary"
                                disabled={cannotEditOwn}
                                onClick={(event) => {
                                  event['currentTarget'].focus();

                                  openAction(item, 'clock_out');

                                  return;
                                }}
                                title={(cannotEditOwn === true) ? 'Managers cannot edit their own time. Ask an administrator.' : undefined}
                                type="button"
                              >
                                Clock out
                              </button>
                            )
                          }

                          {
                            item['state'] === 'open'
                            && item['kind'] === 'short_meal_break'
                            && (
                              <>
                                <button
                                  aria-haspopup="dialog"
                                  className="button button-small button-primary"
                                  disabled={cannotEditOwn}
                                  onClick={(event) => {
                                    event['currentTarget'].focus();

                                    openAction(item, 'accept', 'pay');

                                    return;
                                  }}
                                  title={(cannotEditOwn === true) ? 'Managers cannot edit their own time. Ask an administrator.' : undefined}
                                  type="button"
                                >
                                  Pay this break
                                </button>
                                <button
                                  aria-haspopup="dialog"
                                  className="button button-small button-secondary"
                                  disabled={cannotEditOwn}
                                  onClick={(event) => {
                                    event['currentTarget'].focus();

                                    openAction(item, 'accept', 'keep_unpaid');

                                    return;
                                  }}
                                  title={(cannotEditOwn === true) ? 'Managers cannot edit their own time. Ask an administrator.' : undefined}
                                  type="button"
                                >
                                  Keep unpaid: meal break, no work done
                                </button>
                              </>
                            )
                          }

                          {
                            item['state'] === 'open'
                            && item['kind'] !== 'fix_request'
                            && item['kind'] !== 'missing_clock_out'
                            && item['kind'] !== 'short_meal_break'
                            && (
                              <button
                                aria-haspopup="dialog"
                                className="button button-small button-primary"
                                disabled={cannotEditOwn}
                                onClick={(event) => {
                                  event['currentTarget'].focus();

                                  openAction(item, 'accept');

                                  return;
                                }}
                                title={(cannotEditOwn === true) ? 'Managers cannot edit their own time. Ask an administrator.' : undefined}
                                type="button"
                              >
                                Accept
                              </button>
                            )
                          }

                          {
                            item['state'] === 'open'
                            && item['timeEntry'] !== null
                            && item['timeEntry']['status'] === 'active'
                            && (
                              <button
                                className="button button-small button-secondary"
                                disabled={cannotEditOwn}
                                onClick={() => {
                                  if (item['timeEntry'] !== null) {
                                    props.onOpenTimesheet(item['personId'], item['timeEntry']['id']);
                                  }

                                  return;
                                }}
                                title={(cannotEditOwn === true) ? 'Managers cannot edit their own time. Ask an administrator.' : undefined}
                                type="button"
                              >
                                Edit time
                              </button>
                            )
                          }

                          <button
                            className="button button-small button-secondary"
                            onClick={() => {
                              props.onOpenTimesheet(item['personId']);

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
          </section>
        )
      }

      {
        queue !== undefined
        && showRefusedSection === true
        && (
          <section className="status-card">
            <h3 className="status-card-title">Refused punches</h3>
            <p className="status-card-body">These attempts were blocked before a punch was saved. They are shown for information only.</p>

            {
              (queue['refusedPunches'].length === 0) && (
                <p className="list-card-meta">No refused punches match these filters.</p>
              )
            }

            {
              (queue['refusedPunches'].length > 0) && (
                <>
                  <div className="desktop-table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>When</th>
                          <th>Person</th>
                          <th>Reason</th>
                          <th>Device</th>
                          <th>Network address</th>
                        </tr>
                      </thead>
                      <tbody>
                        {queue['refusedPunches'].map((refused) => (
                          <tr key={refused['id']}>
                            <td>{formatDateTimeInZone(refused['attemptedAt'], props['timeZone'])}</td>
                            <td>{refused['personDisplayName'] ?? 'Unknown'}</td>
                            <td>{labelRefusalReason(refused['reason'])}</td>
                            <td>{refused['deviceLabel'] ?? 'Unpaired'}</td>
                            <td className="field-mono">{refused['clientIp'] ?? 'Unavailable'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mobile-card-list">
                    {queue['refusedPunches'].map((refused) => (
                      <article className="list-card" key={refused['id']}>
                        <strong className="list-card-title">{refused['personDisplayName'] ?? 'Unknown'}</strong>
                        <p className="list-card-meta">
                          {`${labelRefusalReason(refused['reason'])} · ${formatDateTimeInZone(refused['attemptedAt'], props['timeZone'])}`}
                        </p>
                        <p className="list-card-meta">
                          {`${refused['deviceLabel'] ?? 'Unpaired'} · ${refused['clientIp'] ?? 'Unavailable'}`}
                        </p>
                      </article>
                    ))}
                  </div>
                </>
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
