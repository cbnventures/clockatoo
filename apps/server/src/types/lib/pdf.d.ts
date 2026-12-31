import type { Shared_PdfTimesheetDocument } from '../shared.d.ts';
import type { Lib_LogoAccent_Palette } from './logo-accent.d.ts';

/**
 * Lib - Pdf - Format Compact Totals.
 *
 * @since 1.0.0
 */
export type Lib_Pdf_FormatCompactTotals_Totals = Shared_PdfTimesheetDocument['periodTotals'];

export type Lib_Pdf_FormatCompactTotals_Returns = string;

export type Lib_Pdf_FormatCompactTotals_Parts = string[];

/**
 * Lib - Pdf - Resolve Revision Changes Title.
 *
 * @since 1.0.0
 */
export type Lib_Pdf_ResolveRevisionChangesTitle_RevisionLabel = string;

export type Lib_Pdf_ResolveRevisionChangesTitle_Returns = string;

export type Lib_Pdf_ResolveRevisionChangesTitle_Parts = string[];

export type Lib_Pdf_ResolveRevisionChangesTitle_RevisionNumber = number;

/**
 * Lib - Pdf - Runner - Render Text.
 *
 * @since 1.0.0
 */
export type Lib_Pdf_Runner_RenderText_Document_Title = string;

export type Lib_Pdf_Runner_RenderText_Document_Line = string;

export type Lib_Pdf_Runner_RenderText_Document_Lines = Lib_Pdf_Runner_RenderText_Document_Line[];

export type Lib_Pdf_Runner_RenderText_Document = {
  title: Lib_Pdf_Runner_RenderText_Document_Title;
  lines: Lib_Pdf_Runner_RenderText_Document_Lines;
};

export type Lib_Pdf_Runner_RenderText_Returns = Promise<Buffer>;

export type Lib_Pdf_Runner_RenderText_Pdf = PDFKit.PDFDocument;

export type Lib_Pdf_Runner_RenderText_Chunk = Buffer;

export type Lib_Pdf_Runner_RenderText_Chunks = Lib_Pdf_Runner_RenderText_Chunk[];

export type Lib_Pdf_Runner_RenderText_Finished = Promise<Buffer>;

/**
 * Lib - Pdf - Runner - Render Timesheet.
 *
 * @since 1.0.0
 */
export type Lib_Pdf_Runner_RenderTimesheet_Document = Shared_PdfTimesheetDocument;

export type Lib_Pdf_Runner_RenderTimesheet_Returns = Promise<Buffer>;

export type Lib_Pdf_Runner_RenderTimesheet_Pdf = PDFKit.PDFDocument;

export type Lib_Pdf_Runner_RenderTimesheet_Chunk = Buffer;

export type Lib_Pdf_Runner_RenderTimesheet_Chunks = Lib_Pdf_Runner_RenderTimesheet_Chunk[];

export type Lib_Pdf_Runner_RenderTimesheet_Finished = Promise<Buffer>;

export type Lib_Pdf_Runner_RenderTimesheet_Margin = number;

export type Lib_Pdf_Runner_RenderTimesheet_ContentWidth = number;

export type Lib_Pdf_Runner_RenderTimesheet_BottomLimit = number;

export type Lib_Pdf_Runner_RenderTimesheet_Column_Label = string;

export type Lib_Pdf_Runner_RenderTimesheet_Column_Width = number;

export type Lib_Pdf_Runner_RenderTimesheet_Column_Align = 'left' | 'right';

export type Lib_Pdf_Runner_RenderTimesheet_Column = {
  align: Lib_Pdf_Runner_RenderTimesheet_Column_Align;
  label: Lib_Pdf_Runner_RenderTimesheet_Column_Label;
  width: Lib_Pdf_Runner_RenderTimesheet_Column_Width;
};

export type Lib_Pdf_Runner_RenderTimesheet_Columns = Lib_Pdf_Runner_RenderTimesheet_Column[];

export type Lib_Pdf_Runner_RenderTimesheet_ColumnMaybe = Lib_Pdf_Runner_RenderTimesheet_Column | undefined;

export type Lib_Pdf_Runner_RenderTimesheet_KpiCard_Highlight = boolean;

export type Lib_Pdf_Runner_RenderTimesheet_KpiCard_Label = string;

export type Lib_Pdf_Runner_RenderTimesheet_KpiCard_Value = string;

export type Lib_Pdf_Runner_RenderTimesheet_KpiCard = {
  highlight: Lib_Pdf_Runner_RenderTimesheet_KpiCard_Highlight;
  label: Lib_Pdf_Runner_RenderTimesheet_KpiCard_Label;
  value: Lib_Pdf_Runner_RenderTimesheet_KpiCard_Value;
};

export type Lib_Pdf_Runner_RenderTimesheet_KpiCards = Lib_Pdf_Runner_RenderTimesheet_KpiCard[];

export type Lib_Pdf_Runner_RenderTimesheet_KpiCardMaybe = Lib_Pdf_Runner_RenderTimesheet_KpiCard | undefined;

export type Lib_Pdf_Runner_RenderTimesheet_ApprovalRow_Label = string;

export type Lib_Pdf_Runner_RenderTimesheet_ApprovalRow_Value = string;

export type Lib_Pdf_Runner_RenderTimesheet_ApprovalRow = {
  label: Lib_Pdf_Runner_RenderTimesheet_ApprovalRow_Label;
  value: Lib_Pdf_Runner_RenderTimesheet_ApprovalRow_Value;
};

export type Lib_Pdf_Runner_RenderTimesheet_ApprovalRows = Lib_Pdf_Runner_RenderTimesheet_ApprovalRow[];

export type Lib_Pdf_Runner_RenderTimesheet_ApprovalRowMaybe = Lib_Pdf_Runner_RenderTimesheet_ApprovalRow | undefined;

export type Lib_Pdf_Runner_RenderTimesheet_RowMaybe = Shared_PdfTimesheetDocument['weeks'][number]['rows'][number] | undefined;

export type Lib_Pdf_Runner_RenderTimesheet_EnsureSpace_RequiredHeight = number;

export type Lib_Pdf_Runner_RenderTimesheet_EnsureSpace = (requiredHeight: Lib_Pdf_Runner_RenderTimesheet_EnsureSpace_RequiredHeight) => void;

export type Lib_Pdf_Runner_RenderTimesheet_DrawContinuationHeader = () => void;

export type Lib_Pdf_Runner_RenderTimesheet_DrawTableHeader = () => void;

export type Lib_Pdf_Runner_RenderTimesheet_DrawSectionTitle_Title = string;

export type Lib_Pdf_Runner_RenderTimesheet_DrawSectionTitle = (title: Lib_Pdf_Runner_RenderTimesheet_DrawSectionTitle_Title) => void;

export type Lib_Pdf_Runner_RenderTimesheet_Bool = boolean;

export type Lib_Pdf_Runner_RenderTimesheet_Number = number;

export type Lib_Pdf_Runner_RenderTimesheet_Palette = Lib_LogoAccent_Palette;

export type Lib_Pdf_Runner_RenderTimesheet_String = string;

export type Lib_Pdf_Runner_RenderTimesheet_Cells = string[];

export type Lib_Pdf_Runner_RenderTimesheet_Range = {
  count: number;
  start: number;
};

/**
 * Lib - Pdf - Sanitize Text.
 *
 * @since 1.0.0
 */
export type Lib_Pdf_SanitizeText_Text = string;

export type Lib_Pdf_SanitizeText_Returns = string;
