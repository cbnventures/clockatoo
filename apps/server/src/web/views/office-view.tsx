import {
  useEffect,
  useState,
} from 'react';

import { appNavigationPaths } from '../app-navigation.js';
import { CompanyLogoField } from '../components/company-logo-field.tsx';
import {
  CustomSelect,
  FieldError,
} from '../components/form-controls.js';
import { GeofenceMapEditor } from '../components/geofence-map-editor.tsx';
import { ConfirmDialog } from '../confirm-dialog.tsx';
import { FieldLabel } from '../field-label.tsx';
import {
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
  svgToDataUrl,
} from '../lib/api.js';
import { Button } from '../primitives.tsx';
import { showToast } from '../toast.ts';

import type {
  Web_Views_OfficeView_Bool,
  Web_Views_OfficeView_BoolState,
  Web_Views_OfficeView_DisplayLinkResponse,
  Web_Views_OfficeView_DisplayLinkResult,
  Web_Views_OfficeView_FieldErrorState,
  Web_Views_OfficeView_FieldMap,
  Web_Views_OfficeView_GenericResult,
  Web_Views_OfficeView_GeofenceMode,
  Web_Views_OfficeView_GeofenceModeState,
  Web_Views_OfficeView_GeofencePolygonState,
  Web_Views_OfficeView_MaybeQrMode,
  Web_Views_OfficeView_MaybeString,
  Web_Views_OfficeView_MessageState,
  Web_Views_OfficeView_NullableNumber,
  Web_Views_OfficeView_NullableStringState,
  Web_Views_OfficeView_OfficeResponse,
  Web_Views_OfficeView_OfficeResult,
  Web_Views_OfficeView_OfficeView_Props,
  Web_Views_OfficeView_OfficeView_Returns,
  Web_Views_OfficeView_ParsedNumber,
  Web_Views_OfficeView_PendingQrModeState,
  Web_Views_OfficeView_PosterResult,
  Web_Views_OfficeView_PosterState,
  Web_Views_OfficeView_QrMode,
  Web_Views_OfficeView_QrModeState,
  Web_Views_OfficeView_QrPosterResponse,
  Web_Views_OfficeView_SelectOptions,
  Web_Views_OfficeView_StringState,
  Web_Views_OfficeView_SubmitHandler,
  Web_Views_OfficeView_VoidAsync,
} from '@/types/web/views/office-view.d.ts';

/**
 * Office View - Time Zone Options.
 *
 * Common IANA time zones displayed with friendly labels so administrators can
 * finish company setup quickly without typing raw zone identifiers.
 *
 * @since 1.0.0
 */
const timeZoneOptions: Web_Views_OfficeView_SelectOptions = [
  {
    label: 'Eastern Time (ET)',
    value: 'America/New_York',
  },
  {
    label: 'Central Time (CT)',
    value: 'America/Chicago',
  },
  {
    label: 'Mountain Time (MT)',
    value: 'America/Denver',
  },
  {
    label: 'Arizona (MST)',
    value: 'America/Phoenix',
  },
  {
    label: 'Pacific Time (PT)',
    value: 'America/Los_Angeles',
  },
  {
    label: 'Alaska Time (AKT)',
    value: 'America/Anchorage',
  },
  {
    label: 'Hawaii Time (HT)',
    value: 'Pacific/Honolulu',
  },
  {
    label: 'UTC',
    value: 'UTC',
  },
];

/**
 * Office View - Pay Period Options.
 *
 * All four pay period schedules supported by Clockatoo, selectable without a
 * native HTML select element.
 *
 * @since 1.0.0
 */
const payPeriodOptions: Web_Views_OfficeView_SelectOptions = [
  {
    label: 'Weekly',
    value: 'weekly',
  },
  {
    label: 'Every 2 weeks',
    value: 'biweekly',
  },
  {
    label: 'Twice a month (1st-15th, 16th-end)',
    value: 'semimonthly',
  },
  {
    label: 'Monthly',
    value: 'monthly',
  },
];

/**
 * Office View - Office View.
 *
 * Renders Settings -> Office including company/pay-period setup, office map
 * coordinates and radius, Network check, Save as office network, address-change
 * alert, saved network ranges, and the printable check-in QR poster.
 *
 * @param {Web_Views_OfficeView_OfficeView_Props} props - Props.
 *
 * @returns {Web_Views_OfficeView_OfficeView_Returns}
 *
 * @since 1.0.0
 */
export function OfficeView(props: Web_Views_OfficeView_OfficeView_Props): Web_Views_OfficeView_OfficeView_Returns {
  const isAdmin: Web_Views_OfficeView_Bool = props['currentRole'] === 'admin';
  const loadingState: Web_Views_OfficeView_BoolState = useState(true);
  const loadedState: Web_Views_OfficeView_BoolState = useState(false);
  const errorState: Web_Views_OfficeView_MessageState = useState<string | undefined>(undefined);
  const successState: Web_Views_OfficeView_MessageState = useState<string | undefined>(undefined);
  const posterState: Web_Views_OfficeView_PosterState = useState<Web_Views_OfficeView_PosterState[0]>(undefined);
  const qrModeState: Web_Views_OfficeView_QrModeState = useState<Web_Views_OfficeView_QrMode>('static');
  const pendingQrModeState: Web_Views_OfficeView_PendingQrModeState = useState<Web_Views_OfficeView_QrMode | undefined>(undefined);
  const qrModeBusyState: Web_Views_OfficeView_BoolState = useState(false);
  const qrModeErrorState: Web_Views_OfficeView_StringState = useState('');
  const displayLinkActiveState: Web_Views_OfficeView_BoolState = useState(false);
  const issuedDisplayLinkState: Web_Views_OfficeView_MessageState = useState<string | undefined>(undefined);
  const displayLinkBusyState: Web_Views_OfficeView_BoolState = useState(false);

  // Company and pay-period fields.
  const companyLogoUrlState: Web_Views_OfficeView_NullableStringState = useState<string | null>(null);
  const companyNameState: Web_Views_OfficeView_StringState = useState('');
  const timeZoneState: Web_Views_OfficeView_StringState = useState('');
  const payPeriodTypeState: Web_Views_OfficeView_StringState = useState('biweekly');
  const payAnchorState: Web_Views_OfficeView_StringState = useState('');
  const companyErrorsState: Web_Views_OfficeView_FieldErrorState = useState({});

  // Office location fields.
  const officeNameState: Web_Views_OfficeView_StringState = useState('Office');
  const geofenceModeState: Web_Views_OfficeView_GeofenceModeState = useState<Web_Views_OfficeView_GeofenceMode>('circle');
  const geofencePolygonState: Web_Views_OfficeView_GeofencePolygonState = useState<Web_Views_OfficeView_GeofencePolygonState[0]>([]);
  const mapTilesEnabledState: Web_Views_OfficeView_BoolState = useState(true);
  const mapGeocoderEnabledState: Web_Views_OfficeView_BoolState = useState(true);
  const latState: Web_Views_OfficeView_StringState = useState('');
  const lonState: Web_Views_OfficeView_StringState = useState('');
  const radiusState: Web_Views_OfficeView_StringState = useState('150');
  const locationErrorsState: Web_Views_OfficeView_FieldErrorState = useState({});

  /**
   * Office View - Office View - Load All.
   *
   * Fetches office settings, geofence details, and the printable check-in QR
   * poster when static QR mode is active.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadAll: Web_Views_OfficeView_VoidAsync = async () => {
    loadingState[1](true);

    const officeResult: Web_Views_OfficeView_OfficeResult = await apiRequest<Web_Views_OfficeView_OfficeResponse>('/api/v1/office');
    let nextQrMode: Web_Views_OfficeView_QrMode = 'static';

    if (officeResult['ok'] === true && officeResult['data'] !== undefined) {
      nextQrMode = (officeResult['data']['settings']['office_qr_mode'] === 'rotating') ? 'rotating' : 'static';

      qrModeState[1](nextQrMode);

      displayLinkActiveState[1](officeResult['data']['displayLinkActive'] === true);

      officeNameState[1](officeResult['data']['office']['name']);

      geofenceModeState[1]((officeResult['data']['office']['geofenceMode'] === 'polygon') ? 'polygon' : 'circle');

      geofencePolygonState[1](officeResult['data']['office']['geofencePolygon'] ?? []);

      if (officeResult['data']['mapConfig'] !== undefined) {
        mapTilesEnabledState[1](officeResult['data']['mapConfig']['tilesEnabled']);

        mapGeocoderEnabledState[1](officeResult['data']['mapConfig']['geocoderEnabled']);
      }

      latState[1]((officeResult['data']['office']['latitude'] === null) ? '' : String(officeResult['data']['office']['latitude']));

      lonState[1]((officeResult['data']['office']['longitude'] === null) ? '' : String(officeResult['data']['office']['longitude']));

      radiusState[1](String(officeResult['data']['office']['radiusM']));

      companyLogoUrlState[1](officeResult['data']['companyLogoUrl'] ?? null);

      companyNameState[1](officeResult['data']['settings']['company_name'] ?? '');

      timeZoneState[1](officeResult['data']['settings']['time_zone'] ?? '');

      payPeriodTypeState[1](officeResult['data']['settings']['pay_period_type']);

      payAnchorState[1](officeResult['data']['settings']['pay_period_anchor_date'] ?? '');
    }

    if (nextQrMode === 'rotating') {
      posterState[1](undefined);
    } else {
      const posterResult: Web_Views_OfficeView_PosterResult = await apiRequest<Web_Views_OfficeView_QrPosterResponse>('/api/v1/office/qr-poster');

      if (posterResult['ok'] === true && posterResult['data'] !== undefined) {
        posterState[1](posterResult['data']);
      }
    }

    loadingState[1](false);

    loadedState[1](true);

    return;
  };

  useEffect(() => {
    loadAll().catch(() => undefined);

    return;
  }, []);

  /**
   * Office View - Office View - Handle Save Company.
   *
   * Validates company name, time zone, and pay period fields and saves them
   * through PATCH /api/v1/settings.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSaveCompany: Web_Views_OfficeView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_OfficeView_FieldMap = {};

    if (companyNameState[0].trim() === '') {
      Reflect.set(nextErrors, 'company_name', 'Fill in this field.');
    }

    if (timeZoneState[0].trim() === '') {
      Reflect.set(nextErrors, 'time_zone', 'Choose one.');
    }

    if (
      (
        payPeriodTypeState[0] === 'weekly'
        || payPeriodTypeState[0] === 'biweekly'
      )
      && payAnchorState[0].trim() === ''
    ) {
      Reflect.set(nextErrors, 'pay_period_anchor_date', 'Fill in this field.');
    }

    if (Object.keys(nextErrors).length > 0) {
      companyErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    companyErrorsState[1]({});

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_OfficeView_GenericResult = await apiRequest('/api/v1/settings', {
      body: {
        company_name: companyNameState[0].trim(),
        pay_period_anchor_date: (payAnchorState[0].trim() === '') ? null : payAnchorState[0].trim(),
        pay_period_type: payPeriodTypeState[0],
        time_zone: timeZoneState[0].trim(),
      },
      method: 'PATCH',
    });

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save company settings.');

      companyErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    await loadAll();

    await props.onSessionRefresh();

    successState[1]('Company and pay period saved.');

    return;
  };

  /**
   * Office View - Office View - Handle Save Location.
   *
   * Validates office coordinates and radius bounds (25 to 2,000 m) and saves
   * them via PATCH /api/v1/office/location.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSaveLocation: Web_Views_OfficeView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_OfficeView_FieldMap = {};
    const parsedRadius: Web_Views_OfficeView_ParsedNumber = Number(radiusState[0]);
    const hasLat: Web_Views_OfficeView_Bool = latState[0].trim() !== '';
    const hasLon: Web_Views_OfficeView_Bool = lonState[0].trim() !== '';

    if (hasLat !== hasLon) {
      Reflect.set(nextErrors, 'latitude', 'Enter both latitude and longitude, or leave both blank.');
    }

    if (
      Number.isInteger(parsedRadius) === false
      || parsedRadius < 25
      || parsedRadius > 2000
    ) {
      Reflect.set(nextErrors, 'radiusM', 'Enter a whole number from 25 to 2000.');
    }

    const parsedLat: Web_Views_OfficeView_NullableNumber = (hasLat === true) ? Number(latState[0]) : null;
    const parsedLon: Web_Views_OfficeView_NullableNumber = (hasLon === true) ? Number(lonState[0]) : null;

    if (geofenceModeState[0] === 'circle') {
      if (parsedLat !== null && Number.isFinite(parsedLat) === false) {
        Reflect.set(nextErrors, 'latitude', 'Enter a number.');
      }

      if (parsedLon !== null && Number.isFinite(parsedLon) === false) {
        Reflect.set(nextErrors, 'longitude', 'Enter a number.');
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      locationErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    locationErrorsState[1]({});

    errorState[1](undefined);

    successState[1](undefined);

    if (geofenceModeState[0] === 'polygon' && geofencePolygonState[0].length < 3) {
      errorState[1]('Draw a polygon with at least 3 corners before saving.');

      return;
    }

    const result: Web_Views_OfficeView_GenericResult = await apiRequest('/api/v1/office/location', {
      body: {
        geofenceMode: geofenceModeState[0],
        geofencePolygon: (geofenceModeState[0] === 'polygon') ? geofencePolygonState[0] : null,
        latitude: (geofenceModeState[0] === 'polygon') ? null : parsedLat,
        longitude: (geofenceModeState[0] === 'polygon') ? null : parsedLon,
        name: officeNameState[0].trim() || 'Office',
        radiusM: parsedRadius,
      },
      method: 'PATCH',
    });

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save the office location.');

      locationErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    await loadAll();

    await props.onSessionRefresh();

    successState[1]('Office location saved.');

    return;
  };

  if (loadingState[0] === true && loadedState[0] === false) {
    return (
      <section className="status-card">
        <p className="status-card-body">Loading office settings...</p>
      </section>
    );
  }

  return (
    <div className="section-stack">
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
        (isAdmin === true) && (
          <section className="status-card">
            <h3 className="status-card-title">Company and pay period</h3>
            <form
              className="form-stack"
              noValidate
              onSubmit={(event) => {
                handleSaveCompany(event).catch(() => undefined);

                return;
              }}
            >
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="company-name">Company name</label>
                  <input
                    aria-describedby={(companyErrorsState[0]['company_name'] !== undefined) ? 'company-name-err' : undefined}
                    aria-invalid={(companyErrorsState[0]['company_name'] !== undefined) ? 'true' : undefined}
                    id="company-name"
                    onChange={(event) => {
                      companyNameState[1](event['target']['value']);

                      companyErrorsState[1]((prev) => clearFieldError(prev, 'company_name'));

                      return;
                    }}
                    placeholder="Acme Workshop"
                    type="text"
                    value={companyNameState[0]}
                  />
                  <FieldError id="company-name-err" message={companyErrorsState[0]['company_name']} />
                </div>

                <div className="field">
                  <label htmlFor="company-timezone">Time zone</label>
                  <CustomSelect
                    describedBy={(companyErrorsState[0]['time_zone'] !== undefined) ? 'company-timezone-err' : undefined}
                    id="company-timezone"
                    invalid={companyErrorsState[0]['time_zone'] !== undefined}
                    label="Time zone"
                    onChange={(nextValue) => {
                      timeZoneState[1](nextValue);

                      companyErrorsState[1]((prev) => clearFieldError(prev, 'time_zone'));

                      return;
                    }}
                    options={timeZoneOptions}
                    value={timeZoneState[0]}
                  />
                  <FieldError id="company-timezone-err" message={companyErrorsState[0]['time_zone']} />
                </div>
              </div>

              <CompanyLogoField
                inputId="office-company-logo"
                logoUrl={companyLogoUrlState[0]}
                onLogoChange={(nextUrl) => {
                  companyLogoUrlState[1](nextUrl);

                  props.onSessionRefresh().catch(() => undefined);

                  return;
                }}
              />

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="pay-period-type">Pay period</label>
                  <CustomSelect
                    id="pay-period-type"
                    label="Pay period"
                    onChange={(nextValue) => {
                      payPeriodTypeState[1](nextValue);

                      return;
                    }}
                    options={payPeriodOptions}
                    value={payPeriodTypeState[0]}
                  />
                </div>

                <div className="field">
                  <label htmlFor="pay-period-anchor">Period start date (YYYY-MM-DD)</label>
                  <input
                    aria-describedby={(companyErrorsState[0]['pay_period_anchor_date'] !== undefined) ? 'pay-period-anchor-err' : undefined}
                    aria-invalid={(companyErrorsState[0]['pay_period_anchor_date'] !== undefined) ? 'true' : undefined}
                    id="pay-period-anchor"
                    onChange={(event) => {
                      payAnchorState[1](event['target']['value']);

                      companyErrorsState[1]((prev) => clearFieldError(prev, 'pay_period_anchor_date'));

                      return;
                    }}
                    placeholder="2026-12-20"
                    type="text"
                    value={payAnchorState[0]}
                  />
                  <FieldError id="pay-period-anchor-err" message={companyErrorsState[0]['pay_period_anchor_date']} />
                </div>
              </div>

              <div className="button-row">
                <button className="button button-primary" type="submit">Save company setup</button>
              </div>
            </form>
          </section>
        )
      }

      {
        (isAdmin === true) && (
          <section className="status-card">
            <h3 className="status-card-title">Office location and radius</h3>
            <form
              className="form-stack"
              noValidate
              onSubmit={(event) => {
                handleSaveLocation(event).catch(() => undefined);

                return;
              }}
            >
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="office-name">Office name</label>
                  <input
                    id="office-name"
                    onChange={(event) => {
                      officeNameState[1](event['target']['value']);

                      return;
                    }}
                    placeholder="Main Office"
                    type="text"
                    value={officeNameState[0]}
                  />
                </div>
              </div>

              <GeofenceMapEditor
                fieldErrors={locationErrorsState[0]}
                geocoderEnabled={mapGeocoderEnabledState[0]}
                geofenceMode={geofenceModeState[0]}
                geofencePolygon={geofencePolygonState[0]}
                latitude={latState[0]}
                longitude={lonState[0]}
                onGeofenceModeChange={(nextMode) => {
                  geofenceModeState[1](nextMode);

                  return;
                }}
                onGeofencePolygonChange={(nextPoints) => {
                  geofencePolygonState[1](nextPoints);

                  return;
                }}
                onLatitudeChange={(nextValue) => {
                  latState[1](nextValue);

                  locationErrorsState[1]((prev) => clearFieldError(prev, 'latitude'));

                  return;
                }}
                onLongitudeChange={(nextValue) => {
                  lonState[1](nextValue);

                  locationErrorsState[1]((prev) => clearFieldError(prev, 'longitude'));

                  return;
                }}
                onRadiusChange={(nextValue) => {
                  radiusState[1](nextValue);

                  locationErrorsState[1]((prev) => clearFieldError(prev, 'radiusM'));

                  return;
                }}
                radiusM={radiusState[0]}
                tilesEnabled={mapTilesEnabledState[0]}
              />

              <div className="button-row">
                <button className="button button-primary" type="submit">Save location</button>
              </div>
            </form>
          </section>
        )
      }

      <section className="status-card">
        <h3 className="status-card-title">Office check-in QR poster</h3>
        <p className="status-card-body">
          {(qrModeState[0] === 'rotating')
            ? 'Rotating QR mode is active. Staff scan a live display screen that refreshes every 30 seconds.'
            : 'Print and post this QR code at the office entrance. Staff scan it to open the staff check-in page.'}
        </p>

        {
          (isAdmin === true) && (
            <div className="button-row no-print">
              <button
                aria-pressed={qrModeState[0] === 'static'}
                className={(qrModeState[0] === 'static') ? 'button button-primary' : 'button button-secondary'}
                disabled={qrModeBusyState[0] === true || qrModeState[0] === 'static'}
                id="qr-mode-static-btn"
                onClick={() => {
                  pendingQrModeState[1]('static');

                  return;
                }}
                type="button"
              >
                Static QR poster
              </button>
              <button
                aria-pressed={qrModeState[0] === 'rotating'}
                className={(qrModeState[0] === 'rotating') ? 'button button-primary' : 'button button-secondary'}
                disabled={qrModeBusyState[0] === true || qrModeState[0] === 'rotating'}
                id="qr-mode-rotating-btn"
                onClick={() => {
                  pendingQrModeState[1]('rotating');

                  return;
                }}
                type="button"
              >
                Rotating QR (30s)
              </button>
            </div>
          )
        }

        {
          qrModeState[0] === 'static'
          && posterState[0] !== undefined
          && (
            <>
              {
                (posterState[0]['warning'] !== null) && (
                  <div className="banner banner-warning" role="status">
                    <span>{posterState[0]['warning']}</span>
                    {isAdmin
                      && props['onOpenSystem'] !== undefined
                      && (
                        <button className="text-button" onClick={props['onOpenSystem']} type="button">Open System settings</button>
                      )}
                  </div>
                )
              }
              <div className="qr-frame">
                <img
                  alt={`Office check-in QR code for ${posterState[0]['companyName']}`}
                  className="qr-image"
                  src={svgToDataUrl(posterState[0]['qrSvg'])}
                />
              </div>
              <p className="status-card-body field-mono">{posterState[0]['url']}</p>
              <div className="button-row no-print">
                <a
                  className="button button-secondary"
                  href={appNavigationPaths['officePoster']}
                  rel="noreferrer"
                  target="_blank"
                >
                  Print poster
                </a>
              </div>
            </>
          )
        }

        {
          (qrModeState[0] === 'rotating') && (
            <div className="section-stack">
              <p className="list-card-meta" id="rotating-poster-disabled-help">
                Printing is disabled while rotating QR mode is active because printed codes expire after 45 seconds.
              </p>
              <div className="button-row no-print">
                <button
                  aria-describedby="rotating-poster-disabled-help"
                  aria-disabled="true"
                  className="button button-secondary"
                  disabled
                  id="print-poster-disabled-btn"
                  type="button"
                >
                  Print poster
                </button>
                <a
                  className="button button-primary"
                  href={appNavigationPaths['displayQr']}
                  rel="noreferrer"
                  target="_blank"
                >
                  Open live display
                </a>
                {
                  (isAdmin === true) && (
                    <button
                      className="button button-secondary"
                      disabled={displayLinkBusyState[0]}
                      id="generate-display-link-btn"
                      onClick={() => {
                        displayLinkBusyState[1](true);

                        apiRequest<Web_Views_OfficeView_DisplayLinkResponse>('/api/v1/office/display-link', { method: 'POST' })
                          .then((res: Web_Views_OfficeView_DisplayLinkResult) => {
                            displayLinkBusyState[1](false);

                            if (res['ok'] === true && res['data'] !== undefined) {
                              issuedDisplayLinkState[1](res['data']['url']);

                              displayLinkActiveState[1](true);

                              showToast('Live display link generated.', true);

                              return;
                            }

                            errorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Could not generate display link.');

                            return;
                          })
                          .catch(() => {
                            displayLinkBusyState[1](false);

                            return;
                          });

                        return;
                      }}
                      type="button"
                    >
                      {(displayLinkActiveState[0] === true) ? 'Rotate display link' : 'Generate display link'}
                    </button>
                  )
                }
                {
                  isAdmin === true
                  && displayLinkActiveState[0] === true
                  && (
                    <button
                      className="button button-secondary"
                      disabled={displayLinkBusyState[0]}
                      id="revoke-display-link-btn"
                      onClick={() => {
                        displayLinkBusyState[1](true);

                        apiRequest('/api/v1/office/display-link', { method: 'DELETE' })
                          .then((res) => {
                            displayLinkBusyState[1](false);

                            if (res['ok'] === true) {
                              issuedDisplayLinkState[1](undefined);

                              displayLinkActiveState[1](false);

                              showToast('Live display link revoked.', true);

                              return;
                            }

                            errorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Could not revoke display link.');

                            return;
                          })
                          .catch(() => {
                            displayLinkBusyState[1](false);

                            return;
                          });

                        return;
                      }}
                      type="button"
                    >
                      Revoke display link
                    </button>
                  )
                }
              </div>

              {
                (issuedDisplayLinkState[0] !== undefined) && (
                  <div className="status-card highlight-card">
                    <h4 className="status-card-title">Live display link</h4>
                    <p className="status-card-body">
                      Open this link on your entrance tablet or screen. Rotating or revoking it signs out all linked displays immediately.
                    </p>
                    <FieldLabel>
                      <span>Display URL</span>
                      <input
                        className="monospace"
                        id="issued-display-link"
                        readOnly
                        type="text"
                        value={issuedDisplayLinkState[0]}
                      />
                    </FieldLabel>
                    <div className="button-row">
                      <Button
                        icon="copy"
                        onClick={() => {
                          const linkValue: Web_Views_OfficeView_MaybeString = issuedDisplayLinkState[0];

                          if (linkValue === undefined) {
                            return;
                          }

                          if (navigator['clipboard'] === undefined) {
                            showToast('Select and copy the display link above.', false);

                            return;
                          }

                          navigator['clipboard'].writeText(linkValue).then(() => {
                            showToast('Display link copied.', true);

                            return;
                          }).catch(() => {
                            showToast('Select and copy the display link above.', false);

                            return;
                          });

                          return;
                        }}
                        variant="primary"
                      >
                        Copy link
                      </Button>
                      <button
                        className="button button-secondary"
                        onClick={() => {
                          issuedDisplayLinkState[1](undefined);

                          return;
                        }}
                        type="button"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )
              }
            </div>
          )
        }
      </section>

      <ConfirmDialog
        busy={qrModeBusyState[0]}
        busyLabel="Saving…"
        confirmLabel={(pendingQrModeState[0] === 'rotating') ? 'Switch to rotating QR' : 'Switch to static QR'}
        error={qrModeErrorState[0]}
        message={(pendingQrModeState[0] === 'rotating')
          ? 'Printed office posters will stop working right away and staff must scan the live display screen. Any in-progress 5-minute check-in sessions will still finish.'
          : 'Printed office posters will work again and live display screens will pause rotating codes.'}
        onCancel={() => {
          qrModeErrorState[1]('');

          pendingQrModeState[1](undefined);

          return;
        }}
        onConfirm={() => {
          const nextMode: Web_Views_OfficeView_MaybeQrMode = pendingQrModeState[0];

          if (nextMode === undefined) {
            return;
          }

          qrModeBusyState[1](true);

          qrModeErrorState[1]('');

          apiRequest('/api/v1/settings', {
            body: { office_qr_mode: nextMode },
            method: 'PATCH',
          })
            .then(async (res) => {
              qrModeBusyState[1](false);

              if (res['ok'] === false) {
                qrModeErrorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Could not update QR mode.');

                return;
              }

              pendingQrModeState[1](undefined);

              if (nextMode === 'static') {
                issuedDisplayLinkState[1](undefined);
              }

              showToast((nextMode === 'rotating') ? 'Rotating QR mode turned on.' : 'Static QR mode turned on.', true);

              await loadAll();

              return;
            })
            .catch(() => {
              qrModeBusyState[1](false);

              qrModeErrorState[1]('Could not update QR mode.');

              return;
            });

          return;
        }}
        open={pendingQrModeState[0] !== undefined}
        title={(pendingQrModeState[0] === 'rotating') ? 'Turn on rotating QR mode?' : 'Turn on static QR mode?'}
      />
    </div>
  );
}
