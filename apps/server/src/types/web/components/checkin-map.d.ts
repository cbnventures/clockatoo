import type { Web_Views_CheckinView_VerifiedPayload } from '../views/checkin-view.d.ts';

export type Web_Components_CheckinMap_OfficeGeofence = Web_Views_CheckinView_VerifiedPayload['officeGeofence'];

export type Web_Components_CheckinMap_LocationSummary = {
  distanceM: number;
  result: Web_Components_CheckinMap_Result;
};

export type Web_Components_CheckinMap_Point = {
  latitude: number;
  longitude: number;
};

type Web_Components_CheckinMap_Tile = {
  x: number;
  y: number;
  url: string;
};

export type Web_Components_CheckinMap_Props = {
  office: Web_Components_CheckinMap_OfficeGeofence;
  reading: Web_Components_CheckinMap_Reading;
  summary: Web_Components_CheckinMap_Summary;
  token: string;
};

export type Web_Components_CheckinMap_Number = number;

export type Web_Components_CheckinMap_Result = 'outside' | 'inside' | 'unclear';

export type Web_Components_CheckinMap_String = string;

export type Web_Components_CheckinMap_Summary = Web_Components_CheckinMap_LocationSummary | undefined;

export type Web_Components_CheckinMap_AccuracyM = number | undefined;

export type Web_Components_CheckinMap_Polygon = import('../../lib/geofence.js').Lib_Geofence_DistanceResult;

export type Web_Components_CheckinMap_Result2 = Web_Components_CheckinMap_Result;

export type Web_Components_CheckinMap_Bool = boolean;

export type Web_Components_CheckinMap_LoadedState = [{
  tiles: Web_Components_CheckinMap_Tile[];
  mapKey: string;
} | undefined, React.Dispatch<React.SetStateAction<{
  tiles: Web_Components_CheckinMap_Tile[];
  mapKey: string;
} | undefined>>];

export type Web_Components_CheckinMap_Tiles = Web_Components_CheckinMap_Tile[];

export type Web_Components_CheckinMap_Loaded = {
  tiles: Web_Components_CheckinMap_Tile[];
  mapKey: string;
} | undefined;

export type Web_Components_CheckinMap_SetLoaded = React.Dispatch<React.SetStateAction<{
  tiles: Web_Components_CheckinMap_Tile[];
  mapKey: string;
} | undefined>>;

export type Web_Components_CheckinMap_Latitude = number | null;

export type Web_Components_CheckinMap_Zoom = 15;

export type Web_Components_CheckinMap_Center = {
  x: number;
  y: number;
};

export type Web_Components_CheckinMap_Controller = AbortController;

export type Web_Components_CheckinMap_Urls = string[];

export type Web_Components_CheckinMap_Returns = import('react').JSX.Element;

export type Web_Components_CheckinMap_Columns = number[];

export type Web_Components_CheckinMap_Clear = () => void;

export type Web_Components_CheckinMap_Response = Response;

export type Web_Components_CheckinMap_Blob = Blob;

export type Web_Components_CheckinMap_Office = {
  geofenceMode: 'circle' | 'polygon';
  geofencePolygon: {
    latitude: number;
    longitude: number;
  }[] | null;
  latitude: number | null;
  longitude: number | null;
  mapTilesEnabled: boolean;
  officeName: string;
  radiusM: number;
};

export type Web_Components_CheckinMap_Reading = import('../views/checkin-view.js').Web_Views_CheckinView_LocationReading;

export type Web_Components_CheckinMap_BrokenMapKeyState = [string | undefined, React.Dispatch<React.SetStateAction<string | undefined>>];

export type Web_Components_CheckinMap_BrokenMapKey = string | undefined;

export type Web_Components_CheckinMap_SetBrokenMapKey = React.Dispatch<React.SetStateAction<string | undefined>>;

export type Web_Components_CheckinMap_Vertices = {
  latitude: number;
  longitude: number;
}[];

export type Web_Components_CheckinMap_Offset = (point: Web_Components_CheckinMap_Point) => {
  x: number;
  y: number;
};

export type Web_Components_CheckinMap_Area = {
  x: number;
  y: number;
}[];
