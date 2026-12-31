import type { Express } from 'express';
import type {
  ZodSafeParseResult,
  ZodType,
} from 'zod';

import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_AuthenticatedStaff,
  Shared_Clock,
  Shared_ExemptionReason,
  Shared_GeoPoint,
  Shared_OfficeGeofenceMode,
  Shared_PeopleWithDevices,
  Shared_PersonGeofenceOverride,
  Shared_PersonStatus,
  Shared_PersonSummary,
  Shared_RequestContext,
  Shared_ServerSettings,
} from '../shared.d.ts';

/**
 * Routes - People - Create Person Input.
 *
 * @since 1.0.0
 */
export type Routes_People_CreatePersonInput_DisplayName = string | undefined;

export type Routes_People_CreatePersonInput_FirstName = string;

export type Routes_People_CreatePersonInput_LastName = string;

export type Routes_People_CreatePersonInput_OvertimeEligible = boolean | undefined;

export type Routes_People_CreatePersonInput_PayrollId = string | null | undefined;

export type Routes_People_CreatePersonInput_Pin = string | null | undefined;

export type Routes_People_CreatePersonInput_CheckinName = string;

export type Routes_People_GeofenceInput = {
  geofenceLatitude?: number | null | undefined;
  geofenceLongitude?: number | null | undefined;
  geofenceMode?: Shared_OfficeGeofenceMode | undefined;
  geofenceOverride?: Shared_PersonGeofenceOverride | undefined;
  geofencePolygon?: Shared_GeoPoint[] | null | undefined;
  geofenceRadiusM?: number | undefined;
};

export type Routes_People_CreatePersonInput = Routes_People_GeofenceInput & {
  checkinName: Routes_People_CreatePersonInput_CheckinName;
  displayName?: Routes_People_CreatePersonInput_DisplayName;
  firstName: Routes_People_CreatePersonInput_FirstName;
  lastName: Routes_People_CreatePersonInput_LastName;
  overtimeEligible?: Routes_People_CreatePersonInput_OvertimeEligible;
  payrollId?: Routes_People_CreatePersonInput_PayrollId;
  pin?: Routes_People_CreatePersonInput_Pin;
};

export type Routes_People_CreatePersonSchema = ZodType<Routes_People_CreatePersonInput>;

/**
 * Routes - People - Update Person Input.
 *
 * @since 1.0.0
 */
export type Routes_People_UpdatePersonInput_CheckinName = string | undefined;

export type Routes_People_UpdatePersonInput_ClearPin = boolean | undefined;

export type Routes_People_UpdatePersonInput_DisplayName = string | undefined;

export type Routes_People_UpdatePersonInput_ExemptionReason = Shared_ExemptionReason | undefined;

export type Routes_People_UpdatePersonInput_FirstName = string | undefined;

export type Routes_People_UpdatePersonInput_LastName = string | undefined;

export type Routes_People_UpdatePersonInput_LocationExempt = boolean | undefined;

export type Routes_People_UpdatePersonInput_OvertimeEligible = boolean | undefined;

export type Routes_People_UpdatePersonInput_PayrollId = string | null | undefined;

export type Routes_People_UpdatePersonInput_PhotoExempt = boolean | undefined;

export type Routes_People_UpdatePersonInput_Pin = string | null | undefined;

export type Routes_People_UpdatePersonInput_Status = Shared_PersonStatus | undefined;

export type Routes_People_UpdatePersonInput = Routes_People_GeofenceInput & {
  checkinName?: Routes_People_UpdatePersonInput_CheckinName;
  clearPin?: Routes_People_UpdatePersonInput_ClearPin;
  displayName?: Routes_People_UpdatePersonInput_DisplayName;
  exemptionReason?: Routes_People_UpdatePersonInput_ExemptionReason;
  firstName?: Routes_People_UpdatePersonInput_FirstName;
  lastName?: Routes_People_UpdatePersonInput_LastName;
  locationExempt?: Routes_People_UpdatePersonInput_LocationExempt;
  overtimeEligible?: Routes_People_UpdatePersonInput_OvertimeEligible;
  payrollId?: Routes_People_UpdatePersonInput_PayrollId;
  photoExempt?: Routes_People_UpdatePersonInput_PhotoExempt;
  pin?: Routes_People_UpdatePersonInput_Pin;
  status?: Routes_People_UpdatePersonInput_Status;
};

export type Routes_People_UpdatePersonSchema = ZodType<Routes_People_UpdatePersonInput>;

/**
 * Routes - People - Register People Routes.
 *
 * @since 1.0.0
 */
export type Routes_People_RegisterPeopleRoutes_App = Express;

export type Routes_People_RegisterPeopleRoutes_Options_Clock = Shared_Clock;

export type Routes_People_RegisterPeopleRoutes_Options_Config = Shared_ServerSettings;

export type Routes_People_RegisterPeopleRoutes_Options_Records = Database | undefined;

export type Routes_People_RegisterPeopleRoutes_Options = {
  clock: Routes_People_RegisterPeopleRoutes_Options_Clock;
  config: Routes_People_RegisterPeopleRoutes_Options_Config;
  records: Routes_People_RegisterPeopleRoutes_Options_Records;
};

export type Routes_People_RegisterPeopleRoutes_Returns = void;

export type Routes_People_RegisterPeopleRoutes_Records = Database | undefined;

export type Routes_People_RegisterPeopleRoutes_Context = Shared_RequestContext;

export type Routes_People_RegisterPeopleRoutes_Staff = Shared_AuthenticatedStaff | undefined;

export type Routes_People_RegisterPeopleRoutes_CreateParsed = ZodSafeParseResult<Routes_People_CreatePersonInput>;

export type Routes_People_RegisterPeopleRoutes_UpdateParsed = ZodSafeParseResult<Routes_People_UpdatePersonInput>;

export type Routes_People_RegisterPeopleRoutes_People = Shared_PeopleWithDevices;

export type Routes_People_RegisterPeopleRoutes_Person = Shared_PersonSummary;

export type Routes_People_RegisterPeopleRoutes_TargetPerson = Shared_PersonSummary | undefined;

export type Routes_People_RegisterPeopleRoutes_PersonId = number | undefined;

export type Routes_People_RegisterPeopleRoutes_Message = string;

export type Routes_People_RegisterPeopleRoutes_ActorLabel = string;

export type Routes_People_RegisterPeopleRoutes_ActorContext = {
  actorId: number;
  actorLabel: string;
  clock: Shared_Clock;
};

export type Routes_People_RegisterPeopleRoutes_PinValue = string | undefined;
