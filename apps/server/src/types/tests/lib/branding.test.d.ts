import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_Clock,
  Shared_UserSummary,
} from '../../shared.d.ts';

export type Tests_Lib_Branding_Clock = Shared_Clock;

export type Tests_Lib_Branding_Directory = string;

export type Tests_Lib_Branding_Records = Database;

export type Tests_Lib_Branding_User = Shared_UserSummary;

export type Tests_Lib_Branding_Buffer = Buffer;

export type Tests_Lib_Branding_Number = number;

export type Tests_Lib_Branding_String = string;

export type Tests_Lib_Branding_StringArray = string[];

export type Tests_Lib_Branding_ValidationResult = {
  error?: string;
  extension?: 'jpg' | 'png' | 'webp';
  height?: number;
  mimeType?: 'image/jpeg' | 'image/png' | 'image/webp';
  valid: boolean;
  width?: number;
};

export type Tests_Lib_Branding_SavedLogo = {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  url: string;
  version: string;
};

export type Tests_Lib_Branding_ChainResult = {
  checkedCount: number;
  valid: boolean;
};
