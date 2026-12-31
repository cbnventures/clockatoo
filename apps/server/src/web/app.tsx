import {
  useEffect,
  useState,
} from 'react';

import { appConfig } from '@/web/app-config.ts';
import {
  appNavigationPaths,
  appRouteForView,
  isCheckinPath,
  resolveAppNavigationPath,
} from '@/web/app-navigation.ts';
import { AppShell } from '@/web/app-shell.tsx';
import { FieldLabel } from '@/web/field-label.tsx';
import {
  apiRequest,
  formatTimeInZone,
} from '@/web/lib/api.ts';
import {
  pushNavigationPath,
  startNavigationHistory,
} from '@/web/navigation.ts';
import {
  BrandMark,
  Button,
  Icon,
} from '@/web/primitives.tsx';
import { SecurityView } from '@/web/security-view.tsx';
import { showToast } from '@/web/toast.ts';
import {
  FirstAdminForm,
  SetPasswordForm,
  StaffSignInForm,
} from '@/web/views/auth-view.tsx';
import { CheckinView } from '@/web/views/checkin-view.tsx';
import { ExportsSettingsView } from '@/web/views/exports-settings-view.tsx';
import { HistoryView } from '@/web/views/history-view.tsx';
import { NoticeView } from '@/web/views/notice-view.tsx';
import { OfficeView } from '@/web/views/office-view.tsx';
import { PeopleView } from '@/web/views/people-view.tsx';
import { PersonTimesheetView } from '@/web/views/person-timesheet-view.tsx';
import { PrivacyView } from '@/web/views/privacy-view.tsx';
import { ReviewView } from '@/web/views/review-view.tsx';
import { RulesView } from '@/web/views/rules-view.tsx';
import { SetupWizardView } from '@/web/views/setup-wizard-view.tsx';
import { SystemView } from '@/web/views/system-view.tsx';
import { TimesheetsView } from '@/web/views/timesheets-view.tsx';
import { TodayView } from '@/web/views/today-view.tsx';
import { UsersView } from '@/web/views/users-view.tsx';

import type {
  Web_App_App_AccountDetail,
  Web_App_App_AccountName,
  Web_App_App_ActiveTabState,
  Web_App_App_Bool,
  Web_App_App_BoolState,
  Web_App_App_CheckinUrl,
  Web_App_App_ChecklistItems,
  Web_App_App_EditEntryIdState,
  Web_App_App_FormattedTime,
  Web_App_App_GenericResult,
  Web_App_App_HashActionState,
  Web_App_App_LoadErrorState,
  Web_App_App_LoadSession,
  Web_App_App_NavigateToView,
  Web_App_App_NowState,
  Web_App_App_OpenTimesheetFn,
  Web_App_App_ParsedServerTime,
  Web_App_App_Returns,
  Web_App_App_ReviewKindState,
  Web_App_App_SelectedPayPeriodIdState,
  Web_App_App_SelectedPersonIdState,
  Web_App_App_ServerOffsetState,
  Web_App_App_Session,
  Web_App_App_SessionResult,
  Web_App_App_SessionState,
  Web_App_App_SettingsSectionState,
  Web_App_App_StopHistory,
  Web_App_App_Timer,
  Web_App_ParseHashAction_Hash,
  Web_App_ParseHashAction_Returns,
  Web_App_ParseHashAction_Token,
  Web_App_SettingsSection,
} from '@/types/web/app.d.ts';
import type { Web_Components_View } from '@/types/web/components.d.ts';
import type { Web_Shared_SessionPayload } from '@/types/web/shared.d.ts';

/**
 * App - App.
 *
 * Routes /checkin directly to the standalone external staff PIN check-in page
 * and renders the admin-only console on the shared shell for all other paths.
 *
 * @returns {Web_App_App_Returns}
 *
 * @since 1.0.0
 */
export function App(): Web_App_App_Returns {
  if (isCheckinPath(window['location']['pathname']) === true) {
    return <CheckinView />;
  }

  return <AdminConsole />;
}

/**
 * App - Admin Console.
 *
 * Renders the administrator console on the shared shell with Outpost-aligned
 * setup, sign-in, 2FA, account security, and Today/Review/Timesheets/Settings views.
 *
 * @returns {Web_App_App_Returns}
 *
 * @since 1.0.0
 */
function AdminConsole(): Web_App_App_Returns {
  const activeTabState: Web_App_App_ActiveTabState = useState<Web_Components_View>(
    () => resolveAppNavigationPath(window['location']['pathname'])['route']['view'],
  );
  const settingsSectionState: Web_App_App_SettingsSectionState = useState<Web_App_App_SettingsSectionState[0]>('setup');
  const reviewKindState: Web_App_App_ReviewKindState = useState<Web_App_App_ReviewKindState[0]>('all');
  const selectedPersonIdState: Web_App_App_SelectedPersonIdState = useState<Web_App_App_SelectedPersonIdState[0]>(undefined);
  const selectedPayPeriodIdState: Web_App_App_SelectedPayPeriodIdState = useState<Web_App_App_SelectedPayPeriodIdState[0]>(undefined);
  const editEntryIdState: Web_App_App_EditEntryIdState = useState<Web_App_App_EditEntryIdState[0]>(undefined);
  const hashActionState: Web_App_App_HashActionState = useState(() => parseHashAction());
  const sessionState: Web_App_App_SessionState = useState<Web_Shared_SessionPayload | undefined>(undefined);
  const loadErrorState: Web_App_App_LoadErrorState = useState<string | undefined>(undefined);
  const wizardDismissedState: Web_App_App_BoolState = useState(false);
  const wizardCompletedState: Web_App_App_BoolState = useState(false);
  const serverOffsetState: Web_App_App_ServerOffsetState = useState(0);
  const nowState: Web_App_App_NowState = useState(() => Date.now());

  /**
   * App - Admin Console - Navigate To View.
   *
   * Switches the active view, resets transient detail selections, and pushes
   * the canonical path to the browser History API.
   *
   * @param {Web_Components_View} view - View.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const navigateToView: Web_App_App_NavigateToView = (view) => {
    if (view === 'review') {
      reviewKindState[1]('all');
    }

    if (view === 'timesheets') {
      selectedPersonIdState[1](undefined);

      editEntryIdState[1](undefined);
    }

    activeTabState[1](view);

    pushNavigationPath(window, appRouteForView(view)['path']);

    return;
  };

  /**
   * App - Admin Console - Load Session.
   *
   * Fetches the current bootstrap payload to synchronize displayed server time
   * and reflect any sign-in, office, review badge, or notice changes.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadSession: Web_App_App_LoadSession = async () => {
    const result: Web_App_App_SessionResult = await apiRequest<Web_Shared_SessionPayload>('/api/v1/session');

    if (result['ok'] === false || result['data'] === undefined) {
      loadErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not reach the time clock server.');

      return;
    }

    const parsedServerTime: Web_App_App_ParsedServerTime = Date.parse(result['data']['serverTime']);

    if (Number.isNaN(parsedServerTime) === false) {
      serverOffsetState[1](parsedServerTime - Date.now());
    }

    sessionState[1](result['data']);

    loadErrorState[1](undefined);

    return;
  };

  useEffect(() => {
    if (window['location']['hash'] !== '') {
      window['history'].replaceState(null, '', window['location']['pathname']);
    }

    const stopHistory: Web_App_App_StopHistory = startNavigationHistory(window, resolveAppNavigationPath, (route) => {
      activeTabState[1](route['view']);

      return;
    });

    loadSession().catch(() => undefined);

    const timer: Web_App_App_Timer = setInterval(() => {
      nowState[1](Date.now());

      return;
    }, 1000);

    return () => {
      stopHistory();

      clearInterval(timer);

      return;
    };
  }, []);

  /**
   * App - Admin Console - Handle Sign Out.
   *
   * Ends the current console session on the server and returns to the admin
   * sign-in screen.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSignOut: Web_App_App_LoadSession = async () => {
    const result: Web_App_App_GenericResult = await apiRequest('/api/v1/auth/sign-out', { method: 'POST' });

    if (result['ok'] === true) {
      navigateToView('today');

      await loadSession();

      showToast('Signed out.', true);
    }

    return;
  };

  /**
   * App - Admin Console - Open Timesheet.
   *
   * Switches to the Timesheets tab for a specific person and optionally opens
   * the inline Edit form for one linked time entry.
   *
   * @param {number} personId      - Person id.
   * @param {number} [editEntryId] - Edit entry id.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const openTimesheet: Web_App_App_OpenTimesheetFn = (personId, editEntryId) => {
    selectedPersonIdState[1](personId);

    editEntryIdState[1](editEntryId);

    activeTabState[1]('timesheets');

    pushNavigationPath(window, appRouteForView('timesheets')['path']);

    return;
  };

  const session: Web_App_App_Session = sessionState[0];
  const isStaff: Web_App_App_Bool = session !== undefined && session['staff'] !== null;
  const formattedTime: Web_App_App_FormattedTime = formatTimeInZone(nowState[0] + serverOffsetState[0], (session === undefined) ? null : session['timeZone']);
  const checkinUrl: Web_App_App_CheckinUrl = `${((session === undefined) ? undefined : session['baseUrl']) || window['location']['origin']}${appNavigationPaths['checkin']}`;
  const checklistItems: Web_App_App_ChecklistItems = (session === undefined) ? [] : [
    {
      done: session['setupChecklist']['companyAndTimeZone'],
      key: 'company',
      label: 'Company name and time zone',
    },
    {
      done: session['setupChecklist']['payPeriod'],
      key: 'pay-period',
      label: 'Pay period schedule',
    },
    {
      done: session['setupChecklist']['officeLocation'],
      key: 'location',
      label: 'Office location and radius',
    },
    {
      done: session['setupChecklist']['staffNotice'],
      key: 'notice',
      label: 'Published staff notice',
    },
  ];

  const setupPending: Web_App_App_Bool = checklistItems.some((item) => item['done'] === false);
  const isAdminStaff: Web_App_App_Bool = (
    session !== undefined
    && session['staff'] !== null
    && session['staff']['role'] === 'admin'
  );
  const rawSettingsSection: Web_App_SettingsSection = (settingsSectionState[0] === 'setup' && setupPending === false) ? 'people' : settingsSectionState[0];
  const settingsSection: Web_App_SettingsSection = (
    isAdminStaff === false
    && (
      rawSettingsSection === 'users'
      || rawSettingsSection === 'system'
    )
  ) ? 'people' : rawSettingsSection;

  if (session === undefined) {
    return (
      <main className="startup-screen">
        <BrandMark />
        <span className="spinner" />
        <strong>Opening Clockatoo</strong>
        {(loadErrorState[0] === undefined) ? null : <p role="alert">{loadErrorState[0]}</p>}
      </main>
    );
  }

  if (hashActionState[0] !== undefined && hashActionState[0]['kind'] === 'set-password') {
    return (
      <SetPasswordForm
        insecureHttpBlocked={session['insecureHttpBlocked']}
        onCancel={() => {
          hashActionState[1](undefined);

          return;
        }}
        onSuccess={async () => {
          hashActionState[1](undefined);

          navigateToView('today');

          await loadSession();

          return;
        }}
        token={hashActionState[0]['token']}
      />
    );
  }

  if (session['needsFirstAdmin'] === true) {
    return (
      <FirstAdminForm
        insecureHttpBlocked={session['insecureHttpBlocked']}
        onSuccess={async () => {
          wizardDismissedState[1](false);

          wizardCompletedState[1](false);

          navigateToView('settings');

          await loadSession();

          return;
        }}
      />
    );
  }

  if (isStaff === false || session['staff'] === null) {
    return (
      <StaffSignInForm
        insecureHttpBlocked={session['insecureHttpBlocked']}
        onSuccess={async () => {
          wizardDismissedState[1](false);

          wizardCompletedState[1](false);

          await loadSession();

          return;
        }}
      />
    );
  }

  if (
    session['staff']['role'] === 'admin'
    && wizardDismissedState[0] === false
    && (
      setupPending === true
      || wizardCompletedState[0] === true
    )
  ) {
    return (
      <SetupWizardView
        checkinUrl={checkinUrl}
        completed={wizardCompletedState[0]}
        onOpenConsole={() => {
          wizardCompletedState[1](false);

          wizardDismissedState[1](false);

          navigateToView('today');

          return;
        }}
        onSessionRefresh={loadSession}
        onSkipToConsole={() => {
          wizardDismissedState[1](true);

          navigateToView('settings');

          return;
        }}
        onWizardCompleted={() => {
          wizardCompletedState[1](true);

          return;
        }}
        setupChecklist={session['setupChecklist']}
      />
    );
  }

  const accountName: Web_App_App_AccountName = session['staff']['signInName'] ?? session['staff']['displayName'];
  const accountDetail: Web_App_App_AccountDetail = appConfig['roleLabels'][session['staff']['role']];

  return (
    <AppShell
      accountDetail={accountDetail}
      activeView={activeTabState[0]}
      badges={{ review: session['openReviewCount'] }}
      mobileMeta={(
        <span className="clock-mobile-time">
          <strong>{formattedTime}</strong>
          {(session['friendlyTimeZone'] === null) ? null : <span>{session['friendlyTimeZone']}</span>}
        </span>
      )}
      notice={(
        ((session['notifications'] ?? []).some((item) => item['severity'] === 'error') === false)
          ? undefined
          : (
              <div className="section-stack no-print">
                {(session['notifications'] ?? []).filter((item) => item['severity'] === 'error').map((item) => (
                  <div className="banner banner-error" key={item['id']} role="alert">
                    <strong>{item['title']}</strong>
                    {` ${item['message']}`}
                  </div>
                ))}
              </div>
            )
      )}
      onLogout={() => {
        handleSignOut().catch(() => undefined);

        return;
      }}
      onViewChange={navigateToView}
      sidebarNavigationSlot={(activeTabState[0] === 'settings') ? (
        <>
          <div className="nav-group">
            <h2 className="nav-group-title">Team</h2>
            <button
              aria-current={(settingsSection === 'people') ? 'page' : undefined}
              className="nav-item"
              onClick={() => {
                settingsSectionState[1]('people');

                return;
              }}
              type="button"
            >
              <Icon name="users" size={18} />
              <span>People</span>
            </button>

            {
              (session['staff']['role'] === 'admin') && (
                <button
                  aria-current={(settingsSection === 'users') ? 'page' : undefined}
                  className="nav-item"
                  onClick={() => {
                    settingsSectionState[1]('users');

                    return;
                  }}
                  type="button"
                >
                  <Icon name="shield" size={18} />
                  <span>Users</span>
                </button>
              )
            }
          </div>

          <div className="nav-group">
            <h2 className="nav-group-title">Workplace</h2>
            {
              setupPending && (
                <button
                  aria-current={(settingsSection === 'setup') ? 'page' : undefined}
                  className="nav-item"
                  onClick={() => {
                    settingsSectionState[1]('setup');

                    return;
                  }}
                  type="button"
                >
                  <Icon name="check" size={18} />
                  <span>Finish setup</span>
                </button>
              )
            }

            <button
              aria-current={(settingsSection === 'office') ? 'page' : undefined}
              className="nav-item"
              onClick={() => {
                settingsSectionState[1]('office');

                return;
              }}
              type="button"
            >
              <Icon name="signal" size={18} />
              <span>Office</span>
            </button>

            <button
              aria-current={(settingsSection === 'rules') ? 'page' : undefined}
              className="nav-item"
              onClick={() => {
                settingsSectionState[1]('rules');

                return;
              }}
              type="button"
            >
              <Icon name="sliders-horizontal" size={18} />
              <span>Rules</span>
            </button>

            <button
              aria-current={(settingsSection === 'notice') ? 'page' : undefined}
              className="nav-item"
              onClick={() => {
                settingsSectionState[1]('notice');

                return;
              }}
              type="button"
            >
              <Icon name="logs" size={18} />
              <span>Staff notice</span>
            </button>
          </div>

          <div className="nav-group">
            <h2 className="nav-group-title">Data &amp; system</h2>
            <button
              aria-current={(settingsSection === 'privacy') ? 'page' : undefined}
              className="nav-item"
              onClick={() => {
                settingsSectionState[1]('privacy');

                return;
              }}
              type="button"
            >
              <Icon name="image" size={18} />
              <span>Photos &amp; retention</span>
            </button>

            <button
              aria-current={(settingsSection === 'exports') ? 'page' : undefined}
              className="nav-item"
              onClick={() => {
                settingsSectionState[1]('exports');

                return;
              }}
              type="button"
            >
              <Icon name="download" size={18} />
              <span>Exports</span>
            </button>

            <button
              aria-current={(settingsSection === 'history') ? 'page' : undefined}
              className="nav-item"
              onClick={() => {
                settingsSectionState[1]('history');

                return;
              }}
              type="button"
            >
              <Icon name="history" size={18} />
              <span>History</span>
            </button>

            {
              (session['staff']['role'] === 'admin') && (
                <button
                  aria-current={(settingsSection === 'system') ? 'page' : undefined}
                  className="nav-item"
                  onClick={() => {
                    settingsSectionState[1]('system');

                    return;
                  }}
                  type="button"
                >
                  <Icon name="server" size={18} />
                  <span>System</span>
                </button>
              )
            }
          </div>
        </>
      ) : undefined}
      username={accountName}
    >
      {
        (loadErrorState[0] !== undefined) && (
          <section className="status-card status-card-error" role="alert">
            <h2 className="status-card-title">Unable to connect</h2>
            <p className="status-card-body">{loadErrorState[0]}</p>
          </section>
        )
      }

      {
        (activeTabState[0] === 'today') && (
          <TodayView
            currentPersonId={session['staff']['id']}
            currentRole={session['staff']['role']}
            onOpenReviewRefused={() => {
              reviewKindState[1]('refused');

              activeTabState[1]('review');

              pushNavigationPath(window, appRouteForView('review')['path']);

              return;
            }}
            onOpenTimesheet={(personId) => {
              openTimesheet(personId);

              return;
            }}
            onSessionRefresh={loadSession}
            timeZone={session['timeZone']}
          />
        )
      }

      {
        (activeTabState[0] === 'review') && (
          <ReviewView
            currentPersonId={session['staff']['id']}
            currentRole={session['staff']['role']}
            initialKind={reviewKindState[0]}
            onOpenTimesheet={openTimesheet}
            onSessionRefresh={loadSession}
            timeZone={session['timeZone']}
          />
        )
      }

      {
        activeTabState[0] === 'timesheets'
        && selectedPersonIdState[0] === undefined
        && (
          <TimesheetsView
            currentRole={session['staff']['role']}
            initialPayPeriodId={selectedPayPeriodIdState[0]}
            onOpenPersonTimesheet={(personId, payPeriodId) => {
              selectedPersonIdState[1](personId);

              selectedPayPeriodIdState[1](payPeriodId);

              editEntryIdState[1](undefined);

              return;
            }}
            onSessionRefresh={loadSession}
            timeZone={session['timeZone']}
          />
        )
      }

      {
        activeTabState[0] === 'timesheets'
        && selectedPersonIdState[0] !== undefined
        && (
          <PersonTimesheetView
            currentPersonId={session['staff']['id']}
            currentRole={session['staff']['role']}
            initialEditEntryId={editEntryIdState[0]}
            initialPayPeriodId={selectedPayPeriodIdState[0]}
            initialPersonId={selectedPersonIdState[0]}
            onBackToTimesheets={() => {
              selectedPersonIdState[1](undefined);

              editEntryIdState[1](undefined);

              return;
            }}
            onOpenMyTime={() => {
              selectedPersonIdState[1](undefined);

              return;
            }}
            onSessionRefresh={loadSession}
            timeZone={session['timeZone']}
          />
        )
      }

      {
        (activeTabState[0] === 'security') && (
          <SecurityView
            onAuthenticatorEnabled={() => {
              loadSession().catch(() => undefined);

              return;
            }}
            onUsernameChanged={() => {
              loadSession().catch(() => undefined);

              return;
            }}
          />
        )
      }

      {
        (activeTabState[0] === 'settings') && (
          <div className="section-stack">
            {
              (settingsSection === 'setup') && (
                <div className="section-stack">
                  <section className="status-card">
                    <h2 className="status-card-title">Staff check-in page</h2>
                    <p className="status-card-body">Share or bookmark this address on office tablets and phones. Staff enter their PIN here to clock in and out without signing in to the console.</p>
                    <FieldLabel>
                      <span>Check-in URL</span>
                      <input className="monospace" id="staff-checkin-url" readOnly type="text" value={checkinUrl} />
                    </FieldLabel>
                    <div className="button-row">
                      <Button
                        icon="copy"
                        onClick={() => {
                          if (navigator['clipboard'] !== undefined) {
                            navigator['clipboard'].writeText(checkinUrl).then(() => {
                              showToast('Check-in link copied.', true);

                              return;
                            }).catch(() => undefined);
                          }

                          return;
                        }}
                        variant="primary"
                      >
                        Copy link
                      </Button>
                      <a className="button button-secondary" href={checkinUrl} rel="noreferrer" target="_blank">
                        Open check-in page
                      </a>
                    </div>
                  </section>

                  <section className="status-card">
                    <h2 className="status-card-title">Finish setup</h2>
                    <p className="status-card-body">Complete these five items before staff can clock in:</p>
                    <ul className="checklist">
                      {checklistItems.map((item) => (
                        <li className="checklist-item" key={item['key']}>
                          <span className={(item['done'] === true) ? 'checklist-badge checklist-badge-done' : 'checklist-badge'}>
                            {(item['done'] === true) ? 'Done' : 'Pending'}
                          </span>
                          <span className="checklist-label">{item['label']}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              )
            }

            {
              (settingsSection === 'people') && (
                <PeopleView checkinUrl={checkinUrl} currentRole={session['staff']['role']} />
              )
            }

            {
              settingsSection === 'users'
              && session['staff']['role'] === 'admin'
              && (
                <UsersView
                  currentUserId={session['staff']['id']}
                  onSessionRefresh={loadSession}
                />
              )
            }

            {
              (settingsSection === 'office') && (
                <OfficeView
                  currentRole={session['staff']['role']}
                  onOpenSystem={() => settingsSectionState[1]('system')}
                  onSessionRefresh={loadSession}
                />
              )
            }

            {
              (settingsSection === 'rules') && (
                <RulesView
                  currentRole={session['staff']['role']}
                  onSessionRefresh={loadSession}
                  timeZone={session['timeZone']}
                />
              )
            }

            {
              (settingsSection === 'privacy') && (
                <PrivacyView
                  currentRole={session['staff']['role']}
                  onSessionRefresh={loadSession}
                />
              )
            }

            {
              (settingsSection === 'exports') && (
                <ExportsSettingsView currentRole={session['staff']['role']} />
              )
            }

            {
              (settingsSection === 'notice') && (
                <NoticeView
                  currentRole={session['staff']['role']}
                  onSessionRefresh={loadSession}
                />
              )
            }

            {
              (settingsSection === 'history') && (
                <HistoryView timeZone={session['timeZone']} />
              )
            }

            {
              settingsSection === 'system'
              && session['staff']['role'] === 'admin'
              && (
                <SystemView onSessionRefresh={loadSession} />
              )
            }
          </div>
        )
      }
    </AppShell>
  );
}

/**
 * App - Parse Hash Action.
 *
 * Reads a one-time #set-password= fragment token once on initial page load so
 * it can be exchanged by POST without ever reaching logs.
 *
 * @returns {Web_App_ParseHashAction_Returns}
 *
 * @since 1.0.0
 */
function parseHashAction(): Web_App_ParseHashAction_Returns {
  const hash: Web_App_ParseHashAction_Hash = window['location']['hash'];

  if (hash.startsWith('#set-password=') === true) {
    const token: Web_App_ParseHashAction_Token = decodeURIComponent(hash.slice('#set-password='.length)).trim();

    if (token !== '') {
      return {
        kind: 'set-password',
        token,
      };
    }
  }

  return undefined;
}
