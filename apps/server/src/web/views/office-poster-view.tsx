import {
  useEffect,
  useState,
} from 'react';

import {
  apiRequest,
  svgToDataUrl,
} from '../lib/api.js';
import '../styles/office-poster.css';

import type {
  Web_Views_OfficePosterView_OfficePosterView_ImageState,
  Web_Views_OfficePosterView_OfficePosterView_Poster,
  Web_Views_OfficePosterView_OfficePosterView_ResultState,
  Web_Views_OfficePosterView_OfficePosterView_Returns,
} from '@/types/web/views/office-poster-view.d.ts';
import type { Web_Views_OfficeView_QrPosterResponse } from '@/types/web/views/office-view.d.ts';

/**
 * Office Poster View - Office Poster View.
 *
 * Loads the office poster using the current staff session and renders it
 * outside the console so only the poster is printed.
 *
 * @returns {Web_Views_OfficePosterView_OfficePosterView_Returns}
 *
 * @since 1.0.0
 */
export function OfficePosterView(): Web_Views_OfficePosterView_OfficePosterView_Returns {
  const resultState: Web_Views_OfficePosterView_OfficePosterView_ResultState = useState<Web_Views_OfficePosterView_OfficePosterView_ResultState[0]>(undefined);
  const imageState: Web_Views_OfficePosterView_OfficePosterView_ImageState = useState<Web_Views_OfficePosterView_OfficePosterView_ImageState[0]>('loading');
  const poster: Web_Views_OfficePosterView_OfficePosterView_Poster = (resultState[0] === undefined) ? undefined : resultState[0]['data'];

  useEffect(() => {
    document.title = 'Office check-in QR poster';

    apiRequest<Web_Views_OfficeView_QrPosterResponse>('/api/v1/office/qr-poster')
      .then((result) => {
        resultState[1](result);

        return;
      })
      .catch(() => {
        resultState[1]({
          ok: false,
          status: 0,
        });

        return;
      });

    return;
  }, []);

  return (
    <main className="office-poster">
      {
        (poster === undefined) ? (
          <div className="office-poster-controls">
            <h1>Office check-in QR poster</h1>
            {
              (resultState[0] === undefined) ? (
                <p role="status">Loading poster…</p>
              ) : (
                <p role="alert">
                  {
                    (resultState[0]['error'] === undefined)
                      ? 'Could not load the poster. Reload the page to try again.'
                      : resultState[0]['error']['message']
                  }
                </p>
              )
            }
          </div>
        ) : (
          <>
            <div className="office-poster-controls">
              {(poster['warning'] !== null) && <p role="status">{poster['warning']}</p>}
              {(imageState[0] === 'failed') && <p role="alert">Could not load the QR code. Reload the page to try again.</p>}
              <button
                className="button button-primary"
                disabled={imageState[0] !== 'ready'}
                onClick={() => {
                  window.print();

                  return;
                }}
                type="button"
              >
                Print
              </button>
            </div>

            <article aria-labelledby="office-poster-title" className="office-poster-sheet">
              {(typeof poster['companyLogoUrl'] === 'string') && (
                <img
                  alt={poster['companyName']}
                  className="office-poster-logo"
                  src={poster['companyLogoUrl']}
                />
              )}
              <p className="office-poster-company">{poster['companyName']}</p>
              <h1 id="office-poster-title">Staff check-in</h1>
              <img
                alt={`Office check-in QR code for ${poster['companyName']}`}
                className="office-poster-qr"
                decoding="sync"
                onError={() => {
                  imageState[1]('failed');

                  return;
                }}
                onLoad={() => {
                  imageState[1]('ready');

                  return;
                }}
                src={svgToDataUrl(poster['qrSvg'])}
              />
              <p>Connect to the office Wi-Fi and scan this code with your phone’s camera.</p>
              <a href={poster['url']}>{poster['url']}</a>
            </article>
          </>
        )
      }
    </main>
  );
}
