import { inflateSync } from 'node:zlib';

import {
  describe,
  expect,
  it,
} from 'vitest';

import { Runner as Pdf } from '../../lib/pdf.js';

import type {
  Tests_Lib_Pdf_ExtractPdfColors_Color,
  Tests_Lib_Pdf_ExtractPdfColors_Colors,
  Tests_Lib_Pdf_ExtractPdfColors_EndIndex,
  Tests_Lib_Pdf_ExtractPdfColors_Index,
  Tests_Lib_Pdf_ExtractPdfColors_Lines,
  Tests_Lib_Pdf_ExtractPdfColors_MarkerEnd,
  Tests_Lib_Pdf_ExtractPdfColors_MarkerStart,
  Tests_Lib_Pdf_ExtractPdfColors_Operator,
  Tests_Lib_Pdf_ExtractPdfColors_Pdf,
  Tests_Lib_Pdf_ExtractPdfColors_Returns,
  Tests_Lib_Pdf_ExtractPdfColors_Slice,
  Tests_Lib_Pdf_ExtractPdfColors_StreamText,
  Tests_Lib_Pdf_ExtractPdfColors_Tokens,
  Tests_Lib_Pdf_ExtractPdfText_EndIndex,
  Tests_Lib_Pdf_ExtractPdfText_Index,
  Tests_Lib_Pdf_ExtractPdfText_LineBuffer,
  Tests_Lib_Pdf_ExtractPdfText_MarkerEnd,
  Tests_Lib_Pdf_ExtractPdfText_MarkerStart,
  Tests_Lib_Pdf_ExtractPdfText_Parts,
  Tests_Lib_Pdf_ExtractPdfText_Pdf,
  Tests_Lib_Pdf_ExtractPdfText_Returns,
  Tests_Lib_Pdf_ExtractPdfText_Slice,
  Tests_Lib_Pdf_ExtractPdfText_StreamText,
  Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Lines,
  Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Pdf,
  Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Text,
  Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_DraftColors,
  Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_DraftPdf,
  Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_DraftText,
  Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_HasBrandAccent,
  Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_HasCoolTone,
  Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_LockedColors,
  Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_LockedPdf,
  Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_LockedText,
  Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_Rows,
  Tests_Lib_Pdf_Runner_RendersExecutiveLayoutWithKpiStripDraftNoticeAndOptionalLogo_Logo,
  Tests_Lib_Pdf_Runner_RendersExecutiveLayoutWithKpiStripDraftNoticeAndOptionalLogo_Pdf,
  Tests_Lib_Pdf_Runner_RendersExecutiveLayoutWithKpiStripDraftNoticeAndOptionalLogo_Text,
  Tests_Lib_Pdf_Runner_WritesAOnePagePdfWithItsTitle_Pdf,
  Tests_Lib_Pdf_Runner_WritesAOnePagePdfWithItsTitle_Text,
} from '../../types/tests/lib/pdf.test.d.ts';

/**
 * Tests - Lib - Pdf - Extract Pdf Text.
 *
 * Decompresses FlateDecode PDF content streams so tests verify real rendered
 * labels, numbers, watermarks, document numbers, and page footers.
 *
 * @param {Tests_Lib_Pdf_ExtractPdfText_Pdf} pdf - Pdf.
 *
 * @returns {Tests_Lib_Pdf_ExtractPdfText_Returns}
 *
 * @since 1.0.0
 */
function extractPdfText(pdf: Tests_Lib_Pdf_ExtractPdfText_Pdf): Tests_Lib_Pdf_ExtractPdfText_Returns {
  const markerStart: Tests_Lib_Pdf_ExtractPdfText_MarkerStart = Buffer.from('stream\n');
  const markerEnd: Tests_Lib_Pdf_ExtractPdfText_MarkerEnd = Buffer.from('\nendstream');
  const parts: Tests_Lib_Pdf_ExtractPdfText_Parts = [pdf.toString('latin1')];
  let cursor: Tests_Lib_Pdf_ExtractPdfText_Index = 0;

  while (cursor < pdf.length) {
    const start: Tests_Lib_Pdf_ExtractPdfText_Index = pdf.indexOf(markerStart, cursor);

    if (start === -1) {
      break;
    }

    const contentStart: Tests_Lib_Pdf_ExtractPdfText_Index = start + markerStart.length;
    const end: Tests_Lib_Pdf_ExtractPdfText_EndIndex = pdf.indexOf(markerEnd, contentStart);

    if (end === -1) {
      break;
    }

    const slice: Tests_Lib_Pdf_ExtractPdfText_Slice = pdf.subarray(contentStart, end);
    let streamText: Tests_Lib_Pdf_ExtractPdfText_StreamText = '';

    try {
      streamText = inflateSync(slice).toString('latin1');
    } catch {
      streamText = slice.toString('latin1');
    }

    let scanIndex: Tests_Lib_Pdf_ExtractPdfText_Index = 0;

    while (scanIndex < streamText.length) {
      const openBracket: Tests_Lib_Pdf_ExtractPdfText_Index = streamText.indexOf('[', scanIndex);

      if (openBracket === -1) {
        break;
      }

      const closeBracket: Tests_Lib_Pdf_ExtractPdfText_Index = streamText.indexOf('] TJ', openBracket);

      if (closeBracket === -1) {
        break;
      }

      const tjBody: Tests_Lib_Pdf_ExtractPdfText_StreamText = streamText.slice(openBracket + 1, closeBracket);
      let lineText: Tests_Lib_Pdf_ExtractPdfText_LineBuffer = '';
      let hexCursor: Tests_Lib_Pdf_ExtractPdfText_Index = 0;

      while (hexCursor < tjBody.length) {
        const hexStart: Tests_Lib_Pdf_ExtractPdfText_Index = tjBody.indexOf('<', hexCursor);

        if (hexStart === -1) {
          break;
        }

        const hexEnd: Tests_Lib_Pdf_ExtractPdfText_Index = tjBody.indexOf('>', hexStart + 1);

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
 * Tests - Lib - Pdf - Extract Pdf Colors.
 *
 * Reads all non-stroking and stroking RGB color operators from decompressed
 * PDF content streams so tests can enforce Clockatoo's warm brand palette.
 *
 * @param {Tests_Lib_Pdf_ExtractPdfColors_Pdf} pdf - Pdf.
 *
 * @returns {Tests_Lib_Pdf_ExtractPdfColors_Returns}
 *
 * @since 1.0.0
 */
function extractPdfColors(pdf: Tests_Lib_Pdf_ExtractPdfColors_Pdf): Tests_Lib_Pdf_ExtractPdfColors_Returns {
  const markerStart: Tests_Lib_Pdf_ExtractPdfColors_MarkerStart = Buffer.from('stream\n');
  const markerEnd: Tests_Lib_Pdf_ExtractPdfColors_MarkerEnd = Buffer.from('\nendstream');
  const colors: Tests_Lib_Pdf_ExtractPdfColors_Colors = [];
  let cursor: Tests_Lib_Pdf_ExtractPdfColors_Index = 0;

  while (cursor < pdf.length) {
    const start: Tests_Lib_Pdf_ExtractPdfColors_Index = pdf.indexOf(markerStart, cursor);

    if (start === -1) {
      break;
    }

    const contentStart: Tests_Lib_Pdf_ExtractPdfColors_Index = start + markerStart.length;
    const end: Tests_Lib_Pdf_ExtractPdfColors_EndIndex = pdf.indexOf(markerEnd, contentStart);

    if (end === -1) {
      break;
    }

    const slice: Tests_Lib_Pdf_ExtractPdfColors_Slice = pdf.subarray(contentStart, end);
    let streamText: Tests_Lib_Pdf_ExtractPdfColors_StreamText = '';

    try {
      streamText = inflateSync(slice).toString('latin1');
    } catch {
      streamText = slice.toString('latin1');
    }

    const lines: Tests_Lib_Pdf_ExtractPdfColors_Lines = streamText.split('\n');

    for (const line of lines) {
      const tokens: Tests_Lib_Pdf_ExtractPdfColors_Tokens = line.trim().split(' ');
      const operator: Tests_Lib_Pdf_ExtractPdfColors_Operator = tokens[tokens.length - 1] ?? '';

      if (
        tokens.length >= 4
        && (
          operator === 'rg'
          || operator === 'RG'
          || operator === 'scn'
          || operator === 'SCN'
        )
      ) {
        const color: Tests_Lib_Pdf_ExtractPdfColors_Color = {
          b: Number(tokens[tokens.length - 2]),
          g: Number(tokens[tokens.length - 3]),
          r: Number(tokens[tokens.length - 4]),
        };

        if (
          Number.isFinite(color['r']) === true
          && Number.isFinite(color['g']) === true
          && Number.isFinite(color['b']) === true
        ) {
          colors.push(color);
        }
      }
    }

    cursor = end + markerEnd.length;
  }

  return colors;
}

/**
 * Tests - Lib - Pdf - Runner.
 *
 * Renders real PDF files and reads their uncompressed structure: the header,
 * the end marker, the title, and the page objects.
 *
 * @since 1.0.0
 */
describe('Runner', () => {
  it('writes a one-page PDF with its title', async () => {
    const pdf: Tests_Lib_Pdf_Runner_WritesAOnePagePdfWithItsTitle_Pdf = await Pdf.renderText({
      title: 'Timesheet test',
      lines: [
        'José Núñez',
        'Zoë Ångström',
      ],
    });
    const text: Tests_Lib_Pdf_Runner_WritesAOnePagePdfWithItsTitle_Text = pdf.toString('latin1');

    expect(text.startsWith('%PDF-1.7')).toBe(true);

    expect(text.trimEnd().endsWith('%%EOF')).toBe(true);

    expect(text.includes('(Timesheet test)')).toBe(true);

    expect(text.split('/Type /Page\n').length - 1).toBe(1);

    return;
  });

  it('adds pages when the lines do not fit', async () => {
    const lines: Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Lines = [];

    for (let index = 1; index <= 150; index += 1) {
      lines.push(`Line ${index}`);
    }

    const pdf: Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Pdf = await Pdf.renderText({
      title: 'Long list',
      lines,
    });
    const text: Tests_Lib_Pdf_Runner_AddsPagesWhenTheLinesDoNotFit_Text = pdf.toString('latin1');

    expect(text.split('/Type /Page\n').length - 1).toBeGreaterThan(1);

    return;
  });

  it('renders Draft and Locked timesheet PDFs with footers, watermarks, and signature lines', async () => {
    const rows: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_Rows = [];

    for (let day = 1; day <= 30; day += 1) {
      rows.push({
        breaks: '20m paid',
        clockIn: '08:00 CST',
        clockOut: '17:00 CST',
        date: `2026-12-${String(day).padStart(2, '0')}`,
        day: 'Mon',
        hours: '9.00',
        notes: 'Changed by manager',
        type: 'Worked',
      });
    }

    const draftPdf: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_DraftPdf = await Pdf.renderTimesheet({
      approval: {
        approvedLine: 'Approved by Ada Lovelace (own timesheet) on Dec 16, 2026',
        confirmedLine: 'Not confirmed',
        lockedLine: 'Open (not locked)',
      },
      changes: [{
        after: '5:30 PM',
        before: '5:00 PM',
        changedAt: 'Dec 15, 2026',
        changedBy: 'Ada Lovelace (admin)',
        date: '2026-12-01',
        field: 'End time',
        reason: 'Forgot to clock out',
      }],
      companyName: 'Acme Workshop',
      disclaimer: 'Weekly overtime counts hours worked past the weekly limit. Daily overtime, double time, and 7th-day premiums aren\'t calculated.',
      documentNumber: 42,
      employeeName: 'José Núñez',
      generatedAtLabel: 'Dec 16, 2026, 9:00 AM',
      isDraft: true,
      payPeriodLabel: '2026-12-01 to 2026-12-15',
      payrollId: '1001',
      periodTotals: {
        holiday: '0.00',
        pto: '8.00',
        regular: '40.00',
        roundingDiff: '+5 min',
        sick: '0.00',
        total: '52.50',
        weeklyOvertime: '4.50',
      },
      revisionChanges: [],
      revisionLabel: 'Draft',
      showSignatureLines: true,
      timeZoneLabel: 'Central Time (CT)',
      weeks: [{
        badges: [
          'Week still open',
          'Workweek changed',
        ],
        rows,
        title: 'Week of 2026-12-01 to 2026-12-07',
        totals: {
          holiday: '0.00',
          pto: '8.00',
          regular: '40.00',
          roundingDiff: null,
          sick: '0.00',
          total: '52.50',
          weeklyOvertime: '4.50',
        },
      }],
      workweekStartLabel: 'Sunday at 12:00 AM',
    });
    const draftText: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_DraftText = extractPdfText(draftPdf);

    expect(draftText.startsWith('%PDF-1.7')).toBe(true);

    expect(draftText.includes('DRAFT')).toBe(true);

    expect(draftText.includes('Acme Workshop')).toBe(true);

    expect(draftText.includes('Document #42')).toBe(true);

    expect(draftText.includes('Page 1 of 2')).toBe(true);

    expect(draftText.includes('Page 2 of 2')).toBe(true);

    expect(draftText.includes('own timesheet')).toBe(true);

    expect(draftText.includes('Employee signature')).toBe(true);

    expect(draftText.includes('Manager signature')).toBe(true);

    const lockedPdf: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_LockedPdf = await Pdf.renderTimesheet({
      approval: {
        approvedLine: 'Approved by Grace Hopper on Dec 16, 2026',
        confirmedLine: 'Confirmed by Jane Doe on Dec 16, 2026',
        lockedLine: 'Locked on Dec 16, 2026 (Revision 2)',
      },
      changes: [],
      companyName: 'Acme Workshop',
      disclaimer: 'Weekly overtime counts hours worked past the weekly limit. Daily overtime, double time, and 7th-day premiums aren\'t calculated.',
      documentNumber: 43,
      employeeName: 'Jane Doe',
      generatedAtLabel: 'Dec 16, 2026, 9:05 AM',
      isDraft: false,
      payPeriodLabel: '2026-12-01 to 2026-12-15',
      payrollId: '1002',
      periodTotals: {
        holiday: '0:00',
        pto: '0:00',
        regular: '8:15',
        roundingDiff: null,
        sick: '0:00',
        total: '8:15',
        weeklyOvertime: '0:00',
      },
      revisionChanges: ['Jane Doe, week of 2026-12-01: Weekly overtime +0.50'],
      revisionLabel: 'Revision 2',
      showSignatureLines: false,
      timeZoneLabel: 'Central Time (CT)',
      weeks: [{
        badges: [],
        rows: rows.slice(0, 2),
        title: 'Week of 2026-12-01 to 2026-12-07',
        totals: {
          holiday: '0:00',
          pto: '0:00',
          regular: '8:15',
          roundingDiff: null,
          sick: '0:00',
          total: '8:15',
          weeklyOvertime: '0:00',
        },
      }],
      workweekStartLabel: 'Sunday at 12:00 AM',
    });
    const lockedText: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_LockedText = extractPdfText(lockedPdf);

    expect(lockedText.includes('DRAFT')).toBe(false);

    expect(lockedText.includes('Revision 2')).toBe(true);

    expect(lockedText.includes('Document #43')).toBe(true);

    expect(lockedText.includes('Page 1 of 1')).toBe(true);

    expect(lockedText.includes('Employee signature')).toBe(false);

    expect(lockedText.includes('Changes since revision 1')).toBe(true);

    const draftColors: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_DraftColors = extractPdfColors(draftPdf);
    const lockedColors: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_LockedColors = extractPdfColors(lockedPdf);
    const draftHasBrandAccent: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_HasBrandAccent = draftColors.some((color) => (
      Math.abs(color['r'] - (180 / 255)) < 0.01
      && Math.abs(color['g'] - (83 / 255)) < 0.01
      && Math.abs(color['b'] - (9 / 255)) < 0.01
    ));
    const lockedHasBrandAccent: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_HasBrandAccent = lockedColors.some((color) => (
      Math.abs(color['r'] - (180 / 255)) < 0.01
      && Math.abs(color['g'] - (83 / 255)) < 0.01
      && Math.abs(color['b'] - (9 / 255)) < 0.01
    ));
    const draftHasCoolTone: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_HasCoolTone = draftColors.some((color) => color['b'] > color['r'] + 0.001);
    const lockedHasCoolTone: Tests_Lib_Pdf_Runner_RendersDraftAndLockedTimesheetPdfsWithFootersWatermarksAndSignatureLines_HasCoolTone = lockedColors.some((color) => color['b'] > color['r'] + 0.001);

    expect(draftHasBrandAccent).toBe(true);

    expect(lockedHasBrandAccent).toBe(true);

    expect(draftHasCoolTone).toBe(false);

    expect(lockedHasCoolTone).toBe(false);

    return;
  });

  it('renders executive layout with KPI strip, clean draft notice, uppercase table headers, Totals row, and optional PNG logo', async () => {
    const onePixelPng: Tests_Lib_Pdf_Runner_RendersExecutiveLayoutWithKpiStripDraftNoticeAndOptionalLogo_Logo = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    );
    const pdf: Tests_Lib_Pdf_Runner_RendersExecutiveLayoutWithKpiStripDraftNoticeAndOptionalLogo_Pdf = await Pdf.renderTimesheet({
      approval: {
        approvedLine: 'Not yet approved',
        confirmedLine: 'Not confirmed',
        lockedLine: 'Open (not locked)',
      },
      changes: [],
      companyLogo: onePixelPng,
      companyName: 'Acme Workshop',
      disclaimer: 'Weekly overtime counts hours worked past the weekly limit.',
      documentNumber: 77,
      employeeName: 'Jane Doe',
      generatedAtLabel: 'Dec 16, 2026, 9:00 AM',
      isDraft: true,
      payPeriodLabel: '2026-12-01 to 2026-12-15',
      payrollId: '1002',
      periodTotals: {
        holiday: '0.00',
        pto: '8.00',
        regular: '40.00',
        roundingDiff: '+5 min',
        sick: '0.00',
        total: '52.50',
        weeklyOvertime: '4.50',
      },
      revisionChanges: [],
      revisionLabel: 'Draft',
      showSignatureLines: false,
      timeZoneLabel: 'Central Time (CT)',
      weeks: [{
        badges: ['Week still open'],
        rows: [{
          breaks: '30m meal',
          clockIn: '08:00 CST',
          clockOut: '17:00 CST',
          date: '2026-12-01',
          day: 'Tue',
          hours: '8.50',
          notes: '-',
          type: 'Worked',
        }],
        title: 'Week of 2026-12-01 to 2026-12-07',
        totals: {
          holiday: '0.00',
          pto: '8.00',
          regular: '40.00',
          roundingDiff: null,
          sick: '0.00',
          total: '52.50',
          weeklyOvertime: '4.50',
        },
      }],
      workweekStartLabel: 'Sunday at 12:00 AM',
    });
    const text: Tests_Lib_Pdf_Runner_RendersExecutiveLayoutWithKpiStripDraftNoticeAndOptionalLogo_Text = extractPdfText(pdf);

    expect(text.startsWith('%PDF-1.7')).toBe(true);

    expect(text.includes('Payroll Timesheet Summary')).toBe(true);

    expect(text.includes('DRAFT')).toBe(true);

    expect(text.includes('Draft preview: figures are provisional and may change before this pay period is locked.')).toBe(true);

    expect(text.includes('REGULAR')).toBe(true);

    expect(text.includes('WEEKLY OT')).toBe(true);

    expect(text.includes('TOTAL PAID')).toBe(true);

    expect(text.includes('DATE')).toBe(true);

    expect(text.includes('HOURS')).toBe(true);

    expect(text.includes('TOTALS')).toBe(true);

    expect(text.includes('Rounding adjustment applied: +5 min')).toBe(true);

    return;
  });

  return;
});
