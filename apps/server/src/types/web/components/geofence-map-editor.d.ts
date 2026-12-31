import type {
  Dispatch,
  JSX,
  PointerEvent,
  RefObject,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_FieldErrorMap,
} from '../shared.d.ts';

export type Web_Components_GeofenceMapEditor_Point = {
  latitude: number;
  longitude: number;
};

export type Web_Components_GeofenceMapEditor_Points = Web_Components_GeofenceMapEditor_Point[];

export type Web_Components_GeofenceMapEditor_Mode = 'circle' | 'polygon';

export type Web_Components_GeofenceMapEditor_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Components_GeofenceMapEditor_FieldMessage = string | undefined;

export type Web_Components_GeofenceMapEditor_FrameSize = {
  height: number;
  width: number;
};

export type Web_Components_GeofenceMapEditor_FrameSizeState = [
  Web_Components_GeofenceMapEditor_FrameSize,
  Dispatch<SetStateAction<Web_Components_GeofenceMapEditor_FrameSize>>,
];

export type Web_Components_GeofenceMapEditor_MaybeDiv = HTMLDivElement | null;

export type Web_Components_GeofenceMapEditor_Rect = DOMRect;

export type Web_Components_GeofenceMapEditor_VoidSync = () => void;

export type Web_Components_GeofenceMapEditor_MaybeScreenPoint = Web_Components_GeofenceMapEditor_ScreenPoint | null;

export type Web_Components_GeofenceMapEditor_ToScreenFn = (lat: number, lon: number) => Web_Components_GeofenceMapEditor_ScreenPoint;

export type Web_Components_GeofenceMapEditor_FromScreenFn = (sx: number, sy: number) => Web_Components_GeofenceMapEditor_Point;

export type Web_Components_GeofenceMapEditor_GeocodeItem = {
  displayName: string;
  latitude: number;
  longitude: number;
};

export type Web_Components_GeofenceMapEditor_GeocodeResponse = {
  results: Web_Components_GeofenceMapEditor_GeocodeItem[];
};

export type Web_Components_GeofenceMapEditor_GeocodeResult = Web_Shared_ApiResult<Web_Components_GeofenceMapEditor_GeocodeResponse>;

export type Web_Components_GeofenceMapEditor_Props = {
  disabled?: boolean;
  fieldErrors?: Web_Shared_FieldErrorMap;
  geocoderEnabled: boolean;
  geofenceMode: Web_Components_GeofenceMapEditor_Mode;
  geofencePolygon: Web_Components_GeofenceMapEditor_Point[];
  latitude: string;
  longitude: string;
  onGeofenceModeChange: (mode: Web_Components_GeofenceMapEditor_Mode) => void;
  onGeofencePolygonChange: (points: Web_Components_GeofenceMapEditor_Point[]) => void;
  onLatitudeChange: (value: string) => void;
  onLongitudeChange: (value: string) => void;
  onRadiusChange: (value: string) => void;
  radiusM: string;
  tilesEnabled: boolean;
};

export type Web_Components_GeofenceMapEditor_Returns = JSX.Element;

export type Web_Components_GeofenceMapEditor_Number = number;

export type Web_Components_GeofenceMapEditor_String = string;

export type Web_Components_GeofenceMapEditor_MaybeString = string | null;

export type Web_Components_GeofenceMapEditor_Bool = boolean;

export type Web_Components_GeofenceMapEditor_ViewCenter = {
  latitude: number;
  longitude: number;
  zoom: number;
};

export type Web_Components_GeofenceMapEditor_ViewCenterState = [
  Web_Components_GeofenceMapEditor_ViewCenter,
  Dispatch<SetStateAction<Web_Components_GeofenceMapEditor_ViewCenter>>,
];

export type Web_Components_GeofenceMapEditor_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Components_GeofenceMapEditor_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Components_GeofenceMapEditor_ResultsState = [
  Web_Components_GeofenceMapEditor_GeocodeItem[],
  Dispatch<SetStateAction<Web_Components_GeofenceMapEditor_GeocodeItem[]>>,
];

export type Web_Components_GeofenceMapEditor_DragMode = {
  kind: 'pan';
  originLat: number;
  originLon: number;
  startX: number;
  startY: number;
} | {
  kind: 'pin';
} | {
  kind: 'radius';
} | {
  index: number;
  kind: 'vertex';
} | null;

export type Web_Components_GeofenceMapEditor_Drag = (event: PointerEvent<HTMLDivElement>, activeDrag: NonNullable<Web_Components_GeofenceMapEditor_DragMode>) => void;

export type Web_Components_GeofenceMapEditor_PlacePoint = (point: Web_Components_GeofenceMapEditor_Point) => void;

export type Web_Components_GeofenceMapEditor_PlacePointRef = RefObject<Web_Components_GeofenceMapEditor_PlacePoint | null>;

export type Web_Components_GeofenceMapEditor_ResizeObserver = ResizeObserver;

export type Web_Components_GeofenceMapEditor_TouchPreview = {
  drag: NonNullable<Web_Components_GeofenceMapEditor_HandleMode>;
  point: Web_Components_GeofenceMapEditor_ScreenPoint;
} | null;

export type Web_Components_GeofenceMapEditor_TouchPreviewState = [
  Web_Components_GeofenceMapEditor_TouchPreview,
  Dispatch<SetStateAction<Web_Components_GeofenceMapEditor_TouchPreview>>,
];

export type Web_Components_GeofenceMapEditor_ZoomAt = (anchor: Web_Components_GeofenceMapEditor_Point, x: number, y: number, zoom: number) => void;

export type Web_Components_GeofenceMapEditor_TouchState = {
  pointers: Map<number, Web_Components_GeofenceMapEditor_ScreenPoint>;
  pinch: Web_Components_GeofenceMapEditor_TouchPinch;
  single: Web_Components_GeofenceMapEditor_TouchSingle;
  tap: Web_Components_GeofenceMapEditor_Tap;
};

export type Web_Components_GeofenceMapEditor_TouchPinch = {
  anchor: Web_Components_GeofenceMapEditor_Point;
  distance: number;
  zoom: number;
} | null;

export type Web_Components_GeofenceMapEditor_TouchSingle = {
  drag: NonNullable<Web_Components_GeofenceMapEditor_DragMode>;
  moved: boolean;
  start: Web_Components_GeofenceMapEditor_ScreenPoint;
} | null;

export type Web_Components_GeofenceMapEditor_Tap = {
  commit: () => void;
  point: Web_Components_GeofenceMapEditor_ScreenPoint;
  timer: ReturnType<typeof window.setTimeout>;
} | null;

export type Web_Components_GeofenceMapEditor_DragRef = RefObject<Web_Components_GeofenceMapEditor_DragMode>;

export type Web_Components_GeofenceMapEditor_TouchRef = RefObject<Web_Components_GeofenceMapEditor_TouchState>;

export type Web_Components_GeofenceMapEditor_HandleMode = Exclude<Web_Components_GeofenceMapEditor_DragMode, {
  kind: 'pan';
}>;

export type Web_Components_GeofenceMapEditor_ResolveHandle = (target: EventTarget) => Web_Components_GeofenceMapEditor_HandleMode;

export type Web_Components_GeofenceMapEditor_FrameRef = RefObject<HTMLDivElement | null>;

export type Web_Components_GeofenceMapEditor_TileSpec = {
  key: string;
  left: number;
  top: number;
  url: string;
};

export type Web_Components_GeofenceMapEditor_TileSpecs = Web_Components_GeofenceMapEditor_TileSpec[];

export type Web_Components_GeofenceMapEditor_ScreenPoint = {
  x: number;
  y: number;
};

export type Web_Components_GeofenceMapEditor_ScreenPoints = Web_Components_GeofenceMapEditor_ScreenPoint[];

export type Web_Components_GeofenceMapEditor_PointerHandler = (event: PointerEvent<HTMLDivElement>) => void;

export type Web_Components_GeofenceMapEditor_VoidAsync = () => Promise<void>;

export type Web_Components_GeofenceMapEditor_Presets = number[];
