export type Lib_Geofence_Point = {
  latitude: number;
  longitude: number;
};

export type Lib_Geofence_MaybePoint = Lib_Geofence_Point | undefined;

export type Lib_Geofence_Points = Lib_Geofence_Point[];

export type Lib_Geofence_Number = number;

export type Lib_Geofence_Bool = boolean;

export type Lib_Geofence_String = string;

export type Lib_Geofence_ValidationResult = {
  error?: string;
  valid: boolean;
  vertices?: Lib_Geofence_Points;
};

export type Lib_Geofence_DistanceResult = {
  edgeDistanceM: number;
  inside: boolean;
};

export type Lib_Geofence_PlanarPoint = {
  x: number;
  y: number;
};

export type Lib_Geofence_PlanarPoints = Lib_Geofence_PlanarPoint[];
