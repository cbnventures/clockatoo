import {
  useEffect,
  useState,
} from 'react';

import { appConfig } from '@/web/app-config.ts';
import { CompanyLogoField } from '@/web/components/company-logo-field.tsx';
import {
  CustomSelect,
  FieldError,
} from '@/web/components/form-controls.tsx';
import { GeofenceMapEditor } from '@/web/components/geofence-map-editor.tsx';
import { MarkdownView } from '@/web/components/markdown-view.tsx';
import { NoticeDisclaimerModal } from '@/web/components/notice-disclaimer-modal.tsx';
import {
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
} from '@/web/lib/api.ts';
import {
  acknowledgeNoticeDisclaimer,
  hasAcknowledgedNoticeDisclaimer,
} from '@/web/lib/notice-disclaimer.ts';
import { renderLiveNoticePreview } from '@/web/lib/notice-preview.ts';
import {
  BrandMark,
  Button,
} from '@/web/primitives.tsx';
import { showToast } from '@/web/toast.ts';

import type { Web_Views_NoticeView_AdminResponse } from '@/types/web/views/notice-view.d.ts';
import type {
  Web_Views_OfficeView_GeofenceMode,
  Web_Views_OfficeView_GeofenceModeState,
  Web_Views_OfficeView_GeofencePolygonState,
  Web_Views_OfficeView_GeoPoint,
  Web_Views_OfficeView_NullableStringState,
  Web_Views_OfficeView_OfficeResponse,
} from '@/types/web/views/office-view.d.ts';
import type {
  Web_Views_SetupWizardView_Bool,
  Web_Views_SetupWizardView_BoolState,
  Web_Views_SetupWizardView_FieldErrorState,
  Web_Views_SetupWizardView_FieldMap,
  Web_Views_SetupWizardView_FirstIncompleteStep_Checklist,
  Web_Views_SetupWizardView_FirstIncompleteStep_Returns,
  Web_Views_SetupWizardView_GenericResult,
  Web_Views_SetupWizardView_MessageState,
  Web_Views_SetupWizardView_NoticeAdminState,
  Web_Views_SetupWizardView_NoticeResult,
  Web_Views_SetupWizardView_NoticeSettings,
  Web_Views_SetupWizardView_NullableNumber,
  Web_Views_SetupWizardView_OfficeResult,
  Web_Views_SetupWizardView_ParsedNumber,
  Web_Views_SetupWizardView_SelectOptions,
  Web_Views_SetupWizardView_SetupWizardView_Props,
  Web_Views_SetupWizardView_SetupWizardView_Returns,
  Web_Views_SetupWizardView_Step,
  Web_Views_SetupWizardView_StepState,
  Web_Views_SetupWizardView_String,
  Web_Views_SetupWizardView_StringState,
  Web_Views_SetupWizardView_SubmitHandler,
  Web_Views_SetupWizardView_VoidAsync,
  Web_Views_SetupWizardView_VoidSync,
} from '@/types/web/views/setup-wizard-view.d.ts';

/**
 * Setup Wizard View - Time Zone Options.
 *
 * Common IANA time zones displayed with friendly labels so administrators can
 * choose their office time zone without typing raw zone identifiers.
 *
 * @since 1.0.0
 */
const timeZoneOptions: Web_Views_SetupWizardView_SelectOptions = [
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
 * Setup Wizard View - Pay Period Options.
 *
 * All four pay period schedules supported by Clockatoo, selectable through
 * the custom dropdown component.
 *
 * @since 1.0.0
 */
const payPeriodOptions: Web_Views_SetupWizardView_SelectOptions = [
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
 * Setup Wizard View - Backup Options.
 *
 * The two backup disclosure choices required before publishing a staff notice,
 * matching the staff notice settings screen.
 *
 * @since 1.0.0
 */
const backupOptions: Web_Views_SetupWizardView_SelectOptions = [
  {
    label: 'Option A: Photos and locations excluded from long-term backups (recommended)',
    value: 'A',
  },
  {
    label: 'Option B: Encrypted rolling backups overwrite after N days',
    value: 'B',
  },
];

/**
 * Setup Wizard View - First Incomplete Step.
 *
 * Determines which guided setup step to open first based on the server's
 * current setup checklist so reloads resume where the admin left off.
 *
 * @param {Web_Views_SetupWizardView_FirstIncompleteStep_Checklist} checklist - Checklist.
 *
 * @returns {Web_Views_SetupWizardView_FirstIncompleteStep_Returns}
 *
 * @since 1.0.0
 */
function firstIncompleteStep(checklist: Web_Views_SetupWizardView_FirstIncompleteStep_Checklist): Web_Views_SetupWizardView_FirstIncompleteStep_Returns {
  if (checklist['companyAndTimeZone'] === false) {
    return 1;
  }

  if (checklist['payPeriod'] === false) {
    return 2;
  }

  if (checklist['officeLocation'] === false) {
    return 3;
  }

  return 4;
}

/**
 * Setup Wizard View - Setup Wizard View.
 *
 * Guides a new administrator through the five required setup steps in order,
 * reusing existing saved settings and server validation before opening the console.
 *
 * @param {Web_Views_SetupWizardView_SetupWizardView_Props} props - Props.
 *
 * @returns {Web_Views_SetupWizardView_SetupWizardView_Returns}
 *
 * @since 1.0.0
 */
export function SetupWizardView(props: Web_Views_SetupWizardView_SetupWizardView_Props): Web_Views_SetupWizardView_SetupWizardView_Returns {
  const stepState: Web_Views_SetupWizardView_StepState = useState(() => firstIncompleteStep(props['setupChecklist']));
  const loadingState: Web_Views_SetupWizardView_BoolState = useState(true);
  const busyState: Web_Views_SetupWizardView_BoolState = useState(false);
  const errorState: Web_Views_SetupWizardView_MessageState = useState<string | undefined>(undefined);
  const fieldErrorsState: Web_Views_SetupWizardView_FieldErrorState = useState({});

  // Step 1 & 2: Company, time zone, and pay period.
  const companyLogoUrlState: Web_Views_OfficeView_NullableStringState = useState<string | null>(null);
  const companyNameState: Web_Views_SetupWizardView_StringState = useState('');
  const timeZoneState: Web_Views_SetupWizardView_StringState = useState('');
  const payPeriodTypeState: Web_Views_SetupWizardView_StringState = useState('biweekly');
  const payAnchorState: Web_Views_SetupWizardView_StringState = useState('');

  // Step 3: Office location and radius.
  const officeNameState: Web_Views_SetupWizardView_StringState = useState('Office');
  const geofenceModeState: Web_Views_OfficeView_GeofenceModeState = useState<Web_Views_OfficeView_GeofenceMode>('circle');
  const geofencePolygonState: Web_Views_OfficeView_GeofencePolygonState = useState<Web_Views_OfficeView_GeoPoint[]>([]);
  const mapTilesEnabledState: Web_Views_SetupWizardView_BoolState = useState(true);
  const mapGeocoderEnabledState: Web_Views_SetupWizardView_BoolState = useState(true);
  const latState: Web_Views_SetupWizardView_StringState = useState('');
  const lonState: Web_Views_SetupWizardView_StringState = useState('');
  const radiusState: Web_Views_SetupWizardView_StringState = useState('150');

  // Step 4: Publish staff notice.
  const noticeAdminState: Web_Views_SetupWizardView_NoticeAdminState = useState<Web_Views_NoticeView_AdminResponse | undefined>(undefined);
  const adminBannerState: Web_Views_SetupWizardView_StringState = useState('');
  const disclaimerOpenState: Web_Views_SetupWizardView_BoolState = useState(false);
  const acknowledgedInstanceState: Web_Views_SetupWizardView_MessageState = useState<string | undefined>(undefined);
  const privacyContactState: Web_Views_SetupWizardView_StringState = useState('');
  const timesheetContactState: Web_Views_SetupWizardView_StringState = useState('');
  const fallbackDeviceState: Web_Views_SetupWizardView_StringState = useState('');
  const backupOptionState: Web_Views_SetupWizardView_StringState = useState('');
  const rollingDaysState: Web_Views_SetupWizardView_StringState = useState('');
  const networkProviderState: Web_Views_SetupWizardView_StringState = useState('');

  /**
   * Setup Wizard View - Setup Wizard View - Load Saved Data.
   *
   * Fetches existing office settings, saved networks, network check, and staff
   * notice settings so each step pre-fills previously saved values.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadSavedData: Web_Views_SetupWizardView_VoidAsync = async () => {
    loadingState[1](true);

    const officeResult: Web_Views_SetupWizardView_OfficeResult = await apiRequest<Web_Views_OfficeView_OfficeResponse>('/api/v1/office');
    const noticeResult: Web_Views_SetupWizardView_NoticeResult = await apiRequest<Web_Views_NoticeView_AdminResponse>('/api/v1/notice/admin');

    loadingState[1](false);

    if (officeResult['ok'] === true && officeResult['data'] !== undefined) {
      companyLogoUrlState[1](officeResult['data']['companyLogoUrl'] ?? null);

      companyNameState[1](officeResult['data']['settings']['company_name'] ?? '');

      timeZoneState[1](officeResult['data']['settings']['time_zone'] ?? '');

      payPeriodTypeState[1](officeResult['data']['settings']['pay_period_type']);

      payAnchorState[1](officeResult['data']['settings']['pay_period_anchor_date'] ?? '');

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
    }

    if (noticeResult['ok'] === true && noticeResult['data'] !== undefined) {
      noticeAdminState[1](noticeResult['data']);

      adminBannerState[1](noticeResult['data']['adminBanner']);

      if (hasAcknowledgedNoticeDisclaimer(noticeResult['data']['instanceId']) === true) {
        acknowledgedInstanceState[1](noticeResult['data']['instanceId']);
      }

      privacyContactState[1](noticeResult['data']['settings']['privacy_contact'] ?? '');

      timesheetContactState[1](
        noticeResult['data']['settings']['timesheet_contact']
        ?? noticeResult['data']['settings']['privacy_contact']
        ?? '',
      );

      fallbackDeviceState[1](noticeResult['data']['settings']['notice_fallback_device_info'] ?? '');

      backupOptionState[1](noticeResult['data']['settings']['notice_backup_option'] ?? '');

      rollingDaysState[1]((noticeResult['data']['settings']['notice_backup_rolling_days'] === null) ? '' : String(noticeResult['data']['settings']['notice_backup_rolling_days']));

      networkProviderState[1](noticeResult['data']['settings']['notice_network_provider'] ?? '');
    }

    return;
  };

  useEffect(() => {
    loadSavedData().catch(() => undefined);

    return;
  }, []);

  /**
   * Setup Wizard View - Setup Wizard View - Clear Errors.
   *
   * Resets inline field errors and the top-level error banner before moving
   * between wizard steps or submitting a step form.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const clearErrors: Web_Views_SetupWizardView_VoidSync = () => {
    errorState[1](undefined);

    fieldErrorsState[1]({});

    return;
  };

  /**
   * Setup Wizard View - Setup Wizard View - Handle Save Company.
   *
   * Validates company name and time zone, persists them via PATCH /api/v1/settings,
   * and advances to Step 2.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSaveCompany: Web_Views_SetupWizardView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_SetupWizardView_FieldMap = {};

    if (companyNameState[0].trim() === '') {
      Reflect.set(nextErrors, 'company_name', 'Fill in this field.');
    }

    if (timeZoneState[0].trim() === '') {
      Reflect.set(nextErrors, 'time_zone', 'Choose one.');
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    clearErrors();

    busyState[1](true);

    const result: Web_Views_SetupWizardView_GenericResult = await apiRequest('/api/v1/settings', {
      body: {
        company_name: companyNameState[0].trim(),
        time_zone: timeZoneState[0].trim(),
      },
      method: 'PATCH',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save company settings.');

      fieldErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    if (
      result['data'] !== undefined
      && result['data']['setupChecklist'] !== undefined
      && result['data']['setupChecklist']['ready'] === true
    ) {
      props.onWizardCompleted();

      await props.onSessionRefresh();

      return;
    }

    await props.onSessionRefresh();

    stepState[1](2);

    return;
  };

  /**
   * Setup Wizard View - Setup Wizard View - Handle Save Pay Period.
   *
   * Validates pay period schedule and anchor date, saves via PATCH /api/v1/settings,
   * and advances to Step 3.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSavePayPeriod: Web_Views_SetupWizardView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_SetupWizardView_FieldMap = {};
    const needsAnchor: Web_Views_SetupWizardView_Bool = payPeriodTypeState[0] === 'weekly' || payPeriodTypeState[0] === 'biweekly';

    if (needsAnchor === true && payAnchorState[0].trim() === '') {
      Reflect.set(nextErrors, 'pay_period_anchor_date', 'Fill in this field.');
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    clearErrors();

    busyState[1](true);

    const result: Web_Views_SetupWizardView_GenericResult = await apiRequest('/api/v1/settings', {
      body: {
        pay_period_anchor_date: (needsAnchor === true && payAnchorState[0].trim() !== '') ? payAnchorState[0].trim() : null,
        pay_period_type: payPeriodTypeState[0],
      },
      method: 'PATCH',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save pay period settings.');

      fieldErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    if (
      result['data'] !== undefined
      && result['data']['setupChecklist'] !== undefined
      && result['data']['setupChecklist']['ready'] === true
    ) {
      props.onWizardCompleted();

      await props.onSessionRefresh();

      return;
    }

    await props.onSessionRefresh();

    stepState[1](3);

    return;
  };

  /**
   * Setup Wizard View - Setup Wizard View - Handle Save Location.
   *
   * Validates office coordinates and radius, saves them via
   * PATCH /api/v1/office/location, and advances to Step 4.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSaveLocation: Web_Views_SetupWizardView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_SetupWizardView_FieldMap = {};
    const parsedRadius: Web_Views_SetupWizardView_ParsedNumber = Number(radiusState[0]);
    const hasLat: Web_Views_SetupWizardView_Bool = latState[0].trim() !== '';
    const hasLon: Web_Views_SetupWizardView_Bool = lonState[0].trim() !== '';

    if (geofenceModeState[0] === 'polygon') {
      if (geofencePolygonState[0].length < 3) {
        errorState[1]('Draw a polygon with at least 3 corners before saving.');

        return;
      }
    } else {
      if (hasLat === false) {
        Reflect.set(nextErrors, 'latitude', 'Place a pin on the map.');
      }

      if (hasLon === false) {
        Reflect.set(nextErrors, 'longitude', 'Place a pin on the map.');
      }
    }

    if (
      Number.isInteger(parsedRadius) === false
      || parsedRadius < 25
      || parsedRadius > 2000
    ) {
      Reflect.set(nextErrors, 'radiusM', 'Enter a whole number from 25 to 2000.');
    }

    const parsedLat: Web_Views_SetupWizardView_NullableNumber = (hasLat === true) ? Number(latState[0]) : null;
    const parsedLon: Web_Views_SetupWizardView_NullableNumber = (hasLon === true) ? Number(lonState[0]) : null;

    if (geofenceModeState[0] === 'circle') {
      if (parsedLat !== null && Number.isFinite(parsedLat) === false) {
        Reflect.set(nextErrors, 'latitude', 'Enter a number.');
      }

      if (parsedLon !== null && Number.isFinite(parsedLon) === false) {
        Reflect.set(nextErrors, 'longitude', 'Enter a number.');
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    clearErrors();

    busyState[1](true);

    const result: Web_Views_SetupWizardView_GenericResult = await apiRequest('/api/v1/office/location', {
      body: {
        geofenceMode: geofenceModeState[0],
        geofencePolygon: (geofenceModeState[0] === 'polygon') ? geofencePolygonState[0] : null,
        latitude: (geofenceModeState[0] === 'polygon') ? null : parsedLat,
        longitude: (geofenceModeState[0] === 'polygon') ? null : parsedLon,
        name: (officeNameState[0].trim() === '') ? 'Office' : officeNameState[0].trim(),
        radiusM: parsedRadius,
      },
      method: 'PATCH',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save the office location.');

      fieldErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    if (
      result['data'] !== undefined
      && result['data']['setupChecklist'] !== undefined
      && result['data']['setupChecklist']['ready'] === true
    ) {
      props.onWizardCompleted();

      await props.onSessionRefresh();

      return;
    }

    await props.onSessionRefresh();

    stepState[1](4);

    return;
  };

  /**
   * Setup Wizard View - Setup Wizard View - Publish Notice Now.
   *
   * Saves validated staff notice details via PATCH /api/v1/settings,
   * publishes the notice via POST /api/v1/notice/publish, and opens completion.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const publishNoticeNow: Web_Views_SetupWizardView_VoidAsync = async () => {
    const rollingDays: Web_Views_SetupWizardView_NullableNumber = (backupOptionState[0] === 'B' && rollingDaysState[0].trim() !== '') ? Number(rollingDaysState[0]) : null;

    clearErrors();

    busyState[1](true);

    const saveResult: Web_Views_SetupWizardView_GenericResult = await apiRequest('/api/v1/settings', {
      body: {
        notice_backup_option: backupOptionState[0],
        notice_backup_rolling_days: rollingDays,
        notice_fallback_device_info: (fallbackDeviceState[0].trim() === '') ? null : fallbackDeviceState[0].trim(),
        notice_network_provider: (networkProviderState[0].trim() === '') ? null : networkProviderState[0].trim(),
        privacy_contact: privacyContactState[0].trim(),
        timesheet_contact: timesheetContactState[0].trim(),
      },
      method: 'PATCH',
    });

    if (saveResult['ok'] === false) {
      busyState[1](false);

      errorState[1]((saveResult['error'] !== undefined) ? saveResult['error']['message'] : 'Could not save staff notice fields.');

      fieldErrorsState[1](issuesToFieldMap((saveResult['error'] !== undefined) ? saveResult['error']['issues'] : undefined));

      return;
    }

    const publishResult: Web_Views_SetupWizardView_GenericResult = await apiRequest('/api/v1/notice/publish', {
      body: {},
      method: 'POST',
    });

    busyState[1](false);

    if (publishResult['ok'] === false) {
      errorState[1]((publishResult['error'] !== undefined) ? publishResult['error']['message'] : 'Could not publish the staff notice.');

      return;
    }

    props.onWizardCompleted();

    await props.onSessionRefresh();

    return;
  };

  /**
   * Setup Wizard View - Setup Wizard View - Handle Publish Notice.
   *
   * Validates required staff notice details, opens the one-time legal
   * disclaimer modal if not yet acknowledged, or publishes directly otherwise.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handlePublishNotice: Web_Views_SetupWizardView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_SetupWizardView_FieldMap = {};

    if (privacyContactState[0].trim() === '') {
      Reflect.set(nextErrors, 'privacy_contact', 'Fill in this field.');
    }

    if (timesheetContactState[0].trim() === '') {
      Reflect.set(nextErrors, 'timesheet_contact', 'Fill in this field.');
    }

    if (backupOptionState[0] !== 'A' && backupOptionState[0] !== 'B') {
      Reflect.set(nextErrors, 'notice_backup_option', 'Choose one.');
    }

    const rollingDays: Web_Views_SetupWizardView_NullableNumber = (backupOptionState[0] === 'B' && rollingDaysState[0].trim() !== '') ? Number(rollingDaysState[0]) : null;

    if (
      backupOptionState[0] === 'B'
      && (
        rollingDays === null
        || Number.isInteger(rollingDays) === false
        || rollingDays < 1
        || rollingDays > 365
      )
    ) {
      Reflect.set(nextErrors, 'notice_backup_rolling_days', 'Enter a whole number from 1 to 365.');
    }

    if (Object.keys(nextErrors).length > 0) {
      fieldErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    clearErrors();

    const needsDisclaimer: Web_Views_SetupWizardView_Bool = (
      noticeAdminState[0] !== undefined
      && adminBannerState[0].trim() !== ''
      && acknowledgedInstanceState[0] !== noticeAdminState[0]['instanceId']
      && hasAcknowledgedNoticeDisclaimer(noticeAdminState[0]['instanceId']) === false
    );

    if (needsDisclaimer === true) {
      disclaimerOpenState[1](true);

      return;
    }

    await publishNoticeNow();

    return;
  };

  if (props['completed'] === true) {
    return (
      <main className="auth-page">
        <div className="auth-column">
          <div className="brand">
            <BrandMark />
            <span>{appConfig['brandName']}</span>
          </div>

          <section className="auth-card">
            <div className="auth-heading">
              <h1>Setup complete</h1>
              <p>Your time clock is ready. Share or bookmark this staff check-in link on office tablets and phones.</p>
            </div>

            <div className="auth-fields">
              <div className="field">
                <span>Staff check-in link</span>
                <a className="monospace" href={props['checkinUrl']} rel="noreferrer" target="_blank">
                  {props['checkinUrl']}
                </a>
              </div>
            </div>

            <div className="button-row">
              <Button
                icon="copy"
                onClick={() => {
                  if (navigator['clipboard'] === undefined) {
                    showToast('Could not copy link.', false);

                    return;
                  }

                  navigator['clipboard'].writeText(props['checkinUrl']).then(() => {
                    showToast('Check-in link copied.', true);

                    return;
                  }).catch(() => {
                    showToast('Could not copy link.', false);

                    return;
                  });

                  return;
                }}
              >
                Copy link
              </Button>

              <Button onClick={props['onOpenConsole']} variant="primary">
                Open console
              </Button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const currentStep: Web_Views_SetupWizardView_Step = stepState[0];
  const needsAnchor: Web_Views_SetupWizardView_Bool = payPeriodTypeState[0] === 'weekly' || payPeriodTypeState[0] === 'biweekly';

  let stepContent: Web_Views_SetupWizardView_SetupWizardView_Returns = <></>;

  if (loadingState[0] === true) {
    stepContent = (
      <section className="auth-card">
        <p className="status-card-body">Loading setup…</p>
      </section>
    );
  } else if (currentStep === 1) {
    stepContent = (
      <form
        className="auth-card"
        noValidate
        onSubmit={(event) => {
          handleSaveCompany(event).catch(() => undefined);

          return;
        }}
      >
        <div className="auth-heading">
          <p className="status-card-meta">Step 1 of 4</p>
          <h1>Company and time zone</h1>
          <p>Set your company name and local office time zone for timesheets and punches.</p>
        </div>

        {
          (errorState[0] !== undefined) && (
            <div className="banner banner-error" role="alert">{errorState[0]}</div>
          )
        }

        <div className="auth-fields">
          <div className="field">
            <label htmlFor="wizard-company-name">Company name</label>
            <input
              aria-describedby={(fieldErrorsState[0]['company_name'] !== undefined) ? 'wizard-company-name-err' : undefined}
              aria-invalid={(fieldErrorsState[0]['company_name'] !== undefined) ? 'true' : undefined}
              id="wizard-company-name"
              onChange={(event) => {
                companyNameState[1](event['target']['value']);

                fieldErrorsState[1]((prev) => clearFieldError(prev, 'company_name'));

                return;
              }}
              placeholder="Acme Workshop"
              type="text"
              value={companyNameState[0]}
            />
            <FieldError id="wizard-company-name-err" message={fieldErrorsState[0]['company_name']} />
          </div>

          <div className="field">
            <label htmlFor="wizard-time-zone">Time zone</label>
            <CustomSelect
              describedBy={(fieldErrorsState[0]['time_zone'] !== undefined) ? 'wizard-time-zone-err' : undefined}
              id="wizard-time-zone"
              invalid={fieldErrorsState[0]['time_zone'] !== undefined}
              label="Time zone"
              onChange={(nextValue) => {
                timeZoneState[1](nextValue);

                fieldErrorsState[1]((prev) => clearFieldError(prev, 'time_zone'));

                return;
              }}
              options={timeZoneOptions}
              placeholder="Choose time zone"
              value={timeZoneState[0]}
            />
            <FieldError id="wizard-time-zone-err" message={fieldErrorsState[0]['time_zone']} />
          </div>

          <CompanyLogoField
            disabled={busyState[0]}
            inputId="wizard-company-logo"
            logoUrl={companyLogoUrlState[0]}
            onLogoChange={(nextUrl) => {
              companyLogoUrlState[1](nextUrl);

              return;
            }}
          />
        </div>

        <Button block disabled={busyState[0]} type="submit" variant="primary">
          {(busyState[0] === true) ? 'Saving…' : 'Save and continue'}
        </Button>

        <button className="text-button auth-back" onClick={props['onSkipToConsole']} type="button">
          Skip setup for now
        </button>
      </form>
    );
  } else if (currentStep === 2) {
    stepContent = (
      <form
        className="auth-card"
        noValidate
        onSubmit={(event) => {
          handleSavePayPeriod(event).catch(() => undefined);

          return;
        }}
      >
        <div className="auth-heading">
          <p className="status-card-meta">Step 2 of 4</p>
          <h1>Pay period</h1>
          <p>Choose how often you run payroll so timesheets group hours into the right pay periods.</p>
        </div>

        {
          (errorState[0] !== undefined) && (
            <div className="banner banner-error" role="alert">{errorState[0]}</div>
          )
        }

        <div className="auth-fields">
          <div className="field">
            <label htmlFor="wizard-pay-period-type">Pay period schedule</label>
            <CustomSelect
              id="wizard-pay-period-type"
              label="Pay period schedule"
              onChange={(nextValue) => {
                payPeriodTypeState[1](nextValue);

                fieldErrorsState[1]((prev) => clearFieldError(prev, 'pay_period_anchor_date'));

                return;
              }}
              options={payPeriodOptions}
              value={payPeriodTypeState[0]}
            />
          </div>

          {
            (needsAnchor === true) && (
              <div className="field">
                <label htmlFor="wizard-pay-period-anchor">First day of a pay period</label>
                <input
                  aria-describedby={(fieldErrorsState[0]['pay_period_anchor_date'] !== undefined) ? 'wizard-pay-period-anchor-err' : undefined}
                  aria-invalid={(fieldErrorsState[0]['pay_period_anchor_date'] !== undefined) ? 'true' : undefined}
                  id="wizard-pay-period-anchor"
                  onChange={(event) => {
                    payAnchorState[1](event['target']['value']);

                    fieldErrorsState[1]((prev) => clearFieldError(prev, 'pay_period_anchor_date'));

                    return;
                  }}
                  placeholder="2026-12-20"
                  type="text"
                  value={payAnchorState[0]}
                />
                <FieldError id="wizard-pay-period-anchor-err" message={fieldErrorsState[0]['pay_period_anchor_date']} />
              </div>
            )
          }
        </div>

        <div className="button-row">
          <Button
            disabled={busyState[0]}
            onClick={() => {
              clearErrors();

              stepState[1](1);

              return;
            }}
          >
            Back
          </Button>

          <Button disabled={busyState[0]} type="submit" variant="primary">
            {(busyState[0] === true) ? 'Saving…' : 'Save and continue'}
          </Button>
        </div>

        <button className="text-button auth-back" onClick={props['onSkipToConsole']} type="button">
          Skip setup for now
        </button>
      </form>
    );
  } else if (currentStep === 3) {
    stepContent = (
      <form
        className="auth-card"
        noValidate
        onSubmit={(event) => {
          handleSaveLocation(event).catch(() => undefined);

          return;
        }}
      >
        <div className="auth-heading">
          <p className="status-card-meta">Step 3 of 4</p>
          <h1>Office location and radius</h1>
          <p>Set your office coordinates and allowed check-in radius (25 to 2,000 meters).</p>
        </div>

        {
          (errorState[0] !== undefined) && (
            <div className="banner banner-error" role="alert">{errorState[0]}</div>
          )
        }

        <div className="auth-fields">
          <div className="field">
            <label htmlFor="wizard-office-name">Office name</label>
            <input
              id="wizard-office-name"
              onChange={(event) => {
                officeNameState[1](event['target']['value']);

                return;
              }}
              placeholder="Main Office"
              type="text"
              value={officeNameState[0]}
            />
          </div>

          <GeofenceMapEditor
            disabled={busyState[0]}
            fieldErrors={fieldErrorsState[0]}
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

              fieldErrorsState[1]((prev) => clearFieldError(prev, 'latitude'));

              return;
            }}
            onLongitudeChange={(nextValue) => {
              lonState[1](nextValue);

              fieldErrorsState[1]((prev) => clearFieldError(prev, 'longitude'));

              return;
            }}
            onRadiusChange={(nextValue) => {
              radiusState[1](nextValue);

              fieldErrorsState[1]((prev) => clearFieldError(prev, 'radiusM'));

              return;
            }}
            radiusM={radiusState[0]}
            tilesEnabled={mapTilesEnabledState[0]}
          />
        </div>

        <div className="button-row">
          <Button
            disabled={busyState[0]}
            onClick={() => {
              clearErrors();

              stepState[1](2);

              return;
            }}
          >
            Back
          </Button>

          <Button disabled={busyState[0]} type="submit" variant="primary">
            {(busyState[0] === true) ? 'Saving…' : 'Save and continue'}
          </Button>
        </div>

        <button className="text-button auth-back" onClick={props['onSkipToConsole']} type="button">
          Skip setup for now
        </button>
      </form>
    );
  } else {
    const noticeSettings: Web_Views_SetupWizardView_NoticeSettings = (noticeAdminState[0] !== undefined) ? noticeAdminState[0]['settings'] : undefined;
    const liveNoticePreview: Web_Views_SetupWizardView_String = (noticeAdminState[0] !== undefined && noticeSettings !== undefined) ? renderLiveNoticePreview({
      awayClockInEnabled: noticeSettings['away_clock_in_enabled'],
      backupOption: backupOptionState[0],
      backupRollingDays: rollingDaysState[0],
      companyName: (companyNameState[0].trim() !== '') ? companyNameState[0] : (noticeSettings['company_name'] ?? ''),
      fallbackDeviceInfo: fallbackDeviceState[0],
      locationRetentionDays: noticeSettings['location_retention_days'],
      networkProvider: networkProviderState[0],
      photoRetentionDays: noticeSettings['photo_retention_days'],
      privacyContact: privacyContactState[0],
      recordsRetentionYears: noticeSettings['records_retention_years'],
      refusedLogRetentionDays: noticeSettings['refused_log_retention_days'],
      requireLocation: noticeSettings['require_location'],
      requirePhoto: noticeSettings['require_photo'],
      reviewExtraDays: noticeSettings['review_extra_days'],
      templateMarkdown: noticeAdminState[0]['templateMarkdown'],
      timesheetContact: timesheetContactState[0],
      timeZone: timeZoneState[0],
      viewLogRetentionDays: noticeSettings['view_log_retention_days'],
    }) : '';

    stepContent = (
      <form
        className="auth-card"
        noValidate
        onSubmit={(event) => {
          handlePublishNotice(event).catch(() => undefined);

          return;
        }}
      >
        <div className="auth-heading">
          <p className="status-card-meta">Step 4 of 4</p>
          <h1>Publish staff notice</h1>
          <p>Fill in your contact and backup details, review the notice below, and publish it for staff.</p>
        </div>

        {
          (errorState[0] !== undefined) && (
            <div className="banner banner-error" role="alert">{errorState[0]}</div>
          )
        }

        <div className="auth-fields">
          <div className="field">
            <label htmlFor="wizard-privacy-contact">Privacy contact</label>
            <input
              aria-describedby={(fieldErrorsState[0]['privacy_contact'] !== undefined) ? 'wizard-privacy-contact-err' : undefined}
              aria-invalid={(fieldErrorsState[0]['privacy_contact'] !== undefined) ? 'true' : undefined}
              id="wizard-privacy-contact"
              onChange={(event) => {
                privacyContactState[1](event['target']['value']);

                fieldErrorsState[1]((prev) => clearFieldError(prev, 'privacy_contact'));

                return;
              }}
              placeholder="privacy@example.com"
              type="text"
              value={privacyContactState[0]}
            />
            <small className="field-hint">Contact for privacy, data, retention, and accommodation questions.</small>
            <FieldError id="wizard-privacy-contact-err" message={fieldErrorsState[0]['privacy_contact']} />
          </div>

          <div className="field">
            <label htmlFor="wizard-timesheet-contact">Timesheet contact</label>
            <input
              aria-describedby={(fieldErrorsState[0]['timesheet_contact'] !== undefined) ? 'wizard-timesheet-contact-err' : undefined}
              aria-invalid={(fieldErrorsState[0]['timesheet_contact'] !== undefined) ? 'true' : undefined}
              id="wizard-timesheet-contact"
              onChange={(event) => {
                timesheetContactState[1](event['target']['value']);

                fieldErrorsState[1]((prev) => clearFieldError(prev, 'timesheet_contact'));

                return;
              }}
              placeholder="payroll@example.com"
              type="text"
              value={timesheetContactState[0]}
            />
            <small className="field-hint">Contact for missed punches, time corrections, and pay-period questions.</small>
            <FieldError id="wizard-timesheet-contact-err" message={fieldErrorsState[0]['timesheet_contact']} />
          </div>

          <div className="field">
            <label htmlFor="wizard-fallback-device">Alternative check-in option (optional)</label>
            <input
              aria-describedby={(fieldErrorsState[0]['notice_fallback_device_info'] !== undefined) ? 'wizard-fallback-device-err' : undefined}
              aria-invalid={(fieldErrorsState[0]['notice_fallback_device_info'] !== undefined) ? 'true' : undefined}
              id="wizard-fallback-device"
              onChange={(event) => {
                fallbackDeviceState[1](event['target']['value']);

                fieldErrorsState[1]((prev) => clearFieldError(prev, 'notice_fallback_device_info'));

                return;
              }}
              placeholder="Use the front-desk tablet or ask your manager."
              type="text"
              value={fallbackDeviceState[0]}
            />
            <small className="field-hint">Leave blank if staff use their own phone, or describe an alternative like a front-desk tablet.</small>
            <FieldError id="wizard-fallback-device-err" message={fieldErrorsState[0]['notice_fallback_device_info']} />
          </div>

          <div className="field">
            <label htmlFor="wizard-backup-option">Backup note</label>
            <CustomSelect
              describedBy={(fieldErrorsState[0]['notice_backup_option'] !== undefined) ? 'wizard-backup-option-err' : undefined}
              id="wizard-backup-option"
              invalid={fieldErrorsState[0]['notice_backup_option'] !== undefined}
              label="Backup note"
              onChange={(nextValue) => {
                backupOptionState[1](nextValue);

                fieldErrorsState[1]((prev) => clearFieldError(prev, 'notice_backup_option'));

                return;
              }}
              options={backupOptions}
              placeholder="Choose backup option"
              value={backupOptionState[0]}
            />
            <small className="field-hint">Choose whether backups exclude punch photos and locations or overwrite them on a schedule.</small>
            <FieldError id="wizard-backup-option-err" message={fieldErrorsState[0]['notice_backup_option']} />
          </div>

          {
            (backupOptionState[0] === 'B') && (
              <div className="field">
                <label htmlFor="wizard-rolling-days">Rolling backup overwrite days</label>
                <input
                  aria-describedby={(fieldErrorsState[0]['notice_backup_rolling_days'] !== undefined) ? 'wizard-rolling-days-err' : undefined}
                  aria-invalid={(fieldErrorsState[0]['notice_backup_rolling_days'] !== undefined) ? 'true' : undefined}
                  id="wizard-rolling-days"
                  onChange={(event) => {
                    rollingDaysState[1](event['target']['value']);

                    fieldErrorsState[1]((prev) => clearFieldError(prev, 'notice_backup_rolling_days'));

                    return;
                  }}
                  placeholder="30"
                  type="text"
                  value={rollingDaysState[0]}
                />
                <FieldError id="wizard-rolling-days-err" message={fieldErrorsState[0]['notice_backup_rolling_days']} />
              </div>
            )
          }

          <div className="field">
            <label htmlFor="wizard-network-provider">Proxy or tunnel service (optional)</label>
            <input
              id="wizard-network-provider"
              onChange={(event) => {
                networkProviderState[1](event['target']['value']);

                return;
              }}
              placeholder="Cloudflare"
              type="text"
              value={networkProviderState[0]}
            />
            <small className="field-hint">Leave blank if staff connect directly to this server, or name a service like Cloudflare if traffic passes through one.</small>
          </div>
        </div>

        {
          (liveNoticePreview !== '') && (
            <section aria-labelledby="wizard-notice-preview-heading" className="wizard-notice-preview">
              <div className="wizard-notice-preview-header">
                <h2 className="subheading" id="wizard-notice-preview-heading">Staff notice preview</h2>
                <small className="field-hint">Updates live as you type. Review before publishing.</small>
              </div>
              <div
                aria-label="Staff notice preview"
                className="notice-preview-box wizard-notice-preview-box"
              >
                <MarkdownView markdown={liveNoticePreview} />
              </div>
            </section>
          )
        }

        <div className="button-row">
          <Button
            disabled={busyState[0]}
            onClick={() => {
              clearErrors();

              stepState[1](3);

              return;
            }}
          >
            Back
          </Button>

          <Button disabled={busyState[0]} type="submit" variant="primary">
            {(busyState[0] === true) ? 'Publishing…' : 'Publish staff notice'}
          </Button>
        </div>

        <button className="text-button auth-back" onClick={props['onSkipToConsole']} type="button">
          Skip setup for now
        </button>
      </form>
    );
  }

  return (
    <main className="auth-page setup-wizard">
      <div className="auth-column">
        <div className="brand">
          <BrandMark />
          <span>{appConfig['brandName']}</span>
        </div>

        {stepContent}
      </div>

      <NoticeDisclaimerModal
        busy={busyState[0]}
        confirmLabel="Acknowledge and publish"
        message={adminBannerState[0]}
        onCancel={() => {
          disclaimerOpenState[1](false);

          return;
        }}
        onConfirm={() => {
          if (noticeAdminState[0] !== undefined) {
            acknowledgeNoticeDisclaimer(noticeAdminState[0]['instanceId']);

            acknowledgedInstanceState[1](noticeAdminState[0]['instanceId']);
          }

          disclaimerOpenState[1](false);

          publishNoticeNow().catch(() => undefined);

          return;
        }}
        open={disclaimerOpenState[0]}
        title="Before publishing this template"
      />
    </main>
  );
}
