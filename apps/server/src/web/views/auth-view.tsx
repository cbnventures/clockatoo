import { useState } from 'react';

import { appConfig } from '@/web/app-config.ts';
import { FieldError } from '@/web/components/form-controls.tsx';
import { FieldLabel } from '@/web/field-label.tsx';
import {
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
} from '@/web/lib/api.ts';
import {
  signInWithPasskey,
  submitSecondFactor,
} from '@/web/lib/security-api.ts';
import { passkeysSupported } from '@/web/passkeys.ts';
import { PasswordMeter } from '@/web/password-meter.tsx';
import {
  BrandMark,
  Button,
  Icon,
} from '@/web/primitives.tsx';

import type {
  Web_Views_AuthView_Bool,
  Web_Views_AuthView_BoolState,
  Web_Views_AuthView_ErrorState,
  Web_Views_AuthView_FieldErrorState,
  Web_Views_AuthView_FieldMap,
  Web_Views_AuthView_FirstAdminForm_Props,
  Web_Views_AuthView_FirstAdminForm_Returns,
  Web_Views_AuthView_HandleSubmit,
  Web_Views_AuthView_PersonResponse,
  Web_Views_AuthView_PersonResult,
  Web_Views_AuthView_SetPasswordForm_Props,
  Web_Views_AuthView_SetPasswordForm_Returns,
  Web_Views_AuthView_SignInResponse,
  Web_Views_AuthView_SignInResult,
  Web_Views_AuthView_StaffSignInForm_Props,
  Web_Views_AuthView_StaffSignInForm_Returns,
  Web_Views_AuthView_StringState,
  Web_Views_AuthView_VoidAsync,
} from '@/types/web/views/auth-view.d.ts';

/**
 * Auth View - First Admin Form.
 *
 * Guides the first administrator through creating their account using the
 * one-time setup code printed in the server log on initial start.
 *
 * @param {Web_Views_AuthView_FirstAdminForm_Props} props - Props.
 *
 * @returns {Web_Views_AuthView_FirstAdminForm_Returns}
 *
 * @since 1.0.0
 */
export function FirstAdminForm(props: Web_Views_AuthView_FirstAdminForm_Props): Web_Views_AuthView_FirstAdminForm_Returns {
  const setupCodeState: Web_Views_AuthView_StringState = useState('');
  const signInNameState: Web_Views_AuthView_StringState = useState('');
  const passwordState: Web_Views_AuthView_StringState = useState('');
  const confirmState: Web_Views_AuthView_StringState = useState('');
  const busyState: Web_Views_AuthView_BoolState = useState(false);
  const errorState: Web_Views_AuthView_ErrorState = useState<string | undefined>(undefined);
  const fieldErrorState: Web_Views_AuthView_FieldErrorState = useState({});

  /**
   * Auth View - First Admin Form - Handle Submit.
   *
   * Validates required fields inline and posts the one-time setup code and new
   * administrator credentials to create the first admin account.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSubmit: Web_Views_AuthView_HandleSubmit = async (event) => {
    event.preventDefault();

    errorState[1](undefined);

    const nextErrors: Web_Views_AuthView_FieldMap = {};

    if (setupCodeState[0].trim() === '') {
      Reflect.set(nextErrors, 'setupCode', 'Fill in this field.');
    }

    if (signInNameState[0].trim() === '') {
      Reflect.set(nextErrors, 'signInName', 'Fill in this field.');
    }

    if (passwordState[0].length < 12) {
      Reflect.set(nextErrors, 'password', 'Use at least 12 characters.');
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    if (passwordState[0] !== confirmState[0]) {
      fieldErrorState[1]({});

      errorState[1]('The two passwords don\'t match.');

      return;
    }

    busyState[1](true);

    errorState[1](undefined);

    fieldErrorState[1]({});

    const result: Web_Views_AuthView_PersonResult = await apiRequest<Web_Views_AuthView_PersonResponse>('/api/v1/auth/first-admin', {
      body: {
        password: passwordState[0],
        setupCode: setupCodeState[0].trim(),
        signInName: signInNameState[0].trim(),
      },
      method: 'POST',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not create the administrator account.');

      fieldErrorState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    await props.onSuccess();

    return;
  };

  return (
    <main className="auth-page">
      <div className="auth-column">
        <div className="brand">
          <BrandMark />
          <span>{appConfig['brandName']}</span>
        </div>

        <form
          className="auth-card"
          noValidate
          onSubmit={(event) => {
            handleSubmit(event).catch(() => undefined);

            return;
          }}
        >
          <div className="auth-heading">
            <h1>Set up your account</h1>
            <p>Enter the one-time code from the container log, then choose a username and password.</p>
          </div>

          <div className="auth-fields">
            <FieldLabel>
              <span>One-time code</span>
              <input
                aria-invalid={fieldErrorState[0]['setupCode'] !== undefined}
                autoComplete="one-time-code"
                className="monospace"
                id="first-admin-code"
                onChange={(event) => {
                  setupCodeState[1](event['target']['value']);

                  fieldErrorState[1]((prev) => clearFieldError(prev, 'setupCode'));

                  return;
                }}
                placeholder="XXXXX-XXXXX-XXXXX"
                spellCheck={false}
                type="text"
                value={setupCodeState[0]}
              />
              {(fieldErrorState[0]['setupCode'] !== undefined) ? (
                <FieldError id="first-admin-code-error" message={fieldErrorState[0]['setupCode']} />
              ) : (
                <small id="first-admin-code-hint">Find it with docker logs. A new code is printed each time the container restarts.</small>
              )}
            </FieldLabel>

            <FieldLabel>
              <span>Username</span>
              <input
                aria-invalid={fieldErrorState[0]['signInName'] !== undefined}
                autoCapitalize="none"
                autoComplete="username"
                id="first-admin-signin"
                onChange={(event) => {
                  signInNameState[1](event['target']['value']);

                  fieldErrorState[1]((prev) => clearFieldError(prev, 'signInName'));

                  return;
                }}
                spellCheck={false}
                type="text"
                value={signInNameState[0]}
              />
              <FieldError id="first-admin-signin-error" message={fieldErrorState[0]['signInName']} />
            </FieldLabel>

            <FieldLabel>
              <span>Password</span>
              <input
                aria-invalid={fieldErrorState[0]['password'] !== undefined}
                autoComplete="new-password"
                id="first-admin-password"
                onChange={(event) => {
                  passwordState[1](event['target']['value']);

                  fieldErrorState[1]((prev) => clearFieldError(prev, 'password'));

                  return;
                }}
                type="password"
                value={passwordState[0]}
              />
              <PasswordMeter
                hints={[signInNameState[0]]}
                issue={(fieldErrorState[0]['password'] === undefined) ? null : <FieldError id="first-admin-password-error" message={fieldErrorState[0]['password']} />}
                password={passwordState[0]}
              />
            </FieldLabel>

            <FieldLabel>
              <span>Confirm password</span>
              <input
                autoComplete="new-password"
                id="first-admin-confirm"
                onChange={(event) => {
                  confirmState[1](event['target']['value']);

                  return;
                }}
                type="password"
                value={confirmState[0]}
              />
            </FieldLabel>
          </div>

          {
            (props['insecureHttpBlocked'] === true) && (
              <div className="form-error" role="alert">
                <Icon name="warning" size={16} />
                <span>Plain HTTP sign-in is blocked from other devices. Use a secure HTTPS address, open on localhost, or set ALLOW_INSECURE_HTTP=true for first setup.</span>
              </div>
            )
          }

          {
            (errorState[0] !== undefined) && (
              <div className="form-error" role="alert">
                <Icon name="warning" size={16} />
                <span>{errorState[0]}</span>
              </div>
            )
          }

          <Button
            block
            disabled={busyState[0] === true || props['insecureHttpBlocked'] === true}
            type="submit"
            variant="primary"
          >
            {(busyState[0] === true) ? 'Please wait…' : 'Create account'}
          </Button>
        </form>
      </div>
    </main>
  );
}

/**
 * Auth View - Set Password Form.
 *
 * Redeems a one-time set-password link delivered after the URL hash fragment
 * so a manager or administrator can choose a new 12-character password.
 *
 * @param {Web_Views_AuthView_SetPasswordForm_Props} props - Props.
 *
 * @returns {Web_Views_AuthView_SetPasswordForm_Returns}
 *
 * @since 1.0.0
 */
export function SetPasswordForm(props: Web_Views_AuthView_SetPasswordForm_Props): Web_Views_AuthView_SetPasswordForm_Returns {
  const passwordState: Web_Views_AuthView_StringState = useState('');
  const confirmState: Web_Views_AuthView_StringState = useState('');
  const busyState: Web_Views_AuthView_BoolState = useState(false);
  const errorState: Web_Views_AuthView_ErrorState = useState<string | undefined>(undefined);
  const fieldErrorState: Web_Views_AuthView_FieldErrorState = useState({});

  /**
   * Auth View - Set Password Form - Handle Submit.
   *
   * Validates password length and confirmation inline and posts the one-time
   * link token to set a manager or administrator password.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSubmit: Web_Views_AuthView_HandleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_AuthView_FieldMap = {};

    if (passwordState[0].length < 12) {
      Reflect.set(nextErrors, 'password', 'Use at least 12 characters.');
    }

    if (confirmState[0] !== passwordState[0]) {
      Reflect.set(nextErrors, 'confirm', 'The two passwords don\'t match.');
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    errorState[1](undefined);

    fieldErrorState[1]({});

    const result: Web_Views_AuthView_PersonResult = await apiRequest<Web_Views_AuthView_PersonResponse>('/api/v1/auth/set-password', {
      body: {
        password: passwordState[0],
        token: props['token'],
      },
      method: 'POST',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not set your password.');

      fieldErrorState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    await props.onSuccess();

    return;
  };

  return (
    <main className="auth-page">
      <div className="auth-column">
        <div className="brand">
          <BrandMark />
          <span>{appConfig['brandName']}</span>
        </div>

        <form
          className="auth-card"
          noValidate
          onSubmit={(event) => {
            handleSubmit(event).catch(() => undefined);

            return;
          }}
        >
          <div className="auth-heading">
            <h1>Set your password</h1>
            <p>Choose a password with at least 12 characters. This link works once.</p>
          </div>

          <div className="auth-fields">
            <FieldLabel>
              <span>New password</span>
              <input
                aria-invalid={fieldErrorState[0]['password'] !== undefined}
                autoComplete="new-password"
                id="set-password-new"
                onChange={(event) => {
                  passwordState[1](event['target']['value']);

                  fieldErrorState[1]((prev) => clearFieldError(prev, 'password'));

                  return;
                }}
                type="password"
                value={passwordState[0]}
              />
              <PasswordMeter
                issue={(fieldErrorState[0]['password'] === undefined) ? null : <FieldError id="set-password-new-error" message={fieldErrorState[0]['password']} />}
                password={passwordState[0]}
              />
            </FieldLabel>

            <FieldLabel>
              <span>Confirm password</span>
              <input
                aria-invalid={fieldErrorState[0]['confirm'] !== undefined}
                autoComplete="new-password"
                id="set-password-confirm"
                onChange={(event) => {
                  confirmState[1](event['target']['value']);

                  fieldErrorState[1]((prev) => clearFieldError(prev, 'confirm'));

                  return;
                }}
                type="password"
                value={confirmState[0]}
              />
              <FieldError id="set-password-confirm-error" message={fieldErrorState[0]['confirm']} />
            </FieldLabel>
          </div>

          {
            (props['insecureHttpBlocked'] === true) && (
              <div className="form-error" role="alert">
                <Icon name="warning" size={16} />
                <span>Plain HTTP sign-in is blocked from other devices. Use a secure HTTPS address, open on localhost, or set ALLOW_INSECURE_HTTP=true for first setup.</span>
              </div>
            )
          }

          {
            (errorState[0] !== undefined) && (
              <div className="form-error" role="alert">
                <Icon name="warning" size={16} />
                <span>{errorState[0]}</span>
              </div>
            )
          }

          <Button
            block
            disabled={busyState[0] === true || props['insecureHttpBlocked'] === true}
            type="submit"
            variant="primary"
          >
            {(busyState[0] === true) ? 'Please wait…' : 'Save password'}
          </Button>

          <button
            className="text-button auth-back"
            onClick={props['onCancel']}
            type="button"
          >
            Cancel
          </button>
        </form>
      </div>
    </main>
  );
}

/**
 * Auth View - Staff Sign In Form.
 *
 * Allows administrators and managers to sign in with their username and
 * password (plus optional TOTP 2FA step) or a registered WebAuthn passkey.
 *
 * @param {Web_Views_AuthView_StaffSignInForm_Props} props - Props.
 *
 * @returns {Web_Views_AuthView_StaffSignInForm_Returns}
 *
 * @since 1.0.0
 */
export function StaffSignInForm(props: Web_Views_AuthView_StaffSignInForm_Props): Web_Views_AuthView_StaffSignInForm_Returns {
  const signInNameState: Web_Views_AuthView_StringState = useState('');
  const passwordState: Web_Views_AuthView_StringState = useState('');
  const challengeIdState: Web_Views_AuthView_StringState = useState('');
  const secondFactorCodeState: Web_Views_AuthView_StringState = useState('');
  const busyState: Web_Views_AuthView_BoolState = useState(false);
  const errorState: Web_Views_AuthView_ErrorState = useState<string | undefined>(undefined);
  const fieldErrorState: Web_Views_AuthView_FieldErrorState = useState({});

  const secondFactorStep: Web_Views_AuthView_Bool = challengeIdState[0] !== '';
  const showPasskey: Web_Views_AuthView_Bool = (
    secondFactorStep === false
    && props['insecureHttpBlocked'] === false
    && passkeysSupported() === true
  );

  /**
   * Auth View - Staff Sign In Form - Handle Submit.
   *
   * Submits console password credentials or completes the second-factor TOTP
   * or recovery code step when authenticator 2FA is active.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSubmit: Web_Views_AuthView_HandleSubmit = async (event) => {
    event.preventDefault();

    if (secondFactorStep === true) {
      if (secondFactorCodeState[0].trim() === '') {
        fieldErrorState[1]({ code: 'Enter your code.' });

        errorState[1]('Check the highlighted fields.');

        return;
      }

      busyState[1](true);

      errorState[1](undefined);

      fieldErrorState[1]({});

      try {
        await submitSecondFactor(challengeIdState[0], secondFactorCodeState[0]);

        await props.onSuccess();
      } catch (error) {
        errorState[1]((error instanceof Error) ? error['message'] : 'That code does not match. Try again.');
      } finally {
        busyState[1](false);
      }

      return;
    }

    const nextErrors: Web_Views_AuthView_FieldMap = {};

    if (signInNameState[0].trim() === '') {
      Reflect.set(nextErrors, 'signInName', 'Fill in this field.');
    }

    if (passwordState[0] === '') {
      Reflect.set(nextErrors, 'password', 'Fill in this field.');
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    errorState[1](undefined);

    fieldErrorState[1]({});

    const result: Web_Views_AuthView_SignInResult = await apiRequest<Web_Views_AuthView_SignInResponse>('/api/v1/auth/sign-in', {
      body: {
        password: passwordState[0],
        signInName: signInNameState[0].trim(),
      },
      method: 'POST',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Sign-in failed. Try again.');

      fieldErrorState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    if (
      result['data'] !== undefined
      && result['data']['secondFactorRequired'] === true
      && typeof result['data']['challengeId'] === 'string'
    ) {
      challengeIdState[1](result['data']['challengeId']);

      passwordState[1]('');

      secondFactorCodeState[1]('');

      return;
    }

    await props.onSuccess();

    return;
  };

  /**
   * Auth View - Staff Sign In Form - Handle Passkey Sign In.
   *
   * Runs the browser WebAuthn passkey sign-in flow and refreshes the session
   * when the server verifies the assertion.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handlePasskeySignIn: Web_Views_AuthView_VoidAsync = async () => {
    busyState[1](true);

    errorState[1](undefined);

    fieldErrorState[1]({});

    try {
      await signInWithPasskey();

      await props.onSuccess();
    } catch (error) {
      errorState[1]((error instanceof Error) ? error['message'] : 'Passkey sign-in failed.');
    } finally {
      busyState[1](false);
    }

    return;
  };

  return (
    <main className="auth-page">
      <div className="auth-column">
        <div className="brand">
          <BrandMark />
          <span>{appConfig['brandName']}</span>
        </div>

        <form
          className="auth-card"
          noValidate
          onSubmit={(event) => {
            handleSubmit(event).catch(() => undefined);

            return;
          }}
        >
          <div className="auth-heading">
            <h1>{(secondFactorStep === true) ? 'Enter your code' : 'Sign in'}</h1>
            <p>
              {(secondFactorStep === true) ? 'Open your authenticator app and enter the 6‑digit code, or use one of your recovery codes.' : 'Use your account to continue.'}
            </p>
          </div>

          <div className="auth-fields">
            {(secondFactorStep === true) ? (
              <FieldLabel>
                <span>Code</span>
                <input
                  aria-invalid={fieldErrorState[0]['code'] !== undefined}
                  autoComplete="one-time-code"
                  className="monospace"
                  id="sign-in-second-factor"
                  inputMode="text"
                  onChange={(event) => {
                    secondFactorCodeState[1](event['target']['value']);

                    fieldErrorState[1]((prev) => clearFieldError(prev, 'code'));

                    return;
                  }}
                  placeholder="123456 or XXXXX-XXXXX"
                  spellCheck={false}
                  type="text"
                  value={secondFactorCodeState[0]}
                />
                <FieldError id="sign-in-second-factor-error" message={fieldErrorState[0]['code']} />
              </FieldLabel>
            ) : (
              <>
                <FieldLabel>
                  <span>Username</span>
                  <input
                    aria-invalid={fieldErrorState[0]['signInName'] !== undefined}
                    autoCapitalize="none"
                    autoComplete="username webauthn"
                    id="sign-in-name"
                    onChange={(event) => {
                      signInNameState[1](event['target']['value']);

                      fieldErrorState[1]((prev) => clearFieldError(prev, 'signInName'));

                      return;
                    }}
                    spellCheck={false}
                    type="text"
                    value={signInNameState[0]}
                  />
                  <FieldError id="sign-in-name-error" message={fieldErrorState[0]['signInName']} />
                </FieldLabel>

                <FieldLabel>
                  <span>Password</span>
                  <input
                    aria-invalid={fieldErrorState[0]['password'] !== undefined}
                    autoComplete="current-password"
                    id="sign-in-password"
                    onChange={(event) => {
                      passwordState[1](event['target']['value']);

                      fieldErrorState[1]((prev) => clearFieldError(prev, 'password'));

                      return;
                    }}
                    type="password"
                    value={passwordState[0]}
                  />
                  <FieldError id="sign-in-password-error" message={fieldErrorState[0]['password']} />
                </FieldLabel>
              </>
            )}
          </div>

          {
            (props['insecureHttpBlocked'] === true) && (
              <div className="form-error" role="alert">
                <Icon name="warning" size={16} />
                <span>Sign-in over plain HTTP is disabled on this address. Open this page over HTTPS, on localhost, or set ALLOW_INSECURE_HTTP=true during first setup.</span>
              </div>
            )
          }

          {
            (errorState[0] !== undefined) && (
              <div className="form-error" role="alert">
                <Icon name="warning" size={16} />
                <span>{errorState[0]}</span>
              </div>
            )
          }

          <Button
            block
            disabled={busyState[0] === true || props['insecureHttpBlocked'] === true}
            type="submit"
            variant="primary"
          >
            {(busyState[0] === true) ? 'Please wait…' : undefined}
            {(busyState[0] === false && secondFactorStep === true) ? 'Verify' : undefined}
            {(busyState[0] === false && secondFactorStep === false) ? 'Sign in' : undefined}
          </Button>

          {
            (showPasskey === true) && (
              <>
                <div className="auth-divider"><span>or</span></div>
                <Button
                  block
                  disabled={busyState[0] === true}
                  icon="key"
                  onClick={() => {
                    handlePasskeySignIn().catch(() => undefined);

                    return;
                  }}
                >
                  Sign in with a passkey
                </Button>
              </>
            )
          }

          {
            (secondFactorStep === true) && (
              <button
                className="text-button auth-back"
                onClick={() => {
                  challengeIdState[1]('');

                  secondFactorCodeState[1]('');

                  errorState[1](undefined);

                  fieldErrorState[1]({});

                  return;
                }}
                type="button"
              >
                Start over
              </button>
            )
          }
        </form>
      </div>
    </main>
  );
}
