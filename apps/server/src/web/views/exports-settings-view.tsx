import {
  useEffect,
  useState,
} from 'react';

import {
  CustomSelect,
  FieldError,
} from '../components/form-controls.js';
import {
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
} from '../lib/api.js';

import type {
  Web_Views_ExportsSettingsView_Bool,
  Web_Views_ExportsSettingsView_BoolState,
  Web_Views_ExportsSettingsView_Data,
  Web_Views_ExportsSettingsView_DataState,
  Web_Views_ExportsSettingsView_FieldErrorState,
  Web_Views_ExportsSettingsView_FieldMap,
  Web_Views_ExportsSettingsView_GenericResult,
  Web_Views_ExportsSettingsView_LoadResult,
  Web_Views_ExportsSettingsView_MessageState,
  Web_Views_ExportsSettingsView_PresetsState,
  Web_Views_ExportsSettingsView_Props,
  Web_Views_ExportsSettingsView_Response,
  Web_Views_ExportsSettingsView_Returns,
  Web_Views_ExportsSettingsView_SelectOptions,
  Web_Views_ExportsSettingsView_String,
  Web_Views_ExportsSettingsView_StringState,
  Web_Views_ExportsSettingsView_SubmitHandler,
  Web_Views_ExportsSettingsView_TogglePresetFn,
  Web_Views_ExportsSettingsView_VoidAsync,
} from '@/types/web/views/exports-settings-view.d.ts';

/**
 * Exports Settings View - Hours Format Options.
 *
 * Choices for how hours appear inside Excel workbooks and PDF timesheets
 * while standard CSV files always stay two-decimal for payroll imports.
 *
 * @since 1.0.0
 */
const hoursFormatOptions: Web_Views_ExportsSettingsView_SelectOptions = [
  {
    label: 'Decimal, 2 places (8.25)',
    value: 'decimal',
  },
  {
    label: 'Hours and minutes (8:15)',
    value: 'hours_minutes',
  },
];

/**
 * Exports Settings View - Csv Date Format Options.
 *
 * Choices for how dates appear inside the three standard CSV exports without
 * changing payroll service presets.
 *
 * @since 1.0.0
 */
const csvDateFormatOptions: Web_Views_ExportsSettingsView_SelectOptions = [
  {
    label: 'YYYY-MM-DD (2026-12-25)',
    value: 'YYYY-MM-DD',
  },
  {
    label: 'MM/DD/YYYY (12/25/2026)',
    value: 'MM/DD/YYYY',
  },
];

/**
 * Exports Settings View - Adp Pay Frequency Options.
 *
 * Official RUN Powered by ADP single-letter pay frequency codes required in
 * the Time Sheet Import CSV.
 *
 * @since 1.0.0
 */
const adpPayFrequencyOptions: Web_Views_ExportsSettingsView_SelectOptions = [
  {
    label: 'Not set',
    value: '',
  },
  {
    label: 'Weekly (W)',
    value: 'W',
  },
  {
    label: 'Every 2 weeks (B)',
    value: 'B',
  },
  {
    label: 'Twice a month (S)',
    value: 'S',
  },
  {
    label: 'Monthly (M)',
    value: 'M',
  },
  {
    label: 'Quarterly (Q)',
    value: 'Q',
  },
];

/**
 * Exports Settings View - Exports Settings View.
 *
 * Renders Settings -> Exports covering Excel/PDF hours format, standard CSV
 * date format, PDF signature lines, payroll service presets, preset account
 * details, and hour type codes with defaults and Back to default links.
 *
 * @param {Web_Views_ExportsSettingsView_Props} props - Props.
 *
 * @returns {Web_Views_ExportsSettingsView_Returns}
 *
 * @since 1.0.0
 */
export function ExportsSettingsView(props: Web_Views_ExportsSettingsView_Props): Web_Views_ExportsSettingsView_Returns {
  const isAdmin: Web_Views_ExportsSettingsView_Bool = props['currentRole'] === 'admin';
  const dataState: Web_Views_ExportsSettingsView_DataState = useState<Web_Views_ExportsSettingsView_Data>(undefined);
  const loadingState: Web_Views_ExportsSettingsView_BoolState = useState(true);
  const busyState: Web_Views_ExportsSettingsView_BoolState = useState(false);
  const errorState: Web_Views_ExportsSettingsView_MessageState = useState<string | undefined>(undefined);
  const successState: Web_Views_ExportsSettingsView_MessageState = useState<string | undefined>(undefined);

  const hoursFormatState: Web_Views_ExportsSettingsView_StringState = useState('decimal');
  const csvDateFormatState: Web_Views_ExportsSettingsView_StringState = useState('YYYY-MM-DD');
  const pdfSignatureLinesState: Web_Views_ExportsSettingsView_BoolState = useState(true);
  const standardErrorsState: Web_Views_ExportsSettingsView_FieldErrorState = useState({});

  const presetsState: Web_Views_ExportsSettingsView_PresetsState = useState<Web_Views_ExportsSettingsView_PresetsState[0]>([]);
  const adpCompanyCodeState: Web_Views_ExportsSettingsView_StringState = useState('');
  const adpPayFrequencyState: Web_Views_ExportsSettingsView_StringState = useState('');
  const adpRateCodeState: Web_Views_ExportsSettingsView_StringState = useState('BASE');
  const paychexClientIdState: Web_Views_ExportsSettingsView_StringState = useState('');
  const codeRegularState: Web_Views_ExportsSettingsView_StringState = useState('');
  const codeOvertimeState: Web_Views_ExportsSettingsView_StringState = useState('');
  const codeDoubleTimeState: Web_Views_ExportsSettingsView_StringState = useState('');
  const codePtoState: Web_Views_ExportsSettingsView_StringState = useState('');
  const codeSickState: Web_Views_ExportsSettingsView_StringState = useState('');
  const codeHolidayState: Web_Views_ExportsSettingsView_StringState = useState('');
  const presetErrorsState: Web_Views_ExportsSettingsView_FieldErrorState = useState({});

  /**
   * Exports Settings View - Exports Settings View - Load Settings.
   *
   * Fetches all export preferences and defaults from GET /api/v1/exports/settings
   * and populates every form control.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadSettings: Web_Views_ExportsSettingsView_VoidAsync = async () => {
    loadingState[1](true);

    const result: Web_Views_ExportsSettingsView_LoadResult = await apiRequest<Web_Views_ExportsSettingsView_Response>('/api/v1/exports/settings');

    loadingState[1](false);

    if (result['ok'] === true && result['data'] !== undefined) {
      const payload: Web_Views_ExportsSettingsView_Response = result['data'];

      dataState[1](payload);

      hoursFormatState[1](payload['settings']['export_hours_format']);

      csvDateFormatState[1](payload['settings']['export_csv_date_format']);

      pdfSignatureLinesState[1](payload['settings']['export_pdf_signature_lines']);

      presetsState[1](payload['settings']['export_presets']);

      adpCompanyCodeState[1](payload['settings']['export_adp_company_code'] ?? '');

      adpPayFrequencyState[1](payload['settings']['export_adp_pay_frequency'] ?? '');

      adpRateCodeState[1](payload['settings']['export_adp_rate_code'] ?? 'BASE');

      paychexClientIdState[1](payload['settings']['export_paychex_client_id'] ?? '');

      codeRegularState[1](payload['settings']['export_code_regular'] ?? '');

      codeOvertimeState[1](payload['settings']['export_code_overtime'] ?? '');

      codeDoubleTimeState[1](payload['settings']['export_code_double_time'] ?? '');

      codePtoState[1](payload['settings']['export_code_pto'] ?? '');

      codeSickState[1](payload['settings']['export_code_sick'] ?? '');

      codeHolidayState[1](payload['settings']['export_code_holiday'] ?? '');

      errorState[1](undefined);

      return;
    }

    errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load export settings.');

    return;
  };

  useEffect(() => {
    loadSettings().catch(() => undefined);

    return;
  }, []);

  /**
   * Exports Settings View - Exports Settings View - Toggle Preset.
   *
   * Adds or removes one payroll service preset in the selected presets list
   * while preserving a predictable display order.
   *
   * @param {'adp_run' | 'paychex_flex' | 'quickbooks_payroll'} preset  - Preset.
   * @param {boolean}                                           checked - Checked.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const togglePreset: Web_Views_ExportsSettingsView_TogglePresetFn = (preset, checked) => {
    presetsState[1]((prev) => {
      if (checked === true) {
        if (prev.includes(preset) === true) {
          return prev;
        }

        return [
          ...prev,
          preset,
        ];
      }

      return prev.filter((item) => item !== preset);
    });

    return;
  };

  /**
   * Exports Settings View - Exports Settings View - Handle Save Standard.
   *
   * Saves Excel/PDF hours format, standard CSV date format, and PDF signature
   * lines through PATCH /api/v1/settings.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSaveStandard: Web_Views_ExportsSettingsView_SubmitHandler = async (event) => {
    event.preventDefault();

    busyState[1](true);

    standardErrorsState[1]({});

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_ExportsSettingsView_GenericResult = await apiRequest('/api/v1/settings', {
      body: {
        export_csv_date_format: csvDateFormatState[0],
        export_hours_format: hoursFormatState[0],
        export_pdf_signature_lines: pdfSignatureLinesState[0],
      },
      method: 'PATCH',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save standard file options.');

      standardErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    successState[1]('Saved standard file options.');

    await loadSettings();

    return;
  };

  /**
   * Exports Settings View - Exports Settings View - Handle Save Presets.
   *
   * Validates preset account details and hour codes inline, then saves the
   * enabled payroll presets and code mappings through PATCH /api/v1/settings.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSavePresets: Web_Views_ExportsSettingsView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_ExportsSettingsView_FieldMap = {};
    const adpOn: Web_Views_ExportsSettingsView_Bool = presetsState[0].includes('adp_run');
    const paychexOn: Web_Views_ExportsSettingsView_Bool = presetsState[0].includes('paychex_flex');
    const trimmedAdpCode: Web_Views_ExportsSettingsView_String = adpCompanyCodeState[0].trim();
    const trimmedAdpRate: Web_Views_ExportsSettingsView_String = adpRateCodeState[0].trim();
    const trimmedPaychexId: Web_Views_ExportsSettingsView_String = paychexClientIdState[0].trim();

    if (adpOn === true && trimmedAdpCode.length > 10) {
      Reflect.set(nextErrors, 'export_adp_company_code', 'Enter 10 characters or fewer.');
    }

    if (adpOn === true && trimmedAdpRate.length > 10) {
      Reflect.set(nextErrors, 'export_adp_rate_code', 'Enter 10 characters or fewer.');
    }

    if (paychexOn === true && trimmedPaychexId.length > 8) {
      Reflect.set(nextErrors, 'export_paychex_client_id', 'Enter 8 characters or fewer.');
    }

    if (adpOn === true && codeRegularState[0].trim().length > 10) {
      Reflect.set(nextErrors, 'export_code_regular', 'ADP RUN codes must be 10 characters or fewer.');
    }

    if (adpOn === true && codeOvertimeState[0].trim().length > 10) {
      Reflect.set(nextErrors, 'export_code_overtime', 'ADP RUN codes must be 10 characters or fewer.');
    }

    if (adpOn === true && codeDoubleTimeState[0].trim().length > 10) {
      Reflect.set(nextErrors, 'export_code_double_time', 'ADP RUN codes must be 10 characters or fewer.');
    }

    if (adpOn === true && codePtoState[0].trim().length > 10) {
      Reflect.set(nextErrors, 'export_code_pto', 'ADP RUN codes must be 10 characters or fewer.');
    }

    if (adpOn === true && codeSickState[0].trim().length > 10) {
      Reflect.set(nextErrors, 'export_code_sick', 'ADP RUN codes must be 10 characters or fewer.');
    }

    if (adpOn === true && codeHolidayState[0].trim().length > 10) {
      Reflect.set(nextErrors, 'export_code_holiday', 'ADP RUN codes must be 10 characters or fewer.');
    }

    if (Object.keys(nextErrors).length > 0) {
      presetErrorsState[1](nextErrors);

      errorState[1]('Check the highlighted fields.');

      return;
    }

    busyState[1](true);

    presetErrorsState[1]({});

    errorState[1](undefined);

    successState[1](undefined);

    const result: Web_Views_ExportsSettingsView_GenericResult = await apiRequest('/api/v1/settings', {
      body: {
        export_adp_company_code: (trimmedAdpCode === '') ? null : trimmedAdpCode,
        export_adp_pay_frequency: (adpPayFrequencyState[0] === '') ? null : adpPayFrequencyState[0],
        export_adp_rate_code: (trimmedAdpRate === '') ? null : trimmedAdpRate,
        export_code_double_time: (codeDoubleTimeState[0].trim() === '') ? null : codeDoubleTimeState[0].trim(),
        export_code_holiday: (codeHolidayState[0].trim() === '') ? null : codeHolidayState[0].trim(),
        export_code_overtime: (codeOvertimeState[0].trim() === '') ? null : codeOvertimeState[0].trim(),
        export_code_pto: (codePtoState[0].trim() === '') ? null : codePtoState[0].trim(),
        export_code_regular: (codeRegularState[0].trim() === '') ? null : codeRegularState[0].trim(),
        export_code_sick: (codeSickState[0].trim() === '') ? null : codeSickState[0].trim(),
        export_paychex_client_id: (trimmedPaychexId === '') ? null : trimmedPaychexId,
        export_presets: presetsState[0],
      },
      method: 'PATCH',
    });

    busyState[1](false);

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save payroll presets.');

      presetErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    successState[1]('Saved payroll presets and hour codes.');

    await loadSettings();

    return;
  };

  const adpEnabled: Web_Views_ExportsSettingsView_Bool = presetsState[0].includes('adp_run');
  const paychexEnabled: Web_Views_ExportsSettingsView_Bool = presetsState[0].includes('paychex_flex');
  const qbEnabled: Web_Views_ExportsSettingsView_Bool = presetsState[0].includes('quickbooks_payroll');
  const needsHourCodes: Web_Views_ExportsSettingsView_Bool = adpEnabled === true || paychexEnabled === true;

  return (
    <div className="section-stack">
      {
        (isAdmin === false) && (
          <div className="banner banner-info" role="status">
            You can view export settings here. Only an administrator can change them.
          </div>
        )
      }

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
        loadingState[0] === true
        && dataState[0] === undefined
        && (
          <section className="status-card">
            <p className="status-card-body">Loading export settings...</p>
          </section>
        )
      }

      <section className="status-card">
        <h2 className="status-card-title">Exports</h2>
        <p className="status-card-body">
          Clockatoo keeps hours and times. Your payroll service keeps pay rates, wages, and deductions.
        </p>
        <p className="list-card-meta">
          Weekly overtime counts hours worked past the weekly limit. Daily overtime, double time, and 7th-day premiums aren&apos;t calculated. Use the daily lines CSV if your state requires daily overtime.
        </p>
      </section>

      <div className="settings-card-grid">
        <section className="status-card">
          <h3 className="status-card-title">Standard files</h3>
          <p className="status-card-body">
            Period totals CSV, workweek totals CSV, daily lines CSV, multi-sheet Excel workbooks, and per-person PDF timesheets are always available on Timesheets.
          </p>

          <form
            className="form-stack"
            noValidate
            onSubmit={(event) => {
              handleSaveStandard(event).catch(() => undefined);

              return;
            }}
          >
            <div className="form-grid-2">
              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="export-hours-format">
                    Hours format in Excel and PDF
                  </label>
                  {
                    isAdmin === true
                    && hoursFormatState[0] !== 'decimal'
                    && (
                      <button
                        className="link-reset-button"
                        onClick={() => {
                          hoursFormatState[1]('decimal');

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
                  id="export-hours-format"
                  label="Hours format in Excel and PDF"
                  onChange={(nextValue) => {
                    hoursFormatState[1](nextValue);

                    return;
                  }}
                  options={hoursFormatOptions}
                  value={hoursFormatState[0]}
                />
                <p className="list-card-meta">Default: Decimal, 2 places. CSV files always keep two-decimal hours for payroll imports.</p>
                <FieldError id="export-hours-format-err" message={standardErrorsState[0]['export_hours_format']} />
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label htmlFor="export-csv-date-format">
                    Date format in standard CSV
                  </label>
                  {
                    isAdmin === true
                    && csvDateFormatState[0] !== 'YYYY-MM-DD'
                    && (
                      <button
                        className="link-reset-button"
                        onClick={() => {
                          csvDateFormatState[1]('YYYY-MM-DD');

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
                  id="export-csv-date-format"
                  label="Date format in standard CSV"
                  onChange={(nextValue) => {
                    csvDateFormatState[1](nextValue);

                    return;
                  }}
                  options={csvDateFormatOptions}
                  value={csvDateFormatState[0]}
                />
                <p className="list-card-meta">Default: YYYY-MM-DD. Payroll service presets always use the date format that service expects.</p>
                <FieldError id="export-csv-date-format-err" message={standardErrorsState[0]['export_csv_date_format']} />
              </div>
            </div>

            <div className="field-label-row">
              <label className="checkbox-label">
                <input
                  checked={pdfSignatureLinesState[0]}
                  disabled={isAdmin === false}
                  id="export-pdf-signature-lines"
                  onChange={(event) => {
                    pdfSignatureLinesState[1](event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>Signature lines on PDF timesheets (Default: On)</span>
              </label>
              {
                isAdmin === true
                && pdfSignatureLinesState[0] === false
                && (
                  <button
                    className="link-reset-button"
                    onClick={() => {
                      pdfSignatureLinesState[1](true);

                      return;
                    }}
                    type="button"
                  >
                    Back to default
                  </button>
                )
              }
            </div>

            {
              (isAdmin === true) && (
                <div className="button-row">
                  <button className="button button-primary" disabled={busyState[0]} type="submit">
                    {(busyState[0] === true) ? 'Saving...' : 'Save standard file options'}
                  </button>
                </div>
              )
            }
          </form>
        </section>

        <section className="status-card">
          <div className="field-label-row">
            <h3 className="status-card-title">Payroll presets</h3>
            {
              isAdmin === true
              && presetsState[0].length > 0
              && (
                <button
                  className="link-reset-button"
                  onClick={() => {
                    presetsState[1]([]);

                    return;
                  }}
                  type="button"
                >
                  Back to default
                </button>
              )
            }
          </div>
          <p className="status-card-body">
            Default: None. Turn on any payroll service presets your business uses. Each preset matches that service&apos;s published import layout.
          </p>

          <form
            className="form-stack"
            noValidate
            onSubmit={(event) => {
              handleSavePresets(event).catch(() => undefined);

              return;
            }}
          >
            <div className="rules-subsection">
              <label className="checkbox-label">
                <input
                  checked={qbEnabled}
                  disabled={isAdmin === false}
                  id="export-preset-quickbooks"
                  onChange={(event) => {
                    togglePreset('quickbooks_payroll', event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>QuickBooks Payroll (QuickBooks Workforce)</span>
              </label>
              <p className="list-card-meta">
                One row per person with MM/DD/YYYY dates and decimal hours. Uses each person&apos;s name and Payroll ID.
              </p>
            </div>

            <div className="rules-subsection">
              <label className="checkbox-label">
                <input
                  checked={adpEnabled}
                  disabled={isAdmin === false}
                  id="export-preset-adp"
                  onChange={(event) => {
                    togglePreset('adp_run', event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>RUN Powered by ADP</span>
              </label>
              <p className="list-card-meta">
                ADP Time Sheet Import CSV (##GENERIC## V1.0) with one row per non-zero earnings code.
              </p>

              {
                (adpEnabled === true) && (
                  <div className="form-grid-2">
                    <div className="field">
                      <label htmlFor="export-adp-company-code">ADP company code (IID)</label>
                      <input
                        aria-describedby={(presetErrorsState[0]['export_adp_company_code'] !== undefined) ? 'export-adp-company-code-err' : undefined}
                        aria-invalid={(presetErrorsState[0]['export_adp_company_code'] !== undefined) ? 'true' : undefined}
                        disabled={isAdmin === false}
                        id="export-adp-company-code"
                        maxLength={10}
                        onChange={(event) => {
                          adpCompanyCodeState[1](event['target']['value']);

                          presetErrorsState[1]((prev) => clearFieldError(prev, 'export_adp_company_code'));

                          return;
                        }}
                        placeholder="e.g. RFCAV"
                        type="text"
                        value={adpCompanyCodeState[0]}
                      />
                      <FieldError id="export-adp-company-code-err" message={presetErrorsState[0]['export_adp_company_code']} />
                    </div>

                    <div className="field">
                      <label htmlFor="export-adp-pay-frequency">ADP pay frequency</label>
                      <CustomSelect
                        disabled={isAdmin === false}
                        id="export-adp-pay-frequency"
                        label="ADP pay frequency"
                        onChange={(nextValue) => {
                          adpPayFrequencyState[1](nextValue);

                          presetErrorsState[1]((prev) => clearFieldError(prev, 'export_adp_pay_frequency'));

                          return;
                        }}
                        options={adpPayFrequencyOptions}
                        value={adpPayFrequencyState[0]}
                      />
                      <FieldError id="export-adp-pay-frequency-err" message={presetErrorsState[0]['export_adp_pay_frequency']} />
                    </div>

                    <div className="field">
                      <div className="field-label-row">
                        <label htmlFor="export-adp-rate-code">ADP rate code</label>
                        {
                          isAdmin === true
                          && adpRateCodeState[0] !== 'BASE'
                          && (
                            <button
                              className="link-reset-button"
                              onClick={() => {
                                adpRateCodeState[1]('BASE');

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
                        aria-describedby={(presetErrorsState[0]['export_adp_rate_code'] !== undefined) ? 'export-adp-rate-code-err' : undefined}
                        aria-invalid={(presetErrorsState[0]['export_adp_rate_code'] !== undefined) ? 'true' : undefined}
                        disabled={isAdmin === false}
                        id="export-adp-rate-code"
                        maxLength={10}
                        onChange={(event) => {
                          adpRateCodeState[1](event['target']['value']);

                          presetErrorsState[1]((prev) => clearFieldError(prev, 'export_adp_rate_code'));

                          return;
                        }}
                        placeholder="BASE"
                        type="text"
                        value={adpRateCodeState[0]}
                      />
                      <p className="list-card-meta">Default: BASE.</p>
                      <FieldError id="export-adp-rate-code-err" message={presetErrorsState[0]['export_adp_rate_code']} />
                    </div>
                  </div>
                )
              }
            </div>

            <div className="rules-subsection">
              <label className="checkbox-label">
                <input
                  checked={paychexEnabled}
                  disabled={isAdmin === false}
                  id="export-preset-paychex"
                  onChange={(event) => {
                    togglePreset('paychex_flex', event['target']['checked']);

                    return;
                  }}
                  type="checkbox"
                />
                <span>Paychex Flex</span>
              </label>
              <p className="list-card-meta">
                Standard Payroll Import CSV (17 columns) with one row per non-zero pay component.
              </p>

              {
                (paychexEnabled === true) && (
                  <div className="form-grid-2">
                    <div className="field">
                      <label htmlFor="export-paychex-client-id">Paychex Flex client ID</label>
                      <input
                        aria-describedby={(presetErrorsState[0]['export_paychex_client_id'] !== undefined) ? 'export-paychex-client-id-err' : undefined}
                        aria-invalid={(presetErrorsState[0]['export_paychex_client_id'] !== undefined) ? 'true' : undefined}
                        disabled={isAdmin === false}
                        id="export-paychex-client-id"
                        maxLength={8}
                        onChange={(event) => {
                          paychexClientIdState[1](event['target']['value']);

                          presetErrorsState[1]((prev) => clearFieldError(prev, 'export_paychex_client_id'));

                          return;
                        }}
                        placeholder="e.g. 01234567"
                        type="text"
                        value={paychexClientIdState[0]}
                      />
                      <FieldError id="export-paychex-client-id-err" message={presetErrorsState[0]['export_paychex_client_id']} />
                    </div>
                  </div>
                )
              }
            </div>

            {
              (needsHourCodes === true) && (
                <div className="rules-subsection">
                  <h4 className="subsection-title">Hour type codes</h4>
                  <p className="list-card-meta">
                    Enter the earnings code or pay component name your payroll service uses for each hour type you pay. Leave unused types blank.
                  </p>

                  <div className="form-grid-2">
                    <div className="field">
                      <label htmlFor="export-code-regular">Regular hours code</label>
                      <input
                        aria-describedby={(presetErrorsState[0]['export_code_regular'] !== undefined) ? 'export-code-regular-err' : undefined}
                        aria-invalid={(presetErrorsState[0]['export_code_regular'] !== undefined) ? 'true' : undefined}
                        disabled={isAdmin === false}
                        id="export-code-regular"
                        maxLength={40}
                        onChange={(event) => {
                          codeRegularState[1](event['target']['value']);

                          presetErrorsState[1]((prev) => clearFieldError(prev, 'export_code_regular'));

                          return;
                        }}
                        placeholder="e.g. REG"
                        type="text"
                        value={codeRegularState[0]}
                      />
                      <FieldError id="export-code-regular-err" message={presetErrorsState[0]['export_code_regular']} />
                    </div>

                    <div className="field">
                      <label htmlFor="export-code-overtime">Weekly overtime hours code</label>
                      <input
                        aria-describedby={(presetErrorsState[0]['export_code_overtime'] !== undefined) ? 'export-code-overtime-err' : undefined}
                        aria-invalid={(presetErrorsState[0]['export_code_overtime'] !== undefined) ? 'true' : undefined}
                        disabled={isAdmin === false}
                        id="export-code-overtime"
                        maxLength={40}
                        onChange={(event) => {
                          codeOvertimeState[1](event['target']['value']);

                          presetErrorsState[1]((prev) => clearFieldError(prev, 'export_code_overtime'));

                          return;
                        }}
                        placeholder="e.g. OVT"
                        type="text"
                        value={codeOvertimeState[0]}
                      />
                      <FieldError id="export-code-overtime-err" message={presetErrorsState[0]['export_code_overtime']} />
                    </div>

                    <div className="field">
                      <label htmlFor="export-code-pto">PTO hours code</label>
                      <input
                        aria-describedby={(presetErrorsState[0]['export_code_pto'] !== undefined) ? 'export-code-pto-err' : undefined}
                        aria-invalid={(presetErrorsState[0]['export_code_pto'] !== undefined) ? 'true' : undefined}
                        disabled={isAdmin === false}
                        id="export-code-pto"
                        maxLength={40}
                        onChange={(event) => {
                          codePtoState[1](event['target']['value']);

                          presetErrorsState[1]((prev) => clearFieldError(prev, 'export_code_pto'));

                          return;
                        }}
                        placeholder="e.g. VAC"
                        type="text"
                        value={codePtoState[0]}
                      />
                      <FieldError id="export-code-pto-err" message={presetErrorsState[0]['export_code_pto']} />
                    </div>

                    <div className="field">
                      <label htmlFor="export-code-sick">Sick hours code</label>
                      <input
                        aria-describedby={(presetErrorsState[0]['export_code_sick'] !== undefined) ? 'export-code-sick-err' : undefined}
                        aria-invalid={(presetErrorsState[0]['export_code_sick'] !== undefined) ? 'true' : undefined}
                        disabled={isAdmin === false}
                        id="export-code-sick"
                        maxLength={40}
                        onChange={(event) => {
                          codeSickState[1](event['target']['value']);

                          presetErrorsState[1]((prev) => clearFieldError(prev, 'export_code_sick'));

                          return;
                        }}
                        placeholder="e.g. SICK"
                        type="text"
                        value={codeSickState[0]}
                      />
                      <FieldError id="export-code-sick-err" message={presetErrorsState[0]['export_code_sick']} />
                    </div>

                    <div className="field">
                      <label htmlFor="export-code-holiday">Holiday hours code</label>
                      <input
                        aria-describedby={(presetErrorsState[0]['export_code_holiday'] !== undefined) ? 'export-code-holiday-err' : undefined}
                        aria-invalid={(presetErrorsState[0]['export_code_holiday'] !== undefined) ? 'true' : undefined}
                        disabled={isAdmin === false}
                        id="export-code-holiday"
                        maxLength={40}
                        onChange={(event) => {
                          codeHolidayState[1](event['target']['value']);

                          presetErrorsState[1]((prev) => clearFieldError(prev, 'export_code_holiday'));

                          return;
                        }}
                        placeholder="e.g. HOL"
                        type="text"
                        value={codeHolidayState[0]}
                      />
                      <FieldError id="export-code-holiday-err" message={presetErrorsState[0]['export_code_holiday']} />
                    </div>

                    <div className="field">
                      <label htmlFor="export-code-double-time">Double-time hours code (optional)</label>
                      <input
                        aria-describedby={(presetErrorsState[0]['export_code_double_time'] !== undefined) ? 'export-code-double-time-err' : undefined}
                        aria-invalid={(presetErrorsState[0]['export_code_double_time'] !== undefined) ? 'true' : undefined}
                        disabled={isAdmin === false}
                        id="export-code-double-time"
                        maxLength={40}
                        onChange={(event) => {
                          codeDoubleTimeState[1](event['target']['value']);

                          presetErrorsState[1]((prev) => clearFieldError(prev, 'export_code_double_time'));

                          return;
                        }}
                        placeholder="e.g. DT"
                        type="text"
                        value={codeDoubleTimeState[0]}
                      />
                      <FieldError id="export-code-double-time-err" message={presetErrorsState[0]['export_code_double_time']} />
                    </div>
                  </div>
                </div>
              )
            }

            {
              (isAdmin === true) && (
                <div className="button-row">
                  <button className="button button-primary" disabled={busyState[0]} type="submit">
                    {(busyState[0] === true) ? 'Saving...' : 'Save payroll presets'}
                  </button>
                </div>
              )
            }
          </form>
        </section>
      </div>
    </div>
  );
}
