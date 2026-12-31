import { strFromU8, unzipSync } from 'fflate';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Runner as Spreadsheet } from '../../lib/spreadsheet.js';

import type {
  Tests_Lib_Spreadsheet_Runner_SupportsStyledNumberDurationAndColumnWidths_Files,
  Tests_Lib_Spreadsheet_Runner_SupportsStyledNumberDurationAndColumnWidths_SheetXml,
  Tests_Lib_Spreadsheet_Runner_SupportsStyledNumberDurationAndColumnWidths_StylesXml,
  Tests_Lib_Spreadsheet_Runner_SupportsStyledNumberDurationAndColumnWidths_Xlsx,
  Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Dates,
  Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Files,
  Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Hours,
  Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Styles,
  Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Workbook,
  Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_WorkbookXml,
  Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Xlsx,
} from '../../types/tests/lib/spreadsheet.test.d.ts';

/**
 * Tests - Lib - Spreadsheet - Runner.
 *
 * Writes a real Excel workbook, unzips it, and reads the workbook and sheet
 * XML to check the sheets, the number and date cells, and the frozen header.
 *
 * @since 1.0.0
 */
describe('Runner', () => {
  it('writes every sheet with real numbers, real dates, and a frozen header', async () => {
    const xlsx: Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Xlsx = await Spreadsheet.renderWorkbook([
      {
        name: 'Period totals',
        rows: [
          [
            'Name',
            'Regular',
          ],
          [
            'José Núñez',
            38.25,
          ],
        ],
      },
      {
        name: 'Daily lines',
        rows: [
          [
            'Date',
            'Hours',
          ],
          [
            new Date(Date.UTC(2026, 11, 1)),
            8.5,
          ],
        ],
      },
    ]);
    const files: Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Files = unzipSync(xlsx);
    const workbook: Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Workbook = files['xl/workbook.xml'];
    const hours: Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Hours = files['xl/worksheets/sheet1.xml'];
    const dates: Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Dates = files['xl/worksheets/sheet2.xml'];
    const styles: Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_Styles = files['xl/styles.xml'];

    if (
      workbook === undefined
      || hours === undefined
      || dates === undefined
      || styles === undefined
    ) {
      throw new Error('The workbook is missing part of its XML.');
    }

    const workbookXml: Tests_Lib_Spreadsheet_Runner_WritesEverySheetWithRealNumbersRealDatesAndAFrozenHeader_WorkbookXml = strFromU8(workbook);

    expect(workbookXml.includes('name="Period totals"')).toBe(true);

    expect(workbookXml.includes('name="Daily lines"')).toBe(true);

    expect(strFromU8(hours).includes('<v>38.25</v>')).toBe(true);

    expect(strFromU8(hours).includes('state="frozen"')).toBe(true);

    // Excel stores 1 December 2026 as day number 46357 and shows it through the date format.
    expect(strFromU8(dates).includes('<v>46357</v>')).toBe(true);

    expect(strFromU8(styles).includes('formatCode="yyyy-mm-dd"')).toBe(true);

    return;
  });

  it('supports styled number, duration, and column widths', async () => {
    const xlsx: Tests_Lib_Spreadsheet_Runner_SupportsStyledNumberDurationAndColumnWidths_Xlsx = await Spreadsheet.renderWorkbook([{
      columns: [
        { width: 20 },
        { width: 14 },
        { width: 14 },
      ],
      name: 'Summary',
      rows: [
        [
          {
            fontWeight: 'bold',
            type: String,
            value: 'Employee',
          },
          {
            fontWeight: 'bold',
            type: String,
            value: 'Regular',
          },
          {
            fontWeight: 'bold',
            type: String,
            value: 'Duration',
          },
        ],
        [
          {
            type: String,
            value: 'Jane Doe',
          },
          {
            format: '0.00',
            type: Number,
            value: 40,
          },
          {
            format: '[h]:mm',
            type: Number,
            value: 495 / 1440,
          },
        ],
      ],
    }]);
    const files: Tests_Lib_Spreadsheet_Runner_SupportsStyledNumberDurationAndColumnWidths_Files = unzipSync(xlsx);
    const sheetXml: Tests_Lib_Spreadsheet_Runner_SupportsStyledNumberDurationAndColumnWidths_SheetXml = strFromU8(files['xl/worksheets/sheet1.xml'] ?? new Uint8Array());
    const stylesXml: Tests_Lib_Spreadsheet_Runner_SupportsStyledNumberDurationAndColumnWidths_StylesXml = strFromU8(files['xl/styles.xml'] ?? new Uint8Array());

    expect(sheetXml.includes('width="20"')).toBe(true);

    expect(sheetXml.includes('<v>40</v>')).toBe(true);

    // Excel's built-in 0.00 number format uses standard numFmtId="2".
    expect(stylesXml.includes('numFmtId="2"')).toBe(true);

    expect(stylesXml.includes('formatCode="[h]:mm"')).toBe(true);

    return;
  });

  return;
});
