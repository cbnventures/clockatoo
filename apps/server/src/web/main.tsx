import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { appNavigationPaths } from '@/web/app-navigation.ts';
import { App } from '@/web/app.tsx';
import '@/web/styles/index.css';
import {
  applyThemePreference,
  readThemePreference,
} from '@/web/theme.ts';
import { DisplayQrView } from '@/web/views/display-qr-view.tsx';
import { OfficePosterView } from '@/web/views/office-poster-view.tsx';

import type { Web_Main_RootElement } from '@/types/web/main.d.ts';

applyThemePreference(readThemePreference());

/**
 * Main - Root Element.
 *
 * Locates the static mount node inside index.html before rendering the React
 * shell so a broken HTML template fails loudly instead of silently.
 *
 * @since 1.0.0
 */
const rootElement: Web_Main_RootElement = document.querySelector('#root');

if (rootElement === null) {
  throw new Error('The application root element was not found.');
}

/**
 * Main - Root View.
 *
 * Selects the standalone poster, live rotating QR display, or main console
 * React root based on the current browser pathname.
 *
 * @since 1.0.0
 */
let rootView = <App />;

if (window.location.pathname === appNavigationPaths['officePoster']) {
  rootView = <OfficePosterView />;
} else if (window.location.pathname === appNavigationPaths['displayQr']) {
  rootView = <DisplayQrView />;
}

createRoot(rootElement).render(
  <StrictMode>
    {rootView}
  </StrictMode>,
);
