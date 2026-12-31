export type Adapters_MapTiles_String = string;

export type Adapters_MapTiles_Number = number;

export type Adapters_MapTiles_CacheEntry = {
  buffer: Buffer;
  contentType: string;
  expiresAtMs: number;
};

export type Adapters_MapTiles_Cache = Map<string, Adapters_MapTiles_CacheEntry>;

export type Adapters_MapTiles_FetchResult = {
  buffer?: Buffer;
  contentType?: string;
  error?: string;
  ok: boolean;
  status: number;
};

export type Adapters_MapTiles_FetchPromise = Promise<Adapters_MapTiles_FetchResult>;

export type Adapters_MapTiles_AllowedTypes = string[];

export type Adapters_MapTiles_Response = Response;

export type Adapters_MapTiles_ArrayBuffer = ArrayBuffer;

export type Adapters_MapTiles_Buffer = Buffer;

export type Adapters_MapTiles_Controller = AbortController;

export type Adapters_MapTiles_Timer = ReturnType<typeof setTimeout>;

export type Adapters_MapTiles_MaybeString = string | undefined;

export type Adapters_MapTiles_MaybeEntry = Adapters_MapTiles_CacheEntry | undefined;
