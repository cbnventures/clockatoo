import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';

import {
  resolveClientAddress,
  toRateLimitKey,
} from '../lib/client-ip.js';
import {
  getRequestHostname,
  getWebauthnConfiguration,
  isPasskeyAvailable,
  sendError,
} from '../lib/http.js';
import {
  createPasskeyRegistrationOptions,
  verifyPasskeyRegistration,
} from '../lib/passkeys.js';
import { Runner as Qr } from '../lib/qr.js';
import {
  buildRequestContext,
  formatZodIssues,
  requireStaffRole,
} from '../lib/request-context.js';
import {
  changeOwnPassword,
  changeOwnUsername,
  confirmPersonPassword,
  createPasskey,
  createWebauthnCeremony,
  disableTotp,
  enableTotp,
  getAccountSecurity,
  getTotpEnrollment,
  hasTotp,
  listPasskeys,
  removePasskey,
  replaceRecoveryCodes,
  startTotpEnrollment,
  takeWebauthnCeremony,
} from '../lib/security.js';
import {
  createTotpUri,
  generateTotpSecret,
  verifyTotpCode,
} from '../lib/totp.js';

import type {
  Routes_Security_PasskeyIdSchema,
  Routes_Security_PasskeyRegisterStartSchema,
  Routes_Security_PasskeyRegisterVerifySchema,
  Routes_Security_PasswordChangeSchema,
  Routes_Security_PasswordConfirmationSchema,
  Routes_Security_RegisterSecurityRoutes_App,
  Routes_Security_RegisterSecurityRoutes_Ceremony,
  Routes_Security_RegisterSecurityRoutes_CeremonyId,
  Routes_Security_RegisterSecurityRoutes_Configuration,
  Routes_Security_RegisterSecurityRoutes_Context,
  Routes_Security_RegisterSecurityRoutes_Credential,
  Routes_Security_RegisterSecurityRoutes_ExpiresAt,
  Routes_Security_RegisterSecurityRoutes_Limiter,
  Routes_Security_RegisterSecurityRoutes_MatchedStep,
  Routes_Security_RegisterSecurityRoutes_Message,
  Routes_Security_RegisterSecurityRoutes_Options,
  Routes_Security_RegisterSecurityRoutes_OriginContext,
  Routes_Security_RegisterSecurityRoutes_Passkey,
  Routes_Security_RegisterSecurityRoutes_PasskeyId,
  Routes_Security_RegisterSecurityRoutes_PasskeyOptions,
  Routes_Security_RegisterSecurityRoutes_PasskeyStartParsed,
  Routes_Security_RegisterSecurityRoutes_PasskeyVerifyParsed,
  Routes_Security_RegisterSecurityRoutes_PasswordChangeParsed,
  Routes_Security_RegisterSecurityRoutes_PasswordConfirmParsed,
  Routes_Security_RegisterSecurityRoutes_PendingSecret,
  Routes_Security_RegisterSecurityRoutes_QrCode,
  Routes_Security_RegisterSecurityRoutes_Records,
  Routes_Security_RegisterSecurityRoutes_RecoveryCodes,
  Routes_Security_RegisterSecurityRoutes_Resolved,
  Routes_Security_RegisterSecurityRoutes_Result,
  Routes_Security_RegisterSecurityRoutes_Returns,
  Routes_Security_RegisterSecurityRoutes_Secret,
  Routes_Security_RegisterSecurityRoutes_Staff,
  Routes_Security_RegisterSecurityRoutes_TotpEnableParsed,
  Routes_Security_RegisterSecurityRoutes_Uri,
  Routes_Security_RegisterSecurityRoutes_UsernameChangeParsed,
  Routes_Security_RegisterSecurityRoutes_ValidPassword,
  Routes_Security_TotpEnableSchema,
  Routes_Security_UsernameChangeSchema,
} from '../types/routes/security.d.ts';

/**
 * Routes - Security - Password Change Schema.
 *
 * Validates current password and 12-character minimum new password submitted
 * by a signed-in manager or administrator.
 *
 * @since 1.0.0
 */
const passwordChangeSchema: Routes_Security_PasswordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Fill in this field.').max(256),
  newPassword: z.string().min(12, 'Use at least 12 characters.').max(256),
});

/**
 * Routes - Security - Username Change Schema.
 *
 * Validates the new username and current password submitted by a signed-in
 * manager or administrator.
 *
 * @since 1.0.0
 */
const usernameChangeSchema: Routes_Security_UsernameChangeSchema = z.object({
  password: z.string().min(1, 'Enter your password.').max(256),
  username: z.string().trim().min(1, 'Enter a username.').max(80),
});

/**
 * Routes - Security - Password Confirmation Schema.
 *
 * Validates current password confirmation required before sensitive account
 * security mutations such as 2FA changes or passkey removal.
 *
 * @since 1.0.0
 */
const passwordConfirmationSchema: Routes_Security_PasswordConfirmationSchema = z.object({
  password: z.string().min(1, 'Enter your password.').max(256),
});

/**
 * Routes - Security - Totp Enable Schema.
 *
 * Validates the 6-digit code entered during authenticator app setup before
 * activating TOTP and issuing recovery codes.
 *
 * @since 1.0.0
 */
const totpEnableSchema: Routes_Security_TotpEnableSchema = z.object({
  code: z.string().trim().refine(
    (value) => value.length === 6 && Array.from(value).every((character) => character >= '0' && character <= '9') === true,
    'Enter the 6-digit code from your app.',
  ),
});

/**
 * Routes - Security - Passkey Register Start Schema.
 *
 * Validates the passkey label and current password when starting a new
 * WebAuthn passkey registration ceremony.
 *
 * @since 1.0.0
 */
const passkeyRegisterStartSchema: Routes_Security_PasskeyRegisterStartSchema = z.object({
  name: z.string().trim().min(1, 'Fill in this field.').max(80),
  password: z.string().min(1, 'Enter your password.').max(256),
});

/**
 * Routes - Security - Passkey Register Verify Schema.
 *
 * Validates the ceremony identifier and WebAuthn attestation payload returned
 * by the browser after passkey creation.
 *
 * @since 1.0.0
 */
const passkeyRegisterVerifySchema: Routes_Security_PasskeyRegisterVerifySchema = z.object({
  ceremonyId: z.string().trim().min(1).max(200),
  credential: z.object({
    authenticatorAttachment: z.string().nullable().optional(),
    clientExtensionResults: z.record(z.string(), z.unknown()).optional(),
    id: z.string().min(1).max(512),
    rawId: z.string().min(1).max(512),
    response: z.object({
      attestationObject: z.string().min(1).max(16384),
      clientDataJSON: z.string().min(1).max(8192),
      transports: z.array(z.string().max(40)).max(10).optional(),
    }),
    type: z.literal('public-key'),
  }),
});

/**
 * Routes - Security - Passkey ID Schema.
 *
 * Validates a passkey credential identifier path parameter before deleting
 * a stored passkey record.
 *
 * @since 1.0.0
 */
const passkeyIdSchema: Routes_Security_PasskeyIdSchema = z.string().min(1).max(512);

/**
 * Routes - Security - Register Security Routes.
 *
 * Mounts account security routes for signed-in managers and administrators:
 * own-password change, TOTP 2FA setup/enable/disable, recovery codes, and
 * WebAuthn passkeys.
 *
 * @param {Routes_Security_RegisterSecurityRoutes_App}     app     - App.
 * @param {Routes_Security_RegisterSecurityRoutes_Options} options - Options.
 *
 * @returns {Routes_Security_RegisterSecurityRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerSecurityRoutes(app: Routes_Security_RegisterSecurityRoutes_App, options: Routes_Security_RegisterSecurityRoutes_Options): Routes_Security_RegisterSecurityRoutes_Returns {
  const securityLimiter: Routes_Security_RegisterSecurityRoutes_Limiter = rateLimit({
    handler: (_request, response) => {
      sendError(response, 429, 'rate_limited', 'Too many attempts. Wait a few minutes and try again.');

      return;
    },
    keyGenerator: (request) => {
      const resolved: Routes_Security_RegisterSecurityRoutes_Resolved = resolveClientAddress(
        request.socket.remoteAddress,
        request.headers,
        options['config']['trustedProxies'],
        options['config']['clientIpHeader'],
      );

      return toRateLimitKey(resolved['address']);
    },
    legacyHeaders: false,
    limit: 30,
    standardHeaders: false,
    validate: false,
    windowMs: 15 * 60 * 1000,
  });

  app.get('/api/v1/auth/security', (request, response) => {
    const records: Routes_Security_RegisterSecurityRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Security_RegisterSecurityRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Security_RegisterSecurityRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const originContext: Routes_Security_RegisterSecurityRoutes_OriginContext = {
      headers: request.headers,
      isEncrypted: Reflect.get(request.socket, 'encrypted') === true,
      proxyTrusted: context['resolved']['proxyTrusted'],
    };

    response.json({
      ...getAccountSecurity(records, staff['person']['id']),
      hostname: getRequestHostname(originContext),
      passkeysAvailable: isPasskeyAvailable(originContext),
    });

    return;
  });

  app.post('/api/v1/auth/password', securityLimiter, async (request, response) => {
    const records: Routes_Security_RegisterSecurityRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Security_RegisterSecurityRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Security_RegisterSecurityRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Security_RegisterSecurityRoutes_PasswordChangeParsed = passwordChangeSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 422, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      await changeOwnPassword(records, {
        currentPassword: parsed['data']['currentPassword'],
        currentSessionId: staff['sessionId'],
        newPassword: parsed['data']['newPassword'],
        personId: staff['person']['id'],
      }, options['clock']);

      response.sendStatus(204);
    } catch (error) {
      const message: Routes_Security_RegisterSecurityRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not change the password.';

      if (message === 'That password is incorrect.') {
        sendError(response, 422, 'password_incorrect', message, [{
          field: 'currentPassword',
          message,
        }]);

        return;
      }

      sendError(response, 400, 'password_change_failed', message);
    }

    return;
  });

  app.post('/api/v1/auth/username', securityLimiter, async (request, response) => {
    const records: Routes_Security_RegisterSecurityRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Security_RegisterSecurityRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Security_RegisterSecurityRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Security_RegisterSecurityRoutes_UsernameChangeParsed = usernameChangeSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 422, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      await changeOwnUsername(records, {
        newUsername: parsed['data']['username'],
        password: parsed['data']['password'],
        personId: staff['person']['id'],
      }, options['clock']);

      response.sendStatus(204);
    } catch (error) {
      const message: Routes_Security_RegisterSecurityRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not change the username.';

      if (message === 'That password is incorrect.') {
        sendError(response, 422, 'password_incorrect', message, [{
          field: 'password',
          message,
        }]);

        return;
      }

      if (message === 'That username is already in use.') {
        sendError(response, 409, 'username_taken', message, [{
          field: 'username',
          message,
        }]);

        return;
      }

      sendError(response, 400, 'username_change_failed', message);
    }

    return;
  });

  app.post('/api/v1/auth/totp/setup', securityLimiter, async (request, response) => {
    const records: Routes_Security_RegisterSecurityRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Security_RegisterSecurityRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Security_RegisterSecurityRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Security_RegisterSecurityRoutes_PasswordConfirmParsed = passwordConfirmationSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 422, 'validation_error', 'Enter your password.', formatZodIssues(parsed['error']));

      return;
    }

    const validPassword: Routes_Security_RegisterSecurityRoutes_ValidPassword = await confirmPersonPassword(records, staff['person']['id'], parsed['data']['password']);

    if (validPassword === false) {
      sendError(response, 422, 'password_incorrect', 'That password is incorrect.', [{
        field: 'password',
        message: 'That password is incorrect.',
      }]);

      return;
    }

    if (hasTotp(records, staff['person']['id']) === true) {
      sendError(response, 409, 'totp_enabled', 'The authenticator app is already on.');

      return;
    }

    const secret: Routes_Security_RegisterSecurityRoutes_Secret = generateTotpSecret();
    const uri: Routes_Security_RegisterSecurityRoutes_Uri = createTotpUri(secret, staff['person']['signInName'] ?? staff['person']['displayName']);
    const qrCode: Routes_Security_RegisterSecurityRoutes_QrCode = await Qr.toDataUrl(uri);
    const expiresAt: Routes_Security_RegisterSecurityRoutes_ExpiresAt = startTotpEnrollment(records, staff['person']['id'], secret, options['clock']);

    response.json({
      expiresAt,
      qrCode,
      secret,
      uri,
    });

    return;
  });

  app.post('/api/v1/auth/totp/enable', securityLimiter, (request, response) => {
    const records: Routes_Security_RegisterSecurityRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Security_RegisterSecurityRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Security_RegisterSecurityRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Security_RegisterSecurityRoutes_TotpEnableParsed = totpEnableSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 422, 'validation_error', 'Enter the 6-digit code from your app.', formatZodIssues(parsed['error']));

      return;
    }

    const secret: Routes_Security_RegisterSecurityRoutes_PendingSecret = getTotpEnrollment(records, staff['person']['id'], options['clock']);

    if (secret === undefined) {
      sendError(response, 409, 'totp_setup_expired', 'Authenticator setup expired. Start again.');

      return;
    }

    const matchedStep: Routes_Security_RegisterSecurityRoutes_MatchedStep = verifyTotpCode(secret, parsed['data']['code'], options['clock'].now().getTime());

    if (matchedStep === undefined) {
      sendError(response, 422, 'code_invalid', 'That code does not match. Check the time on your device and try again.', [{
        field: 'code',
        message: 'That code does not match. Check the time on your device and try again.',
      }]);

      return;
    }

    const recoveryCodes: Routes_Security_RegisterSecurityRoutes_RecoveryCodes = enableTotp(records, staff['person']['id'], secret, matchedStep, options['clock']);

    if (recoveryCodes === undefined) {
      sendError(response, 401, 'authentication_required', 'Sign in to continue.');

      return;
    }

    response.json({ recoveryCodes });

    return;
  });

  app.post('/api/v1/auth/totp/disable', securityLimiter, async (request, response) => {
    const records: Routes_Security_RegisterSecurityRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Security_RegisterSecurityRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Security_RegisterSecurityRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Security_RegisterSecurityRoutes_PasswordConfirmParsed = passwordConfirmationSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 422, 'validation_error', 'Enter your password.', formatZodIssues(parsed['error']));

      return;
    }

    const validPassword: Routes_Security_RegisterSecurityRoutes_ValidPassword = await confirmPersonPassword(records, staff['person']['id'], parsed['data']['password']);

    if (validPassword === false) {
      sendError(response, 422, 'password_incorrect', 'That password is incorrect.', [{
        field: 'password',
        message: 'That password is incorrect.',
      }]);

      return;
    }

    const result: Routes_Security_RegisterSecurityRoutes_Result = disableTotp(records, staff['person']['id'], options['clock']);

    if (result === 'not-found') {
      sendError(response, 409, 'totp_disabled', 'The authenticator app is already off.');

      return;
    }

    response.sendStatus(204);

    return;
  });

  app.post('/api/v1/auth/recovery-codes', securityLimiter, async (request, response) => {
    const records: Routes_Security_RegisterSecurityRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Security_RegisterSecurityRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Security_RegisterSecurityRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Security_RegisterSecurityRoutes_PasswordConfirmParsed = passwordConfirmationSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 422, 'validation_error', 'Enter your password.', formatZodIssues(parsed['error']));

      return;
    }

    const validPassword: Routes_Security_RegisterSecurityRoutes_ValidPassword = await confirmPersonPassword(records, staff['person']['id'], parsed['data']['password']);

    if (validPassword === false) {
      sendError(response, 422, 'password_incorrect', 'That password is incorrect.', [{
        field: 'password',
        message: 'That password is incorrect.',
      }]);

      return;
    }

    const recoveryCodes: Routes_Security_RegisterSecurityRoutes_RecoveryCodes = replaceRecoveryCodes(records, staff['person']['id'], options['clock']);

    if (recoveryCodes === undefined) {
      sendError(response, 409, 'totp_disabled', 'Turn on the authenticator app first.');

      return;
    }

    response.json({ recoveryCodes });

    return;
  });

  app.post('/api/v1/auth/passkeys/register/options', securityLimiter, async (request, response) => {
    const records: Routes_Security_RegisterSecurityRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Security_RegisterSecurityRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Security_RegisterSecurityRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Security_RegisterSecurityRoutes_PasskeyStartParsed = passkeyRegisterStartSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 422, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    const originContext: Routes_Security_RegisterSecurityRoutes_OriginContext = {
      headers: request.headers,
      isEncrypted: Reflect.get(request.socket, 'encrypted') === true,
      proxyTrusted: context['resolved']['proxyTrusted'],
    };

    if (isPasskeyAvailable(originContext) === false) {
      sendError(response, 409, 'passkeys_unavailable', 'Passkeys need https and a domain name. Open this page at its domain, or use your password.');

      return;
    }

    const validPassword: Routes_Security_RegisterSecurityRoutes_ValidPassword = await confirmPersonPassword(records, staff['person']['id'], parsed['data']['password']);

    if (validPassword === false) {
      sendError(response, 422, 'password_incorrect', 'That password is incorrect.', [{
        field: 'password',
        message: 'That password is incorrect.',
      }]);

      return;
    }

    const configuration: Routes_Security_RegisterSecurityRoutes_Configuration = getWebauthnConfiguration(originContext, 'Clockatoo');
    const passkeyOptions: Routes_Security_RegisterSecurityRoutes_PasskeyOptions = await createPasskeyRegistrationOptions(
      configuration,
      {
        displayName: staff['person']['displayName'],
        id: staff['person']['id'],
        username: staff['person']['signInName'] ?? staff['person']['displayName'],
      },
      listPasskeys(records, staff['person']['id']),
    );
    const ceremonyId: Routes_Security_RegisterSecurityRoutes_CeremonyId = createWebauthnCeremony(records, {
      challenge: passkeyOptions['challenge'],
      kind: 'registration',
      name: parsed['data']['name'],
      origin: configuration['origin'],
      personId: staff['person']['id'],
      rpId: configuration['rpId'],
    }, options['clock']);

    response.json({
      ceremonyId,
      options: passkeyOptions,
    });

    return;
  });

  app.post('/api/v1/auth/passkeys/register/verify', securityLimiter, async (request, response) => {
    const records: Routes_Security_RegisterSecurityRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Security_RegisterSecurityRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Security_RegisterSecurityRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const parsed: Routes_Security_RegisterSecurityRoutes_PasskeyVerifyParsed = passkeyRegisterVerifySchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 422, 'passkey_invalid', 'The passkey could not be verified. Try again.');

      return;
    }

    const originContext: Routes_Security_RegisterSecurityRoutes_OriginContext = {
      headers: request.headers,
      isEncrypted: Reflect.get(request.socket, 'encrypted') === true,
      proxyTrusted: context['resolved']['proxyTrusted'],
    };
    const ceremony: Routes_Security_RegisterSecurityRoutes_Ceremony = takeWebauthnCeremony(records, parsed['data']['ceremonyId'], 'registration', options['clock']);
    const configuration: Routes_Security_RegisterSecurityRoutes_Configuration = getWebauthnConfiguration(originContext, 'Clockatoo');

    if (
      ceremony === undefined
      || ceremony['personId'] !== staff['person']['id']
      || ceremony['rpId'] !== configuration['rpId']
      || ceremony['origin'] !== configuration['origin']
    ) {
      sendError(response, 409, 'passkey_ceremony_invalid', 'That passkey request expired. Try again.');

      return;
    }

    const credential: Routes_Security_RegisterSecurityRoutes_Credential = await verifyPasskeyRegistration(configuration, parsed['data']['credential'], ceremony['challenge']);

    if (credential === undefined) {
      sendError(response, 422, 'passkey_invalid', 'The passkey could not be verified. Try again.');

      return;
    }

    const result: Routes_Security_RegisterSecurityRoutes_Result = createPasskey(records, {
      backedUp: credential['backedUp'],
      counter: credential['counter'],
      deviceType: credential['deviceType'],
      hostname: ceremony['rpId'],
      id: credential['id'],
      name: ceremony['name'] ?? 'Passkey',
      personId: staff['person']['id'],
      publicKey: credential['publicKey'],
      transports: credential['transports'],
    }, options['clock']);

    if (result === 'conflict') {
      sendError(response, 409, 'passkey_exists', 'This passkey is already added.');

      return;
    }

    if (result === 'not-found') {
      sendError(response, 401, 'authentication_required', 'Sign in to continue.');

      return;
    }

    const passkey: Routes_Security_RegisterSecurityRoutes_Passkey = getAccountSecurity(records, staff['person']['id'])['passkeys'].find((item) => item['id'] === credential['id']);

    response.status(201).json(passkey);

    return;
  });

  app.delete('/api/v1/auth/passkeys/:passkeyId', securityLimiter, async (request, response) => {
    const records: Routes_Security_RegisterSecurityRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Security_RegisterSecurityRoutes_Context = buildRequestContext(request, options);
    const staff: Routes_Security_RegisterSecurityRoutes_Staff = requireStaffRole(context, response, [
      'admin',
      'manager',
    ]);

    if (staff === undefined) {
      return;
    }

    const passkeyId: Routes_Security_RegisterSecurityRoutes_PasskeyId = (typeof request.params['passkeyId'] === 'string') ? request.params['passkeyId'] : undefined;

    if (passkeyId === undefined || passkeyIdSchema.safeParse(passkeyId)['success'] === false) {
      sendError(response, 404, 'passkey_not_found', 'That passkey no longer exists.');

      return;
    }

    const parsed: Routes_Security_RegisterSecurityRoutes_PasswordConfirmParsed = passwordConfirmationSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 422, 'validation_error', 'Enter your password.', formatZodIssues(parsed['error']));

      return;
    }

    const validPassword: Routes_Security_RegisterSecurityRoutes_ValidPassword = await confirmPersonPassword(records, staff['person']['id'], parsed['data']['password']);

    if (validPassword === false) {
      sendError(response, 422, 'password_incorrect', 'That password is incorrect.', [{
        field: 'password',
        message: 'That password is incorrect.',
      }]);

      return;
    }

    const result: Routes_Security_RegisterSecurityRoutes_Result = removePasskey(records, staff['person']['id'], passkeyId, options['clock']);

    if (result === 'not-found') {
      sendError(response, 404, 'passkey_not_found', 'That passkey no longer exists.');

      return;
    }

    response.sendStatus(204);

    return;
  });

  return;
}
