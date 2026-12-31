import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import {
  CustomSelect,
  FieldError,
} from '../components/form-controls.js';
import { GeofenceMapEditor } from '../components/geofence-map-editor.tsx';
import { ConfirmDialog } from '../confirm-dialog.tsx';
import { FieldLabel } from '../field-label.tsx';
import {
  apiDownloadFile,
  apiRequest,
  clearFieldError,
  issuesToFieldMap,
} from '../lib/api.js';
import {
  Button,
  Icon,
} from '../primitives.tsx';
import { showToast } from '../toast.ts';
import { useDialogFocus } from '../use-dialog-focus.ts';
import { useEscapeKey } from '../use-escape-key.ts';

import type {
  Web_Views_PeopleView_ArchiveHandler,
  Web_Views_PeopleView_Bool,
  Web_Views_PeopleView_BoolRef,
  Web_Views_PeopleView_BoolState,
  Web_Views_PeopleView_DeleteEvidenceResponse,
  Web_Views_PeopleView_DialogRef,
  Web_Views_PeopleView_EditingPerson,
  Web_Views_PeopleView_EditingPersonState,
  Web_Views_PeopleView_ErrorRef,
  Web_Views_PeopleView_ErrorState,
  Web_Views_PeopleView_ExemptionOptions,
  Web_Views_PeopleView_FieldErrorState,
  Web_Views_PeopleView_FieldMap,
  Web_Views_PeopleView_FormatPersonMeta_Parts,
  Web_Views_PeopleView_FormatPersonMeta_Person,
  Web_Views_PeopleView_FormatPersonMeta_Returns,
  Web_Views_PeopleView_GenericResult,
  Web_Views_PeopleView_GeofenceMode,
  Web_Views_PeopleView_GeofenceModeState,
  Web_Views_PeopleView_GeofenceOverride,
  Web_Views_PeopleView_GeofenceOverrideState,
  Web_Views_PeopleView_GeofencePolygonState,
  Web_Views_PeopleView_NullableNumber,
  Web_Views_PeopleView_Number,
  Web_Views_PeopleView_PeopleResponse,
  Web_Views_PeopleView_PeopleResult,
  Web_Views_PeopleView_PeopleState,
  Web_Views_PeopleView_PeopleView_Props,
  Web_Views_PeopleView_PeopleView_Returns,
  Web_Views_PeopleView_String,
  Web_Views_PeopleView_StringState,
  Web_Views_PeopleView_SubmitHandler,
  Web_Views_PeopleView_VoidAsync,
  Web_Views_PeopleView_VoidFn,
} from '@/types/web/views/people-view.d.ts';

/**
 * People View - Exemption Reason Options.
 *
 * Short list of non-medical, non-religious reason codes required whenever an
 * Admin changes a person's photo or location exemption.
 *
 * @since 1.0.0
 */
const exemptionReasonOptions: Web_Views_PeopleView_ExemptionOptions = [
  {
    label: 'Accommodation',
    value: 'accommodation',
  },
  {
    label: 'Device limitation',
    value: 'device_limitation',
  },
  {
    label: 'Other',
    value: 'other',
  },
];

/**
 * People View - Location Rule Options.
 *
 * Per-person geofence modes offered in Add person and Edit person modals so
 * administrators can inherit the office area, draw a custom area, or allow any location.
 *
 * @since 1.0.0
 */
const locationRuleOptions: Web_Views_PeopleView_ExemptionOptions = [
  {
    label: 'Use office geofence',
    value: 'office',
  },
  {
    label: 'Custom geofence',
    value: 'custom',
  },
  {
    label: 'Anywhere / no geofence',
    value: 'anywhere',
  },
];

/**
 * People View - People View.
 *
 * Renders Settings -> People with staff check-in URL copy bar, Admin person
 * creation, staff PIN assignment, profile/exemption editing, and console
 * password links for managers and administrators.
 *
 * @param {Web_Views_PeopleView_PeopleView_Props} props - Props.
 *
 * @returns {Web_Views_PeopleView_PeopleView_Returns}
 *
 * @since 1.0.0
 */
export function PeopleView(props: Web_Views_PeopleView_PeopleView_Props): Web_Views_PeopleView_PeopleView_Returns {
  const isAdmin: Web_Views_PeopleView_Bool = props['currentRole'] === 'admin';
  const checkinUrl: Web_Views_PeopleView_String = props['checkinUrl'];
  const peopleState: Web_Views_PeopleView_PeopleState = useState<Web_Views_PeopleView_PeopleState[0]>([]);
  const loadingState: Web_Views_PeopleView_BoolState = useState(true);
  const bannerErrorState: Web_Views_PeopleView_ErrorState = useState<string | undefined>(undefined);
  const bannerSuccessState: Web_Views_PeopleView_ErrorState = useState<string | undefined>(undefined);
  const editingState: Web_Views_PeopleView_EditingPersonState = useState<Web_Views_PeopleView_EditingPersonState[0]>(undefined);
  const archivingPersonState: Web_Views_PeopleView_EditingPersonState = useState<Web_Views_PeopleView_EditingPersonState[0]>(undefined);
  const archiveBusyState: Web_Views_PeopleView_BoolState = useState(false);
  const deletingEvidencePersonState: Web_Views_PeopleView_EditingPersonState = useState<Web_Views_PeopleView_EditingPersonState[0]>(undefined);
  const deleteEvidenceBusyState: Web_Views_PeopleView_BoolState = useState(false);
  const exportingEvidencePersonState: Web_Views_PeopleView_EditingPersonState = useState<Web_Views_PeopleView_EditingPersonState[0]>(undefined);
  const exportEvidenceReasonState: Web_Views_PeopleView_StringState = useState('');
  const exportEvidenceBusyState: Web_Views_PeopleView_BoolState = useState(false);
  const exportEvidenceErrorState: Web_Views_PeopleView_StringState = useState('');
  const mapTilesEnabledState: Web_Views_PeopleView_BoolState = useState(true);
  const mapGeocoderEnabledState: Web_Views_PeopleView_BoolState = useState(true);

  // Add-person modal state.
  const addModalOpenState: Web_Views_PeopleView_BoolState = useState(false);
  const addModalErrorState: Web_Views_PeopleView_ErrorState = useState<string | undefined>(undefined);
  const addDialogTitleId: Web_Views_PeopleView_String = useId();
  const addDialogRef: Web_Views_PeopleView_DialogRef = useDialogFocus(addModalOpenState[0]);
  const addErrorRef: Web_Views_PeopleView_ErrorRef = useRef<HTMLDivElement | null>(null);
  const addBackdropPointerDownRef: Web_Views_PeopleView_BoolRef = useRef(false);
  const firstNameState: Web_Views_PeopleView_StringState = useState('');
  const lastNameState: Web_Views_PeopleView_StringState = useState('');
  const checkinNameState: Web_Views_PeopleView_StringState = useState('');
  const payrollIdState: Web_Views_PeopleView_StringState = useState('');
  const pinState: Web_Views_PeopleView_StringState = useState('');
  const addGeofenceOverrideState: Web_Views_PeopleView_GeofenceOverrideState = useState<Web_Views_PeopleView_GeofenceOverride>('office');
  const addGeofenceModeState: Web_Views_PeopleView_GeofenceModeState = useState<Web_Views_PeopleView_GeofenceMode>('circle');
  const addGeofencePolygonState: Web_Views_PeopleView_GeofencePolygonState = useState<Web_Views_PeopleView_GeofencePolygonState[0]>([]);
  const addGeofenceLatState: Web_Views_PeopleView_StringState = useState('');
  const addGeofenceLonState: Web_Views_PeopleView_StringState = useState('');
  const addGeofenceRadiusState: Web_Views_PeopleView_StringState = useState('150');
  const addFieldErrorsState: Web_Views_PeopleView_FieldErrorState = useState({});
  const addBusyState: Web_Views_PeopleView_BoolState = useState(false);

  // Edit-person modal state.
  const editModalErrorState: Web_Views_PeopleView_ErrorState = useState<string | undefined>(undefined);
  const editDialogTitleId: Web_Views_PeopleView_String = useId();
  const editDialogRef: Web_Views_PeopleView_DialogRef = useDialogFocus(editingState[0] !== undefined);
  const editErrorRef: Web_Views_PeopleView_ErrorRef = useRef<HTMLDivElement | null>(null);
  const editBackdropPointerDownRef: Web_Views_PeopleView_BoolRef = useRef(false);
  const editCheckinNameState: Web_Views_PeopleView_StringState = useState('');
  const editPayrollIdState: Web_Views_PeopleView_StringState = useState('');
  const editPinState: Web_Views_PeopleView_StringState = useState('');
  const editClearPinState: Web_Views_PeopleView_BoolState = useState(false);
  const editOvertimeState: Web_Views_PeopleView_BoolState = useState(true);
  const editPhotoExemptState: Web_Views_PeopleView_BoolState = useState(false);
  const editLocationExemptState: Web_Views_PeopleView_BoolState = useState(false);
  const editExemptionReasonState: Web_Views_PeopleView_StringState = useState('');
  const editGeofenceOverrideState: Web_Views_PeopleView_GeofenceOverrideState = useState<Web_Views_PeopleView_GeofenceOverride>('office');
  const editGeofenceModeState: Web_Views_PeopleView_GeofenceModeState = useState<Web_Views_PeopleView_GeofenceMode>('circle');
  const editGeofencePolygonState: Web_Views_PeopleView_GeofencePolygonState = useState<Web_Views_PeopleView_GeofencePolygonState[0]>([]);
  const editGeofenceLatState: Web_Views_PeopleView_StringState = useState('');
  const editGeofenceLonState: Web_Views_PeopleView_StringState = useState('');
  const editGeofenceRadiusState: Web_Views_PeopleView_StringState = useState('150');
  const editFieldErrorsState: Web_Views_PeopleView_FieldErrorState = useState({});
  const editBusyState: Web_Views_PeopleView_BoolState = useState(false);

  /**
   * People View - People View - Load People.
   *
   * Fetches all active and archived people along with their PIN and exemption
   * status.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const loadPeople: Web_Views_PeopleView_VoidAsync = async () => {
    loadingState[1](true);

    const result: Web_Views_PeopleView_PeopleResult = await apiRequest<Web_Views_PeopleView_PeopleResponse>('/api/v1/people');

    loadingState[1](false);

    if (result['ok'] === true && result['data'] !== undefined) {
      peopleState[1](result['data']['people']);

      if (result['data']['mapConfig'] !== undefined) {
        mapTilesEnabledState[1](result['data']['mapConfig']['tilesEnabled']);

        mapGeocoderEnabledState[1](result['data']['mapConfig']['geocoderEnabled']);
      }

      bannerErrorState[1](undefined);

      return;
    }

    bannerErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not load people.');

    return;
  };

  useEffect(() => {
    loadPeople().catch(() => undefined);

    return;
  }, []);

  /**
   * People View - People View - Open Add Modal.
   *
   * Resets the Add person form fields and validation errors before opening
   * the centered modal dialog.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const openAddModal: Web_Views_PeopleView_VoidFn = () => {
    firstNameState[1]('');

    lastNameState[1]('');

    checkinNameState[1]('');

    payrollIdState[1]('');

    pinState[1]('');

    addGeofenceOverrideState[1]('office');

    addGeofenceModeState[1]('circle');

    addGeofencePolygonState[1]([]);

    addGeofenceLatState[1]('');

    addGeofenceLonState[1]('');

    addGeofenceRadiusState[1]('150');

    addFieldErrorsState[1]({});

    addModalErrorState[1](undefined);

    addModalOpenState[1](true);

    return;
  };

  /**
   * People View - People View - Close Edit Modal.
   *
   * Dismisses the Edit person modal and clears transient error state unless
   * a save is currently in flight.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeEditModal: Web_Views_PeopleView_VoidFn = () => {
    if (editBusyState[0] === true) {
      return;
    }

    editFieldErrorsState[1]({});

    editModalErrorState[1](undefined);

    editingState[1](undefined);

    return;
  };

  /**
   * People View - People View - Close Add Modal.
   *
   * Dismisses the Add person modal and clears transient error state unless
   * a submission is currently in flight.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const closeAddModal: Web_Views_PeopleView_VoidFn = () => {
    if (addBusyState[0] === true) {
      return;
    }

    addFieldErrorsState[1]({});

    addModalErrorState[1](undefined);

    addModalOpenState[1](false);

    return;
  };

  useEscapeKey(() => {
    closeAddModal();

    return;
  }, addModalOpenState[0]);

  useEscapeKey(() => {
    closeEditModal();

    return;
  }, editingState[0] !== undefined);

  useEffect(() => {
    if (
      addModalOpenState[0] === true
      && addModalErrorState[0] !== undefined
      && addErrorRef.current !== null
    ) {
      addErrorRef.current.focus();
    }

    return;
  }, [
    addModalErrorState[0],
    addModalOpenState[0],
  ]);

  useEffect(() => {
    if (
      editingState[0] !== undefined
      && editModalErrorState[0] !== undefined
      && editErrorRef.current !== null
    ) {
      editErrorRef.current.focus();
    }

    return;
  }, [
    editModalErrorState[0],
    editingState[0],
  ]);

  /**
   * People View - People View - Handle Add Person.
   *
   * Validates the new person fields inline and submits POST /api/v1/people for
   * administrator accounts.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleAddPerson: Web_Views_PeopleView_SubmitHandler = async (event) => {
    event.preventDefault();

    const nextErrors: Web_Views_PeopleView_FieldMap = {};

    if (firstNameState[0].trim() === '') {
      Reflect.set(nextErrors, 'firstName', 'Fill in this field.');
    }

    if (lastNameState[0].trim() === '') {
      Reflect.set(nextErrors, 'lastName', 'Fill in this field.');
    }

    if (checkinNameState[0].trim() === '') {
      Reflect.set(nextErrors, 'checkinName', 'Fill in this field.');
    }

    const parsedAddRadius: Web_Views_PeopleView_Number = Number(addGeofenceRadiusState[0]);
    const parsedAddLat: Web_Views_PeopleView_NullableNumber = (addGeofenceLatState[0].trim() === '') ? null : Number(addGeofenceLatState[0]);
    const parsedAddLon: Web_Views_PeopleView_NullableNumber = (addGeofenceLonState[0].trim() === '') ? null : Number(addGeofenceLonState[0]);

    if (addGeofenceOverrideState[0] === 'custom') {
      if (addGeofenceModeState[0] === 'polygon') {
        if (addGeofencePolygonState[0].length < 3) {
          addFieldErrorsState[1](nextErrors);

          addModalErrorState[1]('Draw a polygon with at least 3 corners before saving.');

          return;
        }
      } else {
        if (
          parsedAddLat === null
          || parsedAddLon === null
          || Number.isFinite(parsedAddLat) === false
          || Number.isFinite(parsedAddLon) === false
        ) {
          Reflect.set(nextErrors, 'latitude', 'Set a location on the map for the custom geofence.');
        }

        if (
          Number.isInteger(parsedAddRadius) === false
          || parsedAddRadius < 25
          || parsedAddRadius > 2000
        ) {
          Reflect.set(nextErrors, 'radiusM', 'Enter a whole number from 25 to 2000.');
        }
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      addFieldErrorsState[1](nextErrors);

      addModalErrorState[1]('Check the highlighted fields.');

      return;
    }

    addBusyState[1](true);

    addModalErrorState[1](undefined);

    bannerErrorState[1](undefined);

    bannerSuccessState[1](undefined);

    addFieldErrorsState[1]({});

    const result: Web_Views_PeopleView_GenericResult = await apiRequest('/api/v1/people', {
      body: {
        checkinName: checkinNameState[0].trim(),
        firstName: firstNameState[0].trim(),
        geofenceLatitude: (addGeofenceOverrideState[0] === 'custom' && addGeofenceModeState[0] === 'circle') ? parsedAddLat : null,
        geofenceLongitude: (addGeofenceOverrideState[0] === 'custom' && addGeofenceModeState[0] === 'circle') ? parsedAddLon : null,
        geofenceMode: (addGeofenceOverrideState[0] === 'custom') ? addGeofenceModeState[0] : 'circle',
        geofenceOverride: addGeofenceOverrideState[0],
        geofencePolygon: (addGeofenceOverrideState[0] === 'custom' && addGeofenceModeState[0] === 'polygon') ? addGeofencePolygonState[0] : null,
        geofenceRadiusM: (addGeofenceOverrideState[0] === 'custom' && addGeofenceModeState[0] === 'circle') ? parsedAddRadius : 150,
        lastName: lastNameState[0].trim(),
        payrollId: (payrollIdState[0].trim() === '') ? null : payrollIdState[0].trim(),
        pin: (pinState[0].trim() === '') ? null : pinState[0].trim(),
      },
      method: 'POST',
    });

    addBusyState[1](false);

    if (result['ok'] === false) {
      addModalErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not add this person.');

      addFieldErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    firstNameState[1]('');

    lastNameState[1]('');

    checkinNameState[1]('');

    payrollIdState[1]('');

    pinState[1]('');

    addModalErrorState[1](undefined);

    addModalOpenState[1](false);

    bannerSuccessState[1]('Person added.');

    showToast('Person added.', true);

    await loadPeople();

    return;
  };

  /**
   * People View - People View - Handle Save Edit.
   *
   * Saves administrator edits to a person's check-in name, PIN, overtime
   * eligibility, and photo or location exemptions.
   *
   * @param {FormEvent<HTMLFormElement>} event - Event.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleSaveEdit: Web_Views_PeopleView_SubmitHandler = async (event) => {
    event.preventDefault();

    const editing: Web_Views_PeopleView_EditingPerson = editingState[0];

    if (editing === undefined) {
      return;
    }

    const exemptionChanged: Web_Views_PeopleView_Bool = (
      editPhotoExemptState[0] !== editing['photoExempt']
      || editLocationExemptState[0] !== editing['locationExempt']
    );

    const nextErrors: Web_Views_PeopleView_FieldMap = {};

    if (editCheckinNameState[0].trim() === '') {
      Reflect.set(nextErrors, 'checkinName', 'Fill in this field.');
    }

    if (exemptionChanged === true && editExemptionReasonState[0] === '') {
      Reflect.set(nextErrors, 'exemptionReason', 'Choose one.');
    }

    const parsedEditRadius: Web_Views_PeopleView_Number = Number(editGeofenceRadiusState[0]);
    const parsedEditLat: Web_Views_PeopleView_NullableNumber = (editGeofenceLatState[0].trim() === '') ? null : Number(editGeofenceLatState[0]);
    const parsedEditLon: Web_Views_PeopleView_NullableNumber = (editGeofenceLonState[0].trim() === '') ? null : Number(editGeofenceLonState[0]);

    if (editGeofenceOverrideState[0] === 'custom') {
      if (editGeofenceModeState[0] === 'polygon') {
        if (editGeofencePolygonState[0].length < 3) {
          editFieldErrorsState[1](nextErrors);

          editModalErrorState[1]('Draw a polygon with at least 3 corners before saving.');

          return;
        }
      } else {
        if (
          parsedEditLat === null
          || parsedEditLon === null
          || Number.isFinite(parsedEditLat) === false
          || Number.isFinite(parsedEditLon) === false
        ) {
          Reflect.set(nextErrors, 'latitude', 'Set a location on the map for the custom geofence.');
        }

        if (
          Number.isInteger(parsedEditRadius) === false
          || parsedEditRadius < 25
          || parsedEditRadius > 2000
        ) {
          Reflect.set(nextErrors, 'radiusM', 'Enter a whole number from 25 to 2000.');
        }
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      editFieldErrorsState[1](nextErrors);

      editModalErrorState[1]('Check the highlighted fields.');

      return;
    }

    editBusyState[1](true);

    editFieldErrorsState[1]({});

    editModalErrorState[1](undefined);

    bannerErrorState[1](undefined);

    const result: Web_Views_PeopleView_GenericResult = await apiRequest(`/api/v1/people/${String(editing['id'])}`, {
      body: {
        checkinName: editCheckinNameState[0].trim(),
        clearPin: (editClearPinState[0] === true) ? true : undefined,
        exemptionReason: (exemptionChanged === true) ? editExemptionReasonState[0] : undefined,
        geofenceLatitude: (editGeofenceOverrideState[0] === 'custom' && editGeofenceModeState[0] === 'circle') ? parsedEditLat : null,
        geofenceLongitude: (editGeofenceOverrideState[0] === 'custom' && editGeofenceModeState[0] === 'circle') ? parsedEditLon : null,
        geofenceMode: (editGeofenceOverrideState[0] === 'custom') ? editGeofenceModeState[0] : 'circle',
        geofenceOverride: editGeofenceOverrideState[0],
        geofencePolygon: (editGeofenceOverrideState[0] === 'custom' && editGeofenceModeState[0] === 'polygon') ? editGeofencePolygonState[0] : null,
        geofenceRadiusM: (editGeofenceOverrideState[0] === 'custom' && editGeofenceModeState[0] === 'circle') ? parsedEditRadius : 150,
        locationExempt: editLocationExemptState[0],
        overtimeEligible: editOvertimeState[0],
        payrollId: (editPayrollIdState[0].trim() === '') ? null : editPayrollIdState[0].trim(),
        photoExempt: editPhotoExemptState[0],
        pin: (editClearPinState[0] === false && editPinState[0].trim() !== '') ? editPinState[0].trim() : undefined,
      },
      method: 'PATCH',
    });

    editBusyState[1](false);

    if (result['ok'] === false) {
      editModalErrorState[1]((result['error'] !== undefined) ? result['error']['message'] : 'Could not save person changes.');

      editFieldErrorsState[1](issuesToFieldMap((result['error'] !== undefined) ? result['error']['issues'] : undefined));

      return;
    }

    editModalErrorState[1](undefined);

    editingState[1](undefined);

    showToast('Person updated.', true);

    await loadPeople();

    return;
  };

  /**
   * People View - People View - Handle Archive Toggle.
   *
   * Archives or restores a person record via PATCH /api/v1/people/:id,
   * revoking active sessions and clearing active PINs when archiving.
   *
   * @param {number}                personId   - Person id.
   * @param {'active' | 'archived'} nextStatus - Next status.
   *
   * @returns {Promise<void>}
   *
   * @since 1.0.0
   */
  const handleArchiveToggle: Web_Views_PeopleView_ArchiveHandler = async (personId, nextStatus) => {
    bannerErrorState[1](undefined);

    const result: Web_Views_PeopleView_GenericResult = await apiRequest(`/api/v1/people/${String(personId)}`, {
      body: { status: nextStatus },
      method: 'PATCH',
    });

    if (result['ok'] === false) {
      const errorMessage: Web_Views_PeopleView_String = (result['error'] !== undefined) ? result['error']['message'] : 'Could not update status.';

      bannerErrorState[1](errorMessage);

      showToast(errorMessage, false);

      return;
    }

    const successMessage: Web_Views_PeopleView_String = (nextStatus === 'archived') ? 'Person archived and signed out.' : 'Person restored.';

    bannerSuccessState[1](successMessage);

    showToast(successMessage, true);

    await loadPeople();

    return;
  };

  return (
    <div className="section-stack">
      <header className="settings-page-header">
        <div className="settings-page-heading">
          <h1 className="settings-page-title">People</h1>
          <p className="settings-page-subtitle">Employees who clock in and out, with their check-in PINs and payroll IDs.</p>
        </div>
        {
          (isAdmin === true) && (
            <Button
              icon="add"
              onClick={openAddModal}
              variant="primary"
            >
              Add person
            </Button>
          )
        }
      </header>

      <div className="banner banner-info banner-action-row">
        <span>
          <strong>Staff check-in URL: </strong>
          <span className="monospace">{checkinUrl}</span>
        </span>
        <div className="button-row">
          <Button
            icon="copy"
            onClick={() => {
              if (navigator['clipboard'] !== undefined) {
                navigator['clipboard'].writeText(checkinUrl).then(() => {
                  showToast('Check-in link copied.', true);

                  return;
                }).catch(() => undefined);
              }

              return;
            }}
          >
            Copy link
          </Button>
          <a className="button button-secondary" href={checkinUrl} rel="noreferrer" target="_blank">
            Open
          </a>
        </div>
      </div>

      {
        (bannerErrorState[0] !== undefined) && (
          <div className="banner banner-error" role="alert">{bannerErrorState[0]}</div>
        )
      }

      {
        (bannerSuccessState[0] !== undefined) && (
          <div className="banner banner-success" role="status">{bannerSuccessState[0]}</div>
        )
      }

      <section className="status-card">
        <h3 className="status-card-title">People</h3>
        {
          (loadingState[0] === true) && (
            <p className="status-card-body">Loading people…</p>
          )
        }
        {
          loadingState[0] === false
          && peopleState[0].length === 0
          && (
            <p className="status-card-body">No people added yet.</p>
          )
        }
        {
          loadingState[0] === false
          && peopleState[0].length > 0
          && (
            <div className="card-list">
              {peopleState[0].map((person) => (
                <article className="list-card" key={person['id']}>
                  <div className="list-card-header">
                    <div>
                      <strong className="list-card-title">{person['displayName']}</strong>
                      <p className="list-card-meta">
                        {formatPersonMeta(person)}
                      </p>
                    </div>
                    <div className="badge-row">
                      {(person['hasPin'] === true) ? (
                        <span className="checklist-badge checklist-badge-done">PIN set</span>
                      ) : (
                        <span className="checklist-badge">No PIN</span>
                      )}
                      {(person['photoExempt'] === true) && <span className="checklist-badge">Photo exempt</span>}
                      {(person['locationExempt'] === true) && <span className="checklist-badge">Location exempt</span>}
                      {(person['geofenceOverride'] === 'custom') && <span className="checklist-badge">Custom geofence</span>}
                      {(person['geofenceOverride'] === 'anywhere') && <span className="checklist-badge">Anywhere</span>}
                      {(person['overtimeEligible'] === false) && <span className="checklist-badge">OT off</span>}
                    </div>
                  </div>

                  <div className="button-row">
                    {
                      (isAdmin === true) && (
                        <button
                          className="button button-small button-secondary"
                          onClick={() => {
                            editingState[1](person);

                            editCheckinNameState[1](person['checkinName']);

                            editPayrollIdState[1](person['payrollId'] ?? '');

                            editPinState[1]('');

                            editClearPinState[1](false);

                            editOvertimeState[1](person['overtimeEligible']);

                            editPhotoExemptState[1](person['photoExempt']);

                            editLocationExemptState[1](person['locationExempt']);

                            editExemptionReasonState[1]('');

                            editGeofenceOverrideState[1](person['geofenceOverride']);

                            editGeofenceModeState[1](person['geofenceMode']);

                            editGeofencePolygonState[1](person['geofencePolygon'] ?? []);

                            editGeofenceLatState[1]((person['geofenceLatitude'] === null) ? '' : String(person['geofenceLatitude']));

                            editGeofenceLonState[1]((person['geofenceLongitude'] === null) ? '' : String(person['geofenceLongitude']));

                            editGeofenceRadiusState[1](String(person['geofenceRadiusM']));

                            editModalErrorState[1](undefined);

                            editFieldErrorsState[1]({});

                            return;
                          }}
                          type="button"
                        >
                          Edit
                        </button>
                      )
                    }

                    {
                      (isAdmin === true) && (
                        <button
                          className="button button-small button-secondary"
                          onClick={() => {
                            exportingEvidencePersonState[1](person);

                            exportEvidenceReasonState[1]('');

                            exportEvidenceErrorState[1]('');

                            return;
                          }}
                          type="button"
                        >
                          Export photos &amp; locations
                        </button>
                      )
                    }

                    {
                      (isAdmin === true) && (
                        <button
                          className="button button-small button-secondary"
                          onClick={() => {
                            deletingEvidencePersonState[1](person);

                            return;
                          }}
                          type="button"
                        >
                          Delete photos &amp; locations now
                        </button>
                      )
                    }

                    {
                      (isAdmin === true) && (
                        <button
                          className="button button-small button-secondary"
                          onClick={() => {
                            if (person['status'] === 'active') {
                              archivingPersonState[1](person);

                              return;
                            }

                            handleArchiveToggle(person['id'], 'active').catch(() => undefined);

                            return;
                          }}
                          type="button"
                        >
                          {(person['status'] === 'active') ? 'Archive' : 'Restore'}
                        </button>
                      )
                    }
                  </div>
                </article>
              ))}
            </div>
          )
        }
      </section>

      {
        addModalOpenState[0] === true
        && isAdmin === true
        && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                addBackdropPointerDownRef.current === true
                && event['target'] === event['currentTarget']
              ) {
                closeAddModal();
              }

              addBackdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_PeopleView_Bool = event['target'] === event['currentTarget'];

              addBackdropPointerDownRef.current = isBackdrop;

              if (isBackdrop === true) {
                event.preventDefault();
              }

              return;
            }}
            role="presentation"
          >
            <section
              aria-labelledby={addDialogTitleId}
              aria-modal="true"
              className={(addGeofenceOverrideState[0] === 'custom') ? 'dialog dialog-form dialog-form-wide' : 'dialog dialog-form'}
              ref={addDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <div className="dialog-heading">
                <h2 id={addDialogTitleId}>Add person</h2>
                <button
                  aria-label="Close"
                  className="icon-button"
                  disabled={addBusyState[0]}
                  onClick={closeAddModal}
                  type="button"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              <form
                className="form-stack"
                noValidate
                onSubmit={(event) => {
                  handleAddPerson(event).catch(() => undefined);

                  return;
                }}
              >
                {
                  (addModalErrorState[0] !== undefined) && (
                    <div className="form-error" ref={addErrorRef} role="alert" tabIndex={-1}>
                      <Icon name="warning" size={16} />
                      <span>{addModalErrorState[0]}</span>
                    </div>
                  )
                }

                <div className="form-grid-2">
                  <FieldLabel>
                    <span>First name</span>
                    <input
                      aria-describedby={(addFieldErrorsState[0]['firstName'] !== undefined) ? 'add-person-first-err' : undefined}
                      aria-invalid={addFieldErrorsState[0]['firstName'] !== undefined}
                      id="add-person-first"
                      onChange={(event) => {
                        firstNameState[1](event['target']['value']);

                        addFieldErrorsState[1]((prev) => clearFieldError(prev, 'firstName'));

                        return;
                      }}
                      type="text"
                      value={firstNameState[0]}
                    />
                    <FieldError id="add-person-first-err" message={addFieldErrorsState[0]['firstName']} />
                  </FieldLabel>

                  <FieldLabel>
                    <span>Last name</span>
                    <input
                      aria-describedby={(addFieldErrorsState[0]['lastName'] !== undefined) ? 'add-person-last-err' : undefined}
                      aria-invalid={addFieldErrorsState[0]['lastName'] !== undefined}
                      id="add-person-last"
                      onChange={(event) => {
                        lastNameState[1](event['target']['value']);

                        addFieldErrorsState[1]((prev) => clearFieldError(prev, 'lastName'));

                        return;
                      }}
                      type="text"
                      value={lastNameState[0]}
                    />
                    <FieldError id="add-person-last-err" message={addFieldErrorsState[0]['lastName']} />
                  </FieldLabel>
                </div>

                <div className="form-grid-2">
                  <FieldLabel>
                    <span>Check-in PIN (4–8 digits)</span>
                    <input
                      aria-describedby={(addFieldErrorsState[0]['pin'] !== undefined) ? 'add-person-pin-err' : undefined}
                      aria-invalid={addFieldErrorsState[0]['pin'] !== undefined}
                      autoComplete="off"
                      className="monospace"
                      id="add-person-pin"
                      inputMode="numeric"
                      maxLength={8}
                      onChange={(event) => {
                        pinState[1](event['target']['value']);

                        addFieldErrorsState[1]((prev) => clearFieldError(prev, 'pin'));

                        return;
                      }}
                      type="password"
                      value={pinState[0]}
                    />
                    <FieldError id="add-person-pin-err" message={addFieldErrorsState[0]['pin']} />
                  </FieldLabel>

                  <FieldLabel>
                    <span>Check-in name</span>
                    <input
                      aria-describedby={(addFieldErrorsState[0]['checkinName'] !== undefined) ? 'add-person-checkin-name-err' : undefined}
                      aria-invalid={addFieldErrorsState[0]['checkinName'] !== undefined}
                      autoCapitalize="none"
                      autoComplete="off"
                      id="add-person-checkin-name"
                      maxLength={120}
                      onChange={(event) => {
                        checkinNameState[1](event['target']['value']);

                        addFieldErrorsState[1]((prev) => clearFieldError(prev, 'checkinName'));

                        return;
                      }}
                      placeholder="e.g. j.doe"
                      required
                      spellCheck={false}
                      type="text"
                      value={checkinNameState[0]}
                    />
                    <p className="field-hint">Username staff type at check-in.</p>
                    <FieldError id="add-person-checkin-name-err" message={addFieldErrorsState[0]['checkinName']} />
                  </FieldLabel>
                </div>

                <div className="form-grid-2">
                  <FieldLabel>
                    <span>Payroll ID (optional)</span>
                    <input
                      id="add-person-payroll"
                      onChange={(event) => {
                        payrollIdState[1](event['target']['value']);

                        return;
                      }}
                      type="text"
                      value={payrollIdState[0]}
                    />
                  </FieldLabel>

                  <div className="field">
                    <span>Location rule</span>
                    <CustomSelect
                      id="add-person-geofence-override"
                      label="Location rule"
                      onChange={(nextValue) => {
                        addGeofenceOverrideState[1](nextValue as Web_Views_PeopleView_GeofenceOverride);

                        addModalErrorState[1](undefined);

                        addFieldErrorsState[1]((prev) => clearFieldError(clearFieldError(prev, 'latitude'), 'radiusM'));

                        return;
                      }}
                      options={locationRuleOptions}
                      value={addGeofenceOverrideState[0]}
                    />
                  </div>
                </div>

                {
                  (addGeofenceOverrideState[0] === 'custom') && (
                    <GeofenceMapEditor
                      fieldErrors={addFieldErrorsState[0]}
                      geocoderEnabled={mapGeocoderEnabledState[0]}
                      geofenceMode={addGeofenceModeState[0]}
                      geofencePolygon={addGeofencePolygonState[0]}
                      latitude={addGeofenceLatState[0]}
                      longitude={addGeofenceLonState[0]}
                      onGeofenceModeChange={(nextMode) => {
                        addGeofenceModeState[1](nextMode);

                        addModalErrorState[1](undefined);

                        return;
                      }}
                      onGeofencePolygonChange={(nextPoints) => {
                        addGeofencePolygonState[1](nextPoints);

                        addModalErrorState[1](undefined);

                        return;
                      }}
                      onLatitudeChange={(nextValue) => {
                        addGeofenceLatState[1](nextValue);

                        addFieldErrorsState[1]((prev) => clearFieldError(prev, 'latitude'));

                        return;
                      }}
                      onLongitudeChange={(nextValue) => {
                        addGeofenceLonState[1](nextValue);

                        addFieldErrorsState[1]((prev) => clearFieldError(prev, 'longitude'));

                        return;
                      }}
                      onRadiusChange={(nextValue) => {
                        addGeofenceRadiusState[1](nextValue);

                        addFieldErrorsState[1]((prev) => clearFieldError(prev, 'radiusM'));

                        return;
                      }}
                      radiusM={addGeofenceRadiusState[0]}
                      tilesEnabled={mapTilesEnabledState[0]}
                    />
                  )
                }

                <div className="dialog-actions">
                  <Button disabled={addBusyState[0]} onClick={closeAddModal}>Cancel</Button>
                  <Button disabled={addBusyState[0]} type="submit" variant="primary">
                    {(addBusyState[0] === true) ? 'Adding…' : 'Add person'}
                  </Button>
                </div>
              </form>
            </section>
          </div>
        )
      }

      {
        editingState[0] !== undefined
        && isAdmin === true
        && (
          <div
            className="dialog-backdrop"
            onClick={(event) => {
              if (
                editBackdropPointerDownRef.current === true
                && event['target'] === event['currentTarget']
              ) {
                closeEditModal();
              }

              editBackdropPointerDownRef.current = false;

              return;
            }}
            onMouseDown={(event) => {
              const isBackdrop: Web_Views_PeopleView_Bool = event['target'] === event['currentTarget'];

              editBackdropPointerDownRef.current = isBackdrop;

              if (isBackdrop === true) {
                event.preventDefault();
              }

              return;
            }}
            role="presentation"
          >
            <section
              aria-labelledby={editDialogTitleId}
              aria-modal="true"
              className={(editGeofenceOverrideState[0] === 'custom') ? 'dialog dialog-form dialog-form-wide' : 'dialog dialog-form'}
              ref={editDialogRef}
              role="dialog"
              tabIndex={-1}
            >
              <div className="dialog-heading">
                <h2 id={editDialogTitleId}>{`Edit ${editingState[0]['displayName']}`}</h2>
                <button
                  aria-label="Close"
                  className="icon-button"
                  disabled={editBusyState[0]}
                  onClick={closeEditModal}
                  type="button"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              <form
                className="form-stack"
                noValidate
                onSubmit={(event) => {
                  handleSaveEdit(event).catch(() => undefined);

                  return;
                }}
              >
                {
                  (editModalErrorState[0] !== undefined) && (
                    <div className="form-error" ref={editErrorRef} role="alert" tabIndex={-1}>
                      <Icon name="warning" size={16} />
                      <span>{editModalErrorState[0]}</span>
                    </div>
                  )
                }

                <div className="form-grid-2">
                  <FieldLabel>
                    <span>Payroll ID</span>
                    <input
                      id="edit-person-payroll"
                      onChange={(event) => {
                        editPayrollIdState[1](event['target']['value']);

                        return;
                      }}
                      type="text"
                      value={editPayrollIdState[0]}
                    />
                  </FieldLabel>

                  <FieldLabel>
                    <span>{(editingState[0]['hasPin'] === true) ? 'New check-in PIN (leave blank to keep)' : 'Set check-in PIN (4–8 digits)'}</span>
                    <input
                      aria-invalid={editFieldErrorsState[0]['pin'] !== undefined}
                      autoComplete="off"
                      className="monospace"
                      disabled={editClearPinState[0]}
                      id="edit-person-pin"
                      inputMode="numeric"
                      maxLength={8}
                      onChange={(event) => {
                        editPinState[1](event['target']['value']);

                        editFieldErrorsState[1]((prev) => clearFieldError(prev, 'pin'));

                        return;
                      }}
                      type="password"
                      value={editPinState[0]}
                    />
                    <FieldError id="edit-person-pin-err" message={editFieldErrorsState[0]['pin']} />
                  </FieldLabel>

                  <FieldLabel>
                    <span>Check-in name</span>
                    <input
                      aria-describedby={(editFieldErrorsState[0]['checkinName'] !== undefined) ? 'edit-person-checkin-name-err' : undefined}
                      aria-invalid={editFieldErrorsState[0]['checkinName'] !== undefined}
                      autoCapitalize="none"
                      autoComplete="off"
                      id="edit-person-checkin-name"
                      maxLength={120}
                      onChange={(event) => {
                        editCheckinNameState[1](event['target']['value']);

                        editFieldErrorsState[1]((prev) => clearFieldError(prev, 'checkinName'));

                        return;
                      }}
                      placeholder="e.g. j.doe"
                      required
                      spellCheck={false}
                      type="text"
                      value={editCheckinNameState[0]}
                    />
                    <p className="field-hint">Username staff type at check-in.</p>
                    <FieldError id="edit-person-checkin-name-err" message={editFieldErrorsState[0]['checkinName']} />
                  </FieldLabel>

                  <div className="field">
                    <span>Location rule</span>
                    <CustomSelect
                      id="edit-person-geofence-override"
                      label="Location rule"
                      onChange={(nextValue) => {
                        editGeofenceOverrideState[1](nextValue as Web_Views_PeopleView_GeofenceOverride);

                        editModalErrorState[1](undefined);

                        editFieldErrorsState[1]((prev) => clearFieldError(clearFieldError(prev, 'latitude'), 'radiusM'));

                        return;
                      }}
                      options={locationRuleOptions}
                      value={editGeofenceOverrideState[0]}
                    />
                  </div>

                  <div className="field">
                    <span>Reason for exemption change</span>
                    <CustomSelect
                      describedBy={(editFieldErrorsState[0]['exemptionReason'] !== undefined) ? 'edit-exemption-reason-err' : undefined}
                      id="edit-exemption-reason"
                      invalid={editFieldErrorsState[0]['exemptionReason'] !== undefined}
                      label="Reason for exemption change"
                      onChange={(nextValue) => {
                        editExemptionReasonState[1](nextValue);

                        editFieldErrorsState[1]((prev) => clearFieldError(prev, 'exemptionReason'));

                        return;
                      }}
                      options={exemptionReasonOptions}
                      value={editExemptionReasonState[0]}
                    />
                    <FieldError id="edit-exemption-reason-err" message={editFieldErrorsState[0]['exemptionReason']} />
                  </div>
                </div>

                {
                  (editGeofenceOverrideState[0] === 'custom') && (
                    <GeofenceMapEditor
                      fieldErrors={editFieldErrorsState[0]}
                      geocoderEnabled={mapGeocoderEnabledState[0]}
                      geofenceMode={editGeofenceModeState[0]}
                      geofencePolygon={editGeofencePolygonState[0]}
                      latitude={editGeofenceLatState[0]}
                      longitude={editGeofenceLonState[0]}
                      onGeofenceModeChange={(nextMode) => {
                        editGeofenceModeState[1](nextMode);

                        editModalErrorState[1](undefined);

                        return;
                      }}
                      onGeofencePolygonChange={(nextPoints) => {
                        editGeofencePolygonState[1](nextPoints);

                        editModalErrorState[1](undefined);

                        return;
                      }}
                      onLatitudeChange={(nextValue) => {
                        editGeofenceLatState[1](nextValue);

                        editFieldErrorsState[1]((prev) => clearFieldError(prev, 'latitude'));

                        return;
                      }}
                      onLongitudeChange={(nextValue) => {
                        editGeofenceLonState[1](nextValue);

                        editFieldErrorsState[1]((prev) => clearFieldError(prev, 'longitude'));

                        return;
                      }}
                      onRadiusChange={(nextValue) => {
                        editGeofenceRadiusState[1](nextValue);

                        editFieldErrorsState[1]((prev) => clearFieldError(prev, 'radiusM'));

                        return;
                      }}
                      radiusM={editGeofenceRadiusState[0]}
                      tilesEnabled={mapTilesEnabledState[0]}
                    />
                  )
                }

                <div className="checkbox-stack">
                  {(editingState[0]['hasPin'] === true) ? (
                    <label className="checkbox-label">
                      <input
                        checked={editClearPinState[0]}
                        onChange={(event) => {
                          editClearPinState[1](event['target']['checked']);

                          if (event['target']['checked'] === true) {
                            editPinState[1]('');
                          }

                          return;
                        }}
                        type="checkbox"
                      />
                      <span>Clear check-in PIN</span>
                    </label>
                  ) : null}

                  <label className="checkbox-label">
                    <input
                      checked={editOvertimeState[0]}
                      onChange={(event) => {
                        editOvertimeState[1](event['target']['checked']);

                        return;
                      }}
                      type="checkbox"
                    />
                    <span>Overtime eligible</span>
                  </label>
                  <small className="list-card-meta">
                    Keep on unless the person is confirmed overtime-exempt. Only an administrator can turn this off, and every change is logged in History.
                  </small>

                  <label className="checkbox-label">
                    <input
                      checked={editPhotoExemptState[0]}
                      onChange={(event) => {
                        editPhotoExemptState[1](event['target']['checked']);

                        return;
                      }}
                      type="checkbox"
                    />
                    <span>Photo exempt (choose a reason above; never record medical or religious details)</span>
                  </label>

                  <label className="checkbox-label">
                    <input
                      checked={editLocationExemptState[0]}
                      onChange={(event) => {
                        editLocationExemptState[1](event['target']['checked']);

                        return;
                      }}
                      type="checkbox"
                    />
                    <span>Location exempt</span>
                  </label>
                </div>

                <div className="dialog-actions">
                  <Button disabled={editBusyState[0]} onClick={closeEditModal}>Cancel</Button>
                  <Button disabled={editBusyState[0]} type="submit" variant="primary">
                    {(editBusyState[0] === true) ? 'Saving…' : 'Save changes'}
                  </Button>
                </div>
              </form>
            </section>
          </div>
        )
      }

      <ConfirmDialog
        busy={archiveBusyState[0]}
        busyLabel="Archiving…"
        confirmLabel="Archive person"
        error=""
        message="This signs out their active sessions and clears their check-in PIN right away. You can restore them later."
        onCancel={() => {
          archivingPersonState[1](undefined);

          return;
        }}
        onConfirm={() => {
          const target: Web_Views_PeopleView_EditingPerson = archivingPersonState[0];

          if (target === undefined) {
            return;
          }

          archiveBusyState[1](true);

          handleArchiveToggle(target['id'], 'archived')
            .finally(() => {
              archiveBusyState[1](false);

              archivingPersonState[1](undefined);

              return;
            })
            .catch(() => undefined);

          return;
        }}
        open={archivingPersonState[0] !== undefined}
        title={(archivingPersonState[0] === undefined) ? 'Archive person?' : `Archive ${archivingPersonState[0]['displayName']}?`}
      />

      {
        (exportingEvidencePersonState[0] !== undefined) && (
          <section className="status-card">
            <h3 className="status-card-title">
              {`Export photos and locations for ${exportingEvidencePersonState[0]['displayName']}`}
            </h3>
            <p className="status-card-body">
              Downloads a ZIP archive of this person&apos;s punch photos and location readings for an access request. A reason is required and logged in History.
            </p>
            <div className="form-stack">
              <FieldLabel>
                <span>Reason for export</span>
                <input
                  aria-invalid={exportEvidenceErrorState[0] !== ''}
                  id="export-evidence-reason"
                  onChange={(event) => {
                    exportEvidenceReasonState[1](event.target.value);

                    exportEvidenceErrorState[1]('');

                    return;
                  }}
                  placeholder="For example: Employee privacy access request"
                  type="text"
                  value={exportEvidenceReasonState[0]}
                />
                <FieldError id="export-evidence-reason-err" message={(exportEvidenceErrorState[0] === '') ? undefined : exportEvidenceErrorState[0]} />
              </FieldLabel>
              <div className="button-row">
                <button
                  className="button button-primary"
                  disabled={exportEvidenceBusyState[0]}
                  onClick={() => {
                    const target: Web_Views_PeopleView_EditingPerson = exportingEvidencePersonState[0];

                    if (target === undefined) {
                      return;
                    }

                    if (exportEvidenceReasonState[0].trim() === '') {
                      exportEvidenceErrorState[1]('Enter a reason for exporting photos and locations.');

                      return;
                    }

                    exportEvidenceBusyState[1](true);

                    apiDownloadFile(
                      `/api/v1/people/${String(target['id'])}/export-evidence`,
                      { reason: exportEvidenceReasonState[0].trim() },
                      `evidence-person-${String(target['id'])}.zip`,
                    )
                      .then((res) => {
                        exportEvidenceBusyState[1](false);

                        if (res['ok'] === false) {
                          exportEvidenceErrorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Could not export photos and locations.');

                          return;
                        }

                        exportingEvidencePersonState[1](undefined);

                        showToast('Photos and locations archive downloaded.', true);

                        return;
                      })
                      .catch(() => {
                        exportEvidenceBusyState[1](false);

                        return;
                      });

                    return;
                  }}
                  type="button"
                >
                  {(exportEvidenceBusyState[0] === true) ? 'Exporting…' : 'Download ZIP archive'}
                </button>
                <button
                  className="button button-secondary"
                  onClick={() => {
                    exportingEvidencePersonState[1](undefined);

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
        busy={deleteEvidenceBusyState[0]}
        busyLabel="Deleting…"
        confirmLabel="Delete photos & locations"
        error=""
        message="This permanently removes all punch photos, exact locations, and network addresses for this person while leaving hours and change history untouched. Blocked if a legal hold covers this person."
        onCancel={() => {
          deletingEvidencePersonState[1](undefined);

          return;
        }}
        onConfirm={() => {
          const target: Web_Views_PeopleView_EditingPerson = deletingEvidencePersonState[0];

          if (target === undefined) {
            return;
          }

          deleteEvidenceBusyState[1](true);

          bannerErrorState[1](undefined);

          bannerSuccessState[1](undefined);

          apiRequest<Web_Views_PeopleView_DeleteEvidenceResponse>(`/api/v1/people/${String(target['id'])}/delete-evidence`, {
            body: {},
            method: 'POST',
          })
            .then((res) => {
              deleteEvidenceBusyState[1](false);

              deletingEvidencePersonState[1](undefined);

              if (res['ok'] === false) {
                bannerErrorState[1]((res['error'] !== undefined) ? res['error']['message'] : 'Could not delete photos and locations.');

                return;
              }

              const msg: Web_Views_PeopleView_String = (res['data'] !== undefined) ? res['data']['replyMessage'] : 'Photos and locations deleted.';

              bannerSuccessState[1](msg);

              showToast('Photos and locations deleted.', true);

              return;
            })
            .catch(() => {
              deleteEvidenceBusyState[1](false);

              deletingEvidencePersonState[1](undefined);

              return;
            });

          return;
        }}
        open={deletingEvidencePersonState[0] !== undefined}
        title={(deletingEvidencePersonState[0] === undefined) ? 'Delete photos and locations?' : `Delete photos and locations for ${deletingEvidencePersonState[0]['displayName']}?`}
      />
    </div>
  );
}

/**
 * People View - Format Person Meta.
 *
 * Formats a person's role label, optional payroll ID, and archived status into
 * a single readable metadata line for the People list.
 *
 * @param {Web_Views_PeopleView_FormatPersonMeta_Person} person - Person.
 *
 * @returns {Web_Views_PeopleView_FormatPersonMeta_Returns}
 *
 * @since 1.0.0
 */
function formatPersonMeta(person: Web_Views_PeopleView_FormatPersonMeta_Person): Web_Views_PeopleView_FormatPersonMeta_Returns {
  const parts: Web_Views_PeopleView_FormatPersonMeta_Parts = [];

  if (person['checkinName'].toLowerCase() !== person['displayName'].toLowerCase()) {
    parts.push(`Check-in: ${person['checkinName']}`);
  }

  if (person['payrollId'] !== null) {
    parts.push(`Payroll ID: ${person['payrollId']}`);
  }

  if (person['status'] === 'archived') {
    parts.push('Archived');
  }

  if (parts.length === 0) {
    return 'Check-in staff';
  }

  return parts.join(' · ');
}
