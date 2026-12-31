import type { Web_Views_SystemView_RunRecord } from '../views/system-view.d.ts';

/**
 * System Formatters.
 *
 * Pure display helpers for Settings -> System file sizes, UTC timestamps,
 * backup summaries, and evidence cleanup summaries.
 *
 * @since 1.0.0
 */
export type Web_Lib_SystemFormatters_Bytes = number;

export type Web_Lib_SystemFormatters_Iso = string;

export type Web_Lib_SystemFormatters_Run = Web_Views_SystemView_RunRecord | null;

export type Web_Lib_SystemFormatters_Text = string;

export type Web_Lib_SystemFormatters_UnitIndex = number;

export type Web_Lib_SystemFormatters_Units = readonly string[];

export type Web_Lib_SystemFormatters_Value = number;

export type Web_Lib_SystemFormatters_FormattedNumber = string;

export type Web_Lib_SystemFormatters_DetailValue = unknown;

export type Web_Lib_SystemFormatters_Count = number | undefined;

export type Web_Lib_SystemFormatters_Parts = string[];
