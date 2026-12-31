import {
  mkdtemp,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';

import {
  strFromU8,
  unzipSync,
} from 'fflate';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { createFakeClock } from '../../lib/clock.js';
import { Runner as Database } from '../../lib/database.js';
import {
  generatePeriodExport,
  getPeriodExportOverview,
  neutralizeSpreadsheetText,
} from '../../lib/exports.js';
import { verifyHistoryChain } from '../../lib/history.js';
import {
  createPerson,
  updatePerson,
} from '../../lib/people.js';
import {
  approvePersonPeriod,
  confirmMyHours,
  lockPayPeriod,
  reopenPayPeriod,
} from '../../lib/periods.js';
import { migrateRecordsDatabase } from '../../lib/schema.js';
import {
  initializeSettings,
  updateSettings,
} from '../../lib/settings.js';
import {
  addManagerTimeEntry,
  editTimeEntry,
} from '../../lib/time-entries.js';
import { createUser } from '../../lib/users.js';

import type {
  Tests_Lib_Exports_ExportsEngine_Clock,
  Tests_Lib_Exports_ExportsEngine_Db,
  Tests_Lib_Exports_ExportsEngine_Directory,
  Tests_Lib_Exports_ExportsEngine_Download,
  Tests_Lib_Exports_ExportsEngine_Entry,
  Tests_Lib_Exports_ExportsEngine_Files,
  Tests_Lib_Exports_ExportsEngine_Lines,
  Tests_Lib_Exports_ExportsEngine_Number,
  Tests_Lib_Exports_ExportsEngine_Overview,
  Tests_Lib_Exports_ExportsEngine_Person,
  Tests_Lib_Exports_ExportsEngine_Records,
  Tests_Lib_Exports_ExportsEngine_String,
  Tests_Lib_Exports_ExportsEngine_User,
  Tests_Lib_Exports_ExportsEngine_Verification,
  Tests_Lib_Exports_ExtractPdfText_EndIndex,
  Tests_Lib_Exports_ExtractPdfText_Index,
  Tests_Lib_Exports_ExtractPdfText_LineBuffer,
  Tests_Lib_Exports_ExtractPdfText_MarkerEnd,
  Tests_Lib_Exports_ExtractPdfText_MarkerStart,
  Tests_Lib_Exports_ExtractPdfText_Parts,
  Tests_Lib_Exports_ExtractPdfText_Pdf,
  Tests_Lib_Exports_ExtractPdfText_Returns,
  Tests_Lib_Exports_ExtractPdfText_Slice,
  Tests_Lib_Exports_ExtractPdfText_StreamText,
} from '../../types/tests/lib/exports.test.d.ts';

/**
 * Tests - Lib - Exports - Extract Pdf Text.
 *
 * Decompresses FlateDecode PDF streams and decodes PDFKit hex TJ text runs so
 * assertions verify real rendered PDF lines and watermarks.
 *
 * @param {Tests_Lib_Exports_ExtractPdfText_Pdf} pdf - Pdf.
 *
 * @returns {Tests_Lib_Exports_ExtractPdfText_Returns}
 *
 * @since 1.0.0
 */
function extractPdfText(pdf: Tests_Lib_Exports_ExtractPdfText_Pdf): Tests_Lib_Exports_ExtractPdfText_Returns {
  const markerStart: Tests_Lib_Exports_ExtractPdfText_MarkerStart = Buffer.from('stream\n');
  const markerEnd: Tests_Lib_Exports_ExtractPdfText_MarkerEnd = Buffer.from('\nendstream');
  const parts: Tests_Lib_Exports_ExtractPdfText_Parts = [pdf.toString('latin1')];
  let cursor: Tests_Lib_Exports_ExtractPdfText_Index = 0;

  while (cursor < pdf.length) {
    const start: Tests_Lib_Exports_ExtractPdfText_Index = pdf.indexOf(markerStart, cursor);

    if (start === -1) {
      break;
    }

    const contentStart: Tests_Lib_Exports_ExtractPdfText_Index = start + markerStart.length;
    const end: Tests_Lib_Exports_ExtractPdfText_EndIndex = pdf.indexOf(markerEnd, contentStart);

    if (end === -1) {
      break;
    }

    const slice: Tests_Lib_Exports_ExtractPdfText_Slice = pdf.subarray(contentStart, end);
    let streamText: Tests_Lib_Exports_ExtractPdfText_StreamText = '';

    try {
      streamText = inflateSync(slice).toString('latin1');
    } catch {
      streamText = slice.toString('latin1');
    }

    let scanIndex: Tests_Lib_Exports_ExtractPdfText_Index = 0;

    while (scanIndex < streamText.length) {
      const openBracket: Tests_Lib_Exports_ExtractPdfText_Index = streamText.indexOf('[', scanIndex);

      if (openBracket === -1) {
        break;
      }

      const closeBracket: Tests_Lib_Exports_ExtractPdfText_Index = streamText.indexOf('] TJ', openBracket);

      if (closeBracket === -1) {
        break;
      }

      const tjBody: Tests_Lib_Exports_ExtractPdfText_StreamText = streamText.slice(openBracket + 1, closeBracket);
      let lineText: Tests_Lib_Exports_ExtractPdfText_LineBuffer = '';
      let hexCursor: Tests_Lib_Exports_ExtractPdfText_Index = 0;

      while (hexCursor < tjBody.length) {
        const hexStart: Tests_Lib_Exports_ExtractPdfText_Index = tjBody.indexOf('<', hexCursor);

        if (hexStart === -1) {
          break;
        }

        const hexEnd: Tests_Lib_Exports_ExtractPdfText_Index = tjBody.indexOf('>', hexStart + 1);

        if (hexEnd === -1) {
          break;
        }

        lineText += Buffer.from(tjBody.slice(hexStart + 1, hexEnd), 'hex').toString('latin1');
        hexCursor = hexEnd + 1;
      }

      if (lineText !== '') {
        parts.push(lineText);
      }

      scanIndex = closeBracket + 4;
    }

    cursor = end + markerEnd.length;
  }

  return parts.join('\n');
}

/**
 * Tests - Lib - Exports - Engine.
 *
 * Verifies spreadsheet formula neutralization, lock and final-pay rules,
 * Payroll ID enforcement, all 3 generic CSV formats, multi-sheet Excel
 * workbooks, Revision 2 diffs, Draft/Locked PDFs, and all 3 payroll presets.
 *
 * @since 1.0.0
 */
describe('exportsEngine', () => {
  let directory: Tests_Lib_Exports_ExportsEngine_Directory = '';
  let clock: Tests_Lib_Exports_ExportsEngine_Clock = createFakeClock('2026-12-16T15:00:00.000Z');
  let records: Tests_Lib_Exports_ExportsEngine_Records = undefined;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'clockatoo-exports-test-'));
    clock = createFakeClock('2026-12-16T15:00:00.000Z');
    records = new Database(join(directory, 'records.sqlite'));

    migrateRecordsDatabase(records, clock);

    initializeSettings(records);

    return;
  });

  afterEach(async () => {
    if (records !== undefined) {
      records.close();
      records = undefined;
    }

    await rm(directory, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('neutralizes formula-injection prefixes in spreadsheet text cells', () => {
    expect(neutralizeSpreadsheetText('=SUM(A1:A5)')).toBe('\'=SUM(A1:A5)');

    expect(neutralizeSpreadsheetText('+cmd|\'/C calc\'!A0')).toBe('\'+cmd|\'/C calc\'!A0');

    expect(neutralizeSpreadsheetText('-1+1')).toBe('\'-1+1');

    expect(neutralizeSpreadsheetText('@SUM(1+1)')).toBe('\'@SUM(1+1)');

    expect(neutralizeSpreadsheetText('  =HYPERLINK("https://evil.example")')).toBe('\'  =HYPERLINK("https://evil.example")');

    expect(neutralizeSpreadsheetText('\t=1+1')).toBe('\'\t=1+1');

    expect(neutralizeSpreadsheetText('Jane Doe')).toBe('Jane Doe');

    expect(neutralizeSpreadsheetText('')).toBe('');

    return;
  });

  it('enforces lock, final-pay, Payroll ID, Draft PDF, all 3 generic CSVs, Excel Revision 2 diff, and all 3 payroll presets', async () => {
    if (records === undefined) {
      throw new Error('Fixture missing.');
    }

    const db: Tests_Lib_Exports_ExportsEngine_Db = records;
    const admin: Tests_Lib_Exports_ExportsEngine_User = createUser(db, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const jane: Tests_Lib_Exports_ExportsEngine_Person = createPerson(db, {
      checkinName: 'Jane Nunez',
      firstName: '=Jane',
      lastName: 'Núñez',
      payrollId: null,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateSettings(db, {
      company_name: 'Acme Workshop',
      pay_period_anchor_date: '2026-12-06',
      pay_period_type: 'weekly',
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    // Weekly period 2026-12-06 .. 2026-12-12: Jane works 5 days x 9h = 45h (40h regular + 5h weekly OT) plus 8h PTO.
    let firstEntryId: Tests_Lib_Exports_ExportsEngine_Number = 0;
    let periodId: Tests_Lib_Exports_ExportsEngine_Number = 0;

    for (const date of [
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
    ]) {
      const entry: Tests_Lib_Exports_ExportsEngine_Entry = addManagerTimeEntry(db, {
        endTime: '17:00',
        note: (date === '2026-12-07') ? '=HYPERLINK("https://evil.example","click")' : undefined,
        personId: jane['id'],
        reasonCode: 'client_site',
        siteName: 'North Plant',
        startTime: '08:00',
        type: 'client_site',
        workDate: date,
      }, {
        actorId: admin['id'],
        actorLabel: 'Ada Lovelace (admin)',
        actorRole: 'admin',
        clock,
      });

      if (firstEntryId === 0) {
        firstEntryId = entry['id'];
      }

      periodId = entry['payPeriodId'];
    }

    addManagerTimeEntry(db, {
      minutes: 480,
      note: '=HYPERLINK("https://evil.example","click")',
      personId: jane['id'],
      reasonCode: 'paid_time_off',
      type: 'pto',
      workDate: '2026-12-12',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Period is open: whole-period CSV blocked; Draft PDF allowed even without Payroll ID!
    await expect(generatePeriodExport(db, {
      format: 'csv_period',
      payPeriodId: periodId,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).rejects.toThrow('Lock this pay period');

    const draftPdf: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'pdf',
      payPeriodId: periodId,
      personId: jane['id'],
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    expect(draftPdf['isDraft']).toBe(true);

    expect(draftPdf['fileName']).toBe(`timesheet_person_${String(jane['id'])}_2026-12-06_2026-12-12_draft.pdf`);

    const draftPdfText: Tests_Lib_Exports_ExportsEngine_String = extractPdfText(draftPdf['content']);

    expect(draftPdfText.includes('DRAFT')).toBe(true);

    expect(draftPdfText.includes(`Document #${String(draftPdf['exportId'])}`)).toBe(true);

    expect(draftPdfText.includes('Not confirmed')).toBe(true);

    // Final-pay export on open period blocked until person is approved AND has a Payroll ID.
    await expect(generatePeriodExport(db, {
      format: 'csv_period',
      payPeriodId: periodId,
      personId: jane['id'],
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).rejects.toThrow('Approve this person');

    confirmMyHours(db, jane, periodId, clock);

    approvePersonPeriod(db, periodId, jane['id'], {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Approved, but missing Payroll ID -> blocked!
    await expect(generatePeriodExport(db, {
      format: 'csv_period',
      payPeriodId: periodId,
      personId: jane['id'],
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).rejects.toThrow('Payroll ID');

    // Add Payroll ID without reopening anything.
    updatePerson(db, jane['id'], { payrollId: '1001' }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    // Final-pay export now succeeds while period is still open!
    const finalPayCsv: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'csv_period',
      payPeriodId: periodId,
      personId: jane['id'],
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    expect(finalPayCsv['isDraft']).toBe(false);

    expect(finalPayCsv['fileName']).toContain('final_pay');

    expect(finalPayCsv['fileName']).toContain('_open.csv');

    const finalPayText: Tests_Lib_Exports_ExportsEngine_String = finalPayCsv['content'].toString('utf8');

    expect(finalPayText).toContain('\'=Jane');

    expect(finalPayText).toContain('40.00,5.00,0.00,8.00,0.00,0.00,53.00');

    // Lock period -> Revision 1.
    lockPayPeriod(db, periodId, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Test MM/DD/YYYY standard CSV date setting on csv_workweek & csv_daily.
    updateSettings(db, {
      export_adp_company_code: 'RFCAV',
      export_adp_pay_frequency: 'W',
      export_adp_rate_code: 'BASE',
      export_code_holiday: 'HOL',
      export_code_overtime: 'OVT',
      export_code_pto: 'VAC',
      export_code_regular: 'REG',
      export_code_sick: 'SICK',
      export_csv_date_format: 'MM/DD/YYYY',
      export_paychex_client_id: '01234567',
      export_presets: [
        'quickbooks_payroll',
        'adp_run',
        'paychex_flex',
      ],
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    const weekCsv: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'csv_workweek',
      payPeriodId: periodId,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });
    const weekCsvText: Tests_Lib_Exports_ExportsEngine_String = weekCsv['content'].toString('utf8');

    expect(weekCsvText).toContain('12/06/2026,12/12/2026,1001,Núñez,\'=Jane,40.00,5.00,0.00,8.00,0.00,0.00,53.00,Yes,No,1');

    const dailyCsv: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'csv_daily',
      payPeriodId: periodId,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });
    const dailyCsvText: Tests_Lib_Exports_ExportsEngine_String = dailyCsv['content'].toString('utf8');

    expect(dailyCsvText).toContain('12/11/2026,1001,Núñez,\'=Jane,Client site,08:00,17:00,0,0,9.00,4.00,5.00,12/06/2026,Yes,');

    expect(dailyCsvText).toContain('\'=HYPERLINK');

    // Preset 1: QuickBooks Payroll.
    const qbExport: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'preset',
      payPeriodId: periodId,
      preset: 'quickbooks_payroll',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });
    const qbText: Tests_Lib_Exports_ExportsEngine_String = qbExport['content'].toString('utf8');

    expect(qbText).toContain('Employee Name,Payroll ID,Pay Period Start,Pay Period End,Regular Hours,Weekly Overtime Hours,Double Time Hours,PTO Hours,Sick Hours,Holiday Hours,Total Hours');

    expect(qbText).toContain('\'=Jane Núñez,1001,12/06/2026,12/12/2026,40.00,5.00,0.00,8.00,0.00,0.00,53.00');

    // Preset 2: RUN Powered by ADP.
    const adpExport: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'preset',
      payPeriodId: periodId,
      preset: 'adp_run',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });
    const adpLines: Tests_Lib_Exports_ExportsEngine_Lines = adpExport['content'].toString('utf8').trim().split('\r\n');

    expect(adpLines[0]).toBe('##GENERIC## V1.0');

    expect(adpLines[1]).toBe('IID,Pay Frequency,Pay Period Start Date,Pay Period End Date,Employee ID,Earnings Code,Pay Hours,Dollars,Separate Check,Worked In Dept,Rate Code');

    expect(adpLines).toContain('RFCAV,W,12/06/2026,12/12/2026,1001,REG,40.00,,0,,BASE');

    expect(adpLines).toContain('RFCAV,W,12/06/2026,12/12/2026,1001,OVT,5.00,,0,,BASE');

    expect(adpLines).toContain('RFCAV,W,12/06/2026,12/12/2026,1001,VAC,8.00,,0,,BASE');

    // Preset 3: Paychex Flex (17 columns A-Q).
    const paychexExport: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'preset',
      payPeriodId: periodId,
      preset: 'paychex_flex',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });
    const paychexLines: Tests_Lib_Exports_ExportsEngine_Lines = paychexExport['content'].toString('utf8').trim().split('\r\n');

    const paychexHeader: Tests_Lib_Exports_ExportsEngine_String = paychexLines[0] ?? '';

    expect(paychexHeader.split(',').length).toBe(17);

    expect(paychexLines[1]).toBe('01234567,1001,,,REG,,,40.00,,12/12/2026,,1,,,,,');

    // Reopen, add +30 min to Monday (increasing Weekly OT by +0.50h), re-approve, and lock Revision 2.
    reopenPayPeriod(db, periodId, 'Add missed 30-minute wrap-up on Monday.', {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    editTimeEntry(db, firstEntryId, {
      endTime: '17:30',
      reasonCode: 'forgot_clock_out',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    approvePersonPeriod(db, periodId, jane['id'], {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    lockPayPeriod(db, periodId, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Overview shows Revision 2 diff (+0.50 Weekly overtime).
    const overview: Tests_Lib_Exports_ExportsEngine_Overview = getPeriodExportOverview(db, periodId, {
      id: admin['id'],
      role: 'admin',
    }, clock);

    expect(overview['revisionDiff']).not.toBeNull();

    if (overview['revisionDiff'] !== null) {
      expect(overview['revisionDiff']['previousRevision']).toBe(1);

      expect(overview['revisionDiff']['currentRevision']).toBe(2);

      expect(overview['revisionDiff']['rows'][0]).toBeDefined();

      if (overview['revisionDiff']['rows'][0] !== undefined) {
        expect(overview['revisionDiff']['rows'][0]['weeklyOvertimeDeltaMinutes']).toBe(30);
      }
    }

    // Excel Revision 2 workbook has 5 sheets including "Changes since revision 1".
    const xlsxExport: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'xlsx',
      payPeriodId: periodId,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });
    const files: Tests_Lib_Exports_ExportsEngine_Files = unzipSync(xlsxExport['content']);
    const workbookXml: Tests_Lib_Exports_ExportsEngine_String = strFromU8(files['xl/workbook.xml'] ?? new Uint8Array());
    const diffSheetXml: Tests_Lib_Exports_ExportsEngine_String = strFromU8(files['xl/worksheets/sheet5.xml'] ?? new Uint8Array());

    expect(workbookXml.includes('name="Summary"')).toBe(true);

    expect(workbookXml.includes('name="Weekly"')).toBe(true);

    expect(workbookXml.includes('name="Daily"')).toBe(true);

    expect(workbookXml.includes('name="Changes"')).toBe(true);

    expect(workbookXml.includes('name="Changes since revision 1"')).toBe(true);

    expect(diffSheetXml.includes('<v>0.5</v>')).toBe(true);

    // Locked PDF shows Revision 2, no DRAFT watermark, and Changes since revision 1.
    const lockedPdf: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'pdf',
      payPeriodId: periodId,
      personId: jane['id'],
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });
    const lockedPdfText: Tests_Lib_Exports_ExportsEngine_String = extractPdfText(lockedPdf['content']);

    expect(lockedPdf['isDraft']).toBe(false);

    expect(lockedPdfText.includes('DRAFT')).toBe(false);

    expect(lockedPdfText.includes('Revision 2')).toBe(true);

    expect(lockedPdfText.includes('Changes since revision 1')).toBe(true);

    // History chain remains 100% valid across all exports!
    const verification: Tests_Lib_Exports_ExportsEngine_Verification = verifyHistoryChain(db);

    expect(verification['valid']).toBe(true);

    return;
  });

  it('enforces role, preset config, Payroll ID limits, hours_minutes Excel/PDF, signature lines, rounding diff, and zero-delta Revision 2', async () => {
    const db: Tests_Lib_Exports_ExportsEngine_Db = records as Tests_Lib_Exports_ExportsEngine_Db;
    const admin: Tests_Lib_Exports_ExportsEngine_User = createUser(db, {
      displayName: 'Ada Lovelace',
      role: 'admin',
      username: 'ada',
    }, {
      actorId: 1,
      actorLabel: 'System',
      clock,
    });
    const sam: Tests_Lib_Exports_ExportsEngine_Person = createPerson(db, {
      checkinName: 'Sam Rivera',
      firstName: 'Sam',
      lastName: 'Rivera',
      payrollId: 'TOO-LONG-PAYROLL-ID-1234',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    updateSettings(db, {
      company_name: 'Acme Workshop',
      export_hours_format: 'hours_minutes',
      export_pdf_signature_lines: true,
      pay_period_anchor_date: '2026-12-06',
      pay_period_type: 'weekly',
      rounding_minutes: 15,
      time_zone: 'America/Chicago',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    const entry: Tests_Lib_Exports_ExportsEngine_Entry = addManagerTimeEntry(db, {
      endTime: '17:04',
      personId: sam['id'],
      reasonCode: 'forgot_clock_in',
      startTime: '08:00',
      type: 'worked',
      workDate: '2026-12-07',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(db, {
      minutes: 240,
      personId: sam['id'],
      reasonCode: 'paid_time_off',
      type: 'sick',
      workDate: '2026-12-08',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    addManagerTimeEntry(db, {
      minutes: 480,
      personId: sam['id'],
      reasonCode: 'paid_time_off',
      type: 'holiday',
      workDate: '2026-12-09',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    const periodId: Tests_Lib_Exports_ExportsEngine_Number = entry['payPeriodId'];

    // Employee role refused; missing period/person/preset rejected cleanly.
    await expect(generatePeriodExport(db, {
      format: 'csv_period',
      payPeriodId: periodId,
    }, {
      actorId: sam['id'],
      actorLabel: 'Sam Rivera (employee)',
      actorRole: 'employee',
      clock,
    })).rejects.toThrow('Your role cannot export payroll files.');

    await expect(generatePeriodExport(db, {
      format: 'csv_period',
      payPeriodId: 999999,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).rejects.toThrow('Pay period not found.');

    await expect(generatePeriodExport(db, {
      format: 'pdf',
      payPeriodId: periodId,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).rejects.toThrow('Choose a person for the PDF timesheet.');

    await expect(generatePeriodExport(db, {
      format: 'preset',
      payPeriodId: periodId,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).rejects.toThrow('Choose a payroll preset to export.');

    confirmMyHours(db, sam, periodId, clock);

    approvePersonPeriod(db, periodId, sam['id'], {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    lockPayPeriod(db, periodId, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Disabled preset rejected server-side.
    await expect(generatePeriodExport(db, {
      format: 'preset',
      payPeriodId: periodId,
      preset: 'adp_run',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).rejects.toThrow('Turn on this payroll preset');

    // Enable ADP & Paychex without account details or codes -> preset issues surfaced & download blocked.
    updateSettings(db, {
      export_presets: [
        'adp_run',
        'paychex_flex',
      ],
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      clock,
    });

    const issueOverview: Tests_Lib_Exports_ExportsEngine_Overview = getPeriodExportOverview(db, periodId, {
      id: admin['id'],
      role: 'admin',
    }, clock);

    expect(issueOverview['presetIssues']['adp_run'].some((msg) => msg.includes('company code'))).toBe(true);

    expect(issueOverview['presetIssues']['adp_run'].some((msg) => msg.includes('15-character limit'))).toBe(true);

    expect(issueOverview['presetIssues']['paychex_flex'].some((msg) => msg.includes('Client ID'))).toBe(true);

    expect(issueOverview['presetIssues']['paychex_flex'].some((msg) => msg.includes('10-character limit'))).toBe(true);

    await expect(generatePeriodExport(db, {
      format: 'preset',
      payPeriodId: periodId,
      preset: 'adp_run',
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    })).rejects.toThrow('company code');

    // Reopen and lock Revision 2 with zero hour changes -> Revision 2 diff has 0 rows!
    reopenPayPeriod(db, periodId, 'Confirm totals without changing hours.', {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    lockPayPeriod(db, periodId, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });

    // Excel in hours_minutes format includes [h]:mm, Rounding difference column, and zero-diff Revision 2 sheet.
    const xlsxExport: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'xlsx',
      payPeriodId: periodId,
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });
    const files: Tests_Lib_Exports_ExportsEngine_Files = unzipSync(xlsxExport['content']);
    const stylesXml: Tests_Lib_Exports_ExportsEngine_String = strFromU8(files['xl/styles.xml'] ?? new Uint8Array());
    const sharedXml: Tests_Lib_Exports_ExportsEngine_String = strFromU8(files['xl/sharedStrings.xml'] ?? new Uint8Array());

    expect(stylesXml.includes('formatCode="[h]:mm"')).toBe(true);

    expect(sharedXml.includes('Rounding difference')).toBe(true);

    expect(sharedXml.includes('No hour differences since revision 1.')).toBe(true);

    // PDF in hours_minutes format prints signature lines and HH:MM totals (9:00, 4:00, 8:00, 21:00).
    const pdfExport: Tests_Lib_Exports_ExportsEngine_Download = await generatePeriodExport(db, {
      format: 'pdf',
      payPeriodId: periodId,
      personId: sam['id'],
    }, {
      actorId: admin['id'],
      actorLabel: 'Ada Lovelace (admin)',
      actorRole: 'admin',
      clock,
    });
    const pdfText: Tests_Lib_Exports_ExportsEngine_String = extractPdfText(pdfExport['content']);

    expect(pdfText.includes('Employee signature')).toBe(true);

    expect(pdfText.includes('Manager signature')).toBe(true);

    expect(pdfText.includes('21:00')).toBe(true);

    return;
  });

  return;
});
