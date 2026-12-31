import {
  useEffect,
  useState,
} from 'react';

import { FieldError } from '../components/form-controls.js';
import {
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
} from '../lib/api.js';
import {
  formatBackupRunSummary,
  formatByteSize,
  formatCleanupRunSummary,
  formatSystemTimestamp,
} from '../lib/system-formatters.js';
import { showToast } from '../toast.ts';

import type {
  Web_Views_SystemView_ActionFn,
  Web_Views_SystemView_Bool,
  Web_Views_SystemView_BoolState,
  Web_Views_SystemView_Data,
  Web_Views_SystemView_DataState,
  Web_Views_SystemView_FieldErrorState,
  Web_Views_SystemView_FieldMap,
  Web_Views_SystemView_GenericResult,
  Web_Views_SystemView_IntegrityRun,
  Web_Views_SystemView_Issues,
  Web_Views_SystemView_LinkHostname,
  Web_Views_SystemView_LinkUrl,
  Web_Views_SystemView_LoadFn,
  Web_Views_SystemView_Number,
  Web_Views_SystemView_OptionalStringState,
  Web_Views_SystemView_Props,
  Web_Views_SystemView_PublicUrlState,
  Web_Views_SystemView_Result,
  Web_Views_SystemView_Returns,
  Web_Views_SystemView_SetPublicUrl,
  Web_Views_SystemView_String,
  Web_Views_SystemView_StringState,
  Web_Views_SystemView_SubmitHandler,
  Web_Views_SystemView_SystemResult,
} from '@/types/web/views/system-view.d.ts';

/**
 * System View - System View.
 *
 * Renders Settings -> System (Admin only) as a balanced 2x2 grid covering
 * Access & sessions, Server & environment, Backups, and Database & cleanup.
 *
 * @param {Web_Views_SystemView_Props} props - Props.
 *
 * @returns {Web_Views_SystemView_Returns}
 *
 * @since 1.0.0
 */
export function SystemView(props: Web_Views_SystemView_Props): Web_Views_SystemView_Returns {
  const dataState: Web_Views_SystemView_DataState = useState<Web_Views_SystemView_DataState[0]>(undefined);
  const loadingState: Web_Views_SystemView_BoolState = useState(true);
  const busyJobState: Web_Views_SystemView_OptionalStringState = useState<string | undefined>(undefined);
  const errorState: Web_Views_SystemView_OptionalStringState = useState<string | undefined>(undefined);
  const phoneDaysState: Web_Views_SystemView_StringState = useState('180');
  const idleMinutesState: Web_Views_SystemView_StringState = useState('720');
  const settingsSavingState: Web_Views_SystemView_BoolState = useState(false);
  const fieldErrorsState: Web_Views_SystemView_FieldErrorState = useState<Web_Views_SystemView_FieldErrorState[0]>({});
  const publicUrlState: Web_Views_SystemView_PublicUrlState = useState('');
  const publicUrl: Web_Views_SystemView_String = publicUrlState[0];
  const setPublicUrl: Web_Views_SystemView_SetPublicUrl = publicUrlState[1];
  const publicUrlErrorState: Web_Views_SystemView_PublicUrlState = useState('');
  const publicUrlError: Web_Views_SystemView_String = publicUrlErrorState[0];
  const setPublicUrlError: Web_Views_SystemView_SetPublicUrl = publicUrlErrorState[1];

  /**
   * System View - System View - Load System.
   *
   * Fetches Admin system status, backup history, cleanup runs, and session
   * duration limits from the server.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadSystem: Web_Views_SystemView_LoadFn = async () => {
    loadingState[1](true);

    const res: Web_Views_SystemView_SystemResult = await apiRequest('/api/v1/system');

    loadingState[1](false);

    if (res['ok'] === false || res['data'] === undefined) {
      errorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Could not load system status.');

      return;
    }

    dataState[1](res['data']);

    setPublicUrl(res['data']['publicBaseUrl'] ?? '');

    phoneDaysState[1](String(res['data']['securitySettings']['phone_session_days']));

    idleMinutesState[1](String(res['data']['securitySettings']['staff_idle_timeout_minutes']));

    errorState[1](undefined);

    return;
  };

  useEffect(() => {
    loadSystem().catch(() => undefined);

    return;
  }, []);

  /**
   * System View - System View - Run Backup Now.
   *
   * Triggers an immediate VACUUM INTO backup of records.sqlite and reloads
   * system status and session alerts.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const runBackupNow: Web_Views_SystemView_ActionFn = async () => {
    busyJobState[1]('backup');

    errorState[1](undefined);

    const res: Web_Views_SystemView_GenericResult = await apiRequest('/api/v1/system/backup', {
      body: {},
      method: 'POST',
    });

    busyJobState[1](undefined);

    if (res['ok'] === false) {
      errorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Backup failed.');

      return;
    }

    showToast('Database backup completed.', true);

    await loadSystem();

    await props.onSessionRefresh();

    return;
  };

  /**
   * System View - System View - Run Cleanup Now.
   *
   * Triggers an immediate retention cleanup run and reloads system status
   * and session alerts.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const runCleanupNow: Web_Views_SystemView_ActionFn = async () => {
    busyJobState[1]('cleanup');

    errorState[1](undefined);

    const res: Web_Views_SystemView_GenericResult = await apiRequest('/api/v1/system/cleanup', {
      body: {},
      method: 'POST',
    });

    busyJobState[1](undefined);

    if (res['ok'] === false) {
      errorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Cleanup failed.');

      return;
    }

    showToast('Evidence cleanup completed.', true);

    await loadSystem();

    await props.onSessionRefresh();

    return;
  };

  /**
   * System View - System View - Run Integrity Check Now.
   *
   * Triggers a database integrity check on both databases and reloads system
   * status and session alerts.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const runIntegrityCheckNow: Web_Views_SystemView_ActionFn = async () => {
    busyJobState[1]('integrity');

    errorState[1](undefined);

    const res: Web_Views_SystemView_GenericResult = await apiRequest('/api/v1/system/integrity-check', {
      body: {},
      method: 'POST',
    });

    busyJobState[1](undefined);

    if (res['ok'] === false) {
      errorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Database check failed.');

      return;
    }

    showToast('Database check completed.', true);

    await loadSystem();

    await props.onSessionRefresh();

    return;
  };

  /**
   * System View - System View - Handle Settings Submit.
   *
   * Validates session bounds and saves Public URL together with phone and
   * staff session lengths via a single settings PATCH.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const handleSettingsSubmit: Web_Views_SystemView_SubmitHandler = (event) => {
    event.preventDefault();

    const errors: Web_Views_SystemView_FieldMap = {};
    const phoneDays: Web_Views_SystemView_Number = Number(phoneDaysState[0].trim());
    const idleMinutes: Web_Views_SystemView_Number = Number(idleMinutesState[0].trim());

    if (
      Number.isInteger(phoneDays) === false
      || phoneDays < 1
      || phoneDays > 180
    ) {
      Reflect.set(errors, 'phone_session_days', 'Enter a whole number from 1 to 180.');
    }

    if (
      Number.isInteger(idleMinutes) === false
      || idleMinutes < 15
      || idleMinutes > 720
    ) {
      Reflect.set(errors, 'staff_idle_timeout_minutes', 'Enter a whole number from 15 to 720.');
    }

    if (Object.keys(errors).length > 0) {
      fieldErrorsState[1](errors);

      return;
    }

    fieldErrorsState[1]({});

    setPublicUrlError('');

    errorState[1](undefined);

    settingsSavingState[1](true);

    apiRequest('/api/v1/settings', {
      body: {
        phone_session_days: phoneDays,
        public_base_url: publicUrl.trim() || null,
        staff_idle_timeout_minutes: idleMinutes,
      },
      method: 'PATCH',
    })
      .then(async (res: Web_Views_SystemView_Result) => {
        settingsSavingState[1](false);

        if (res['ok'] === false) {
          const issues: Web_Views_SystemView_Issues = issuesToFieldMap(((res['error'] === undefined) ? undefined : res['error']['issues']) ?? []);

          if (issues['public_base_url'] !== undefined) {
            setPublicUrlError(issues['public_base_url']);
          }

          if (
            issues['phone_session_days'] !== undefined
            || issues['staff_idle_timeout_minutes'] !== undefined
          ) {
            fieldErrorsState[1](issues);
          }

          if (
            issues['public_base_url'] === undefined
            && issues['phone_session_days'] === undefined
            && issues['staff_idle_timeout_minutes'] === undefined
          ) {
            errorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Could not save system settings.');
          }

          return;
        }

        await loadSystem();

        await props.onSessionRefresh();

        showToast('System settings saved.', true);

        return;
      })
      .catch(() => {
        settingsSavingState[1](false);

        return;
      });

    return;
  };

  if (loadingState[0] === true && dataState[0] === undefined) {
    return (
      <section className="status-card">
        <p className="status-card-body">Loading system status…</p>
      </section>
    );
  }

  const data: Web_Views_SystemView_Data = dataState[0];

  if (data === undefined) {
    return (
      <section className="status-card status-card-error" role="alert">
        <h2 className="status-card-title">System status unavailable</h2>
        <p className="status-card-body">{errorState[0] ?? 'Could not load system status.'}</p>
      </section>
    );
  }

  const integrityRun: Web_Views_SystemView_IntegrityRun = data['runs']['integrityCheck'];
  const integrityFailed: Web_Views_SystemView_Bool = integrityRun !== null && integrityRun['status'] === 'failed';
  const linkOrigin: Web_Views_SystemView_String = publicUrl.trim()
    || data['publicBaseUrlEnvironment']
    || window['location']['origin'];
  const linkUrl: Web_Views_SystemView_LinkUrl = URL.parse(linkOrigin);
  const linkHostname: Web_Views_SystemView_LinkHostname = (linkUrl === null) ? undefined : linkUrl.hostname;
  const passkeyWarning: Web_Views_SystemView_Bool = linkHostname !== undefined && data['passkeyHostnames'].some((host) => host !== linkHostname);
  const legalHoldCount: Web_Views_SystemView_Number = data['activeLegalHolds'].length;
  const legalHoldUnit: Web_Views_SystemView_String = (legalHoldCount === 1) ? 'copy' : 'copies';
  const legalHoldText: Web_Views_SystemView_String = (legalHoldCount === 0) ? '0' : `${String(legalHoldCount)} (${String(legalHoldCount)} ${legalHoldUnit} in /data/held)`;
  let integrityBadgeClass: Web_Views_SystemView_String = 'checklist-badge';
  let integrityBadgeLabel: Web_Views_SystemView_String = 'Not run';
  let integrityDetailText: Web_Views_SystemView_String = 'Weekly on Sundays at 3:30 AM';

  if (integrityRun !== null && integrityRun['status'] === 'ok') {
    integrityBadgeClass = 'checklist-badge checklist-badge-done';
    integrityBadgeLabel = 'OK';
    integrityDetailText = formatSystemTimestamp(integrityRun['lastRunAt']);
  } else if (integrityRun !== null) {
    integrityBadgeClass = 'checklist-badge badge-alert';
    integrityBadgeLabel = 'Failed';
    integrityDetailText = integrityRun['summary'];
  }

  return (
    <div className="section-stack">
      {
        (errorState[0] !== undefined) && (
          <div className="banner banner-error" role="alert">
            {errorState[0]}
          </div>
        )
      }

      {
        integrityFailed === true
        && integrityRun !== null
        && (
          <div className="banner banner-error" role="alert">
            <strong>Database check failed.</strong>
            {` ${integrityRun['summary']}`}
          </div>
        )
      }

      <div className="settings-card-grid system-card-grid">
        <section className="status-card">
          <h2 className="status-card-title">Access &amp; sessions</h2>
          <form className="form-stack" noValidate onSubmit={handleSettingsSubmit}>
            <div className="field">
              <label htmlFor="system-public-url">Public URL</label>
              <input
                aria-describedby={(Boolean(publicUrlError) === true) ? 'public-url-hint public-url-error' : 'public-url-hint'}
                aria-invalid={publicUrlError !== ''}
                id="system-public-url"
                inputMode="url"
                onChange={(event) => {
                  setPublicUrl(event.currentTarget.value);

                  if (publicUrlError !== '') {
                    setPublicUrlError('');
                  }

                  return;
                }}
                placeholder="https://clock.example.com"
                value={publicUrl}
              />
              <p className="field-hint" id="public-url-hint">
                QR codes and setup links use
                {' '}
                {data['effectivePublicBaseUrl'] || 'the current address'}
                .
                {' Leave blank to use '}
                {data['publicBaseUrlEnvironment'] ?? 'the address used to open Clockatoo'}
                .
              </p>
              {publicUrlError !== '' && <p className="field-error" id="public-url-error" role="alert">{publicUrlError}</p>}
              {passkeyWarning && (
                <p className="banner banner-warning" role="status">
                  Existing passkeys work on the domain where they were registered. On the new domain, sign in with a password and add a new passkey.
                </p>
              )}
            </div>

            <div className="form-divider form-stack">
              <p className="field-hint">
                Session lengths can be shortened for tighter security, never lengthened past the maximum.
              </p>
              <div className="form-grid-2">
                <div className="field">
                  <div className="field-label-row">
                    <label htmlFor="system-phone-days">
                      Phone stays signed in (days)
                    </label>
                    {
                      (phoneDaysState[0] !== '180') && (
                        <button
                          className="button button-small button-secondary"
                          onClick={() => {
                            phoneDaysState[1]('180');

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
                    aria-invalid={(fieldErrorsState[0]['phone_session_days'] !== undefined) ? 'true' : undefined}
                    id="system-phone-days"
                    inputMode="numeric"
                    onChange={(event) => {
                      phoneDaysState[1](event.target.value);

                      fieldErrorsState[1]((prev) => clearFieldError(prev, 'phone_session_days'));

                      return;
                    }}
                    type="text"
                    value={phoneDaysState[0]}
                  />
                  <p className="field-hint">Default: 180 days (1 to 180 days).</p>
                  <FieldError id="system-phone-days-err" message={fieldErrorsState[0]['phone_session_days']} />
                </div>

                <div className="field">
                  <div className="field-label-row">
                    <label htmlFor="system-idle-minutes">
                      Manager and Admin idle sign-out (minutes)
                    </label>
                    {
                      (idleMinutesState[0] !== '720') && (
                        <button
                          className="button button-small button-secondary"
                          onClick={() => {
                            idleMinutesState[1]('720');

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
                    aria-invalid={(fieldErrorsState[0]['staff_idle_timeout_minutes'] !== undefined) ? 'true' : undefined}
                    id="system-idle-minutes"
                    inputMode="numeric"
                    onChange={(event) => {
                      idleMinutesState[1](event.target.value);

                      fieldErrorsState[1]((prev) => clearFieldError(prev, 'staff_idle_timeout_minutes'));

                      return;
                    }}
                    type="text"
                    value={idleMinutesState[0]}
                  />
                  <p className="field-hint">Default: 720 minutes (15 to 720 minutes).</p>
                  <FieldError id="system-idle-minutes-err" message={fieldErrorsState[0]['staff_idle_timeout_minutes']} />
                </div>
              </div>
            </div>

            <div className="button-row">
              <button
                className="button button-primary"
                disabled={settingsSavingState[0]}
                type="submit"
              >
                {(settingsSavingState[0] === true) ? 'Saving…' : 'Save settings'}
              </button>
            </div>
          </form>
        </section>

        <section className="status-card">
          <h2 className="status-card-title">Server &amp; environment</h2>
          <dl className="detail-list">
            <div className="detail-row">
              <dt>Version</dt>
              <dd className="detail-value-mono">{`v${data['appVersion']}`}</dd>
            </div>
            <div className="detail-row">
              <dt>Server time</dt>
              <dd>
                <span className="detail-value-mono">{`${data['serverTime'].replace('T', ' ').slice(0, 19)} UTC`}</span>
                {(data['friendlyTimeZone'] === null) ? null : ` · ${data['friendlyTimeZone']}`}
              </dd>
            </div>
            <div className="detail-row">
              <dt>Trusted proxies</dt>
              <dd>
                {(data['trustedProxies'].length === 0) ? 'None (direct connections only)' : (
                  <span className="detail-value-mono">{data['trustedProxies'].join(', ')}</span>
                )}
              </dd>
            </div>
            <div className="detail-row">
              <dt>SQLite / Node.js</dt>
              <dd>{`SQLite ${data['sqliteVersion']} · Node ${data['nodeVersion']}`}</dd>
            </div>
          </dl>
        </section>

        <section className="status-card">
          <h2 className="status-card-title">Backups</h2>
          <dl className="detail-list">
            <div className="detail-row">
              <dt>Last backup</dt>
              <dd>{formatBackupRunSummary(data['runs']['backup'])}</dd>
            </div>
            <div className="detail-row">
              <dt>Retention</dt>
              <dd>{`Up to ${String(data['backupKeepDays'])} daily copies in /data/backups`}</dd>
            </div>
          </dl>
          {
            (data['backups'].length > 0) && (
              <ul className="checklist system-backup-list">
                {data['backups'].map((file) => (
                  <li className="checklist-item system-backup-item" key={file['fileName']}>
                    <span className="checklist-label system-backup-name">{file['fileName']}</span>
                    <span className="field-hint system-backup-size">{formatByteSize(file['sizeBytes'])}</span>
                  </li>
                ))}
              </ul>
            )
          }
          <p className="field-hint">
            Keep an off-device copy of config and backups, test a restore, and exclude the evidence folder.
          </p>
          <div className="button-row">
            <button
              className="button button-secondary"
              disabled={busyJobState[0] !== undefined}
              onClick={() => {
                runBackupNow().catch(() => undefined);

                return;
              }}
              type="button"
            >
              {(busyJobState[0] === 'backup') ? 'Running backup…' : 'Run backup now'}
            </button>
          </div>
        </section>

        <section className="status-card">
          <h2 className="status-card-title">Database &amp; cleanup</h2>
          <dl className="detail-list">
            <div className="detail-row">
              <dt>Integrity</dt>
              <dd>
                <span className="system-status-inline">
                  <span className={integrityBadgeClass}>{integrityBadgeLabel}</span>
                  <span className={(integrityFailed === true) ? undefined : 'field-hint'}>{integrityDetailText}</span>
                </span>
              </dd>
            </div>
            <div className="detail-row">
              <dt>Last cleanup</dt>
              <dd>{formatCleanupRunSummary(data['runs']['cleanup'])}</dd>
            </div>
            <div className="detail-row">
              <dt>Active legal holds</dt>
              <dd>{legalHoldText}</dd>
            </div>
          </dl>
          <div className="button-row">
            <button
              className="button button-secondary"
              disabled={busyJobState[0] !== undefined}
              onClick={() => {
                runIntegrityCheckNow().catch(() => undefined);

                return;
              }}
              type="button"
            >
              {(busyJobState[0] === 'integrity') ? 'Checking…' : 'Check database'}
            </button>
            <button
              className="button button-secondary"
              disabled={busyJobState[0] !== undefined}
              onClick={() => {
                runCleanupNow().catch(() => undefined);

                return;
              }}
              type="button"
            >
              {(busyJobState[0] === 'cleanup') ? 'Cleaning up…' : 'Run cleanup'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
