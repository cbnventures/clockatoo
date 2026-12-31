import type {
  Lib_Pdf_Runner_RenderText_Returns,
  Lib_Pdf_Runner_RenderTimesheet_Returns,
} from '../../lib/pdf.d.ts';
import type { Shared_PdfTimesheetRow } from '../../shared.d.ts';

/**
 * Tests - Lib - Pdf - Extract Pdf Colors.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Pdf_ExtractPdfColors_Pdf = Buffer;

export type Tests_Lib_Pdf_ExtractPdfColors_Color = {
  b: number;
  g: number;
  r: number;
};

export type Tests_Lib_Pdf_ExtractPdfColors_Colors = Tests_Lib_Pdf_ExtractPdfColors_Color[];

export type Tests_Lib_Pdf_ExtractPdfColors_Returns = Tests_Lib_Pdf_ExtractPdfColors_Colors;

export type Tests_Lib_Pdf_ExtractPdfColors_MarkerStart = Buffer;

export type Tests_Lib_Pdf_ExtractPdfColors_MarkerEnd = Buffer;

export type Tests_Lib_Pdf_ExtractPdfColors_Index = number;

export type Tests_Lib_Pdf_ExtractPdfColors_EndIndex = number;

export type Tests_Lib_Pdf_ExtractPdfColors_Slice = Buffer;

export type Tests_Lib_Pdf_ExtractPdfColors_StreamText = string;

export type Tests_Lib_Pdf_ExtractPdfColors_Lines = string[];

export type Tests_Lib_Pdf_ExtractPdfColors_Tokens = string[];

export type Tests_Lib_Pdf_ExtractPdfColors_Operator = string;

/**
 * Tests - Lib - Pdf - Extract Pdf Text.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Pdf_ExtractPdfText_Pdf = Buffer;

export type Tests_Lib_Pdf_ExtractPdfText_Returns = string;

export type Tests_Lib_Pdf_ExtractPdfText_MarkerStart = Buffer;

export type Tests_Lib_Pdf_ExtractPdfText_MarkerEnd = Buffer;

export type Tests_Lib_Pdf_ExtractPdfText_Parts = string[];

export type Tests_Lib_Pdf_ExtractPdfText_Index = number;

export type Tests_Lib_Pdf_ExtractPdfText_EndIndex = number;

export type Tests_Lib_Pdf_ExtractPdfText_Slice = Buffer;

export type Tests_Lib_Pdf_ExtractPdfText_StreamText = string;

export type Tests_Lib_Pdf_ExtractPdfText_LineBuffer = string;

/**
 * Tests - Lib - Pdf - Runner - Adds Pages When The Lines Do Not Fit.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Line = string;

export type Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Lines = Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Line[];

export type Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Pdf = Awaited<Lib_Pdf_Runner_RenderText_Returns>;

export type Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Text = string;

/**
 * Tests - Lib - Pdf - Runner - Renders Draft And Locked Timesheet Pdfs With Footers Watermarks And Signature Lines.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_Rows = Shared_PdfTimesheetRow[];

export type Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_DraftColors = Tests_Lib_Pdf_ExtractPdfColors_Colors;

export type Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_DraftPdf = Awaited<Lib_Pdf_Runner_RenderTimesheet_Returns>;

export type Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_DraftText = string;

export type Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_HasBrandAccent = boolean;

export type Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_HasCoolTone = boolean;

export type Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_LockedColors = Tests_Lib_Pdf_ExtractPdfColors_Colors;

export type Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_LockedPdf = Awaited<Lib_Pdf_Runner_RenderTimesheet_Returns>;

export type Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_LockedText = string;

/**
 * Tests - Lib - Pdf - Runner - Renders Executive Layout With Kpi Strip Draft Notice And Optional Logo.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Pdf_Runner_RendersExecutiveLayoutWithKpiStripDraftNoticeAndOptionalLogo_Logo = Buffer;

export type Tests_Lib_Pdf_Runner_RendersExecutiveLayoutWithKpiStripDraftNoticeAndOptionalLogo_Pdf = Awaited<Lib_Pdf_Runner_RenderTimesheet_Returns>;

export type Tests_Lib_Pdf_Runner_RendersExecutiveLayoutWithKpiStripDraftNoticeAndOptionalLogo_Text = string;

/**
 * Tests - Lib - Pdf - Runner - Writes A One Page PDF With Its Title.
 *
 * @since 1.0.0
 */
export type Tests_Lib_Pdf_Runner_WritesAOnePagePdfWithItsTitle_Pdf = Awaited<Lib_Pdf_Runner_RenderText_Returns>;

export type Tests_Lib_Pdf_Runner_WritesAOnePagePdfWithItsTitle_Text = string;
