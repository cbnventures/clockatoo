import type { Runner as Database } from '../../../lib/database.js';
import type {
  Shared_FakeClock,
  Shared_HistoryVerification,
} from '../../shared.d.ts';

/**
 * Tests - Lib - History - Hash Chain.
 *
 * @since 1.0.0
 */
export type Tests_Lib_History_HashChain_Directory = string;

export type Tests_Lib_History_HashChain_Database = Database | undefined;

export type Tests_Lib_History_HashChain_Clock = Shared_FakeClock;

/**
 * Tests - Lib - History - Hash Chain - Appends Linked Rows And Verifies An Unbroken Chain.
 *
 * @since 1.0.0
 */
export type Tests_Lib_History_HashChain_AppendsLinkedRowsAndVerifiesAnUnbrokenChain_FirstHash = string;

export type Tests_Lib_History_HashChain_AppendsLinkedRowsAndVerifiesAnUnbrokenChain_SecondHash = string;

export type Tests_Lib_History_HashChain_AppendsLinkedRowsAndVerifiesAnUnbrokenChain_Verification = Shared_HistoryVerification;

/**
 * Tests - Lib - History - Hash Chain - Detects Tampering When A Row Is Altered Outside Triggers.
 *
 * @since 1.0.0
 */
export type Tests_Lib_History_HashChain_DetectsTamperingWhenARowIsAlteredOutsideTriggers_Verification = Shared_HistoryVerification;
