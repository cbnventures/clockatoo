import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import express from 'express';

import {
  cookieNames,
  parseCookies,
  sendError,
} from '../lib/http.js';

import type {
  Routes_Web_Runner_AllowAssetCaching_Cookies,
  Routes_Web_Runner_AllowAssetCaching_Next,
  Routes_Web_Runner_AllowAssetCaching_Request,
  Routes_Web_Runner_AllowAssetCaching_Response,
  Routes_Web_Runner_AllowAssetCaching_Returns,
  Routes_Web_Runner_AllowAssetCaching_SignedIn,
  Routes_Web_Runner_Constructor_Root,
  Routes_Web_Runner_Register_App,
  Routes_Web_Runner_Register_Returns,
  Routes_Web_Runner_RegisterFallback_App,
  Routes_Web_Runner_RegisterFallback_Returns,
  Routes_Web_Runner_Root,
  Routes_Web_Runner_SendApplication_Request,
  Routes_Web_Runner_SendApplication_Response,
  Routes_Web_Runner_SendApplication_Returns,
  Routes_Web_Runner_SendBrowserApplication_Next,
  Routes_Web_Runner_SendBrowserApplication_Preferred,
  Routes_Web_Runner_SendBrowserApplication_Request,
  Routes_Web_Runner_SendBrowserApplication_Response,
  Routes_Web_Runner_SendBrowserApplication_Returns,
} from '../types/routes/web.d.ts';

/**
 * Routes - Web.
 *
 * Serves the built React web shell and hashed static assets from build/web
 * while preserving strict security and no-store cache guarantees.
 *
 * @since 1.0.0
 */
export class Runner {
  /**
   * Routes - Web - Root.
   *
   * Points to the Vite output directory holding index.html and hashed assets.
   * Tests can inject a temporary folder without running a full frontend build.
   *
   * @private
   *
   * @since 1.0.0
   */
  readonly #root: Routes_Web_Runner_Root;

  /**
   * Routes - Web - Constructor.
   *
   * Uses the built web bundle beside the transpiled server unless an explicit
   * folder is provided for testing.
   *
   * @param {Routes_Web_Runner_Constructor_Root} [root] - Root.
   *
   * @since 1.0.0
   */
  public constructor(root?: Routes_Web_Runner_Constructor_Root) {
    this.#root = root ?? fileURLToPath(new URL('../../build/web', import.meta.url));

    return;
  }

  /**
   * Routes - Web - Register.
   *
   * Serves the favicon and hashed assets before the API and SPA routes so static
   * files resolve quickly with immutable cache headers.
   *
   * @param {Routes_Web_Runner_Register_App} app - App.
   *
   * @returns {Routes_Web_Runner_Register_Returns}
   *
   * @since 1.0.0
   */
  public register(app: Routes_Web_Runner_Register_App): Routes_Web_Runner_Register_Returns {
    app.get('/favicon.svg', (_request, response) => {
      response.sendFile('favicon.svg', {
        cacheControl: false,
        root: this.#root,
      });

      return;
    });

    app.use('/assets', this['allowAssetCaching'].bind(this), express.static(join(this.#root, 'assets'), {
      fallthrough: false,
      immutable: true,
      index: false,
      maxAge: '1y',
    }));

    return;
  }

  /**
   * Routes - Web - Register Fallback.
   *
   * Installs the SPA HTML fallback after API routes so direct loads and browser
   * refreshes render the React shell while API misses still return JSON 404.
   *
   * @param {Routes_Web_Runner_RegisterFallback_App} app - App.
   *
   * @returns {Routes_Web_Runner_RegisterFallback_Returns}
   *
   * @since 1.0.0
   */
  public registerFallback(app: Routes_Web_Runner_RegisterFallback_App): Routes_Web_Runner_RegisterFallback_Returns {
    app.get('/', this['sendBrowserApplication'].bind(this));

    app.get('/*splat', this['sendBrowserApplication'].bind(this));

    return;
  }

  /**
   * Routes - Web - Allow Asset Caching.
   *
   * Allows immutable caching on public hashed assets only for unauthenticated
   * visits; signed-in visits keep Cache-Control: no-store on every response.
   *
   * @param {Routes_Web_Runner_AllowAssetCaching_Request}  request  - Request.
   * @param {Routes_Web_Runner_AllowAssetCaching_Response} response - Response.
   * @param {Routes_Web_Runner_AllowAssetCaching_Next}     next     - Next.
   *
   * @private
   *
   * @returns {Routes_Web_Runner_AllowAssetCaching_Returns}
   *
   * @since 1.0.0
   */
  private allowAssetCaching(request: Routes_Web_Runner_AllowAssetCaching_Request, response: Routes_Web_Runner_AllowAssetCaching_Response, next: Routes_Web_Runner_AllowAssetCaching_Next): Routes_Web_Runner_AllowAssetCaching_Returns {
    const cookies: Routes_Web_Runner_AllowAssetCaching_Cookies = parseCookies(request.get('Cookie'));
    const signedIn: Routes_Web_Runner_AllowAssetCaching_SignedIn = (
      cookies[cookieNames['staff']] !== undefined
      || cookies[cookieNames['device']] !== undefined
    );

    if (signedIn === false) {
      response.removeHeader('Cache-Control');

      response.removeHeader('Pragma');
    }

    next();

    return;
  }

  /**
   * Routes - Web - Send Application.
   *
   * Streams index.html with Cache-Control: no-store and returns a clear 404
   * JSON error when the web bundle has not been built yet.
   *
   * @param {Routes_Web_Runner_SendApplication_Request}  _request - Request.
   * @param {Routes_Web_Runner_SendApplication_Response} response - Response.
   *
   * @private
   *
   * @returns {Routes_Web_Runner_SendApplication_Returns}
   *
   * @since 1.0.0
   */
  private sendApplication(_request: Routes_Web_Runner_SendApplication_Request, response: Routes_Web_Runner_SendApplication_Response): Routes_Web_Runner_SendApplication_Returns {
    response.set({
      'Cache-Control': 'no-store',
      'Pragma': 'no-cache',
    });

    response.sendFile('index.html', { root: this.#root }, (error) => {
      if (error !== undefined && response.headersSent === false) {
        sendError(response, 404, 'web_not_built', 'The web app is not built yet. Run npm run build:web in apps/server.');
      }

      return;
    });

    return;
  }

  /**
   * Routes - Web - Send Browser Application.
   *
   * Serves index.html for browser HTML navigations outside /api and /health,
   * passing JSON and unknown API paths through to the JSON 404 handler.
   *
   * @param {Routes_Web_Runner_SendBrowserApplication_Request}  request  - Request.
   * @param {Routes_Web_Runner_SendBrowserApplication_Response} response - Response.
   * @param {Routes_Web_Runner_SendBrowserApplication_Next}     next     - Next.
   *
   * @private
   *
   * @returns {Routes_Web_Runner_SendBrowserApplication_Returns}
   *
   * @since 1.0.0
   */
  private sendBrowserApplication(request: Routes_Web_Runner_SendBrowserApplication_Request, response: Routes_Web_Runner_SendBrowserApplication_Response, next: Routes_Web_Runner_SendBrowserApplication_Next): Routes_Web_Runner_SendBrowserApplication_Returns {
    const preferred: Routes_Web_Runner_SendBrowserApplication_Preferred = request.accepts([
      'json',
      'html',
    ]);

    if (
      request.path === '/api'
      || request.path.startsWith('/api/') === true
      || request.path === '/health'
      || preferred !== 'html'
    ) {
      next();

      return;
    }

    this.sendApplication(request, response);

    return;
  }
}
