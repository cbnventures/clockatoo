import writeXlsxFile from 'write-excel-file/node';

import type {
  Lib_Spreadsheet_Runner_RenderWorkbook_Returns,
  Lib_Spreadsheet_Runner_RenderWorkbook_Sheets,
  Lib_Spreadsheet_Runner_RenderWorkbook_WorkbookSheets,
} from '../types/lib/spreadsheet.d.ts';

/**
 * Lib - Spreadsheet.
 *
 * The only module that talks to the Excel writer. It is pure JavaScript and
 * writes real number and date cells instead of text that looks like numbers.
 *
 * @since 1.0.0
 */
export class Runner {
  /**
   * Lib - Spreadsheet - Render Workbook.
   *
   * Writes one Excel workbook with a sheet per entry. The first row of every
   * sheet stays frozen as the header, and dates show as YYYY-MM-DD.
   *
   * @param {Lib_Spreadsheet_Runner_RenderWorkbook_Sheets} sheets - Sheets.
   *
   * @returns {Lib_Spreadsheet_Runner_RenderWorkbook_Returns}
   *
   * @since 1.0.0
   */
  public static async renderWorkbook(sheets: Lib_Spreadsheet_Runner_RenderWorkbook_Sheets): Lib_Spreadsheet_Runner_RenderWorkbook_Returns {
    const workbookSheets: Lib_Spreadsheet_Runner_RenderWorkbook_WorkbookSheets = sheets.map((sheet) => {
      if (sheet['columns'] !== undefined) {
        return {
          columns: sheet['columns'],
          data: sheet['rows'],
          dateFormat: 'yyyy-mm-dd',
          sheet: sheet['name'],
          stickyRowsCount: 1,
        };
      }

      return {
        data: sheet['rows'],
        dateFormat: 'yyyy-mm-dd',
        sheet: sheet['name'],
        stickyRowsCount: 1,
      };
    });

    return writeXlsxFile(workbookSheets).toBuffer();
  }
}
