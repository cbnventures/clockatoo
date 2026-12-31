import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_DatabaseRow,
  Shared_FakeClock,
  Shared_GeoPoint,
  Shared_OfficeRecord,
  Shared_PersonSummary,
  Shared_PunchOutcome,
  Shared_UserSummary,
} from '../../shared.d.ts';

export type Tests_Lib_Geofence_Clock = Shared_FakeClock;

export type Tests_Lib_Geofence_Directory = string;

export type Tests_Lib_Geofence_Records = Database;

export type Tests_Lib_Geofence_Evidence = Database;

export type Tests_Lib_Geofence_Points = Shared_GeoPoint[];

export type Tests_Lib_Geofence_Point = Shared_GeoPoint;

export type Tests_Lib_Geofence_Number = number;

export type Tests_Lib_Geofence_Office = Shared_OfficeRecord;

export type Tests_Lib_Geofence_User = Shared_UserSummary;

export type Tests_Lib_Geofence_Person = Shared_PersonSummary;

export type Tests_Lib_Geofence_Outcome = Shared_PunchOutcome;

export type Tests_Lib_Geofence_Row = Shared_DatabaseRow | undefined;

export type Tests_Lib_Geofence_DistanceResult = {
  edgeDistanceM: number;
  inside: boolean;
};

export type Tests_Lib_Geofence_ValidationResult = {
  error?: string;
  valid: boolean;
  vertices?: Shared_GeoPoint[];
};
