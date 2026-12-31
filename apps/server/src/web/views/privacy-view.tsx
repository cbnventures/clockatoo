import {
  useEffect,
  useState,
} from 'react';

import {
  CustomSelect,
  FieldError,
} from '../components/form-controls.js';
import { ConfirmDialog } from '../confirm-dialog.tsx';
import {
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
} from '../lib/api.js';
import { showToast } from '../toast.ts';

import type {
  Web_Views_PrivacyView_Bool,
  Web_Views_PrivacyView_BoolState,
  Web_Views_PrivacyView_BuildPayloadFn,
  Web_Views_PrivacyView_CommitSaveFn,
  Web_Views_PrivacyView_Data,
  Web_Views_PrivacyView_DataState,
  Web_Views_PrivacyView_FieldErrorState,
  Web_Views_PrivacyView_FieldMap,
  Web_Views_PrivacyView_FormatCount_Count,
  Web_Views_PrivacyView_FormatCount_Plural,
  Web_Views_PrivacyView_FormatCount_Returns,
  Web_Views_PrivacyView_FormatCount_Singular,
  Web_Views_PrivacyView_GenericResult,
  Web_Views_PrivacyView_LiftTarget,
  Web_Views_PrivacyView_LiftTargetState,
  Web_Views_PrivacyView_LoadFn,
  Web_Views_PrivacyView_MaybeRetentionSettings,
  Web_Views_PrivacyView_NullableNumber,
  Web_Views_PrivacyView_Number,
  Web_Views_PrivacyView_OptionalStringState,
  Web_Views_PrivacyView_ParseRangeFn,
  Web_Views_PrivacyView_PeopleResult,
  Web_Views_PrivacyView_PeopleState,
  Web_Views_PrivacyView_Preview,
  Web_Views_PrivacyView_PreviewState,
  Web_Views_PrivacyView_PrivacyResult,
  Web_Views_PrivacyView_Props,
  Web_Views_PrivacyView_Response,
  Web_Views_PrivacyView_Returns,
  Web_Views_PrivacyView_SelectOptions,
  Web_Views_PrivacyView_String,
  Web_Views_PrivacyView_StringState,
  Web_Views_PrivacyView_SubmitHandler,
  Web_Views_PrivacyView_Unknown,
} from '@/types/web/views/privacy-view.d.ts';

/**
 * Privacy View - Hold Scope Options.
 *
 * Choices for placing an organization-wide or single-person legal hold on
 * punch photos, locations, and audit logs.
 *
 * @since 1.0.0
 */
const holdScopeOptions: Web_Views_PrivacyView_SelectOptions = [
  {
    label: 'Everyone (pause all cleanup)',
    value: 'everyone',
  },
  {
    label: 'One person',
    value: 'person',
  },
];

/**
 * Privacy View - Records Retention Options.
 *
 * Legal retention choices for payroll hours, entries, approvals, and History
 * records stored in records.sqlite.
 *
 * @since 1.0.0
 */
const recordsRetentionOptions: Web_Views_PrivacyView_SelectOptions = [
  {
    label: '4 years (default)',
    value: '4',
  },
  {
    label: '5 years',
    value: '5',
  },
  {
    label: '6 years (NY / NJ)',
    value: '6',
  },
  {
    label: '7 years',
    value: '7',
  },
  {
    label: '10 years',
    value: '10',
  },
  {
    label: 'Keep forever',
    value: 'forever',
  },
];

/**
 * Privacy View - Privacy View.
 *
 * Renders Settings -> Photos and retention with capture toggles, retention
 * periods, shortening delete previews, and Admin legal hold management.
 *
 * @param {Web_Views_PrivacyView_Props} props - Props.
 *
 * @returns {Web_Views_PrivacyView_Returns}
 *
 * @since 1.0.0
 */
export function PrivacyView(props: Web_Views_PrivacyView_Props): Web_Views_PrivacyView_Returns {
  const isAdmin: Web_Views_PrivacyView_Bool = props['currentRole'] === 'admin';
  const dataState: Web_Views_PrivacyView_DataState = useState<Web_Views_PrivacyView_DataState[0]>(undefined);
  const peopleState: Web_Views_PrivacyView_PeopleState = useState<Web_Views_PrivacyView_PeopleState[0]>([]);
  const loadingState: Web_Views_PrivacyView_BoolState = useState(true);
  const savingState: Web_Views_PrivacyView_BoolState = useState(false);
  const bannerErrorState: Web_Views_PrivacyView_OptionalStringState = useState<string | undefined>(undefined);
  const bannerSuccessState: Web_Views_PrivacyView_OptionalStringState = useState<string | undefined>(undefined);
  const fieldErrorsState: Web_Views_PrivacyView_FieldErrorState = useState<Web_Views_PrivacyView_FieldErrorState[0]>({});

  const requirePhotoState: Web_Views_PrivacyView_BoolState = useState(true);
  const requireLocationState: Web_Views_PrivacyView_BoolState = useState(true);
  const photoDaysState: Web_Views_PrivacyView_StringState = useState('90');
  const locationDaysState: Web_Views_PrivacyView_StringState = useState('90');
  const reviewExtraState: Web_Views_PrivacyView_StringState = useState('0');
  const viewLogDaysState: Web_Views_PrivacyView_StringState = useState('365');
  const refusedDaysState: Web_Views_PrivacyView_StringState = useState('90');
  const recordsYearsState: Web_Views_PrivacyView_StringState = useState('4');

  const previewState: Web_Views_PrivacyView_PreviewState = useState<Web_Views_PrivacyView_PreviewState[0]>(undefined);

  const holdScopeState: Web_Views_PrivacyView_StringState = useState('everyone');
  const holdPersonIdState: Web_Views_PrivacyView_StringState = useState('');
  const holdReasonState: Web_Views_PrivacyView_StringState = useState('');
  const holdBusyState: Web_Views_PrivacyView_BoolState = useState(false);
  const holdErrorsState: Web_Views_PrivacyView_FieldErrorState = useState<Web_Views_PrivacyView_FieldErrorState[0]>({});
  const liftTargetState: Web_Views_PrivacyView_LiftTargetState = useState<Web_Views_PrivacyView_LiftTargetState[0]>(undefined);
  const liftReasonState: Web_Views_PrivacyView_StringState = useState('');
  const liftBusyState: Web_Views_PrivacyView_BoolState = useState(false);
  const liftErrorState: Web_Views_PrivacyView_StringState = useState('');

  /**
   * Privacy View - Privacy View - Load Privacy.
   *
   * Fetches retention settings, active and lifted legal holds, and people
   * choices from the server for the Photos and retention screen.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadPrivacy: Web_Views_PrivacyView_LoadFn = async () => {
    loadingState[1](true);

    const privacyRes: Web_Views_PrivacyView_PrivacyResult = await apiRequest('/api/v1/privacy');
    const peopleRes: Web_Views_PrivacyView_PeopleResult = await apiRequest('/api/v1/people');

    loadingState[1](false);

    if (privacyRes['ok'] === false || privacyRes['data'] === undefined) {
      bannerErrorState[1]((privacyRes['error'] !== undefined) ? privacyRes['error']['message'] : 'Could not load retention settings.');

      return;
    }

    const payload: Web_Views_PrivacyView_Response = privacyRes['data'];

    dataState[1](payload);

    requirePhotoState[1](payload['settings']['require_photo']);

    requireLocationState[1](payload['settings']['require_location']);

    photoDaysState[1](String(payload['settings']['photo_retention_days']));

    locationDaysState[1](String(payload['settings']['location_retention_days']));

    reviewExtraState[1](String(payload['settings']['review_extra_days']));

    viewLogDaysState[1](String(payload['settings']['view_log_retention_days']));

    refusedDaysState[1](String(payload['settings']['refused_log_retention_days']));

    recordsYearsState[1]((payload['settings']['records_retention_years'] === null) ? 'forever' : String(payload['settings']['records_retention_years']));

    if (peopleRes['ok'] === true && peopleRes['data'] !== undefined) {
      peopleState[1](peopleRes['data']['people']);
    }

    bannerErrorState[1](undefined);

    return;
  };

  useEffect(() => {
    loadPrivacy().catch(() => undefined);

    return;
  }, []);

  /**
   * Privacy View - Privacy View - Build Retention Payload.
   *
   * Validates each retention number inline and returns the typed PATCH payload
   * or undefined when any field is out of range.
   *
   * @returns {Web_Views_PrivacyView_MaybeRetentionSettings}
   *
   * @since 1.0.0
   */
  const buildRetentionPayload: Web_Views_PrivacyView_BuildPayloadFn = () => {
    const errors: Web_Views_PrivacyView_FieldMap = {};

    /**
     * Privacy View - Privacy View - Parse Int Range.
     *
     * Validates a whole-number input against its legal minimum and maximum
     * bounds and records an inline error when invalid.
     *
     * @param {string} raw - Raw.
     * @param {number} min - Min.
     * @param {number} max - Max.
     * @param {string} key - Key.
     *
     * @returns {number}
     *
     * @since 1.0.0
     */
    const parseIntRange: Web_Views_PrivacyView_ParseRangeFn = (raw, min, max, key) => {
      const parsed: Web_Views_PrivacyView_Number = Number(raw.trim());

      if (
        Number.isInteger(parsed) === false
        || raw.trim() === ''
        || parsed < min
        || parsed > max
      ) {
        Reflect.set(errors, key, `Enter a whole number from ${String(min)} to ${String(max)}.`);
      }

      return parsed;
    };

    const photoDays: Web_Views_PrivacyView_Number = parseIntRange(photoDaysState[0], 1, 365, 'photo_retention_days');
    const locationDays: Web_Views_PrivacyView_Number = parseIntRange(locationDaysState[0], 1, 365, 'location_retention_days');
    const reviewExtra: Web_Views_PrivacyView_Number = parseIntRange(reviewExtraState[0], 0, 90, 'review_extra_days');
    const viewLogDays: Web_Views_PrivacyView_Number = parseIntRange(viewLogDaysState[0], 90, 1460, 'view_log_retention_days');
    const refusedDays: Web_Views_PrivacyView_Number = parseIntRange(refusedDaysState[0], 30, 365, 'refused_log_retention_days');
    const recordsYears: Web_Views_PrivacyView_NullableNumber = (recordsYearsState[0] === 'forever') ? null : Number(recordsYearsState[0]);

    if (Object.keys(errors).length > 0) {
      fieldErrorsState[1](errors);

      return undefined;
    }

    fieldErrorsState[1]({});

    return {
      location_retention_days: locationDays,
      photo_retention_days: photoDays,
      records_retention_years: recordsYears,
      refused_log_retention_days: refusedDays,
      require_location: requireLocationState[0],
      require_photo: requirePhotoState[0],
      review_extra_days: reviewExtra,
      view_log_retention_days: viewLogDays,
    };
  };

  /**
   * Privacy View - Privacy View - Commit Retention Save.
   *
   * Sends the validated retention settings PATCH and refreshes the screen and
   * session notice version.
   *
   * @param {Web_Views_PrivacyView_RetentionSettings} payload - Payload.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const commitRetentionSave: Web_Views_PrivacyView_CommitSaveFn = async (payload) => {
    savingState[1](true);

    bannerErrorState[1](undefined);

    bannerSuccessState[1](undefined);

    const result: Web_Views_PrivacyView_GenericResult = await apiRequest('/api/v1/settings', {
      body: payload,
      method: 'PATCH',
    });

    savingState[1](false);

    if (result['ok'] === false) {
      bannerErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save retention settings.');

      if (result['error'] !== undefined && result['error']['issues'] !== undefined) {
        fieldErrorsState[1](issuesToFieldMap(result['error']['issues']));
      }

      return;
    }

    previewState[1](undefined);

    const republished: Web_Views_PrivacyView_Unknown = (result['data'] !== undefined) ? result['data']['noticeRepublishedVersion'] : undefined;
    let message: Web_Views_PrivacyView_String = 'Retention settings saved.';

    if (typeof republished === 'string') {
      message = `Retention settings saved. Staff notice ${republished.slice(0, 8)} published automatically.`;
    }

    bannerSuccessState[1](message);

    showToast(message, true);

    await loadPrivacy();

    await props.onSessionRefresh();

    return;
  };

  /**
   * Privacy View - Privacy View - Handle Retention Submit.
   *
   * Previews tonight's cleanup impact when any retention period is shortened,
   * otherwise saves the updated settings directly.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const handleRetentionSubmit: Web_Views_PrivacyView_SubmitHandler = (event) => {
    event.preventDefault();

    const payload: Web_Views_PrivacyView_MaybeRetentionSettings = buildRetentionPayload();

    if (payload === undefined) {
      return;
    }

    const current: Web_Views_PrivacyView_MaybeRetentionSettings = (dataState[0] !== undefined) ? dataState[0]['settings'] : undefined;
    const isShortening: Web_Views_PrivacyView_Bool = current !== undefined && (
      payload['photo_retention_days'] < current['photo_retention_days']
      || payload['location_retention_days'] < current['location_retention_days']
      || payload['review_extra_days'] < current['review_extra_days']
      || payload['view_log_retention_days'] < current['view_log_retention_days']
      || payload['refused_log_retention_days'] < current['refused_log_retention_days']
    );

    if (isShortening === true) {
      savingState[1](true);

      apiRequest<Web_Views_PrivacyView_Preview>('/api/v1/privacy/retention-preview', {
        body: {
          location_retention_days: payload['location_retention_days'],
          photo_retention_days: payload['photo_retention_days'],
          refused_log_retention_days: payload['refused_log_retention_days'],
          review_extra_days: payload['review_extra_days'],
          view_log_retention_days: payload['view_log_retention_days'],
        },
        method: 'POST',
      })
        .then((res) => {
          savingState[1](false);

          if (res['ok'] === true && res['data'] !== undefined) {
            previewState[1](res['data']);
          } else {
            bannerErrorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Could not preview deletion impact.');
          }

          return;
        })
        .catch(() => {
          savingState[1](false);

          return;
        });

      return;
    }

    commitRetentionSave(payload).catch(() => undefined);

    return;
  };

  /**
   * Privacy View - Privacy View - Handle Place Hold Submit.
   *
   * Validates the chosen hold scope and reason, places the legal hold via API,
   * and refreshes the list and session notifications.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const handlePlaceHoldSubmit: Web_Views_PrivacyView_SubmitHandler = (event) => {
    event.preventDefault();

    const errors: Web_Views_PrivacyView_FieldMap = {};

    if (holdReasonState[0].trim() === '') {
      Reflect.set(errors, 'reason', 'Enter a reason for placing this legal hold.');
    }

    if (holdScopeState[0] === 'person' && holdPersonIdState[0] === '') {
      Reflect.set(errors, 'personId', 'Choose a person.');
    }

    if (Object.keys(errors).length > 0) {
      holdErrorsState[1](errors);

      return;
    }

    holdErrorsState[1]({});

    holdBusyState[1](true);

    apiRequest('/api/v1/privacy/legal-holds', {
      body: {
        personId: (holdScopeState[0] === 'person') ? Number(holdPersonIdState[0]) : null,
        reason: holdReasonState[0].trim(),
        scope: holdScopeState[0],
      },
      method: 'POST',
    })
      .then(async (res) => {
        holdBusyState[1](false);

        if (res['ok'] === false) {
          bannerErrorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Could not place legal hold.');

          return;
        }

        holdReasonState[1]('');

        holdPersonIdState[1]('');

        showToast('Legal hold placed and preservation copy saved.', true);

        await loadPrivacy();

        await props.onSessionRefresh();

        return;
      })
      .catch(() => {
        holdBusyState[1](false);

        return;
      });

    return;
  };

  /**
   * Privacy View - Privacy View - Handle Lift Hold Confirm.
   *
   * Submits the required lift reason to end an active legal hold and remove
   * its preservation copy from /data/held.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleLiftHoldConfirm: Web_Views_PrivacyView_LoadFn = async () => {
    const target: Web_Views_PrivacyView_LiftTarget = liftTargetState[0];

    if (target === undefined) {
      return;
    }

    if (liftReasonState[0].trim() === '') {
      liftErrorState[1]('Enter a reason for lifting this legal hold.');

      return;
    }

    liftBusyState[1](true);

    liftErrorState[1]('');

    const res: Web_Views_PrivacyView_GenericResult = await apiRequest(`/api/v1/privacy/legal-holds/${String(target['id'])}/lift`, {
      body: { reason: liftReasonState[0].trim() },
      method: 'POST',
    });

    liftBusyState[1](false);

    if (res['ok'] === false) {
      liftErrorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Could not lift legal hold.');

      return;
    }

    liftTargetState[1](undefined);

    liftReasonState[1]('');

    showToast('Legal hold lifted and preservation copy removed.', true);

    await loadPrivacy();

    await props.onSessionRefresh();

    return;
  };

  if (loadingState[0] === true && dataState[0] === undefined) {
    return (
      <section className="status-card">
        <p className="status-card-body">Loading photos and retention settings…</p>
      </section>
    );
  }

  const data: Web_Views_PrivacyView_Data = dataState[0];
  const personOptions: Web_Views_PrivacyView_SelectOptions = peopleState[0].map((person) => ({
    label: person['displayName'],
    value: String(person['id']),
  }));

  return (
    <div className="section-stack">
      {
        (bannerErrorState[0] !== undefined) && (
          <div className="banner banner-error" role="alert">
            {bannerErrorState[0]}
          </div>
        )
      }

      {
        (bannerSuccessState[0] !== undefined) && (
          <div className="banner banner-info" role="status">
            {bannerSuccessState[0]}
          </div>
        )
      }

      <div className="settings-card-grid">
        <section className="status-card">
          <h2 className="status-card-title">Photos and retention</h2>
          <p className="status-card-body">
            Photos and locations stay in their own database apart from routine payroll backups. Shortening any period previews what tonight&apos;s cleanup will delete before saving. Saving a change mentioned in the staff notice republishes the notice automatically.
          </p>

          <form className="form-stack retention-form" noValidate onSubmit={handleRetentionSubmit}>
            <div className="form-grid-2">
              <div className="field">
                <div className="field-label-row">
                  <label className="checkbox-label">
                    <input
                      checked={requirePhotoState[0]}
                      disabled={isAdmin === false}
                      onChange={(event) => {
                        requirePhotoState[1](event.target.checked);

                        return;
                      }}
                      type="checkbox"
                    />
                    <span>Require live punch photo (default: On)</span>
                  </label>

                  {
                    isAdmin === true
                    && requirePhotoState[0] !== true
                    && (
                      <button
                        className="button button-small button-secondary"
                        onClick={() => {
                          requirePhotoState[1](true);

                          return;
                        }}
                        type="button"
                      >
                        Back to default
                      </button>
                    )
                  }
                </div>
                <p className="field-hint">
                  Live punch photos are ordinary check-in photos for manager review only, with no face recognition or biometric features.
                </p>
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label className="checkbox-label">
                    <input
                      checked={requireLocationState[0]}
                      disabled={isAdmin === false}
                      onChange={(event) => {
                        requireLocationState[1](event.target.checked);

                        return;
                      }}
                      type="checkbox"
                    />
                    <span>Require location reading at punch (default: On)</span>
                  </label>

                  {
                    isAdmin === true
                    && requireLocationState[0] !== true
                    && (
                      <button
                        className="button button-small button-secondary"
                        onClick={() => {
                          requireLocationState[1](true);

                          return;
                        }}
                        type="button"
                      >
                        Back to default
                      </button>
                    )
                  }
                </div>
                <p className="field-hint">
                  Location is read once at the punch, never in the background. In California, treat exact punch coordinates as precise geolocation under the CCPA.
                </p>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="privacy-photo-days">
                    Keep punch photos (days)
                  </label>
                  {
                    isAdmin === true
                    && photoDaysState[0] !== '90'
                    && (
                      <button
                        className="button button-small button-secondary"
                        onClick={() => {
                          photoDaysState[1]('90');

                          return;
                        }}
                        type="button"
                      >
                        Back to default
                      </button>
                    )
                  }
                </div>
                <input
                  aria-invalid={(fieldErrorsState[0]['photo_retention_days'] !== undefined) ? 'true' : undefined}
                  disabled={isAdmin === false}
                  id="privacy-photo-days"
                  inputMode="numeric"
                  onChange={(event) => {
                    photoDaysState[1](event.target.value);

                    fieldErrorsState[1]((prev) => clearFieldError(prev, 'photo_retention_days'));

                    return;
                  }}
                  type="text"
                  value={photoDaysState[0]}
                />
                <p className="field-hint">Default: 90 days (1 to 365 days).</p>
                <FieldError id="privacy-photo-days-err" message={fieldErrorsState[0]['photo_retention_days']} />
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="privacy-location-days">
                    Keep exact locations and network addresses (days)
                  </label>
                  {
                    isAdmin === true
                    && locationDaysState[0] !== '90'
                    && (
                      <button
                        className="button button-small button-secondary"
                        onClick={() => {
                          locationDaysState[1]('90');

                          return;
                        }}
                        type="button"
                      >
                        Back to default
                      </button>
                    )
                  }
                </div>
                <input
                  aria-invalid={(fieldErrorsState[0]['location_retention_days'] !== undefined) ? 'true' : undefined}
                  disabled={isAdmin === false}
                  id="privacy-location-days"
                  inputMode="numeric"
                  onChange={(event) => {
                    locationDaysState[1](event.target.value);

                    fieldErrorsState[1]((prev) => clearFieldError(prev, 'location_retention_days'));

                    return;
                  }}
                  type="text"
                  value={locationDaysState[0]}
                />
                <p className="field-hint">Default: 90 days (1 to 365 days). Only the inside/outside result stays afterwards.</p>
                <FieldError id="privacy-location-days-err" message={fieldErrorsState[0]['location_retention_days']} />
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="privacy-review-extra">
                    Extra days for open review items
                  </label>
                  {
                    isAdmin === true
                    && reviewExtraState[0] !== '0'
                    && (
                      <button
                        className="button button-small button-secondary"
                        onClick={() => {
                          reviewExtraState[1]('0');

                          return;
                        }}
                        type="button"
                      >
                        Back to default
                      </button>
                    )
                  }
                </div>
                <input
                  aria-invalid={(fieldErrorsState[0]['review_extra_days'] !== undefined) ? 'true' : undefined}
                  disabled={isAdmin === false}
                  id="privacy-review-extra"
                  inputMode="numeric"
                  onChange={(event) => {
                    reviewExtraState[1](event.target.value);

                    fieldErrorsState[1]((prev) => clearFieldError(prev, 'review_extra_days'));

                    return;
                  }}
                  type="text"
                  value={reviewExtraState[0]}
                />
                <p className="field-hint">Default: 0 days (off; 0 to 90 days).</p>
                <FieldError id="privacy-review-extra-err" message={fieldErrorsState[0]['review_extra_days']} />
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="privacy-view-log-days">
                    Keep photo and location view log (days)
                  </label>
                  {
                    isAdmin === true
                    && viewLogDaysState[0] !== '365'
                    && (
                      <button
                        className="button button-small button-secondary"
                        onClick={() => {
                          viewLogDaysState[1]('365');

                          return;
                        }}
                        type="button"
                      >
                        Back to default
                      </button>
                    )
                  }
                </div>
                <input
                  aria-invalid={(fieldErrorsState[0]['view_log_retention_days'] !== undefined) ? 'true' : undefined}
                  disabled={isAdmin === false}
                  id="privacy-view-log-days"
                  inputMode="numeric"
                  onChange={(event) => {
                    viewLogDaysState[1](event.target.value);

                    fieldErrorsState[1]((prev) => clearFieldError(prev, 'view_log_retention_days'));

                    return;
                  }}
                  type="text"
                  value={viewLogDaysState[0]}
                />
                <p className="field-hint">Default: 365 days (90 to 1,460 days).</p>
                <FieldError id="privacy-view-log-days-err" message={fieldErrorsState[0]['view_log_retention_days']} />
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="privacy-refused-days">
                    Keep refused-punch log (days)
                  </label>
                  {
                    isAdmin === true
                    && refusedDaysState[0] !== '90'
                    && (
                      <button
                        className="button button-small button-secondary"
                        onClick={() => {
                          refusedDaysState[1]('90');

                          return;
                        }}
                        type="button"
                      >
                        Back to default
                      </button>
                    )
                  }
                </div>
                <input
                  aria-invalid={(fieldErrorsState[0]['refused_log_retention_days'] !== undefined) ? 'true' : undefined}
                  disabled={isAdmin === false}
                  id="privacy-refused-days"
                  inputMode="numeric"
                  onChange={(event) => {
                    refusedDaysState[1](event.target.value);

                    fieldErrorsState[1]((prev) => clearFieldError(prev, 'refused_log_retention_days'));

                    return;
                  }}
                  type="text"
                  value={refusedDaysState[0]}
                />
                <p className="field-hint">Default: 90 days (30 to 365 days).</p>
                <FieldError id="privacy-refused-days-err" message={fieldErrorsState[0]['refused_log_retention_days']} />
              </div>

              <div className="field">
                <div className="field-label-row">
                  <span>Keep hours, entries, approvals, and History</span>
                  {
                    isAdmin === true
                    && recordsYearsState[0] !== '4'
                    && (
                      <button
                        className="button button-small button-secondary"
                        onClick={() => {
                          recordsYearsState[1]('4');

                          return;
                        }}
                        type="button"
                      >
                        Back to default
                      </button>
                    )
                  }
                </div>
                <CustomSelect
                  disabled={isAdmin === false}
                  id="privacy-records-years"
                  label="Keep hours, entries, approvals, and History"
                  onChange={(value) => {
                    recordsYearsState[1](value);

                    return;
                  }}
                  options={recordsRetentionOptions}
                  value={recordsYearsState[0]}
                />
                <p className="field-hint">Default: 4 years (4 to 10 years, or Keep forever). Clockatoo v1 never deletes payroll records automatically.</p>
              </div>
            </div>

            {
              (isAdmin === true) && (
                <div className="button-row">
                  <button
                    className="button button-primary"
                    disabled={savingState[0]}
                    type="submit"
                  >
                    {(savingState[0] === true) ? 'Saving…' : 'Save retention settings'}
                  </button>
                </div>
              )
            }
          </form>
        </section>

        <section className="status-card">
          <h2 className="status-card-title">Legal holds</h2>
          <p className="status-card-body">
            A legal hold pauses every scheduled cleanup step and blocks immediate photo and location deletion for its scope, while keeping a preservation copy of held items in /data/held until lifted.
          </p>

          {
            (isAdmin === true) && (
              <form className="form-stack" noValidate onSubmit={handlePlaceHoldSubmit}>
                <div className={(holdScopeState[0] === 'person') ? 'form-grid-2' : undefined}>
                  <div className="field">
                    <span>Hold scope</span>
                    <CustomSelect
                      id="legal-hold-scope"
                      label="Hold scope"
                      onChange={(value) => {
                        holdScopeState[1](value);

                        return;
                      }}
                      options={holdScopeOptions}
                      value={holdScopeState[0]}
                    />
                  </div>

                  {
                    (holdScopeState[0] === 'person') && (
                      <div className="field">
                        <span>Person</span>
                        <CustomSelect
                          id="legal-hold-person"
                          label="Person"
                          onChange={(value) => {
                            holdPersonIdState[1](value);

                            holdErrorsState[1]((prev) => clearFieldError(prev, 'personId'));

                            return;
                          }}
                          options={personOptions}
                          placeholder="Choose a person"
                          value={holdPersonIdState[0]}
                        />
                        <FieldError id="legal-hold-person-err" message={holdErrorsState[0]['personId']} />
                      </div>
                    )
                  }
                </div>

                <div className="field">
                  <label htmlFor="legal-hold-reason">
                    Reason for legal hold
                  </label>
                  <input
                    aria-invalid={(holdErrorsState[0]['reason'] !== undefined) ? 'true' : undefined}
                    id="legal-hold-reason"
                    onChange={(event) => {
                      holdReasonState[1](event.target.value);

                      holdErrorsState[1]((prev) => clearFieldError(prev, 'reason'));

                      return;
                    }}
                    placeholder="Describe the dispute or preservation notice"
                    type="text"
                    value={holdReasonState[0]}
                  />
                  <FieldError id="legal-hold-reason-err" message={holdErrorsState[0]['reason']} />
                </div>

                <div className="button-row">
                  <button
                    className="button button-primary"
                    disabled={holdBusyState[0]}
                    type="submit"
                  >
                    {(holdBusyState[0] === true) ? 'Placing hold…' : 'Place legal hold'}
                  </button>
                </div>
              </form>
            )
          }

          {
            (data === undefined || data['holds'].length === 0) ? (
              <p className="field-hint">No legal holds have been placed.</p>
            ) : (
              <div className="list-stack">
                {data['holds'].map((hold) => (
                  <article className="list-card" key={hold['id']}>
                    <div className="list-card-header">
                      <strong>
                        {(hold['scope'] === 'everyone') ? 'Everyone' : (hold['personDisplayName'] ?? `Person #${String(hold['personId'])}`)}
                      </strong>
                      <span className={(hold['active'] === true) ? 'checklist-badge' : 'checklist-badge checklist-badge-done'}>
                        {(hold['active'] === true) ? 'Active' : 'Lifted'}
                      </span>
                    </div>
                    <p className="status-card-body">
                      {`Reason: ${hold['reason']}`}
                    </p>
                    <p className="field-hint">
                      {`Placed by ${hold['placedByName']} on ${hold['placedAt'].slice(0, 10)}. Preservation copy: `}
                      {(hold['preservationExists'] === true) ? `${hold['preservationFileName']} (${String(hold['preservationSizeBytes'])} bytes)` : 'Removed'}
                      .
                    </p>
                    {
                      hold['active'] === false
                      && hold['liftReason'] !== null
                      && (
                        <p className="field-hint">
                          {`Lifted by ${hold['liftedByName'] ?? 'Admin'} on ${(hold['liftedAt'] ?? '').slice(0, 10)}: ${hold['liftReason']}`}
                        </p>
                      )
                    }
                    {
                      isAdmin === true
                      && hold['active'] === true
                      && (
                        <div className="button-row">
                          <button
                            className="button button-small button-secondary"
                            onClick={() => {
                              liftTargetState[1](hold);

                              liftReasonState[1]('');

                              liftErrorState[1]('');

                              return;
                            }}
                            type="button"
                          >
                            Lift hold
                          </button>
                        </div>
                      )
                    }
                  </article>
                ))}
              </div>
            )
          }
        </section>
      </div>

      {
        (liftTargetState[0] !== undefined) && (
          <section className="status-card">
            <h3 className="status-card-title">
              {`Lift legal hold #${String(liftTargetState[0]['id'])}`}
            </h3>
            <p className="status-card-body">
              Lifting a legal hold removes its preservation copy from /data/held and resumes normal retention cleanup.
            </p>
            <div className="form-stack">
              <div className="field">
                <label htmlFor="lift-hold-reason">
                  Reason for lifting hold
                </label>
                <input
                  id="lift-hold-reason"
                  onChange={(event) => {
                    liftReasonState[1](event.target.value);

                    liftErrorState[1]('');

                    return;
                  }}
                  placeholder="Why this hold is no longer needed"
                  type="text"
                  value={liftReasonState[0]}
                />
                <FieldError id="lift-hold-reason-err" message={(liftErrorState[0] === '') ? undefined : liftErrorState[0]} />
              </div>
              <div className="button-row">
                <button
                  className="button button-primary"
                  disabled={liftBusyState[0]}
                  onClick={() => {
                    handleLiftHoldConfirm().catch(() => undefined);

                    return;
                  }}
                  type="button"
                >
                  {(liftBusyState[0] === true) ? 'Lifting…' : 'Confirm lift hold'}
                </button>
                <button
                  className="button button-secondary"
                  onClick={() => {
                    liftTargetState[1](undefined);

                    return;
                  }}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </div>
          </section>
        )
      }

      <ConfirmDialog
        busy={savingState[0]}
        busyLabel="Saving…"
        confirmLabel="Confirm and save"
        error=""
        message={(previewState[0] === undefined) ? '' : `Shortening retention will let tonight's cleanup delete ${formatCount(previewState[0]['photosToDelete'], 'photo', 'photos')}, ${formatCount(previewState[0]['locationsToDelete'], 'location', 'locations')}, ${formatCount(previewState[0]['refusedToDelete'], 'refused punch', 'refused punches')}, and ${formatCount(previewState[0]['viewsToDelete'], 'view log', 'view logs')} (${String(previewState[0]['skippedByHold'])} protected by legal hold).`}
        onCancel={() => {
          previewState[1](undefined);

          return;
        }}
        onConfirm={() => {
          const payload: Web_Views_PrivacyView_MaybeRetentionSettings = buildRetentionPayload();

          if (payload !== undefined) {
            commitRetentionSave(payload).catch(() => undefined);
          }

          return;
        }}
        open={previewState[0] !== undefined}
        title="Confirm shorter retention period?"
      />
    </div>
  );
}

/**
 * Privacy View - Format Count.
 *
 * Formats a count with proper singular or plural noun wording for retention
 * delete-preview messages shown to administrators.
 *
 * @param {Web_Views_PrivacyView_FormatCount_Count}    count    - Count.
 * @param {Web_Views_PrivacyView_FormatCount_Singular} singular - Singular.
 * @param {Web_Views_PrivacyView_FormatCount_Plural}   plural   - Plural.
 *
 * @returns {Web_Views_PrivacyView_FormatCount_Returns}
 *
 * @since 1.0.0
 */
function formatCount(count: Web_Views_PrivacyView_FormatCount_Count, singular: Web_Views_PrivacyView_FormatCount_Singular, plural: Web_Views_PrivacyView_FormatCount_Plural): Web_Views_PrivacyView_FormatCount_Returns {
  const unit: Web_Views_PrivacyView_String = (count === 1) ? singular : plural;

  return `${String(count)} ${unit}`;
}
