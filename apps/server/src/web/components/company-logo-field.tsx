import {
  useRef,
  useState,
} from 'react';

import {
  apiRequest,
  readCsrfToken,
} from '../lib/api.js';
import { BrandMark } from '../primitives.tsx';
import { showToast } from '../toast.ts';

import type {
  Web_Components_CompanyLogoField_ChangeHandler,
  Web_Components_CompanyLogoField_DeleteResponse,
  Web_Components_CompanyLogoField_DeleteResult,
  Web_Components_CompanyLogoField_File,
  Web_Components_CompanyLogoField_FileList,
  Web_Components_CompanyLogoField_InputRef,
  Web_Components_CompanyLogoField_MaybePayload,
  Web_Components_CompanyLogoField_Payload,
  Web_Components_CompanyLogoField_Props,
  Web_Components_CompanyLogoField_Response,
  Web_Components_CompanyLogoField_Returns,
  Web_Components_CompanyLogoField_Status,
  Web_Components_CompanyLogoField_StatusState,
  Web_Components_CompanyLogoField_String,
  Web_Components_CompanyLogoField_StringState,
  Web_Components_CompanyLogoField_VoidAsync,
} from '@/types/web/components/company-logo-field.d.ts';

/**
 * Company Logo Field - Company Logo Field.
 *
 * Shared administrator upload control showing a live thumbnail preview (with
 * BrandMark fallback), PNG/JPEG/WebP upload/replace, and remove/reset actions.
 *
 * @param {Web_Components_CompanyLogoField_Props} props - Props.
 *
 * @returns {Web_Components_CompanyLogoField_Returns}
 *
 * @since 1.0.0
 */
export function CompanyLogoField(props: Web_Components_CompanyLogoField_Props): Web_Components_CompanyLogoField_Returns {
  const statusState: Web_Components_CompanyLogoField_StatusState = useState<Web_Components_CompanyLogoField_Status>('idle');
  const errorState: Web_Components_CompanyLogoField_StringState = useState('');
  const inputRef: Web_Components_CompanyLogoField_InputRef = useRef<HTMLInputElement | null>(null);

  /**
   * Company Logo Field - Company Logo Field - Handle File Change.
   *
   * Validates the chosen image file size locally and uploads the raw bytes to
   * PUT /api/v1/settings/logo with the CSRF token.
   *
   * @param {ChangeEvent<HTMLInputElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleFileChange: Web_Components_CompanyLogoField_ChangeHandler = async (event) => {
    const files: Web_Components_CompanyLogoField_FileList = event['target']['files'];
    const file: Web_Components_CompanyLogoField_File = (files !== null) ? files[0] : undefined;

    if (inputRef['current'] !== null) {
      Reflect.set(inputRef['current'], 'value', '');
    }

    if (file === undefined) {
      return;
    }

    if (file['size'] > 1024 * 1024) {
      errorState[1]('Logo file must be 1 MB or smaller.');

      return;
    }

    statusState[1]('uploading');

    errorState[1]('');

    try {
      const response: Web_Components_CompanyLogoField_Response = await fetch('/api/v1/settings/logo', {
        body: file,
        credentials: 'same-origin',
        headers: {
          'Content-Type': (file['type'] !== '') ? file['type'] : 'application/octet-stream',
          'X-CSRF-Token': readCsrfToken(),
        },
        method: 'PUT',
      });
      const payload: Web_Components_CompanyLogoField_Payload = await response.json() as Web_Components_CompanyLogoField_Payload;

      statusState[1]('idle');

      if (response['ok'] === false) {
        const errObj: Web_Components_CompanyLogoField_MaybePayload = (typeof payload['error'] === 'object' && payload['error'] !== null) ? (payload['error'] as Web_Components_CompanyLogoField_Payload) : undefined;
        const message: Web_Components_CompanyLogoField_String = (errObj !== undefined && typeof errObj['message'] === 'string') ? errObj['message'] : 'Could not upload the company logo.';

        errorState[1](message);

        return;
      }

      if (typeof payload['companyLogoUrl'] === 'string') {
        props.onLogoChange(payload['companyLogoUrl']);

        showToast('Company logo saved.', true);
      }
    } catch {
      statusState[1]('idle');

      errorState[1]('Could not upload the company logo.');
    }

    return;
  };

  /**
   * Company Logo Field - Company Logo Field - Handle Remove.
   *
   * Calls DELETE /api/v1/settings/logo to remove the uploaded logo and restore
   * the default Clockatoo BrandMark.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleRemove: Web_Components_CompanyLogoField_VoidAsync = async () => {
    statusState[1]('removing');

    errorState[1]('');

    const result: Web_Components_CompanyLogoField_DeleteResult = await apiRequest<Web_Components_CompanyLogoField_DeleteResponse>('/api/v1/settings/logo', {
      method: 'DELETE',
    });

    statusState[1]('idle');

    if (result['ok'] === false) {
      errorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not remove the company logo.');

      return;
    }

    props.onLogoChange(null);

    showToast('Company logo removed.', true);

    return;
  };

  let uploadButtonLabel: Web_Components_CompanyLogoField_String = 'Upload logo';

  if (statusState[0] === 'uploading') {
    uploadButtonLabel = 'Uploading…';
  } else if (props['logoUrl'] !== null) {
    uploadButtonLabel = 'Replace logo';
  }

  return (
    <div className="field">
      <label htmlFor={props['inputId']}>Company logo (optional)</label>
      <div className="company-logo-row">
        <div className="company-logo-preview">
          {(props['logoUrl'] !== null) ? (
            <img
              alt="Company logo preview"
              className="company-logo-thumb"
              src={props['logoUrl']}
            />
          ) : (
            <BrandMark />
          )}
        </div>

        <div className="company-logo-actions">
          <input
            accept="image/png,image/jpeg,image/webp"
            aria-hidden="true"
            className="company-logo-input"
            disabled={props['disabled'] === true || statusState[0] !== 'idle'}
            id={props['inputId']}
            onChange={(event) => {
              handleFileChange(event).catch(() => undefined);

              return;
            }}
            ref={inputRef}
            tabIndex={-1}
            type="file"
          />
          <div className="button-row">
            <button
              className="button button-small button-secondary"
              disabled={props['disabled'] === true || statusState[0] !== 'idle'}
              onClick={() => {
                if (inputRef['current'] !== null) {
                  inputRef['current'].click();
                }

                return;
              }}
              type="button"
            >
              {uploadButtonLabel}
            </button>

            {(props['logoUrl'] !== null) && (
              <button
                className="button button-small button-secondary"
                disabled={props['disabled'] === true || statusState[0] !== 'idle'}
                onClick={() => {
                  handleRemove().catch(() => undefined);

                  return;
                }}
                type="button"
              >
                {(statusState[0] === 'removing') ? 'Removing…' : 'Remove logo'}
              </button>
            )}
          </div>
        </div>
      </div>

      <small>
        PNG, JPEG, or WebP, up to 1 MB (16×16 to 2048×2048 px). Shown on staff check-in, printable QR posters, and live QR displays.
      </small>

      {(errorState[0] !== '') && (
        <p className="field-error" role="alert">{errorState[0]}</p>
      )}
    </div>
  );
}
