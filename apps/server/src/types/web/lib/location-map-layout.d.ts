import type {
  Web_Shared_GeofenceMode,
  Web_Shared_GeoPoint,
  Web_Shared_PunchLocationEvidence,
} from '../shared.d.ts';

/**
 * Location Map Layout.
 *
 * @since 1.0.0
 */
export type Web_Lib_LocationMapLayout_Bool = boolean;

export type Web_Lib_LocationMapLayout_Number = number;

export type Web_Lib_LocationMapLayout_String = string;

export type Web_Lib_LocationMapLayout_Location = Web_Shared_PunchLocationEvidence;

export type Web_Lib_LocationMapLayout_GeofenceMode = Web_Shared_GeofenceMode;

export type Web_Lib_LocationMapLayout_GeoPoint = Web_Shared_GeoPoint;

export type Web_Lib_LocationMapLayout_GeoPoints = Web_Shared_GeoPoint[];

export type Web_Lib_LocationMapLayout_ScreenPoint = {
  x: Web_Lib_LocationMapLayout_Number;
  y: Web_Lib_LocationMapLayout_Number;
};

export type Web_Lib_LocationMapLayout_ScreenPoints = Web_Lib_LocationMapLayout_ScreenPoint[];

export type Web_Lib_LocationMapLayout_TileSpec = {
  key: Web_Lib_LocationMapLayout_String;
  left: Web_Lib_LocationMapLayout_Number;
  top: Web_Lib_LocationMapLayout_Number;
  url: Web_Lib_LocationMapLayout_String;
};

export type Web_Lib_LocationMapLayout_TileSpecs = Web_Lib_LocationMapLayout_TileSpec[];

export type Web_Lib_LocationMapLayout_OfficeCircle = {
  radiusPx: Web_Lib_LocationMapLayout_Number;
  x: Web_Lib_LocationMapLayout_Number;
  y: Web_Lib_LocationMapLayout_Number;
};

export type Web_Lib_LocationMapLayout_MaybeOfficeCircle = Web_Lib_LocationMapLayout_OfficeCircle | null;

export type Web_Lib_LocationMapLayout_Void = void;

export type Web_Lib_LocationMapLayout_Layout = {
  accuracyRadiusPx: Web_Lib_LocationMapLayout_Number;
  displayTileSize: Web_Lib_LocationMapLayout_Number;
  geofenceMode: Web_Lib_LocationMapLayout_GeofenceMode;
  height: Web_Lib_LocationMapLayout_Number;
  office: Web_Lib_LocationMapLayout_OfficeCircle | null;
  polygon: Web_Lib_LocationMapLayout_ScreenPoints;
  punch: Web_Lib_LocationMapLayout_ScreenPoint;
  tiles: Web_Lib_LocationMapLayout_TileSpecs;
  tileZoom: Web_Lib_LocationMapLayout_Number;
  width: Web_Lib_LocationMapLayout_Number;
  zoom: Web_Lib_LocationMapLayout_Number;
};

export type Web_Lib_LocationMapLayout_Result = Web_Lib_LocationMapLayout_Layout | null;

export type Web_Lib_LocationMapLayout_ToScreenFn = (
  lat: Web_Lib_LocationMapLayout_Number,
  lon: Web_Lib_LocationMapLayout_Number,
) => Web_Lib_LocationMapLayout_ScreenPoint;
