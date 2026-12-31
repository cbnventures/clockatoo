/**
 * Lib - Logo Accent - Palette.
 *
 * @since 1.0.0
 */
export type Lib_LogoAccent_HexColor = string;

export type Lib_LogoAccent_Palette = {
  accent: Lib_LogoAccent_HexColor;
  accentBorder: Lib_LogoAccent_HexColor;
  accentSoft: Lib_LogoAccent_HexColor;
  accentStrong: Lib_LogoAccent_HexColor;
  tableHeaderBorder: Lib_LogoAccent_HexColor;
  tableHeaderFill: Lib_LogoAccent_HexColor;
};

export type Lib_LogoAccent_BufferMaybe = Buffer | null | undefined;

export type Lib_LogoAccent_Rgb = {
  b: number;
  g: number;
  r: number;
};

export type Lib_LogoAccent_Hsl = {
  h: number;
  l: number;
  s: number;
};

export type Lib_LogoAccent_RgbaImage = {
  data: Uint8Array;
  height: number;
  width: number;
};

export type Lib_LogoAccent_RgbaImageMaybe = Lib_LogoAccent_RgbaImage | null;

export type Lib_LogoAccent_RgbMaybe = Lib_LogoAccent_Rgb | null;

export type Lib_LogoAccent_Bucket = {
  b: number;
  count: number;
  g: number;
  r: number;
  weight: number;
};

export type Lib_LogoAccent_Buckets = Lib_LogoAccent_Bucket[];

export type Lib_LogoAccent_BucketMaybe = Lib_LogoAccent_Bucket | undefined;

export type Lib_LogoAccent_Bool = boolean;

export type Lib_LogoAccent_Number = number;

export type Lib_LogoAccent_Buffer = Buffer;

export type Lib_LogoAccent_Buffers = Buffer[];

export type Lib_LogoAccent_BufferNullable = Buffer | null;

export type Lib_LogoAccent_Bytes = Uint8Array;

export type Lib_LogoAccent_String = string;
