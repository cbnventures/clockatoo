import type {
  Cell,
  Sheet,
} from 'write-excel-file/node';

/**
 * Lib - Spreadsheet - Runner - Render Workbook.
 *
 * @since 1.0.0
 */
export type Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Column_Width = number;

export type Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Column = {
  width?: Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Column_Width;
};

export type Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Columns = Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Column[];

export type Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Name = string;

export type Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Cell = Cell;

export type Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Row = Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Cell[];

export type Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Rows = Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Row[];

export type Lib_Spreadsheet_Runner_RenderWorkbook_Sheet = {
  columns?: Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Columns;
  name: Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Name;
  rows: Lib_Spreadsheet_Runner_RenderWorkbook_Sheet_Rows;
};

export type Lib_Spreadsheet_Runner_RenderWorkbook_Sheets = Lib_Spreadsheet_Runner_RenderWorkbook_Sheet[];

export type Lib_Spreadsheet_Runner_RenderWorkbook_Returns = Promise<Buffer>;

export type Lib_Spreadsheet_Runner_RenderWorkbook_WorkbookSheet = Sheet<Buffer>;

export type Lib_Spreadsheet_Runner_RenderWorkbook_WorkbookSheets = Lib_Spreadsheet_Runner_RenderWorkbook_WorkbookSheet[];
