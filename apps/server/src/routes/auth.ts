import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';

import {
  createFirstAdmin,
  createStaffSession,
  redeemSetPasswordLink,
  revokeStaffSession,
  signInWithPassword,
} from '../lib/auth.js';
import {
  resolveClientAddress,
  toRateLimitKey,
} from '../lib/client-ip.js';
import {
  buildCookie,
  clearCookie,
  cookieNames,
  getWebauthnConfiguration,
  isPasskeyAvailable,
  sendError,
} from '../lib/http.js';
import {
  createPasskeyAuthenticationOptions,
  verifyPasskeyAuthentication,
} from '../lib/passkeys.js';
import {
  buildRequestContext,
  formatZodIssues,
  requireSecureStaffAuth,
} from '../lib/request-context.js';
import {
  createSecondFactorChallenge,
  createWebauthnCeremony,
  getPasskeyById,
  hasTotp,
  recordPasskeyUse,
  takeWebauthnCeremony,
  verifySecondFactorChallenge,
} from '../lib/security.js';
import { getUserById } from '../lib/users.js';

import type {
  Routes_Auth_FirstAdminSchema,
  Routes_Auth_PasskeyLoginVerifySchema,
  Routes_Auth_RegisterAuthRoutes_AccountKey,
  Routes_Auth_RegisterAuthRoutes_App,
  Routes_Auth_RegisterAuthRoutes_Ceremony,
  Routes_Auth_RegisterAuthRoutes_CeremonyId,
  Routes_Auth_RegisterAuthRoutes_ChallengeId,
  Routes_Auth_RegisterAuthRoutes_Configuration,
  Routes_Auth_RegisterAuthRoutes_Context,
  Routes_Auth_RegisterAuthRoutes_FailedSignIns,
  Routes_Auth_RegisterAuthRoutes_FirstAdminParsed,
  Routes_Auth_RegisterAuthRoutes_Limiter,
  Routes_Auth_RegisterAuthRoutes_Message,
  Routes_Auth_RegisterAuthRoutes_NowMs,
  Routes_Auth_RegisterAuthRoutes_OldestKey,
  Routes_Auth_RegisterAuthRoutes_Options,
  Routes_Auth_RegisterAuthRoutes_OriginContext,
  Routes_Auth_RegisterAuthRoutes_Passkey,
  Routes_Auth_RegisterAuthRoutes_PasskeyLoginParsed,
  Routes_Auth_RegisterAuthRoutes_PasskeyOptions,
  Routes_Auth_RegisterAuthRoutes_Person,
  Routes_Auth_RegisterAuthRoutes_PersonId,
  Routes_Auth_RegisterAuthRoutes_Records,
  Routes_Auth_RegisterAuthRoutes_Resolved,
  Routes_Auth_RegisterAuthRoutes_Returns,
  Routes_Auth_RegisterAuthRoutes_SecondFactorParsed,
  Routes_Auth_RegisterAuthRoutes_Session,
  Routes_Auth_RegisterAuthRoutes_SetPasswordParsed,
  Routes_Auth_RegisterAuthRoutes_SignInParsed,
  Routes_Auth_RegisterAuthRoutes_StaffResult,
  Routes_Auth_RegisterAuthRoutes_Timestamps,
  Routes_Auth_RegisterAuthRoutes_Verification,
  Routes_Auth_SecondFactorSchema,
  Routes_Auth_SetPasswordSchema,
  Routes_Auth_SignInSchema,
} from '../types/routes/auth.d.ts';

/**
 * Routes - Auth - First Admin Schema.
 *
 * Validates the one-time setup code, name fields, sign-in name, and 12-char
 * minimum password required to bootstrap the first administrator account.
 *
 * @since 1.0.0
 */
const firstAdminSchema: Routes_Auth_FirstAdminSchema = z.object({
  displayName: z.string().trim().max(120).optional(),
  firstName: z.string().trim().max(80).optional(),
  lastName: z.string().trim().max(80).optional(),
  password: z.string().min(12, 'Use at least 12 characters.').max(256),
  setupCode: z.string().trim().min(1, 'Fill in this field.').max(200),
  signInName: z.string().trim().min(1, 'Fill in this field.').max(80),
});

/**
 * Routes - Auth - Sign In Schema.
 *
 * Validates manager and administrator password sign-in credentials submitted in
 * the JSON request body.
 *
 * @since 1.0.0
 */
const signInSchema: Routes_Auth_SignInSchema = z.object({
  password: z.string().min(1, 'Fill in this field.').max(256),
  signInName: z.string().trim().min(1, 'Fill in this field.').max(80),
});

/**
 * Routes - Auth - Set Password Schema.
 *
 * Validates redemption of a one-time set-password link delivered after the URL
 * hash fragment and exchanged by POST.
 *
 * @since 1.0.0
 */
const setPasswordSchema: Routes_Auth_SetPasswordSchema = z.object({
  password: z.string().min(12, 'Use at least 12 characters.').max(256),
  signInName: z.string().trim().min(1).max(80).optional(),
  token: z.string().trim().min(1, 'Fill in this field.').max(200),
});

/**
 * Routes - Auth - Second Factor Schema.
 *
 * Validates the challenge identifier and 6-digit TOTP or recovery code
 * submitted during the second step of staff sign-in.
 *
 * @since 1.0.0
 */
const secondFactorSchema: Routes_Auth_SecondFactorSchema = z.object({
  challengeId: z.string().trim().min(1).max(200),
  code: z.string().trim().min(1, 'Enter your code.').max(64),
});

/**
 * Routes - Auth - Passkey Login Verify Schema.
 *
 * Validates the ceremony identifier and WebAuthn assertion payload returned
 * by the browser authenticator during passkey sign-in.
 *
 * @since 1.0.0
 */
const passkeyLoginVerifySchema: Routes_Auth_PasskeyLoginVerifySchema = z.object({
  ceremonyId: z.string().trim().min(1).max(200),
  credential: z.object({
    authenticatorAttachment: z.string().nullable().optional(),
    clientExtensionResults: z.record(z.string(), z.unknown()).optional(),
    id: z.string().min(1).max(512),
    rawId: z.string().min(1).max(512),
    response: z.object({
      authenticatorData: z.string().min(1).max(4096),
      clientDataJSON: z.string().min(1).max(8192),
      signature: z.string().min(1).max(4096),
      userHandle: z.string().max(512).nullable().optional(),
    }),
    type: z.literal('public-key'),
  }),
});

/**
 * Routes - Auth - Register Auth Routes.
 *
 * Mounts rate-limited authentication endpoints for first-admin bootstrap,
 * admin and manager password sign-in, and one-time password links.
 *
 * @param {Routes_Auth_RegisterAuthRoutes_App}     app     - App.
 * @param {Routes_Auth_RegisterAuthRoutes_Options} options - Options.
 *
 * @returns {Routes_Auth_RegisterAuthRoutes_Returns}
 *
 * @since 1.0.0
 */
export function registerAuthRoutes(app: Routes_Auth_RegisterAuthRoutes_App, options: Routes_Auth_RegisterAuthRoutes_Options): Routes_Auth_RegisterAuthRoutes_Returns {
  const failedSignIns: Routes_Auth_RegisterAuthRoutes_FailedSignIns = new Map();
  const authLimiter: Routes_Auth_RegisterAuthRoutes_Limiter = rateLimit({
    handler: (_request, response) => {
      sendError(response, 429, 'rate_limited', 'Too many attempts. Wait a few minutes and try again.');

      return;
    },
    keyGenerator: (request) => {
      const resolved: Routes_Auth_RegisterAuthRoutes_Resolved = resolveClientAddress(
        request.socket.remoteAddress,
        request.headers,
        options['config']['trustedProxies'],
        options['config']['clientIpHeader'],
      );

      return toRateLimitKey(resolved['address']);
    },
    legacyHeaders: false,
    limit: 20,
    standardHeaders: false,
    validate: false,
    windowMs: 15 * 60 * 1000,
  });

  app.post('/api/v1/auth/first-admin', authLimiter, async (request, response) => {
    const records: Routes_Auth_RegisterAuthRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Auth_RegisterAuthRoutes_Context = buildRequestContext(request, options);

    if (requireSecureStaffAuth(context, response) === false) {
      return;
    }

    const parsed: Routes_Auth_RegisterAuthRoutes_FirstAdminParsed = firstAdminSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const result: Routes_Auth_RegisterAuthRoutes_StaffResult = await createFirstAdmin(records, parsed['data'], options['clock']);

      response.append('Set-Cookie', buildCookie(cookieNames['staff'], result['sessionToken'], {
        httpOnly: true,
        maxAgeSeconds: 7 * 24 * 60 * 60,
        secure: context['scheme'] === 'https',
      }));

      response.status(201).json({ person: result['person'] });
    } catch (error) {
      const message: Routes_Auth_RegisterAuthRoutes_Message = (error instanceof Error) ? error['message'] : 'Could not create the first administrator.';

      sendError(response, 400, 'first_admin_failed', message);
    }

    return;
  });

  app.post('/api/v1/auth/sign-in', authLimiter, async (request, response) => {
    const records: Routes_Auth_RegisterAuthRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Auth_RegisterAuthRoutes_Context = buildRequestContext(request, options);

    if (requireSecureStaffAuth(context, response) === false) {
      return;
    }

    const parsed: Routes_Auth_RegisterAuthRoutes_SignInParsed = signInSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    const accountKey: Routes_Auth_RegisterAuthRoutes_AccountKey = parsed['data']['signInName'].toLowerCase();
    const nowMs: Routes_Auth_RegisterAuthRoutes_NowMs = options['clock'].now().getTime();
    const windowStart: Routes_Auth_RegisterAuthRoutes_NowMs = nowMs - (15 * 60 * 1000);
    const recentFailures: Routes_Auth_RegisterAuthRoutes_Timestamps = (failedSignIns.get(accountKey) ?? []).filter((timestamp) => timestamp > windowStart);

    if (recentFailures.length >= 10) {
      failedSignIns.set(accountKey, recentFailures);

      sendError(response, 429, 'rate_limited', 'Too many sign-in attempts. Wait a few minutes and try again.');

      return;
    }

    try {
      const result: Routes_Auth_RegisterAuthRoutes_StaffResult = await signInWithPassword(records, parsed['data'], options['clock']);

      failedSignIns.delete(accountKey);

      if (hasTotp(records, result['person']['id']) === true) {
        revokeStaffSession(records, result['sessionId'], options['clock']);

        const challengeId: Routes_Auth_RegisterAuthRoutes_ChallengeId = createSecondFactorChallenge(records, result['person']['id'], options['clock']);

        response.json({
          challengeId,
          secondFactorRequired: true,
        });

        return;
      }

      response.append('Set-Cookie', buildCookie(cookieNames['staff'], result['sessionToken'], {
        httpOnly: true,
        maxAgeSeconds: 7 * 24 * 60 * 60,
        secure: context['scheme'] === 'https',
      }));

      response.json({ person: result['person'] });
    } catch (error) {
      const currentFailures: Routes_Auth_RegisterAuthRoutes_Timestamps = (failedSignIns.get(accountKey) ?? []).filter((timestamp) => timestamp > windowStart);

      currentFailures.push(nowMs);

      if (failedSignIns.size >= 1000 && failedSignIns.has(accountKey) === false) {
        const oldestKey: Routes_Auth_RegisterAuthRoutes_OldestKey = failedSignIns.keys().next()['value'];

        if (oldestKey !== undefined) {
          failedSignIns.delete(oldestKey);
        }
      }

      failedSignIns.set(accountKey, currentFailures);

      const message: Routes_Auth_RegisterAuthRoutes_Message = (error instanceof Error) ? error['message'] : 'Sign-in name or password is incorrect.';

      sendError(response, 401, 'invalid_credentials', message);
    }

    return;
  });

  app.post('/api/v1/auth/login/second-factor', authLimiter, (request, response) => {
    const records: Routes_Auth_RegisterAuthRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Auth_RegisterAuthRoutes_Context = buildRequestContext(request, options);

    if (requireSecureStaffAuth(context, response) === false) {
      return;
    }

    const parsed: Routes_Auth_RegisterAuthRoutes_SecondFactorParsed = secondFactorSchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 422, 'validation_error', 'Enter your code.', formatZodIssues(parsed['error']));

      return;
    }

    const personId: Routes_Auth_RegisterAuthRoutes_PersonId = verifySecondFactorChallenge(
      records,
      parsed['data']['challengeId'],
      parsed['data']['code'],
      options['clock'],
    );

    if (personId === undefined) {
      sendError(response, 401, 'code_invalid', 'That code does not match. Try again.', [{
        field: 'code',
        message: 'That code does not match. Try again.',
      }]);

      return;
    }

    const person: Routes_Auth_RegisterAuthRoutes_Person = getUserById(records, personId);

    if (
      person === undefined
      || person['status'] !== 'active'
      || (
        person['role'] !== 'admin'
        && person['role'] !== 'manager'
      )
    ) {
      sendError(response, 401, 'invalid_credentials', 'This account is no longer active.');

      return;
    }

    const session: Routes_Auth_RegisterAuthRoutes_Session = createStaffSession(records, person['id'], options['clock']);

    response.append('Set-Cookie', buildCookie(cookieNames['staff'], session['sessionToken'], {
      httpOnly: true,
      maxAgeSeconds: 7 * 24 * 60 * 60,
      secure: context['scheme'] === 'https',
    }));

    response.json({ person });

    return;
  });

  app.post('/api/v1/auth/passkeys/login/options', authLimiter, async (request, response) => {
    const records: Routes_Auth_RegisterAuthRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Auth_RegisterAuthRoutes_Context = buildRequestContext(request, options);

    if (requireSecureStaffAuth(context, response) === false) {
      return;
    }

    const originContext: Routes_Auth_RegisterAuthRoutes_OriginContext = {
      headers: request.headers,
      isEncrypted: Reflect.get(request.socket, 'encrypted') === true,
      proxyTrusted: context['resolved']['proxyTrusted'],
    };

    if (isPasskeyAvailable(originContext) === false) {
      sendError(response, 409, 'passkeys_unavailable', 'Passkeys need https and a domain name. Open this page at its domain, or use your password.');

      return;
    }

    const configuration: Routes_Auth_RegisterAuthRoutes_Configuration = getWebauthnConfiguration(originContext, 'Clockatoo');
    const passkeyOptions: Routes_Auth_RegisterAuthRoutes_PasskeyOptions = await createPasskeyAuthenticationOptions(configuration);
    const ceremonyId: Routes_Auth_RegisterAuthRoutes_CeremonyId = createWebauthnCeremony(records, {
      challenge: passkeyOptions['challenge'],
      kind: 'authentication',
      origin: configuration['origin'],
      rpId: configuration['rpId'],
    }, options['clock']);

    response.json({
      ceremonyId,
      options: passkeyOptions,
    });

    return;
  });

  app.post('/api/v1/auth/passkeys/login/verify', authLimiter, async (request, response) => {
    const records: Routes_Auth_RegisterAuthRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Auth_RegisterAuthRoutes_Context = buildRequestContext(request, options);

    if (requireSecureStaffAuth(context, response) === false) {
      return;
    }

    const parsed: Routes_Auth_RegisterAuthRoutes_PasskeyLoginParsed = passkeyLoginVerifySchema.safeParse(request.body ?? {});

    if (parsed['success'] === false) {
      sendError(response, 401, 'passkey_invalid', 'Passkey sign-in failed. Try again.');

      return;
    }

    const originContext: Routes_Auth_RegisterAuthRoutes_OriginContext = {
      headers: request.headers,
      isEncrypted: Reflect.get(request.socket, 'encrypted') === true,
      proxyTrusted: context['resolved']['proxyTrusted'],
    };
    const ceremony: Routes_Auth_RegisterAuthRoutes_Ceremony = takeWebauthnCeremony(records, parsed['data']['ceremonyId'], 'authentication', options['clock']);
    const configuration: Routes_Auth_RegisterAuthRoutes_Configuration = getWebauthnConfiguration(originContext, 'Clockatoo');

    if (
      ceremony === undefined
      || ceremony['rpId'] !== configuration['rpId']
      || ceremony['origin'] !== configuration['origin']
    ) {
      sendError(response, 409, 'passkey_ceremony_invalid', 'That passkey request expired. Try again.');

      return;
    }

    const passkey: Routes_Auth_RegisterAuthRoutes_Passkey = getPasskeyById(records, parsed['data']['credential']['id']);

    if (passkey === undefined) {
      sendError(response, 401, 'passkey_invalid', 'Passkey sign-in failed. Try again.');

      return;
    }

    const verification: Routes_Auth_RegisterAuthRoutes_Verification = await verifyPasskeyAuthentication(
      configuration,
      parsed['data']['credential'],
      ceremony['challenge'],
      passkey,
    );

    if (verification === undefined) {
      sendError(response, 401, 'passkey_invalid', 'Passkey sign-in failed. Try again.');

      return;
    }

    const person: Routes_Auth_RegisterAuthRoutes_Person = getUserById(records, passkey['personId']);

    if (
      person === undefined
      || person['status'] !== 'active'
      || (
        person['role'] !== 'admin'
        && person['role'] !== 'manager'
      )
    ) {
      sendError(response, 401, 'passkey_invalid', 'This account is no longer active.');

      return;
    }

    recordPasskeyUse(records, passkey['id'], verification['counter'], verification['backedUp'], verification['deviceType'], options['clock']);

    const session: Routes_Auth_RegisterAuthRoutes_Session = createStaffSession(records, person['id'], options['clock']);

    response.append('Set-Cookie', buildCookie(cookieNames['staff'], session['sessionToken'], {
      httpOnly: true,
      maxAgeSeconds: 7 * 24 * 60 * 60,
      secure: context['scheme'] === 'https',
    }));

    response.json({ person });

    return;
  });

  app.post('/api/v1/auth/sign-out', (request, response) => {
    const context: Routes_Auth_RegisterAuthRoutes_Context = buildRequestContext(request, options);

    if (options['records'] !== undefined && context['staff'] !== undefined) {
      revokeStaffSession(options['records'], context['staff']['sessionId'], options['clock']);
    }

    response.append('Set-Cookie', clearCookie(cookieNames['staff'], context['scheme'] === 'https'));

    response.json({ ok: true });

    return;
  });

  app.post('/api/v1/auth/set-password', authLimiter, async (request, response) => {
    const records: Routes_Auth_RegisterAuthRoutes_Records = options['records'];

    if (records === undefined) {
      sendError(response, 503, 'database_unavailable', 'The database is not available.');

      return;
    }

    const context: Routes_Auth_RegisterAuthRoutes_Context = buildRequestContext(request, options);

    if (requireSecureStaffAuth(context, response) === false) {
      return;
    }

    const parsed: Routes_Auth_RegisterAuthRoutes_SetPasswordParsed = setPasswordSchema.safeParse(request.body);

    if (parsed['success'] === false) {
      sendError(response, 400, 'validation_error', 'Check the highlighted fields.', formatZodIssues(parsed['error']));

      return;
    }

    try {
      const result: Routes_Auth_RegisterAuthRoutes_StaffResult = await redeemSetPasswordLink(records, parsed['data'], options['clock']);

      response.append('Set-Cookie', buildCookie(cookieNames['staff'], result['sessionToken'], {
        httpOnly: true,
        maxAgeSeconds: 7 * 24 * 60 * 60,
        secure: context['scheme'] === 'https',
      }));

      response.json({ person: result['person'] });
    } catch (error) {
      const message: Routes_Auth_RegisterAuthRoutes_Message = (error instanceof Error) ? error['message'] : 'This link is invalid or has expired.';

      sendError(response, 400, 'invalid_link', message);
    }

    return;
  });

  return;
}
