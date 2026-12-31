export type Adapters_Geocoder_String = string;

export type Adapters_Geocoder_StringArray = string[];

export type Adapters_Geocoder_Number = number;

export type Adapters_Geocoder_Bool = boolean;

export type Adapters_Geocoder_Void = void;

export type Adapters_Geocoder_ResultItem = {
  displayName: string;
  latitude: number;
  longitude: number;
};

export type Adapters_Geocoder_Results = Adapters_Geocoder_ResultItem[];

export type Adapters_Geocoder_CacheEntry = {
  expiresAtMs: number;
  results: Adapters_Geocoder_Results;
};

export type Adapters_Geocoder_Cache = Map<string, Adapters_Geocoder_CacheEntry>;

export type Adapters_Geocoder_SearchResult = {
  error?: string;
  ok: boolean;
  results: Adapters_Geocoder_Results;
  status: number;
};

export type Adapters_Geocoder_SearchPromise = Promise<Adapters_Geocoder_SearchResult>;

export type Adapters_Geocoder_FetchOutcome = {
  error?: string;
  hasHouseMatch: boolean;
  ok: boolean;
  results: Adapters_Geocoder_Results;
  status: number;
};

export type Adapters_Geocoder_FetchPromise = Promise<Adapters_Geocoder_FetchOutcome>;

export type Adapters_Geocoder_Controller = AbortController;

export type Adapters_Geocoder_Timer = ReturnType<typeof setTimeout>;

export type Adapters_Geocoder_Response = Response;

export type Adapters_Geocoder_Url = URL;

export type Adapters_Geocoder_Unknown = unknown;

export type Adapters_Geocoder_RawRecord = Record<string, unknown>;

export type Adapters_Geocoder_MaybeEntry = Adapters_Geocoder_CacheEntry | undefined;

export type Adapters_Geocoder_MaybeString = string | undefined;

export type Adapters_Geocoder_Signal = AbortSignal;
