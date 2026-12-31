import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  CustomSelect,
  FieldError,
} from '../components/form-controls.js';
import { MarkdownView } from '../components/markdown-view.js';
import {
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
} from '../lib/api.js';
import { showToast } from '../toast.ts';
import { NoticeAcknowledgmentModal } from '@/web/components/notice-acknowledgment-modal.tsx';
import { NoticeDisclaimerModal } from '@/web/components/notice-disclaimer-modal.tsx';
import {
  acknowledgeNoticeDisclaimer,
  hasAcknowledgedNoticeDisclaimer,
} from '@/web/lib/notice-disclaimer.ts';
import {
  insertTemplateVariableToken,
  resolveNoticeTemplateVariables,
} from '@/web/lib/notice-preview.ts';

import type { Web_Lib_NoticePreview_InsertTemplateVariableToken_Returns } from '@/types/web/lib/notice-preview.d.ts';
import type {
  Web_Views_NoticeView_AdminResponse,
  Web_Views_NoticeView_AdminResult,
  Web_Views_NoticeView_Bool,
  Web_Views_NoticeView_BoolState,
  Web_Views_NoticeView_DataState,
  Web_Views_NoticeView_DisabledReason,
  Web_Views_NoticeView_FieldErrorState,
  Web_Views_NoticeView_FieldMap,
  Web_Views_NoticeView_GenericResult,
  Web_Views_NoticeView_InsertVariableHandler,
  Web_Views_NoticeView_MatchedVersion,
  Web_Views_NoticeView_MessageState,
  Web_Views_NoticeView_NoticeView_Props,
  Web_Views_NoticeView_NoticeView_Returns,
  Web_Views_NoticeView_NullableNumber,
  Web_Views_NoticeView_ResolvedVariables,
  Web_Views_NoticeView_SelectedAckState,
  Web_Views_NoticeView_SelectOptions,
  Web_Views_NoticeView_StringState,
  Web_Views_NoticeView_SubmitHandler,
  Web_Views_NoticeView_TextareaNode,
  Web_Views_NoticeView_TextareaRef,
  Web_Views_NoticeView_VoidAsync,
} from '@/types/web/views/notice-view.d.ts';

/**
 * Notice View - Backup Options.
 *
 * The two backup disclosure choices required before publishing a staff notice,
 * matching Policy Lawyer's option A and option B wording.
 *
 * @since 1.0.0
 */
const backupOptions: Web_Views_NoticeView_SelectOptions = [
  {
    label: 'Option A: Photos and locations excluded from long-term backups (recommended)',
    value: 'A',
  },
  {
    label: 'Option B: Encrypted rolling backups overwrite after N days',
    value: 'B',
  },
];

/**
 * Notice View - Notice View.
 *
 * Presents the one-time legal disclaimer modal over the Staff notice page
 * until acknowledged, alongside notice details, side-by-side template editor
 * and live variables sidebar, preview, and employee acknowledgments.
 *
 * @param {Web_Views_NoticeView_NoticeView_Props} props - Props.
 *
 * @returns {Web_Views_NoticeView_NoticeView_Returns}
 *
 * @since 1.0.0
 */
export function NoticeView(props: Web_Views_NoticeView_NoticeView_Props): Web_Views_NoticeView_NoticeView_Returns {
  const isAdmin: Web_Views_NoticeView_Bool = props['currentRole'] === 'admin';
  const dataState: Web_Views_NoticeView_DataState = useState<Web_Views_NoticeView_DataState[0]>(undefined);
  const loadingState: Web_Views_NoticeView_BoolState = useState(true);
  const errorState: Web_Views_NoticeView_MessageState = useState<string | undefined>(undefined);
  const successState: Web_Views_NoticeView_MessageState = useState<string | undefined>(undefined);
  const busyState: Web_Views_NoticeView_BoolState = useState(false);
  const acknowledgedWarningState: Web_Views_NoticeView_MessageState = useState<string | undefined>(undefined);
  const selectedAckState: Web_Views_NoticeView_SelectedAckState = useState<Web_Views_NoticeView_SelectedAckState[0]>(undefined);

  const privacyContactState: Web_Views_NoticeView_StringState = useState('');
  const timesheetContactState: Web_Views_NoticeView_StringState = useState('');
  const fallbackDeviceState: Web_Views_NoticeView_StringState = useState('');
  const backupOptionState: Web_Views_NoticeView_StringState = useState('');
  const rollingDaysState: Web_Views_NoticeView_StringState = useState('');
  const networkProviderState: Web_Views_NoticeView_StringState = useState('');
  const templateState: Web_Views_NoticeView_StringState = useState('');
  const fieldErrorsState: Web_Views_NoticeView_FieldErrorState = useState({});
  const templateTextareaRef: Web_Views_NoticeView_TextareaRef = useRef<HTMLTextAreaElement | null>(null);

  /**
   * Notice View - Notice View - Load Notice.
   *
   * Loads the current staff notice settings, rendered preview, and employee
   * acknowledgment rows from the server.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadNotice: Web_Views_NoticeView_VoidAsync = async () => {
    loadingState[1](true);

    const result: Web_Views_NoticeView_AdminResult = await apiRequest<Web_Views_NoticeView_AdminResponse>('/api/v1/notice/admin');

    loadingState[1](false);

    if (result['ok'] === true && result['data'] !== undefined) {
      if (hasAcknowledgedNoticeDisclaimer(result['data']['instanceId']) === true) {
        acknowledgedWarningState[1](result['data']['instanceId']);
      }

      dataState[1](result['data']);

      privacyContactState[1](result['data']['settings']['privacy_contact'] ?? '');

      timesheetContactState[1](
        result['data']['settings']['timesheet_contact']
        ?? result['data']['settings']['privacy_contact']
        ?? '',
      );

      fallbackDeviceState[1](result['data']['settings']['notice_fallback_device_info'] ?? '');

      backupOptionState[1](result['data']['settings']['notice_backup_option'] ?? '');

      rollingDaysState[1]((result['data']['settings']['notice_backup_rolling_days'] === null) ? '' : String(result['data']['settings']['notice_backup_rolling_days']));

      networkProviderState[1](result['data']['settings']['notice_network_provider'] ?? '');

      templateState[1](result['data']['templateMarkdown']);

      return;
    }

    errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load staff notice settings.');

    return;
  };

  useEffect(() => {
    loadNotice().catch(() => undefined);

    return;
  }, []);

  /**
   * Notice View - Notice View - Handle Save Fields.
   *
   * Validates required notice placeholders and backup options inline and saves
   * them via PATCH /api/v1/settings.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSaveFields: Web_Views_NoticeView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_NoticeView_FieldMap = {};

    if (privacyContactState[0].trim() === '') {
      Reflect.set(nextErrors, 'privacy_contact', 'Fill in this field.');
    }

    if (timesheetContactState[0].trim() === '') {
      Reflect.set(nextErrors, 'timesheet_contact', 'Fill in this field.');
    }

    if (backupOptionState[0] !== 'A' && backupOptionState[0] !== 'B') {
      Reflect.set(nextErrors, 'notice_backup_option', 'Choose one.');
    }

    const rollingDays: Web_Views_NoticeView_NullableNumber = (backupOptionState[0] === 'B' && rollingDaysState[0].trim() !== '') ? Number(rollingDaysState[0]) : null;

    if (
      backupOptionState[0] === 'B'
      && (
        rollingDays === null
        || Number.isInteger(rollingDays) === false
        || rollingDays < 1
        || rollingDays > 365
      )
    ) {
      Reflect.set(nextErrors, 'notice_backup_rolling_days', 'Enter a whole number from 1 to 365.');
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    fieldErrorsState[1]({});

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_NoticeView_GenericResult = await apiRequest('/api/v1/settings', {
      body: {
        notice_backup_option: backupOptionState[0],
        notice_backup_rolling_days: rollingDays,
        notice_fallback_device_info: (fallbackDeviceState[0].trim() === '') ? null : fallbackDeviceState[0].trim(),
        notice_network_provider: (networkProviderState[0].trim() === '') ? null : networkProviderState[0].trim(),
        notice_template_markdown: (templateState[0].trim() === '') ? null : templateState[0].trim(),
        privacy_contact: privacyContactState[0].trim(),
        timesheet_contact: timesheetContactState[0].trim(),
      },
      method: 'PATCH',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save staff notice fields.');

      fieldErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    await loadNotice();

    await props.onSessionRefresh();

    successState[1]('Notice fields saved.');

    return;
  };

  /**
   * Notice View - Notice View - Handle Insert Variable.
   *
   * Inserts a clicked template variable token at the active cursor position in
   * the Markdown textarea and displays a confirmation toast.
   *
   * @param {string} token - Token.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const handleInsertVariable: Web_Views_NoticeView_InsertVariableHandler = (token) => {
    const textarea: Web_Views_NoticeView_TextareaNode = templateTextareaRef['current'];
    const inserted: Web_Lib_NoticePreview_InsertTemplateVariableToken_Returns = insertTemplateVariableToken(
      templateState[0],
      token,
      (textarea !== null) ? textarea['selectionStart'] : null,
      (textarea !== null) ? textarea['selectionEnd'] : null,
    );

    templateState[1](inserted['nextValue']);

    if (textarea !== null) {
      window.requestAnimationFrame(() => {
        textarea.focus();

        textarea.setSelectionRange(inserted['nextCursor'], inserted['nextCursor']);

        return;
      });
    }

    showToast(`Inserted ${token}.`, true);

    return;
  };

  /**
   * Notice View - Notice View - Handle Publish.
   *
   * Publishes a new immutable staff notice version from the saved settings and
   * current template body.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handlePublish: Web_Views_NoticeView_VoidAsync = async () => {
    busyState[1](true);

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_NoticeView_GenericResult = await apiRequest('/api/v1/notice/publish', {
      body: { templateMarkdown: templateState[0].trim() },
      method: 'POST',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not publish the staff notice.');

      return;
    }

    await loadNotice();

    await props.onSessionRefresh();

    successState[1]('Staff notice published.');

    return;
  };

  const resolvedVariables: Web_Views_NoticeView_ResolvedVariables = useMemo(() => {
    if (dataState[0] === undefined) {
      return [];
    }

    return resolveNoticeTemplateVariables({
      awayClockInEnabled: dataState[0]['settings']['away_clock_in_enabled'],
      backupOption: backupOptionState[0],
      backupRollingDays: rollingDaysState[0],
      companyName: dataState[0]['settings']['company_name'] ?? '',
      fallbackDeviceInfo: fallbackDeviceState[0],
      locationRetentionDays: dataState[0]['settings']['location_retention_days'],
      networkProvider: networkProviderState[0],
      photoRetentionDays: dataState[0]['settings']['photo_retention_days'],
      privacyContact: privacyContactState[0],
      recordsRetentionYears: dataState[0]['settings']['records_retention_years'],
      refusedLogRetentionDays: dataState[0]['settings']['refused_log_retention_days'],
      requireLocation: dataState[0]['settings']['require_location'],
      requirePhoto: dataState[0]['settings']['require_photo'],
      reviewExtraDays: dataState[0]['settings']['review_extra_days'],
      timesheetContact: timesheetContactState[0],
      timeZone: dataState[0]['settings']['time_zone'] ?? '',
      viewLogRetentionDays: dataState[0]['settings']['view_log_retention_days'],
    });
  }, [
    backupOptionState[0],
    dataState[0],
    fallbackDeviceState[0],
    networkProviderState[0],
    privacyContactState[0],
    rollingDaysState[0],
    timesheetContactState[0],
  ]);

  const disabledPublishReason: Web_Views_NoticeView_DisabledReason = (
    dataState[0] !== undefined
    && dataState[0]['preview']['canPublish'] === false
  ) ? `Fill in ${dataState[0]['preview']['missingFields'].join(', ')} first.` : undefined;

  const showDisclaimerModal: Web_Views_NoticeView_Bool = (
    dataState[0] !== undefined
    && acknowledgedWarningState[0] !== dataState[0]['instanceId']
  );

  const selectedAckVersionId: Web_Views_NoticeView_DisabledReason = (
    selectedAckState[0] !== undefined
    && selectedAckState[0]['acknowledgedVersion'] !== null
  ) ? selectedAckState[0]['acknowledgedVersion'] : undefined;

  const selectedAckVersion: Web_Views_NoticeView_MatchedVersion = (
    dataState[0] !== undefined
    && selectedAckVersionId !== undefined
  ) ? dataState[0]['versions'].find((item) => item['version'] === selectedAckVersionId) : undefined;

  return (
    <div className="section-stack">
      <NoticeDisclaimerModal
        confirmLabel="Acknowledge and continue"
        message={(dataState[0] !== undefined) ? dataState[0]['adminBanner'] : ''}
        onConfirm={() => {
          if (dataState[0] !== undefined) {
            acknowledgeNoticeDisclaimer(dataState[0]['instanceId']);

            acknowledgedWarningState[1](dataState[0]['instanceId']);
          }

          return;
        }}
        open={showDisclaimerModal}
        title="Not legal advice"
      />
      <NoticeAcknowledgmentModal
        acknowledgedAt={(selectedAckState[0] !== undefined) ? selectedAckState[0]['acknowledgedAt'] : null}
        bodyMarkdown={(selectedAckVersion !== undefined) ? selectedAckVersion['bodyMarkdown'] : undefined}
        displayName={(selectedAckState[0] !== undefined) ? selectedAckState[0]['displayName'] : ''}
        onClose={() => {
          selectedAckState[1](undefined);

          return;
        }}
        open={selectedAckState[0] !== undefined && selectedAckState[0]['acknowledgedVersion'] !== null}
        timeZone={(dataState[0] !== undefined) ? dataState[0]['settings']['time_zone'] : null}
        version={(selectedAckState[0] !== undefined && selectedAckState[0]['acknowledgedVersion'] !== null) ? selectedAckState[0]['acknowledgedVersion'] : ''}
      />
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
        (
          loadingState[0] === true
          || dataState[0] === undefined
        )
        && (
          <section className="status-card">
            <p className="status-card-body">Loading staff notice...</p>
          </section>
        )
      }

      {
        (dataState[0] !== undefined) && (
          <>
            {
              (isAdmin === true) && (
                <section className="status-card">
                  <h3 className="status-card-title">Staff notice details</h3>
                  <form
                    className="form-stack"
                    noValidate
                    onSubmit={(event) => {
                      handleSaveFields(event).catch(() => undefined);

                      return;
                    }}
                  >
                    <div className="form-grid-2">
                      <div className="field">
                        <label htmlFor="notice-privacy-contact">Privacy contact</label>
                        <input
                          aria-describedby={(fieldErrorsState[0]['privacy_contact'] !== undefined) ? 'notice-privacy-contact-err' : undefined}
                          aria-invalid={(fieldErrorsState[0]['privacy_contact'] !== undefined) ? 'true' : undefined}
                          id="notice-privacy-contact"
                          onChange={(event) => {
                            privacyContactState[1](event['target']['value']);

                            fieldErrorsState[1]((prev) => clearFieldError(prev, 'privacy_contact'));

                            return;
                          }}
                          placeholder="privacy@example.com"
                          type="text"
                          value={privacyContactState[0]}
                        />
                        <small className="field-hint">Contact for privacy, data, retention, and accommodation questions.</small>
                        <FieldError id="notice-privacy-contact-err" message={fieldErrorsState[0]['privacy_contact']} />
                      </div>

                      <div className="field">
                        <label htmlFor="notice-timesheet-contact">Timesheet contact</label>
                        <input
                          aria-describedby={(fieldErrorsState[0]['timesheet_contact'] !== undefined) ? 'notice-timesheet-contact-err' : undefined}
                          aria-invalid={(fieldErrorsState[0]['timesheet_contact'] !== undefined) ? 'true' : undefined}
                          id="notice-timesheet-contact"
                          onChange={(event) => {
                            timesheetContactState[1](event['target']['value']);

                            fieldErrorsState[1]((prev) => clearFieldError(prev, 'timesheet_contact'));

                            return;
                          }}
                          placeholder="payroll@example.com"
                          type="text"
                          value={timesheetContactState[0]}
                        />
                        <small className="field-hint">Contact for missed punches, time corrections, and pay-period questions.</small>
                        <FieldError id="notice-timesheet-contact-err" message={fieldErrorsState[0]['timesheet_contact']} />
                      </div>
                    </div>

                    <div className="form-grid-2">
                      <div className="field">
                        <label htmlFor="notice-fallback-device">Alternative check-in option (optional)</label>
                        <input
                          aria-describedby={(fieldErrorsState[0]['notice_fallback_device_info'] !== undefined) ? 'notice-fallback-device-err' : undefined}
                          aria-invalid={(fieldErrorsState[0]['notice_fallback_device_info'] !== undefined) ? 'true' : undefined}
                          id="notice-fallback-device"
                          onChange={(event) => {
                            fallbackDeviceState[1](event['target']['value']);

                            fieldErrorsState[1]((prev) => clearFieldError(prev, 'notice_fallback_device_info'));

                            return;
                          }}
                          placeholder="Use the front-desk tablet or ask your manager."
                          type="text"
                          value={fallbackDeviceState[0]}
                        />
                        <small className="field-hint">Leave blank if staff use their own phone, or describe an alternative like a front-desk tablet.</small>
                        <FieldError id="notice-fallback-device-err" message={fieldErrorsState[0]['notice_fallback_device_info']} />
                      </div>

                      <div className="field">
                        <label htmlFor="notice-network-provider">Proxy or tunnel service (optional)</label>
                        <input
                          id="notice-network-provider"
                          onChange={(event) => {
                            networkProviderState[1](event['target']['value']);

                            return;
                          }}
                          placeholder="Cloudflare"
                          type="text"
                          value={networkProviderState[0]}
                        />
                        <small className="field-hint">Leave blank if staff connect directly to this server, or name a service like Cloudflare if traffic passes through one.</small>
                      </div>
                    </div>

                    <div className="field notice-backup-field">
                      <label htmlFor="notice-backup-option">Backup note</label>
                      <CustomSelect
                        describedBy={(fieldErrorsState[0]['notice_backup_option'] !== undefined) ? 'notice-backup-option-err' : undefined}
                        id="notice-backup-option"
                        invalid={fieldErrorsState[0]['notice_backup_option'] !== undefined}
                        label="Backup note"
                        onChange={(nextValue) => {
                          backupOptionState[1](nextValue);

                          fieldErrorsState[1]((prev) => clearFieldError(prev, 'notice_backup_option'));

                          return;
                        }}
                        options={backupOptions}
                        value={backupOptionState[0]}
                      />
                      <small className="field-hint">Choose whether backups exclude punch photos and locations or overwrite them on a schedule.</small>
                      <FieldError id="notice-backup-option-err" message={fieldErrorsState[0]['notice_backup_option']} />
                    </div>

                    {
                      (backupOptionState[0] === 'B') && (
                        <div className="form-grid-2">
                          <div className="field">
                            <label htmlFor="notice-rolling-days">Rolling backup overwrite days</label>
                            <input
                              aria-describedby={(fieldErrorsState[0]['notice_backup_rolling_days'] !== undefined) ? 'notice-rolling-days-err' : undefined}
                              aria-invalid={(fieldErrorsState[0]['notice_backup_rolling_days'] !== undefined) ? 'true' : undefined}
                              id="notice-rolling-days"
                              onChange={(event) => {
                                rollingDaysState[1](event['target']['value']);

                                fieldErrorsState[1]((prev) => clearFieldError(prev, 'notice_backup_rolling_days'));

                                return;
                              }}
                              placeholder="30"
                              type="text"
                              value={rollingDaysState[0]}
                            />
                            <FieldError id="notice-rolling-days-err" message={fieldErrorsState[0]['notice_backup_rolling_days']} />
                          </div>
                        </div>
                      )
                    }

                    <div className="notice-template-editor-grid">
                      <div className="field notice-template-editor-pane">
                        <label htmlFor="notice-template">Notice template (Markdown)</label>
                        <textarea
                          className="monospace notice-template-textarea"
                          id="notice-template"
                          onChange={(event) => {
                            templateState[1](event['target']['value']);

                            return;
                          }}
                          ref={templateTextareaRef}
                          rows={18}
                          value={templateState[0]}
                        />
                      </div>

                      <aside aria-label="Template variables" className="notice-template-variables-sidebar">
                        <div className="notice-template-variables-header">
                          <span className="notice-template-variables-title">Template variables</span>
                          <small className="field-hint">Click to insert into template</small>
                        </div>
                        <ul className="notice-template-variables-list">
                          {resolvedVariables.map((item) => (
                            <li key={item['token']}>
                              <button
                                className="notice-template-variable-item"
                                onClick={() => {
                                  handleInsertVariable(item['token']);

                                  return;
                                }}
                                title={`Insert ${item['token']}`}
                                type="button"
                              >
                                <code className="notice-template-variable-token">{item['token']}</code>
                                <span
                                  className={(item['value'] === '') ? 'notice-template-variable-value notice-template-variable-empty' : 'notice-template-variable-value'}
                                >
                                  {(item['value'] === '') ? '(empty)' : item['value']}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </aside>
                    </div>

                    <div className="button-row">
                      <button className="button button-primary" disabled={busyState[0]} type="submit">
                        Save details
                      </button>

                      <button
                        className="button button-secondary"
                        onClick={() => {
                          if (dataState[0] !== undefined) {
                            templateState[1](dataState[0]['defaultTemplateMarkdown']);
                          }

                          return;
                        }}
                        type="button"
                      >
                        Reset template
                      </button>
                    </div>
                  </form>
                </section>
              )
            }

            <section className="status-card">
              <div className="list-card-header">
                <div>
                  <h3 className="status-card-title">Preview</h3>
                  <p className="status-card-meta">
                    {(dataState[0]['latestVersion'] !== null) ? (
                      <>
                        {'Published version: '}
                        <code className="monospace" title={dataState[0]['latestVersion']['version']}>
                          {dataState[0]['latestVersion']['version'].slice(0, 8)}
                        </code>
                      </>
                    ) : 'Not published yet'}
                  </p>
                </div>

                {
                  (isAdmin === true) && (
                    <button
                      className="button button-primary"
                      disabled={busyState[0] === true || dataState[0]['preview']['canPublish'] === false}
                      onClick={() => {
                        handlePublish().catch(() => undefined);

                        return;
                      }}
                      title={disabledPublishReason}
                      type="button"
                    >
                      Publish notice
                    </button>
                  )
                }
              </div>

              {
                (dataState[0]['preview']['missingFields'].length > 0) && (
                  <div className="banner banner-error" role="alert">
                    {`Complete before publishing: ${dataState[0]['preview']['missingFields'].join(', ')}.`}
                  </div>
                )
              }

              <div className="notice-preview-box">
                <MarkdownView markdown={dataState[0]['preview']['bodyMarkdown']} />
              </div>
            </section>

            <section className="status-card">
              <h3 className="status-card-title">Employee acknowledgments</h3>
              <div className="card-list">
                {dataState[0]['acknowledgments'].map((row) => (
                  <article className="list-card" key={row['personId']}>
                    <div className="notice-ack-row">
                      <div className="notice-ack-row-info">
                        <strong className="list-card-title">{row['displayName']}</strong>
                        <p className="list-card-meta">
                          {(row['acknowledgedVersion'] !== null) ? (
                            <>
                              {'Acknowledged version '}
                              <code className="monospace" title={row['acknowledgedVersion']}>
                                {row['acknowledgedVersion'].slice(0, 8)}
                              </code>
                            </>
                          ) : 'Not acknowledged yet'}
                        </p>
                      </div>
                      <div className="notice-ack-row-actions">
                        <span className={(row['current'] === true) ? 'checklist-badge checklist-badge-done' : 'checklist-badge'}>
                          {(row['current'] === true) ? 'Current' : 'Pending'}
                        </span>
                        {
                          row['acknowledgedVersion'] !== null
                          && (
                            <button
                              className="button button-small button-secondary"
                              onClick={() => {
                                selectedAckState[1](row);

                                return;
                              }}
                              type="button"
                            >
                              View notice
                            </button>
                          )
                        }
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )
      }
    </div>
  );
}
