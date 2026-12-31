import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_ExemptionReason,
  Shared_GeoPoint,
  Shared_OfficeGeofenceMode,
  Shared_PeopleWithDevices,
  Shared_PersonDevice,
  Shared_PersonDevices,
  Shared_PersonGeofenceOverride,
  Shared_PersonRole,
  Shared_PersonStatus,
  Shared_PersonSummary,
} from '../shared.d.ts';

/**
 * Lib - People - Create Person.
 *
 * @since 1.0.0
 */
export type Lib_People_CreatePerson_Database = Database;

export type Lib_People_CreatePerson_Input_CheckinName = string;

export type Lib_People_CreatePerson_Input_DisplayName = string | undefined;

export type Lib_People_CreatePerson_Input_FirstName = string;

export type Lib_People_CreatePerson_Input_LastName = string;

export type Lib_People_CreatePerson_Input_OvertimeEligible = boolean | undefined;

export type Lib_People_CreatePerson_Input_PayrollId = string | null | undefined;

export type Lib_People_CreatePerson_Input_Role = Shared_PersonRole;

export type Lib_People_CreatePerson_Input_SignInName = string | null | undefined;

export type Lib_People_CreatePerson_Input_UsesTimeClock = boolean | undefined;

import type { Lib_Geofence_Point, Lib_Geofence_ValidationResult } from './geofence.d.ts';

export type Lib_People_GeofenceInput = {
  geofenceLatitude?: number | null | undefined;
  geofenceLongitude?: number | null | undefined;
  geofenceMode?: Shared_OfficeGeofenceMode | undefined;
  geofenceOverride?: Shared_PersonGeofenceOverride | undefined;
  geofencePolygon?: Shared_GeoPoint[] | null | undefined;
  geofenceRadiusM?: number | undefined;
};

export type Lib_People_ResolvedGeofence = {
  geofenceLatitude: number | null;
  geofenceLongitude: number | null;
  geofenceMode: Shared_OfficeGeofenceMode;
  geofenceOverride: Shared_PersonGeofenceOverride;
  geofencePolygon: Shared_GeoPoint[] | null;
  geofencePolygonJson: string | null;
  geofenceRadiusM: number;
};

export type Lib_People_ResolveGeofence_Override = Shared_PersonGeofenceOverride;

export type Lib_People_ResolveGeofence_Mode = Shared_OfficeGeofenceMode;

export type Lib_People_ResolveGeofence_RadiusM = number;

export type Lib_People_ResolveGeofence_RawPolygon = Shared_GeoPoint[];

export type Lib_People_ResolveGeofence_Validated = Lib_Geofence_ValidationResult;

export type Lib_People_ResolveGeofence_Centroid = Lib_Geofence_Point;

export type Lib_People_ResolveGeofence_Coordinate = number | null;

export type Lib_People_UpdatePerson_GeofenceSummary = string;

export type Lib_People_CreatePerson_Input = Lib_People_GeofenceInput & {
  checkinName: Lib_People_CreatePerson_Input_CheckinName;
  displayName?: Lib_People_CreatePerson_Input_DisplayName;
  firstName: Lib_People_CreatePerson_Input_FirstName;
  lastName: Lib_People_CreatePerson_Input_LastName;
  overtimeEligible?: Lib_People_CreatePerson_Input_OvertimeEligible;
  payrollId?: Lib_People_CreatePerson_Input_PayrollId;
};

export type Lib_People_CreatePerson_Context = Shared_ActorContext;

export type Lib_People_CreatePerson_Returns = Shared_PersonSummary;

export type Lib_People_CreatePerson_Clock = Shared_Clock;

export type Lib_People_CreatePerson_FirstName = string;

export type Lib_People_CreatePerson_LastName = string;

export type Lib_People_CreatePerson_DisplayName = string;

export type Lib_People_CreatePerson_CheckinName = string;

export type Lib_People_CreatePerson_CheckinNameConflict = Shared_DatabaseRow | undefined;

export type Lib_People_CreatePerson_PayrollId = string | null;

export type Lib_People_CreatePerson_SignInName = string | null;

export type Lib_People_CreatePerson_OvertimeEligible = boolean;

export type Lib_People_CreatePerson_UsesTimeClock = boolean;

export type Lib_People_CreatePerson_Result = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};

export type Lib_People_CreatePerson_PersonId = number;

export type Lib_People_CreatePerson_OccurredAt = string;

export type Lib_People_CreatePerson_CorrelationId = string;

export type Lib_People_CreatePerson_Created = Shared_PersonSummary | undefined;

/**
 * Lib - People - Get Person By ID.
 *
 * @since 1.0.0
 */
export type Lib_People_GetPersonById_Database = Database;

export type Lib_People_GetPersonById_PersonId = number;

export type Lib_People_GetPersonById_Returns = Shared_PersonSummary | undefined;

export type Lib_People_GetPersonById_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - People - List People.
 *
 * @since 1.0.0
 */
export type Lib_People_ListPeople_Database = Database;

export type Lib_People_ListPeople_Returns = Shared_PeopleWithDevices;

export type Lib_People_ListPeople_PeopleRows = Shared_DatabaseRows;

export type Lib_People_ListPeople_DeviceRows = Shared_DatabaseRows;

export type Lib_People_ListPeople_DevicesByPerson = Map<number, Shared_PersonDevices>;

export type Lib_People_ListPeople_PersonId = number;

export type Lib_People_ListPeople_List = Shared_PersonDevices;

export type Lib_People_ListPeople_Device = Shared_PersonDevice;

export type Lib_People_ListPeople_Person = Shared_PersonSummary;

/**
 * Lib - People - Map Person Row.
 *
 * @since 1.0.0
 */
export type Lib_People_MapPersonRow_Row = Shared_DatabaseRow;

export type Lib_People_MapPersonRow_Returns = Shared_PersonSummary;

export type Lib_People_MapPersonRow_Role = Shared_PersonRole;

export type Lib_People_MapPersonRow_Status = Shared_PersonStatus;

export type Lib_People_MapPersonRow_GeofenceOverride = Shared_PersonGeofenceOverride;

export type Lib_People_MapPersonRow_GeofencePolygon = Shared_GeoPoint[] | null;

export type Lib_People_MapPersonRow_ParsedPolygon = unknown;

/**
 * Lib - People - Normalize Optional Text.
 *
 * @since 1.0.0
 */
export type Lib_People_NormalizeOptionalText_Value = string | null | undefined;

export type Lib_People_NormalizeOptionalText_Returns = string | null;

export type Lib_People_NormalizeOptionalText_Trimmed = string;

/**
 * Lib - People - Update Person.
 *
 * @since 1.0.0
 */
export type Lib_People_UpdatePerson_Database = Database;

export type Lib_People_UpdatePerson_PersonId = number;

export type Lib_People_UpdatePerson_Patch_CheckinName = string | undefined;

export type Lib_People_UpdatePerson_Patch_DisplayName = string | undefined;

export type Lib_People_UpdatePerson_Patch_ExemptionReason = Shared_ExemptionReason | undefined;

export type Lib_People_UpdatePerson_Patch_FirstName = string | undefined;

export type Lib_People_UpdatePerson_Patch_LastName = string | undefined;

export type Lib_People_UpdatePerson_Patch_LocationExempt = boolean | undefined;

export type Lib_People_UpdatePerson_Patch_OvertimeEligible = boolean | undefined;

export type Lib_People_UpdatePerson_Patch_PayrollId = string | null | undefined;

export type Lib_People_UpdatePerson_Patch_PhotoExempt = boolean | undefined;

export type Lib_People_UpdatePerson_Patch_Role = Shared_PersonRole | undefined;

export type Lib_People_UpdatePerson_Patch_SignInName = string | null | undefined;

export type Lib_People_UpdatePerson_Patch_Status = Shared_PersonStatus | undefined;

export type Lib_People_UpdatePerson_Patch_UsesTimeClock = boolean | undefined;

export type Lib_People_UpdatePerson_Patch = Lib_People_GeofenceInput & {
  checkinName?: Lib_People_UpdatePerson_Patch_CheckinName;
  displayName?: Lib_People_UpdatePerson_Patch_DisplayName;
  exemptionReason?: Lib_People_UpdatePerson_Patch_ExemptionReason;
  firstName?: Lib_People_UpdatePerson_Patch_FirstName;
  lastName?: Lib_People_UpdatePerson_Patch_LastName;
  locationExempt?: Lib_People_UpdatePerson_Patch_LocationExempt;
  overtimeEligible?: Lib_People_UpdatePerson_Patch_OvertimeEligible;
  payrollId?: Lib_People_UpdatePerson_Patch_PayrollId;
  photoExempt?: Lib_People_UpdatePerson_Patch_PhotoExempt;
  status?: Lib_People_UpdatePerson_Patch_Status;
};

export type Lib_People_UpdatePerson_Context = Shared_ActorContext;

export type Lib_People_UpdatePerson_Returns = Shared_PersonSummary;

export type Lib_People_UpdatePerson_Clock = Shared_Clock;

export type Lib_People_UpdatePerson_Current = Shared_PersonSummary | undefined;

export type Lib_People_UpdatePerson_NextFirstName = string;

export type Lib_People_UpdatePerson_NextLastName = string;

export type Lib_People_UpdatePerson_NextDisplayName = string;

export type Lib_People_UpdatePerson_NextCheckinName = string;

export type Lib_People_UpdatePerson_TrimmedCheckinName = string;

export type Lib_People_UpdatePerson_CheckinNameConflict = Shared_DatabaseRow | undefined;

export type Lib_People_UpdatePerson_NextPayrollId = string | null;

export type Lib_People_UpdatePerson_NextRole = Shared_PersonRole;

export type Lib_People_UpdatePerson_NextSignInName = string | null;

export type Lib_People_UpdatePerson_NextOvertimeEligible = boolean;

export type Lib_People_UpdatePerson_NextUsesTimeClock = boolean;

export type Lib_People_UpdatePerson_NextPhotoExempt = boolean;

export type Lib_People_UpdatePerson_NextLocationExempt = boolean;

export type Lib_People_UpdatePerson_NextStatus = Shared_PersonStatus;

export type Lib_People_UpdatePerson_ExemptionChanged = boolean;

export type Lib_People_UpdatePerson_OccurredAt = string;

export type Lib_People_UpdatePerson_CorrelationId = string;

export type Lib_People_UpdatePerson_Change_Field = string;

export type Lib_People_UpdatePerson_Change_NextValue = string;

export type Lib_People_UpdatePerson_Change_OldValue = string;

export type Lib_People_UpdatePerson_Change_ReasonCode = string | undefined;

export type Lib_People_UpdatePerson_Change = {
  field: Lib_People_UpdatePerson_Change_Field;
  nextValue: Lib_People_UpdatePerson_Change_NextValue;
  oldValue: Lib_People_UpdatePerson_Change_OldValue;
  reasonCode?: Lib_People_UpdatePerson_Change_ReasonCode;
};

export type Lib_People_UpdatePerson_Changes = Lib_People_UpdatePerson_Change[];

export type Lib_People_UpdatePerson_ActiveAdminRow = Shared_DatabaseRow | undefined;

export type Lib_People_UpdatePerson_Updated = Shared_PersonSummary | undefined;

/**
 * Lib - People - PIN Helpers.
 *
 * @since 1.0.0
 */
export type Lib_People_NormalizePin_Value = string;

export type Lib_People_NormalizePin_Trimmed = string;

export type Lib_People_NormalizePin_Returns = string | undefined;

export type Lib_People_ComputePinLookupHash_Pin = string;

export type Lib_People_AssertPinAvailable_Database = Database;

export type Lib_People_AssertPinAvailable_Pin = string;

export type Lib_People_AssertPinAvailable_ExcludePersonId = number | undefined;

export type Lib_People_AssertPinAvailable_Normalized = string | undefined;

export type Lib_People_AssertPinAvailable_Lookup = string;

export type Lib_People_AssertPinAvailable_Conflict = Shared_DatabaseRow | undefined;

export type Lib_People_AssertPinAvailable_Returns = string;

export type Lib_People_ComputePinLookupHash_Returns = string;

export type Lib_People_SetPersonPin_Database = Database;

export type Lib_People_SetPersonPin_PersonId = number;

export type Lib_People_SetPersonPin_Pin = string;

export type Lib_People_SetPersonPin_Context = Shared_ActorContext;

export type Lib_People_SetPersonPin_Returns = Promise<Shared_PersonSummary>;

export type Lib_People_SetPersonPin_Clock = Shared_Clock;

export type Lib_People_SetPersonPin_Normalized = string | undefined;

export type Lib_People_SetPersonPin_PinHash = string;

export type Lib_People_SetPersonPin_PinLookup = string;

export type Lib_People_SetPersonPin_Current = Shared_PersonSummary | undefined;

export type Lib_People_SetPersonPin_Conflict = Shared_DatabaseRow | undefined;

export type Lib_People_SetPersonPin_OccurredAt = string;

export type Lib_People_SetPersonPin_Updated = Shared_PersonSummary | undefined;

export type Lib_People_ClearPersonPin_Database = Database;

export type Lib_People_ClearPersonPin_PersonId = number;

export type Lib_People_ClearPersonPin_Context = Shared_ActorContext;

export type Lib_People_ClearPersonPin_Returns = Shared_PersonSummary;

export type Lib_People_ClearPersonPin_Clock = Shared_Clock;

export type Lib_People_ClearPersonPin_Current = Shared_PersonSummary | undefined;

export type Lib_People_ClearPersonPin_OccurredAt = string;

export type Lib_People_ClearPersonPin_Updated = Shared_PersonSummary | undefined;
