import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_AddressChangeBanner,
  Shared_FakeClock,
  Shared_OfficeNetwork,
  Shared_OfficeOverview,
  Shared_OfficeRecord,
  Shared_QrPosterInfo,
  Shared_SaveCurrentNetworkResult,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Office - Office Store.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Office_OfficeStore_Directory = string;

export type Tests_Lib_Office_OfficeStore_Clock = Shared_FakeClock;

export type Tests_Lib_Office_OfficeStore_Records = Database;

export type Tests_Lib_Office_OfficeStore_Evidence = Database;

export type Tests_Lib_Office_OfficeStore_Admin = Shared_UserSummary;

export type Tests_Lib_Office_OfficeStore_UpdatedOffice = Shared_OfficeRecord;

export type Tests_Lib_Office_OfficeStore_Network = Shared_OfficeNetwork;

export type Tests_Lib_Office_OfficeStore_SavedCurrent = Shared_SaveCurrentNetworkResult;

export type Tests_Lib_Office_OfficeStore_Overview = Shared_OfficeOverview;

export type Tests_Lib_Office_OfficeStore_Banner = Shared_AddressChangeBanner | null;

export type Tests_Lib_Office_OfficeStore_Poster = Shared_QrPosterInfo;

export type Tests_Lib_Office_OfficeStore_NumericPoster = Shared_QrPosterInfo;

export type Tests_Lib_Office_OfficeStore_RunResult = {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
};
