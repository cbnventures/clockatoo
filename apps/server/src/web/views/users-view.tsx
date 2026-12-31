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
import { ConfirmDialog } from '../confirm-dialog.tsx';
import { FieldLabel } from '../field-label.tsx';
import {
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
} from '../lib/api.js';
import {
  Button,
  Icon,
} from '../primitives.tsx';
import { showToast } from '../toast.ts';
import { useDialogFocus } from '../use-dialog-focus.ts';
import { useEscapeKey } from '../use-escape-key.ts';

import type { Web_Shared_UserSummary } from '@/types/web/shared.d.ts';
import type {
  Web_Views_UsersView_ArchiveHandler,
  Web_Views_UsersView_Bool,
  Web_Views_UsersView_BoolRef,
  Web_Views_UsersView_BoolState,
  Web_Views_UsersView_DialogRef,
  Web_Views_UsersView_EditingUser,
  Web_Views_UsersView_EditingUserState,
  Web_Views_UsersView_ErrorRef,
  Web_Views_UsersView_ErrorState,
  Web_Views_UsersView_FieldErrorState,
  Web_Views_UsersView_FieldMap,
  Web_Views_UsersView_FormatMeta_Parts,
  Web_Views_UsersView_FormatMeta_Returns,
  Web_Views_UsersView_FormatMeta_RoleLabel,
  Web_Views_UsersView_FormatMeta_User,
  Web_Views_UsersView_GenericResult,
  Web_Views_UsersView_IssuedLink,
  Web_Views_UsersView_IssuedLinkState,
  Web_Views_UsersView_IssuedLinkValue,
  Web_Views_UsersView_IssueLinkHandler,
  Web_Views_UsersView_MaybeString,
  Web_Views_UsersView_Number,
  Web_Views_UsersView_PasswordLinkResponse,
  Web_Views_UsersView_PasswordLinkResult,
  Web_Views_UsersView_Props,
  Web_Views_UsersView_Returns,
  Web_Views_UsersView_RoleOptions,
  Web_Views_UsersView_String,
  Web_Views_UsersView_StringState,
  Web_Views_UsersView_SubmitHandler,
  Web_Views_UsersView_UsersResponse,
  Web_Views_UsersView_UsersResult,
  Web_Views_UsersView_UsersState,
  Web_Views_UsersView_VoidAsync,
  Web_Views_UsersView_VoidFn,
} from '@/types/web/views/users-view.d.ts';

/**
 * Users View - User Role Options.
 *
 * Selectable console operator roles for Settings -> Users, limited strictly to
 * Manager and Administrator accounts.
 *
 * @since 1.0.0
 */
const userRoleOptions: Web_Views_UsersView_RoleOptions = [
  {
    label: 'Manager',
    value: 'manager',
  },
  {
    label: 'Administrator',
    value: 'admin',
  },
];

/**
 * Users View - Users View.
 *
 * Renders Settings -> Users for administrators to manage console operator
 * accounts, roles, archive status, and one-time set-password links.
 *
 * @param {Web_Views_UsersView_Props} props - Props.
 *
 * @returns {Web_Views_UsersView_Returns}
 *
 * @since 1.0.0
 */
export function UsersView(props: Web_Views_UsersView_Props): Web_Views_UsersView_Returns {
  const usersState: Web_Views_UsersView_UsersState = useState<Web_Shared_UserSummary[]>([]);
  const loadingState: Web_Views_UsersView_BoolState = useState(true);
  const bannerErrorState: Web_Views_UsersView_ErrorState = useState<string | undefined>(undefined);
  const bannerSuccessState: Web_Views_UsersView_ErrorState = useState<string | undefined>(undefined);
  const issuedLinkState: Web_Views_UsersView_IssuedLinkState = useState<Web_Views_UsersView_IssuedLink | undefined>(undefined);
  const editingState: Web_Views_UsersView_EditingUserState = useState<Web_Shared_UserSummary | undefined>(undefined);
  const archivingUserState: Web_Views_UsersView_EditingUserState = useState<Web_Shared_UserSummary | undefined>(undefined);
  const archiveBusyState: Web_Views_UsersView_BoolState = useState(false);

  // Add-user modal state.
  const addModalOpenState: Web_Views_UsersView_BoolState = useState(false);
  const addModalErrorState: Web_Views_UsersView_ErrorState = useState<string | undefined>(undefined);
  const addDialogTitleId: Web_Views_UsersView_String = useId();
  const addDialogRef: Web_Views_UsersView_DialogRef = useDialogFocus(addModalOpenState[0]);
  const addErrorRef: Web_Views_UsersView_ErrorRef = useRef<HTMLDivElement | null>(null);
  const addBackdropPointerDownRef: Web_Views_UsersView_BoolRef = useRef(false);
  const displayNameState: Web_Views_UsersView_StringState = useState('');
  const usernameState: Web_Views_UsersView_StringState = useState('');
  const roleState: Web_Views_UsersView_StringState = useState('manager');
  const addFieldErrorsState: Web_Views_UsersView_FieldErrorState = useState({});
  const addBusyState: Web_Views_UsersView_BoolState = useState(false);

  // Edit-user modal state.
  const editModalErrorState: Web_Views_UsersView_ErrorState = useState<string | undefined>(undefined);
  const editDialogTitleId: Web_Views_UsersView_String = useId();
  const editDialogRef: Web_Views_UsersView_DialogRef = useDialogFocus(editingState[0] !== undefined);
  const editErrorRef: Web_Views_UsersView_ErrorRef = useRef<HTMLDivElement | null>(null);
  const editBackdropPointerDownRef: Web_Views_UsersView_BoolRef = useRef(false);
  const editDisplayNameState: Web_Views_UsersView_StringState = useState('');
  const editUsernameState: Web_Views_UsersView_StringState = useState('');
  const editRoleState: Web_Views_UsersView_StringState = useState('manager');
  const editFieldErrorsState: Web_Views_UsersView_FieldErrorState = useState({});
  const editBusyState: Web_Views_UsersView_BoolState = useState(false);

  /**
   * Users View - Users View - Load Users.
   *
   * Fetches all active and archived console users from the admin-only
   * /api/v1/users endpoint.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadUsers: Web_Views_UsersView_VoidAsync = async () => {
    loadingState[1](true);

    const result: Web_Views_UsersView_UsersResult = await apiRequest<Web_Views_UsersView_UsersResponse>('/api/v1/users');

    loadingState[1](false);

    if (result['ok'] === true && result['data'] !== undefined) {
      usersState[1](result['data']['users']);

      bannerErrorState[1](undefined);

      return;
    }

    bannerErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load console users.');

    return;
  };

  useEffect(() => {
    loadUsers().catch(() => undefined);

    return;
  }, []);

  /**
   * Users View - Users View - Open Add Modal.
   *
   * Resets the Add user form fields and validation errors before opening
   * the centered modal dialog.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const openAddModal: Web_Views_UsersView_VoidFn = () => {
    displayNameState[1]('');

    usernameState[1]('');

    roleState[1]('manager');

    addFieldErrorsState[1]({});

    addModalErrorState[1](undefined);

    addModalOpenState[1](true);

    return;
  };

  /**
   * Users View - Users View - Close Add Modal.
   *
   * Dismisses the Add user modal and clears transient error state unless
   * a submission is currently in flight.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeAddModal: Web_Views_UsersView_VoidFn = () => {
    if (addBusyState[0] === true) {
      return;
    }

    addFieldErrorsState[1]({});

    addModalErrorState[1](undefined);

    addModalOpenState[1](false);

    return;
  };

  /**
   * Users View - Users View - Close Edit Modal.
   *
   * Dismisses the Edit user modal and clears transient error state unless
   * a save is currently in flight.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeEditModal: Web_Views_UsersView_VoidFn = () => {
    if (editBusyState[0] === true) {
      return;
    }

    editFieldErrorsState[1]({});

    editModalErrorState[1](undefined);

    editingState[1](undefined);

    return;
  };

  useEscapeKey(() => {
    closeAddModal();

    return;
  }, addModalOpenState[0]);

  useEscapeKey(() => {
    closeEditModal();

    return;
  }, editingState[0] !== undefined);

  useEffect(() => {
    if (
      addModalOpenState[0] === true
      && addModalErrorState[0] !== undefined
      && addErrorRef.current !== null
    ) {
      addErrorRef.current.focus();
    }

    return;
  }, [
    addModalErrorState[0],
    addModalOpenState[0],
  ]);

  useEffect(() => {
    if (
      editingState[0] !== undefined
      && editModalErrorState[0] !== undefined
      && editErrorRef.current !== null
    ) {
      editErrorRef.current.focus();
    }

    return;
  }, [
    editModalErrorState[0],
    editingState[0],
  ]);

  /**
   * Users View - Users View - Handle Add User.
   *
   * Validates the new console user fields inline and submits POST /api/v1/users
   * to create a manager or administrator account.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleAddUser: Web_Views_UsersView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_UsersView_FieldMap = {};

    if (displayNameState[0].trim() === '') {
      Reflect.set(nextErrors, 'displayName', 'Fill in this field.');
    }

    if (usernameState[0].trim() === '') {
      Reflect.set(nextErrors, 'username', 'Fill in this field.');
    }

    if (Object.keys(nextErrors).length > 0) {
      addFieldErrorsState[1](nextErrors);

      addModalErrorState[1]('Check the highlighted fields.');

      return;
    }

    addBusyState[1](true);

    addModalErrorState[1](undefined);

    bannerErrorState[1](undefined);

    bannerSuccessState[1](undefined);

    addFieldErrorsState[1]({});

    const result: Web_Views_UsersView_GenericResult = await apiRequest('/api/v1/users', {
      body: {
        displayName: displayNameState[0].trim(),
        role: roleState[0],
        username: usernameState[0].trim(),
      },
      method: 'POST',
    });

    addBusyState[1](false);

    if (result['ok'] === false) {
      addModalErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not add this user.');

      addFieldErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    displayNameState[1]('');

    usernameState[1]('');

    roleState[1]('manager');

    addModalErrorState[1](undefined);

    addModalOpenState[1](false);

    bannerSuccessState[1]('Console user added. Create a password link so they can sign in.');

    showToast('Console user added.', true);

    await loadUsers();

    return;
  };

  /**
   * Users View - Users View - Handle Issue Password Link.
   *
   * Generates a 15-minute single-use #set-password link for an active console
   * user via POST /api/v1/users/:id/password-link.
   *
   * @param {number} userId   - User id.
   * @param {string} userName - User name.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleIssuePasswordLink: Web_Views_UsersView_IssueLinkHandler = async (userId, userName) => {
    bannerErrorState[1](undefined);

    const result: Web_Views_UsersView_PasswordLinkResult = await apiRequest<Web_Views_UsersView_PasswordLinkResponse>(`/api/v1/users/${String(userId)}/password-link`, {
      method: 'POST',
    });

    if (result['ok'] === true && result['data'] !== undefined) {
      issuedLinkState[1]({
        expiresAt: result['data']['expiresAt'],
        url: result['data']['url'],
        userName,
      });

      return;
    }

    bannerErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not create password link.');

    return;
  };

  /**
   * Users View - Users View - Handle Save Edit.
   *
   * Saves administrator edits to a console user's display name, username, or
   * role via PATCH /api/v1/users/:id.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSaveEdit: Web_Views_UsersView_SubmitHandler = async (event) => {
    event.preventDefault();

    const editing: Web_Views_UsersView_EditingUser = editingState[0];

    if (editing === undefined) {
      return;
    }

    const nextErrors: Web_Views_UsersView_FieldMap = {};

    if (editDisplayNameState[0].trim() === '') {
      Reflect.set(nextErrors, 'displayName', 'Fill in this field.');
    }

    if (editUsernameState[0].trim() === '') {
      Reflect.set(nextErrors, 'username', 'Fill in this field.');
    }

    if (Object.keys(nextErrors).length > 0) {
      editFieldErrorsState[1](nextErrors);

      editModalErrorState[1]('Check the highlighted fields.');

      return;
    }

    editBusyState[1](true);

    editFieldErrorsState[1]({});

    editModalErrorState[1](undefined);

    bannerErrorState[1](undefined);

    const result: Web_Views_UsersView_GenericResult = await apiRequest(`/api/v1/users/${String(editing['id'])}`, {
      body: {
        displayName: editDisplayNameState[0].trim(),
        role: editRoleState[0],
        username: editUsernameState[0].trim(),
      },
      method: 'PATCH',
    });

    editBusyState[1](false);

    if (result['ok'] === false) {
      editModalErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save user changes.');

      editFieldErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    editModalErrorState[1](undefined);

    editingState[1](undefined);

    showToast('Console user updated.', true);

    if (editing['id'] === props['currentUserId']) {
      await props.onSessionRefresh();

      if (editRoleState[0] !== 'admin') {
        return;
      }
    }

    await loadUsers();

    return;
  };

  /**
   * Users View - Users View - Handle Archive Toggle.
   *
   * Archives or restores a console user via PATCH /api/v1/users/:id, revoking
   * active console sessions immediately on archive.
   *
   * @param {number}                userId     - User id.
   * @param {'active' | 'archived'} nextStatus - Next status.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleArchiveToggle: Web_Views_UsersView_ArchiveHandler = async (userId, nextStatus) => {
    bannerErrorState[1](undefined);

    const result: Web_Views_UsersView_GenericResult = await apiRequest(`/api/v1/users/${String(userId)}`, {
      body: { status: nextStatus },
      method: 'PATCH',
    });

    if (result['ok'] === false) {
      const errorMessage: Web_Views_UsersView_String = (result['error'] !== undefined) ? result['error']['message'] : 'Could not update user status.';

      bannerErrorState[1](errorMessage);

      showToast(errorMessage, false);

      return;
    }

    const successMessage: Web_Views_UsersView_String = (nextStatus === 'archived') ? 'User archived and signed out.' : 'User restored.';

    bannerSuccessState[1](successMessage);

    showToast(successMessage, true);

    if (userId === props['currentUserId']) {
      await props.onSessionRefresh();

      if (nextStatus === 'archived') {
        return;
      }
    }

    await loadUsers();

    return;
  };

  const activeAdminCount: Web_Views_UsersView_Number = usersState[0].filter((user) => user['role'] === 'admin' && user['status'] === 'active').length;
  const isEditingSoleActiveAdmin: Web_Views_UsersView_Bool = (
    editingState[0] !== undefined
    && editingState[0]['role'] === 'admin'
    && editingState[0]['status'] === 'active'
    && activeAdminCount <= 1
  );
  let editRoleDescribedBy: Web_Views_UsersView_MaybeString = undefined;

  if (editFieldErrorsState[0]['role'] !== undefined) {
    editRoleDescribedBy = 'edit-user-role-err';
  } else if (isEditingSoleActiveAdmin === true) {
    editRoleDescribedBy = 'edit-user-role-hint';
  }

  return (
    <div className="section-stack">
      <header className="settings-page-header">
        <div className="settings-page-heading">
          <h1 className="settings-page-title">Users</h1>
          <p className="settings-page-subtitle">Admins and managers who can sign in to the Clockatoo console.</p>
        </div>
        <Button
          icon="add"
          onClick={openAddModal}
          variant="primary"
        >
          Add user
        </Button>
      </header>

      <div className="banner banner-info">
        Console users sign in to manage Clockatoo. They are separate from check-in staff in People. If an admin or manager also clocks in, add them separately under People.
      </div>

      {
        (bannerErrorState[0] !== undefined) && (
          <div className="banner banner-error" role="alert">{bannerErrorState[0]}</div>
        )
      }

      {
        (bannerSuccessState[0] !== undefined) && (
          <div className="banner banner-success" role="status">{bannerSuccessState[0]}</div>
        )
      }

      {
        (issuedLinkState[0] !== undefined) && (
          <section className="status-card highlight-card">
            <h3 className="status-card-title">
              {`Password link for ${issuedLinkState[0]['userName']}`}
            </h3>
            <p className="status-card-body">
              Share this one-time link directly with the user. Works once for 15 minutes.
            </p>
            <FieldLabel>
              <span>One-time link</span>
              <input
                className="monospace"
                id="issued-user-password-link"
                readOnly
                type="text"
                value={issuedLinkState[0]['url']}
              />
            </FieldLabel>
            <div className="button-row">
              <Button
                icon="copy"
                onClick={() => {
                  const link: Web_Views_UsersView_IssuedLinkValue = issuedLinkState[0];

                  if (link !== undefined && navigator['clipboard'] !== undefined) {
                    navigator['clipboard'].writeText(link['url']).then(() => {
                      showToast('Password link copied.', true);

                      return;
                    }).catch(() => undefined);
                  }

                  return;
                }}
                variant="primary"
              >
                Copy link
              </Button>
              <button
                className="button button-secondary"
                onClick={() => {
                  issuedLinkState[1](undefined);

                  return;
                }}
                type="button"
              >
                Done
              </button>
            </div>
          </section>
        )
      }

      <section className="status-card">
        <h3 className="status-card-title">Console users</h3>
        {
          (loadingState[0] === true) && (
            <p className="status-card-body">Loading users…</p>
          )
        }
        {
          loadingState[0] === false
          && usersState[0].length === 0
          && (
            <p className="status-card-body">No console users found.</p>
          )
        }
        {
          loadingState[0] === false
          && usersState[0].length > 0
          && (
            <div className="card-list">
              {usersState[0].map((user) => {
                const isCurrentUser: Web_Views_UsersView_Bool = user['id'] === props['currentUserId'];
                const isSoleActiveAdmin: Web_Views_UsersView_Bool = (
                  user['role'] === 'admin'
                  && user['status'] === 'active'
                  && activeAdminCount <= 1
                );
                const showArchiveButton: Web_Views_UsersView_Bool = (
                  user['status'] === 'active'
                  && isCurrentUser === false
                  && isSoleActiveAdmin === false
                );

                return (
                  <article className="list-card" key={user['id']}>
                    <div className="list-card-header">
                      <div>
                        <strong className="list-card-title">
                          {user['displayName']}
                          {(isCurrentUser === true) ? ' (you)' : ''}
                        </strong>
                        <p className="list-card-meta">
                          {formatUserMeta(user)}
                        </p>
                      </div>
                      <div className="badge-row">
                        {(user['hasPassword'] === true) ? (
                          <span className="checklist-badge checklist-badge-done">Password set</span>
                        ) : (
                          <span className="checklist-badge">No password</span>
                        )}
                      </div>
                    </div>

                    <div className="button-row">
                      {
                        (user['status'] === 'active') && (
                          <button
                            className="button button-small button-secondary"
                            onClick={() => {
                              handleIssuePasswordLink(user['id'], user['displayName']).catch(() => undefined);

                              return;
                            }}
                            type="button"
                          >
                            Password link
                          </button>
                        )
                      }

                      <button
                        className="button button-small button-secondary"
                        onClick={() => {
                          editingState[1](user);

                          editDisplayNameState[1](user['displayName']);

                          editUsernameState[1](user['username']);

                          editRoleState[1](user['role']);

                          editModalErrorState[1](undefined);

                          editFieldErrorsState[1]({});

                          return;
                        }}
                        type="button"
                      >
                        Edit
                      </button>

                      {
                        (showArchiveButton === true) && (
                          <button
                            className="button button-small button-secondary"
                            onClick={() => {
                              archivingUserState[1](user);

                              return;
                            }}
                            type="button"
                          >
                            Archive
                          </button>
                        )
                      }

                      {
                        (user['status'] === 'archived') && (
                          <button
                            className="button button-small button-secondary"
                            onClick={() => {
                              handleArchiveToggle(user['id'], 'active').catch(() => undefined);

                              return;
                            }}
                            type="button"
                          >
                            Restore
                          </button>
                        )
                      }
                    </div>
                  </article>
                );
              })}
            </div>
          )
        }
      </section>

      {
        (addModalOpenState[0] === true) && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                addBackdropPointerDownRef.current === true
                && event['target'] === event['currentTarget']
              ) {
                closeAddModal();
              }

              addBackdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_UsersView_Bool = event['target'] === event['currentTarget'];

              addBackdropPointerDownRef.current = isBackdrop;

              if (isBackdrop === true) {
                event.preventDefault();
              }

              return;
            }}
            role="presentation"
          >
            <section
              aria-labelledby={addDialogTitleId}
              aria-modal="true"
              className="dialog dialog-form"
              ref={addDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <div className="dialog-heading">
                <h2 id={addDialogTitleId}>Add user</h2>
                <button
                  aria-label="Close"
                  className="icon-button"
                  disabled={addBusyState[0]}
                  onClick={closeAddModal}
                  type="button"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              <form
                className="form-stack"
                noValidate
                onSubmit={(event) => {
                  handleAddUser(event).catch(() => undefined);

                  return;
                }}
              >
                {
                  (addModalErrorState[0] !== undefined) && (
                    <div className="form-error" ref={addErrorRef} role="alert" tabIndex={-1}>
                      <Icon name="warning" size={16} />
                      <span>{addModalErrorState[0]}</span>
                    </div>
                  )
                }

                <div className="form-grid-2">
                  <FieldLabel>
                    <span>Display name</span>
                    <input
                      aria-describedby={(addFieldErrorsState[0]['displayName'] !== undefined) ? 'add-user-display-name-err' : undefined}
                      aria-invalid={addFieldErrorsState[0]['displayName'] !== undefined}
                      id="add-user-display-name"
                      onChange={(event) => {
                        displayNameState[1](event['target']['value']);

                        addFieldErrorsState[1]((prev) => clearFieldError(prev, 'displayName'));

                        return;
                      }}
                      type="text"
                      value={displayNameState[0]}
                    />
                    <FieldError id="add-user-display-name-err" message={addFieldErrorsState[0]['displayName']} />
                  </FieldLabel>

                  <FieldLabel>
                    <span>Username</span>
                    <input
                      aria-describedby={(addFieldErrorsState[0]['username'] !== undefined) ? 'add-user-username-err' : undefined}
                      aria-invalid={addFieldErrorsState[0]['username'] !== undefined}
                      autoCapitalize="none"
                      id="add-user-username"
                      onChange={(event) => {
                        usernameState[1](event['target']['value']);

                        addFieldErrorsState[1]((prev) => clearFieldError(prev, 'username'));

                        return;
                      }}
                      spellCheck={false}
                      type="text"
                      value={usernameState[0]}
                    />
                    <FieldError id="add-user-username-err" message={addFieldErrorsState[0]['username']} />
                  </FieldLabel>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <span>Role</span>
                    <CustomSelect
                      describedBy={(addFieldErrorsState[0]['role'] !== undefined) ? 'add-user-role-err' : undefined}
                      id="add-user-role"
                      invalid={addFieldErrorsState[0]['role'] !== undefined}
                      label="Role"
                      onChange={(nextValue) => {
                        roleState[1](nextValue);

                        addFieldErrorsState[1]((prev) => clearFieldError(prev, 'role'));

                        return;
                      }}
                      options={userRoleOptions}
                      value={roleState[0]}
                    />
                    <FieldError id="add-user-role-err" message={addFieldErrorsState[0]['role']} />
                  </div>
                </div>

                <div className="dialog-actions">
                  <Button disabled={addBusyState[0]} onClick={closeAddModal}>Cancel</Button>
                  <Button disabled={addBusyState[0]} type="submit" variant="primary">
                    {(addBusyState[0] === true) ? 'Adding…' : 'Add user'}
                  </Button>
                </div>
              </form>
            </section>
          </div>
        )
      }

      {
        (editingState[0] !== undefined) && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                editBackdropPointerDownRef.current === true
                && event['target'] === event['currentTarget']
              ) {
                closeEditModal();
              }

              editBackdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_UsersView_Bool = event['target'] === event['currentTarget'];

              editBackdropPointerDownRef.current = isBackdrop;

              if (isBackdrop === true) {
                event.preventDefault();
              }

              return;
            }}
            role="presentation"
          >
            <section
              aria-labelledby={editDialogTitleId}
              aria-modal="true"
              className="dialog dialog-form"
              ref={editDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <div className="dialog-heading">
                <h2 id={editDialogTitleId}>{`Edit ${editingState[0]['displayName']}`}</h2>
                <button
                  aria-label="Close"
                  className="icon-button"
                  disabled={editBusyState[0]}
                  onClick={closeEditModal}
                  type="button"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              <form
                className="form-stack"
                noValidate
                onSubmit={(event) => {
                  handleSaveEdit(event).catch(() => undefined);

                  return;
                }}
              >
                {
                  (editModalErrorState[0] !== undefined) && (
                    <div className="form-error" ref={editErrorRef} role="alert" tabIndex={-1}>
                      <Icon name="warning" size={16} />
                      <span>{editModalErrorState[0]}</span>
                    </div>
                  )
                }

                <div className="form-grid-2">
                  <FieldLabel>
                    <span>Display name</span>
                    <input
                      aria-describedby={(editFieldErrorsState[0]['displayName'] !== undefined) ? 'edit-user-display-name-err' : undefined}
                      aria-invalid={editFieldErrorsState[0]['displayName'] !== undefined}
                      id="edit-user-display-name"
                      onChange={(event) => {
                        editDisplayNameState[1](event['target']['value']);

                        editFieldErrorsState[1]((prev) => clearFieldError(prev, 'displayName'));

                        return;
                      }}
                      type="text"
                      value={editDisplayNameState[0]}
                    />
                    <FieldError id="edit-user-display-name-err" message={editFieldErrorsState[0]['displayName']} />
                  </FieldLabel>

                  <FieldLabel>
                    <span>Username</span>
                    <input
                      aria-describedby={(editFieldErrorsState[0]['username'] !== undefined) ? 'edit-user-username-err' : undefined}
                      aria-invalid={editFieldErrorsState[0]['username'] !== undefined}
                      autoCapitalize="none"
                      id="edit-user-username"
                      onChange={(event) => {
                        editUsernameState[1](event['target']['value']);

                        editFieldErrorsState[1]((prev) => clearFieldError(prev, 'username'));

                        return;
                      }}
                      spellCheck={false}
                      type="text"
                      value={editUsernameState[0]}
                    />
                    <FieldError id="edit-user-username-err" message={editFieldErrorsState[0]['username']} />
                  </FieldLabel>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <span>Role</span>
                    <CustomSelect
                      describedBy={editRoleDescribedBy}
                      disabled={isEditingSoleActiveAdmin}
                      id="edit-user-role"
                      invalid={editFieldErrorsState[0]['role'] !== undefined}
                      label="Role"
                      onChange={(nextValue) => {
                        editRoleState[1](nextValue);

                        editFieldErrorsState[1]((prev) => clearFieldError(prev, 'role'));

                        return;
                      }}
                      options={userRoleOptions}
                      value={editRoleState[0]}
                    />
                    {
                      (isEditingSoleActiveAdmin === true) && (
                        <p className="field-hint" id="edit-user-role-hint">
                          At least one active administrator must remain. Add another administrator before changing this role.
                        </p>
                      )
                    }
                    <FieldError id="edit-user-role-err" message={editFieldErrorsState[0]['role']} />
                  </div>
                </div>

                <div className="dialog-actions">
                  <Button disabled={editBusyState[0]} onClick={closeEditModal}>Cancel</Button>
                  <Button disabled={editBusyState[0]} type="submit" variant="primary">
                    {(editBusyState[0] === true) ? 'Saving…' : 'Save changes'}
                  </Button>
                </div>
              </form>
            </section>
          </div>
        )
      }

      <ConfirmDialog
        busy={archiveBusyState[0]}
        busyLabel="Archiving…"
        confirmLabel="Archive user"
        error=""
        message="This signs out their active console sessions right away. You can restore them later."
        onCancel={() => {
          archivingUserState[1](undefined);

          return;
        }}
        onConfirm={() => {
          const target: Web_Views_UsersView_EditingUser = archivingUserState[0];

          if (target === undefined) {
            return;
          }

          archiveBusyState[1](true);

          handleArchiveToggle(target['id'], 'archived')
            .finally(() => {
              archiveBusyState[1](false);

              archivingUserState[1](undefined);

              return;
            })
            .catch(() => undefined);

          return;
        }}
        open={archivingUserState[0] !== undefined}
        title={(archivingUserState[0] === undefined) ? 'Archive user?' : `Archive ${archivingUserState[0]['displayName']}?`}
      />
    </div>
  );
}

/**
 * Users View - Format User Meta.
 *
 * Formats a console user's username, role label, and archived status into a
 * single readable metadata line for the Users list.
 *
 * @param {Web_Views_UsersView_FormatMeta_User} user - User.
 *
 * @returns {Web_Views_UsersView_FormatMeta_Returns}
 *
 * @since 1.0.0
 */
function formatUserMeta(user: Web_Views_UsersView_FormatMeta_User): Web_Views_UsersView_FormatMeta_Returns {
  const roleLabel: Web_Views_UsersView_FormatMeta_RoleLabel = (user['role'] === 'admin') ? 'Administrator' : 'Manager';
  const parts: Web_Views_UsersView_FormatMeta_Parts = [
    user['username'],
    roleLabel,
  ];

  if (user['status'] === 'archived') {
    parts.push('Archived');
  }

  return parts.join(' · ');
}
