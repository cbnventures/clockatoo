import {
  useEffect,
  useState,
} from 'react';

import { CustomSelect } from '../components/form-controls.js';
import { apiRequest } from '../lib/api.js';
import {
  formatDateTimeInZone,
  formatHistoryActorLabel,
  formatHistoryDiff,
  formatHistorySummary,
  labelHistoryAction,
  labelReasonCode,
} from '../lib/formatters.js';

import type {
  Web_Views_HistoryView_BoolState,
  Web_Views_HistoryView_History,
  Web_Views_HistoryView_HistoryResponse,
  Web_Views_HistoryView_HistoryResult,
  Web_Views_HistoryView_HistoryState,
  Web_Views_HistoryView_LoadHistoryFn,
  Web_Views_HistoryView_LoadPeopleFn,
  Web_Views_HistoryView_MessageState,
  Web_Views_HistoryView_Number,
  Web_Views_HistoryView_PageState,
  Web_Views_HistoryView_PeopleResponse,
  Web_Views_HistoryView_PeopleResult,
  Web_Views_HistoryView_PeopleState,
  Web_Views_HistoryView_Props,
  Web_Views_HistoryView_Returns,
  Web_Views_HistoryView_SearchParams,
  Web_Views_HistoryView_SelectOptions,
  Web_Views_HistoryView_SortDir,
  Web_Views_HistoryView_SortDirState,
  Web_Views_HistoryView_String,
  Web_Views_HistoryView_StringState,
  Web_Views_HistoryView_SubmitHandler,
} from '@/types/web/views/history-view.d.ts';

/**
 * History View - History View.
 *
 * Presents the read-only tamper-evident audit trail under Settings -> History
 * with opaque filters, visible When sort direction, desktop table and mobile
 * card layouts, and pagination.
 *
 * @param {Web_Views_HistoryView_Props} props - Props.
 *
 * @returns {Web_Views_HistoryView_Returns}
 *
 * @since 1.0.0
 */
export function HistoryView(props: Web_Views_HistoryView_Props): Web_Views_HistoryView_Returns {
  const peopleState: Web_Views_HistoryView_PeopleState = useState<Web_Views_HistoryView_PeopleState[0]>([]);
  const historyState: Web_Views_HistoryView_HistoryState = useState<Web_Views_HistoryView_History>(undefined);
  const personIdState: Web_Views_HistoryView_StringState = useState('');
  const actorIdState: Web_Views_HistoryView_StringState = useState('');
  const actionState: Web_Views_HistoryView_StringState = useState('');
  const startDateState: Web_Views_HistoryView_StringState = useState('');
  const endDateState: Web_Views_HistoryView_StringState = useState('');
  const pageSizeState: Web_Views_HistoryView_StringState = useState('25');
  const sortDirState: Web_Views_HistoryView_SortDirState = useState<Web_Views_HistoryView_SortDir>('desc');
  const pageState: Web_Views_HistoryView_PageState = useState(1);
  const loadingState: Web_Views_HistoryView_BoolState = useState(true);
  const errorState: Web_Views_HistoryView_MessageState = useState<string | undefined>(undefined);

  /**
   * History View - History View - Load People.
   *
   * Fetches the roster so the Person and Who dropdowns send opaque numeric
   * person IDs rather than personal names in query strings.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadPeople: Web_Views_HistoryView_LoadPeopleFn = async () => {
    const result: Web_Views_HistoryView_PeopleResult = await apiRequest<Web_Views_HistoryView_PeopleResponse>('/api/v1/people');

    if (result['ok'] === true && result['data'] !== undefined) {
      peopleState[1](result['data']['people']);
    }

    return;
  };

  /**
   * History View - History View - Load History.
   *
   * Queries GET /api/v1/history using only allowed non-personal filter keys,
   * page size, page index, and sort direction.
   *
   * @param {object} [overrides] - Overrides.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadHistory: Web_Views_HistoryView_LoadHistoryFn = async (overrides) => {
    const personId: Web_Views_HistoryView_String = (overrides !== undefined && overrides['personId'] !== undefined) ? overrides['personId'] : personIdState[0];
    const actorId: Web_Views_HistoryView_String = (overrides !== undefined && overrides['actorId'] !== undefined) ? overrides['actorId'] : actorIdState[0];
    const action: Web_Views_HistoryView_String = (overrides !== undefined && overrides['action'] !== undefined) ? overrides['action'] : actionState[0];
    const startDate: Web_Views_HistoryView_String = (overrides !== undefined && overrides['startDate'] !== undefined) ? overrides['startDate'] : startDateState[0];
    const endDate: Web_Views_HistoryView_String = (overrides !== undefined && overrides['endDate'] !== undefined) ? overrides['endDate'] : endDateState[0];
    const pageSize: Web_Views_HistoryView_String = (overrides !== undefined && overrides['pageSize'] !== undefined) ? overrides['pageSize'] : pageSizeState[0];
    const sortDir: Web_Views_HistoryView_SortDir = (overrides !== undefined && overrides['sortDir'] !== undefined) ? overrides['sortDir'] : sortDirState[0];
    const page: Web_Views_HistoryView_Number = (overrides !== undefined && overrides['page'] !== undefined) ? overrides['page'] : pageState[0];
    const params: Web_Views_HistoryView_SearchParams = new URLSearchParams();

    params.set('page', String(page));

    params.set('pageSize', pageSize);

    params.set('sortDir', sortDir);

    if (personId.trim() !== '') {
      params.set('personId', personId.trim());
    }

    if (actorId.trim() !== '') {
      params.set('actorId', actorId.trim());
    }

    if (action.trim() !== '') {
      params.set('action', action.trim());
    }

    if (startDate.trim() !== '') {
      params.set('startDate', startDate.trim());
    }

    if (endDate.trim() !== '') {
      params.set('endDate', endDate.trim());
    }

    loadingState[1](true);

    const result: Web_Views_HistoryView_HistoryResult = await apiRequest<Web_Views_HistoryView_HistoryResponse>(`/api/v1/history?${params.toString()}`);

    loadingState[1](false);

    if (result['ok'] === true && result['data'] !== undefined) {
      historyState[1](result['data']);

      pageState[1](result['data']['page']);

      errorState[1](undefined);

      return;
    }

    errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load History.');

    return;
  };

  useEffect(() => {
    loadPeople().catch(() => undefined);

    loadHistory().catch(() => undefined);

    return;
  }, []);

  /**
   * History View - History View - Handle Filter Submit.
   *
   * Re-runs the read-only History query from page 1 when the user submits date
   * range filters.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleFilterSubmit: Web_Views_HistoryView_SubmitHandler = async (event) => {
    event.preventDefault();

    pageState[1](1);

    await loadHistory({ page: 1 });

    return;
  };

  const history: Web_Views_HistoryView_History = historyState[0];
  const personOptions: Web_Views_HistoryView_SelectOptions = [
    {
      label: 'Everyone',
      value: '',
    },
    ...peopleState[0].map((person) => ({
      label: person['displayName'],
      value: String(person['id']),
    })),
  ];
  const actorOptions: Web_Views_HistoryView_SelectOptions = [
    {
      label: 'Anyone',
      value: '',
    },
    ...peopleState[0].map((person) => ({
      label: person['displayName'],
      value: String(person['id']),
    })),
  ];
  const actionOptions: Web_Views_HistoryView_SelectOptions = [
    {
      label: 'All actions',
      value: '',
    },
    ...((history !== undefined) ? history['availableActions'] : []).map((actionCode) => ({
      label: labelHistoryAction(actionCode),
      value: actionCode,
    })),
  ];
  const pageSizeOptions: Web_Views_HistoryView_SelectOptions = [
    {
      label: '10 per page',
      value: '10',
    },
    {
      label: '25 per page',
      value: '25',
    },
    {
      label: '50 per page',
      value: '50',
    },
    {
      label: '100 per page',
      value: '100',
    },
  ];
  const nextSortDir: Web_Views_HistoryView_SortDir = (sortDirState[0] === 'desc') ? 'asc' : 'desc';
  const sortArrow: Web_Views_HistoryView_String = (sortDirState[0] === 'desc') ? '↓' : '↑';

  return (
    <div className="section-stack">
      {
        (errorState[0] !== undefined) && (
          <div className="banner banner-error" role="alert">{errorState[0]}</div>
        )
      }

      <section className="status-card">
        <div className="list-card-header">
          <div>
            <h2 className="status-card-title">History</h2>
            <p className="status-card-body">Read-only record of punches, time edits, approvals, and settings changes.</p>
          </div>
          <button
            className="button button-small button-secondary mobile-only-inline"
            onClick={() => {
              sortDirState[1](nextSortDir);

              pageState[1](1);

              loadHistory({
                page: 1,
                sortDir: nextSortDir,
              }).catch(() => undefined);

              return;
            }}
            type="button"
          >
            {`When ${sortArrow}`}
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
          <div className="form-grid-3">
            <div className="field">
              <label htmlFor="history-filter-person">Person</label>
              <CustomSelect
                id="history-filter-person"
                label="Person"
                onChange={(nextValue) => {
                  personIdState[1](nextValue);

                  pageState[1](1);

                  loadHistory({
                    page: 1,
                    personId: nextValue,
                  }).catch(() => undefined);

                  return;
                }}
                options={personOptions}
                value={personIdState[0]}
              />
            </div>

            <div className="field">
              <label htmlFor="history-filter-actor">Who</label>
              <CustomSelect
                id="history-filter-actor"
                label="Who"
                onChange={(nextValue) => {
                  actorIdState[1](nextValue);

                  pageState[1](1);

                  loadHistory({
                    actorId: nextValue,
                    page: 1,
                  }).catch(() => undefined);

                  return;
                }}
                options={actorOptions}
                value={actorIdState[0]}
              />
            </div>

            <div className="field">
              <label htmlFor="history-filter-action">Action</label>
              <CustomSelect
                id="history-filter-action"
                label="Action"
                onChange={(nextValue) => {
                  actionState[1](nextValue);

                  pageState[1](1);

                  loadHistory({
                    action: nextValue,
                    page: 1,
                  }).catch(() => undefined);

                  return;
                }}
                options={actionOptions}
                value={actionState[0]}
              />
            </div>
          </div>

          <div className="form-grid-3">
            <div className="field">
              <label htmlFor="history-filter-start">Start date (YYYY-MM-DD)</label>
              <input
                id="history-filter-start"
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
              <label htmlFor="history-filter-end">End date (YYYY-MM-DD)</label>
              <input
                id="history-filter-end"
                onChange={(event) => {
                  endDateState[1](event['target']['value']);

                  return;
                }}
                placeholder="e.g. 2026-12-31"
                type="text"
                value={endDateState[0]}
              />
            </div>

            <div className="field">
              <label htmlFor="history-filter-size">Rows per page</label>
              <CustomSelect
                id="history-filter-size"
                label="Rows per page"
                onChange={(nextValue) => {
                  pageSizeState[1](nextValue);

                  pageState[1](1);

                  loadHistory({
                    page: 1,
                    pageSize: nextValue,
                  }).catch(() => undefined);

                  return;
                }}
                options={pageSizeOptions}
                value={pageSizeState[0]}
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

                actorIdState[1]('');

                actionState[1]('');

                startDateState[1]('');

                endDateState[1]('');

                pageState[1](1);

                loadHistory({
                  action: '',
                  actorId: '',
                  endDate: '',
                  page: 1,
                  personId: '',
                  startDate: '',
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

      <section className="status-card">
        {
          loadingState[0] === true
          && history === undefined
          && (
            <p className="status-card-body">Loading History...</p>
          )
        }

        {
          history !== undefined
          && history['entries'].length === 0
          && (
            <p className="status-card-body">No history entries match these filters.</p>
          )
        }

        {
          history !== undefined
          && history['entries'].length > 0
          && (
            <>
              <div className="desktop-table-wrap">
                <table className="data-table history-table">
                  <thead>
                    <tr>
                      <th>
                        <button
                          className="table-sort-button"
                          onClick={() => {
                            sortDirState[1](nextSortDir);

                            pageState[1](1);

                            loadHistory({
                              page: 1,
                              sortDir: nextSortDir,
                            }).catch(() => undefined);

                            return;
                          }}
                          type="button"
                        >
                          {`When ${sortArrow}`}
                        </button>
                      </th>
                      <th>Who</th>
                      <th>Action</th>
                      <th>Summary</th>
                      <th>Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history['entries'].map((row) => {
                      const reasonLabel: Web_Views_HistoryView_String = labelReasonCode(row['reasonCode']);
                      const diffLine: Web_Views_HistoryView_String = formatHistoryDiff(row['fieldName'], row['oldValue'], row['newValue'], props['timeZone']);
                      let reasonCell: Web_Views_HistoryView_String = reasonLabel;

                      if (row['reasonNote'] !== null && row['reasonNote'] !== '') {
                        reasonCell = (reasonLabel !== '') ? `${reasonLabel}: ${row['reasonNote']}` : row['reasonNote'];
                      }

                      return (
                        <tr key={row['id']}>
                          <td>{formatDateTimeInZone(row['occurredAt'], props['timeZone'])}</td>
                          <td>{formatHistoryActorLabel(row['actorLabel'])}</td>
                          <td>{labelHistoryAction(row['action'])}</td>
                          <td>
                            <div>{formatHistorySummary(row['summary'])}</div>
                            {
                              (diffLine !== '') && (
                                <div className="list-card-meta">
                                  {diffLine}
                                </div>
                              )
                            }
                          </td>
                          <td>
                            {(reasonCell === '') ? (
                              <span className="history-empty-cell">—</span>
                            ) : reasonCell}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mobile-card-list">
                {history['entries'].map((row) => {
                  const reasonLabel: Web_Views_HistoryView_String = labelReasonCode(row['reasonCode']);
                  const diffLine: Web_Views_HistoryView_String = formatHistoryDiff(row['fieldName'], row['oldValue'], row['newValue'], props['timeZone']);
                  let reasonCell: Web_Views_HistoryView_String = reasonLabel;

                  if (row['reasonNote'] !== null && row['reasonNote'] !== '') {
                    reasonCell = (reasonLabel !== '') ? `${reasonLabel}: ${row['reasonNote']}` : row['reasonNote'];
                  }

                  return (
                    <article className="list-card" key={row['id']}>
                      <strong className="list-card-title">{formatHistorySummary(row['summary'])}</strong>
                      <p className="list-card-meta">
                        {`${formatDateTimeInZone(row['occurredAt'], props['timeZone'])} · ${formatHistoryActorLabel(row['actorLabel'])}`}
                      </p>
                      <p className="list-card-meta">{`Action: ${labelHistoryAction(row['action'])}`}</p>
                      {
                        (diffLine !== '') && (
                          <p className="list-card-meta">
                            {diffLine}
                          </p>
                        )
                      }
                      {
                        (reasonCell !== '') && (
                          <p className="list-card-meta">{`Reason: ${reasonCell}`}</p>
                        )
                      }
                    </article>
                  );
                })}
              </div>

              <div className="pagination-bar">
                <span className="list-card-meta">
                  {`Page ${String(history['page'])} of ${String(history['totalPages'])} (${String(history['totalCount'])} total)`}
                </span>

                <div className="button-row pagination-buttons">
                  <button
                    className="button button-small button-secondary"
                    disabled={history['page'] <= 1}
                    onClick={() => {
                      const targetPage: Web_Views_HistoryView_Number = Math.max(1, history['page'] - 1);

                      pageState[1](targetPage);

                      loadHistory({ page: targetPage }).catch(() => undefined);

                      return;
                    }}
                    type="button"
                  >
                    Previous
                  </button>

                  <button
                    className="button button-small button-secondary"
                    disabled={history['page'] >= history['totalPages']}
                    onClick={() => {
                      const targetPage: Web_Views_HistoryView_Number = Math.min(history['totalPages'], history['page'] + 1);

                      pageState[1](targetPage);

                      loadHistory({ page: targetPage }).catch(() => undefined);

                      return;
                    }}
                    type="button"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )
        }
      </section>
    </div>
  );
}
