import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_Clock,
  Shared_DatabaseRow,
} from '../shared.d.ts';

export type Lib_Branding_MimeType = 'image/jpeg' | 'image/png' | 'image/webp';

export type Lib_Branding_Extension = 'jpg' | 'png' | 'webp';

export type Lib_Branding_Buffer = Buffer;

export type Lib_Branding_Number = number;

export type Lib_Branding_String = string;

export type Lib_Branding_NullableString = string | null;

export type Lib_Branding_Bool = boolean;

export type Lib_Branding_Database = Database;

export type Lib_Branding_Context = Shared_ActorContext;

export type Lib_Branding_Clock = Shared_Clock;

export type Lib_Branding_Row = Shared_DatabaseRow | undefined;

export type Lib_Branding_Dimensions = {
  height: number;
  width: number;
} | null;

export type Lib_Branding_ValidationResult = {
  error?: string;
  extension?: Lib_Branding_Extension;
  height?: number;
  mimeType?: Lib_Branding_MimeType;
  valid: boolean;
  width?: number;
};

export type Lib_Branding_Metadata = {
  mimeType: Lib_Branding_MimeType;
  version: string;
} | null;

export type Lib_Branding_SavedLogo = {
  mimeType: Lib_Branding_MimeType;
  url: string;
  version: string;
};

export type Lib_Branding_FilePayload = {
  buffer: Buffer;
  mimeType: Lib_Branding_MimeType;
  version: string;
} | null;

export type Lib_Branding_Extensions = Lib_Branding_Extension[];

export type Lib_Branding_MaybeExtension = Lib_Branding_Extension | undefined;

export type Lib_Branding_MaybeMimeType = Lib_Branding_MimeType | undefined;

export type Lib_Branding_Void = void;
