import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_NoticeAcknowledgment,
  Shared_NoticePreview,
  Shared_NoticeVersion,
  Shared_PersonSummary,
  Shared_UserSummary,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Notice - Staff Notice.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Notice_StaffNotice_Directory = string;

export type Tests_Lib_Notice_StaffNotice_Clock = Shared_FakeClock;

export type Tests_Lib_Notice_StaffNotice_Records = Database;

export type Tests_Lib_Notice_StaffNotice_Evidence = Database;

export type Tests_Lib_Notice_StaffNotice_Admin = Shared_UserSummary;

export type Tests_Lib_Notice_StaffNotice_Employee = Shared_PersonSummary;

export type Tests_Lib_Notice_StaffNotice_Preview = Shared_NoticePreview;

export type Tests_Lib_Notice_StaffNotice_Version = Shared_NoticeVersion;

export type Tests_Lib_Notice_StaffNotice_Ack = Shared_NoticeAcknowledgment;

export type Tests_Lib_Notice_StaffNotice_AckStatus = boolean;

export type Tests_Lib_Notice_StaffNotice_DisclaimerParagraphs = string[];
