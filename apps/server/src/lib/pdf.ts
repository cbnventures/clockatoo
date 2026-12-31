import PDFDocument from 'pdfkit';

import { resolveLogoAccentPalette } from './logo-accent.js';

import type {
  Lib_Pdf_FormatCompactTotals_Parts,
  Lib_Pdf_FormatCompactTotals_Returns,
  Lib_Pdf_FormatCompactTotals_Totals,
  Lib_Pdf_ResolveRevisionChangesTitle_Parts,
  Lib_Pdf_ResolveRevisionChangesTitle_Returns,
  Lib_Pdf_ResolveRevisionChangesTitle_RevisionLabel,
  Lib_Pdf_ResolveRevisionChangesTitle_RevisionNumber,
  Lib_Pdf_Runner_RenderText_Chunks,
  Lib_Pdf_Runner_RenderText_Document,
  Lib_Pdf_Runner_RenderText_Finished,
  Lib_Pdf_Runner_RenderText_Pdf,
  Lib_Pdf_Runner_RenderText_Returns,
  Lib_Pdf_Runner_RenderTimesheet_ApprovalRowMaybe,
  Lib_Pdf_Runner_RenderTimesheet_ApprovalRows,
  Lib_Pdf_Runner_RenderTimesheet_Bool,
  Lib_Pdf_Runner_RenderTimesheet_BottomLimit,
  Lib_Pdf_Runner_RenderTimesheet_Cells,
  Lib_Pdf_Runner_RenderTimesheet_Chunks,
  Lib_Pdf_Runner_RenderTimesheet_ColumnMaybe,
  Lib_Pdf_Runner_RenderTimesheet_Columns,
  Lib_Pdf_Runner_RenderTimesheet_ContentWidth,
  Lib_Pdf_Runner_RenderTimesheet_Document,
  Lib_Pdf_Runner_RenderTimesheet_DrawContinuationHeader,
  Lib_Pdf_Runner_RenderTimesheet_DrawSectionTitle,
  Lib_Pdf_Runner_RenderTimesheet_DrawTableHeader,
  Lib_Pdf_Runner_RenderTimesheet_EnsureSpace,
  Lib_Pdf_Runner_RenderTimesheet_Finished,
  Lib_Pdf_Runner_RenderTimesheet_KpiCardMaybe,
  Lib_Pdf_Runner_RenderTimesheet_KpiCards,
  Lib_Pdf_Runner_RenderTimesheet_Margin,
  Lib_Pdf_Runner_RenderTimesheet_Number,
  Lib_Pdf_Runner_RenderTimesheet_Palette,
  Lib_Pdf_Runner_RenderTimesheet_Pdf,
  Lib_Pdf_Runner_RenderTimesheet_Range,
  Lib_Pdf_Runner_RenderTimesheet_Returns,
  Lib_Pdf_Runner_RenderTimesheet_RowMaybe,
  Lib_Pdf_Runner_RenderTimesheet_String,
  Lib_Pdf_SanitizeText_Returns,
  Lib_Pdf_SanitizeText_Text,
} from '../types/lib/pdf.d.ts';

/**
 * Lib - Pdf.
 *
 * The only module that talks to the PDF library. It is pure JavaScript, so
 * PDFs need no bundled browser engine and no native code.
 *
 * @since 1.0.0
 */
export class Runner {
  /**
   * Lib - Pdf - Render Text.
   *
   * Writes a US Letter PDF with a title and one line per entry, adding pages
   * as needed for self-test verification and simple text output.
   *
   * @param {Lib_Pdf_Runner_RenderText_Document} document - Document.
   *
   * @returns {Lib_Pdf_Runner_RenderText_Returns}
   *
   * @since 1.0.0
   */
  public static async renderText(document: Lib_Pdf_Runner_RenderText_Document): Lib_Pdf_Runner_RenderText_Returns {
    const pdf: Lib_Pdf_Runner_RenderText_Pdf = new PDFDocument({
      compress: true,
      info: {
        Creator: 'Clockatoo',
        Title: document['title'],
      },
      margin: 54,
      pdfVersion: '1.7',
      size: 'LETTER',
    });
    const chunks: Lib_Pdf_Runner_RenderText_Chunks = [];
    const finished: Lib_Pdf_Runner_RenderText_Finished = new Promise((resolve, reject) => {
      pdf.on('data', (chunk) => {
        chunks.push(chunk);

        return;
      });

      pdf.on('end', () => {
        resolve(Buffer.concat(chunks));

        return;
      });

      pdf.on('error', reject);

      return;
    });

    pdf.fontSize(18).text(document['title']);

    pdf.moveDown();

    pdf.fontSize(11);

    for (const line of document['lines']) {
      pdf.text(line);
    }

    pdf.end();

    return finished;
  }

  /**
   * Lib - Pdf - Render Timesheet.
   *
   * Renders an executive-grade US Letter single-person pay-period timesheet
   * PDF with branded header, status badge, horizontal KPI strip, structured
   * workweek tables, Totals rows, audit trail, approvals, and page footers.
   *
   * @param {Lib_Pdf_Runner_RenderTimesheet_Document} document - Document.
   *
   * @returns {Lib_Pdf_Runner_RenderTimesheet_Returns}
   *
   * @since 1.0.0
   */
  public static async renderTimesheet(document: Lib_Pdf_Runner_RenderTimesheet_Document): Lib_Pdf_Runner_RenderTimesheet_Returns {
    const margin: Lib_Pdf_Runner_RenderTimesheet_Margin = 40;
    const pdf: Lib_Pdf_Runner_RenderTimesheet_Pdf = new PDFDocument({
      bufferPages: true,
      compress: true,
      info: {
        Creator: 'Clockatoo',
        Title: sanitizeText(`${document['companyName']} Payroll Timesheet Summary - ${document['employeeName']}`),
      },
      margin,
      pdfVersion: '1.7',
      size: 'LETTER',
    });
    const chunks: Lib_Pdf_Runner_RenderTimesheet_Chunks = [];
    const finished: Lib_Pdf_Runner_RenderTimesheet_Finished = new Promise((resolve, reject) => {
      pdf.on('data', (chunk) => {
        chunks.push(chunk);

        return;
      });

      pdf.on('end', () => {
        resolve(Buffer.concat(chunks));

        return;
      });

      pdf.on('error', reject);

      return;
    });
    const contentWidth: Lib_Pdf_Runner_RenderTimesheet_ContentWidth = pdf.page.width - (margin * 2);
    const bottomLimit: Lib_Pdf_Runner_RenderTimesheet_BottomLimit = pdf.page.height - 58;
    const palette: Lib_Pdf_Runner_RenderTimesheet_Palette = resolveLogoAccentPalette(document['companyLogo']);
    const columns: Lib_Pdf_Runner_RenderTimesheet_Columns = [
      {
        align: 'left',
        label: 'DATE',
        width: 62,
      },
      {
        align: 'left',
        label: 'DAY',
        width: 30,
      },
      {
        align: 'left',
        label: 'TYPE',
        width: 58,
      },
      {
        align: 'left',
        label: 'IN',
        width: 58,
      },
      {
        align: 'left',
        label: 'OUT',
        width: 58,
      },
      {
        align: 'left',
        label: 'BREAKS',
        width: 76,
      },
      {
        align: 'right',
        label: 'HOURS',
        width: 48,
      },
      {
        align: 'left',
        label: 'NOTES',
        width: contentWidth - 390,
      },
    ];
    const hoursColumnRightX: Lib_Pdf_Runner_RenderTimesheet_Number = margin + 390;

    /**
     * Lib - Pdf - Runner - Render Timesheet - Draw Continuation Header.
     *
     * Draws a compact running header at the top of continuation pages so
     * multi-page timesheets remain immediately identifiable when printed.
     *
     * @returns {void}
     *
     * @since 1.0.0
     */
    const drawContinuationHeader: Lib_Pdf_Runner_RenderTimesheet_DrawContinuationHeader = () => {
      const topY: Lib_Pdf_Runner_RenderTimesheet_Number = 26;

      pdf.save();

      pdf.font('Helvetica-Bold').fontSize(8).fillColor('#57534e');

      pdf.text(sanitizeText(`${document['companyName']}  |  ${document['employeeName']}`), margin, topY, {
        lineBreak: false,
        width: contentWidth - 150,
      });

      pdf.font('Helvetica').fontSize(8).fillColor('#78716c');

      pdf.text(sanitizeText(`${document['payPeriodLabel']} (continued)`), margin + contentWidth - 150, topY, {
        align: 'right',
        lineBreak: false,
        width: 150,
      });

      pdf.moveTo(margin, topY + 13).lineTo(margin + contentWidth, topY + 13).strokeColor('#e7e0d6').lineWidth(0.75).stroke();

      pdf.restore();

      pdf.y = topY + 22;

      return;
    };

    /**
     * Lib - Pdf - Runner - Render Timesheet - Ensure Space.
     *
     * Starts a new US Letter page with a compact continuation header whenever
     * the next row or section would cross into the reserved footer margin.
     *
     * @param {Lib_Pdf_Runner_RenderTimesheet_EnsureSpace_RequiredHeight} requiredHeight - Required height.
     *
     * @returns {void}
     *
     * @since 1.0.0
     */
    const ensureSpace: Lib_Pdf_Runner_RenderTimesheet_EnsureSpace = (requiredHeight) => {
      if (pdf.y + requiredHeight > bottomLimit) {
        pdf.addPage();

        drawContinuationHeader();
      }

      return;
    };

    /**
     * Lib - Pdf - Runner - Render Timesheet - Draw Table Header.
     *
     * Draws the soft-tinted uppercase eight-column table header bar at the top
     * of each workweek table and immediately after page breaks.
     *
     * @returns {void}
     *
     * @since 1.0.0
     */
    const drawTableHeader: Lib_Pdf_Runner_RenderTimesheet_DrawTableHeader = () => {
      ensureSpace(26);

      const headerY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y;
      const headerHeight: Lib_Pdf_Runner_RenderTimesheet_Number = 22;

      pdf.save();

      pdf.rect(margin, headerY, contentWidth, headerHeight).fill(palette['tableHeaderFill']);

      pdf.moveTo(margin, headerY).lineTo(margin + contentWidth, headerY).strokeColor(palette['tableHeaderBorder']).lineWidth(0.75).stroke();

      pdf.moveTo(margin, headerY + headerHeight).lineTo(margin + contentWidth, headerY + headerHeight).strokeColor(palette['tableHeaderBorder']).lineWidth(0.75).stroke();

      pdf.restore();

      pdf.font('Helvetica-Bold').fontSize(7).fillColor('#57534e');

      let colX: Lib_Pdf_Runner_RenderTimesheet_Number = margin + 5;

      for (const column of columns) {
        pdf.text(column['label'], colX, headerY + 7.5, {
          align: column['align'],
          lineBreak: false,
          width: column['width'] - 10,
        });

        colX += column['width'];
      }

      pdf.y = headerY + headerHeight;

      return;
    };

    /**
     * Lib - Pdf - Runner - Render Timesheet - Draw Section Title.
     *
     * Renders a clean executive section heading with a subtle bottom hairline
     * divider so trailing audit and approval blocks scan effortlessly.
     *
     * @param {Lib_Pdf_Runner_RenderTimesheet_DrawSectionTitle_Title} title - Title.
     *
     * @returns {void}
     *
     * @since 1.0.0
     */
    const drawSectionTitle: Lib_Pdf_Runner_RenderTimesheet_DrawSectionTitle = (title) => {
      const headingY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y;

      pdf.font('Helvetica-Bold').fontSize(9.5).fillColor('#1c1917');

      pdf.text(sanitizeText(title), margin, headingY, { width: contentWidth });

      const ruleY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y + 3;

      pdf.moveTo(margin, ruleY).lineTo(margin + contentWidth, ruleY).strokeColor('#e7e0d6').lineWidth(0.75).stroke();

      pdf.y = ruleY + 8;

      return;
    };

    // Top accent bar across page 1.
    pdf.save();

    pdf.rect(0, 0, pdf.page.width, 4).fill(palette['accent']);

    pdf.restore();

    // Executive header: optional company logo + company name + report title on left, status pill + metadata on right.
    const headerTopY: Lib_Pdf_Runner_RenderTimesheet_Number = 28;
    let brandTextX: Lib_Pdf_Runner_RenderTimesheet_Number = margin;
    let hasLogo: Lib_Pdf_Runner_RenderTimesheet_Bool = false;

    if (
      document['companyLogo'] !== undefined
      && document['companyLogo'] !== null
      && document['companyLogo'].length > 0
    ) {
      try {
        pdf.image(document['companyLogo'], margin, headerTopY + 1, {
          fit: [
            34,
            34,
          ],
          valign: 'center',
        });
        brandTextX = margin + 44;
        hasLogo = true;
      } catch {
        hasLogo = false;
      }
    }

    const headerRightWidth: Lib_Pdf_Runner_RenderTimesheet_Number = 185;
    const brandTextWidth: Lib_Pdf_Runner_RenderTimesheet_Number = contentWidth - headerRightWidth - (brandTextX - margin) - 12;

    pdf.font('Helvetica-Bold').fontSize(16).fillColor('#1c1917');

    pdf.text(sanitizeText(document['companyName']), brandTextX, headerTopY, { width: brandTextWidth });

    const titleY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y + 1;

    pdf.font('Helvetica').fontSize(9.5).fillColor('#57534e');

    pdf.text('Payroll Timesheet Summary', brandTextX, titleY, { width: brandTextWidth });

    const leftHeaderBottom: Lib_Pdf_Runner_RenderTimesheet_Number = Math.max(pdf.y, (hasLogo === true) ? headerTopY + 36 : headerTopY + 30);
    const pillLabel: Lib_Pdf_Runner_RenderTimesheet_String = (document['isDraft'] === true) ? 'DRAFT' : sanitizeText(document['revisionLabel']);

    pdf.font('Helvetica-Bold').fontSize(8);

    const pillTextWidth: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.widthOfString(pillLabel);
    const pillWidth: Lib_Pdf_Runner_RenderTimesheet_Number = Math.max(54, pillTextWidth + 20);
    const pillHeight: Lib_Pdf_Runner_RenderTimesheet_Number = 18;
    const pillX: Lib_Pdf_Runner_RenderTimesheet_Number = margin + contentWidth - pillWidth;
    const pillY: Lib_Pdf_Runner_RenderTimesheet_Number = headerTopY + 1;
    const pillFill: Lib_Pdf_Runner_RenderTimesheet_String = (document['isDraft'] === true) ? '#fef3c7' : palette['accentSoft'];
    const pillStroke: Lib_Pdf_Runner_RenderTimesheet_String = (document['isDraft'] === true) ? '#d97706' : palette['accentBorder'];
    const pillColor: Lib_Pdf_Runner_RenderTimesheet_String = (document['isDraft'] === true) ? '#92400e' : palette['accentStrong'];

    pdf.save();

    pdf.roundedRect(pillX, pillY, pillWidth, pillHeight, 4).fillAndStroke(pillFill, pillStroke);

    pdf.restore();

    pdf.font('Helvetica-Bold').fontSize(8).fillColor(pillColor);

    pdf.text(pillLabel, pillX, pillY + 5, {
      align: 'center',
      lineBreak: false,
      width: pillWidth,
    });

    pdf.font('Helvetica').fontSize(8).fillColor('#57534e');

    pdf.text(sanitizeText(`Pay period: ${document['payPeriodLabel']}`), margin + contentWidth - headerRightWidth, pillY + pillHeight + 6, {
      align: 'right',
      width: headerRightWidth,
    });

    pdf.font('Helvetica').fontSize(7.5).fillColor('#78716c');

    pdf.text(sanitizeText(`Generated: ${document['generatedAtLabel']}`), margin + contentWidth - headerRightWidth, pdf.y + 1, {
      align: 'right',
      width: headerRightWidth,
    });

    const headerBottomY: Lib_Pdf_Runner_RenderTimesheet_Number = Math.max(leftHeaderBottom, pdf.y) + 10;

    pdf.moveTo(margin, headerBottomY).lineTo(margin + contentWidth, headerBottomY).strokeColor('#d6cab8').lineWidth(0.75).stroke();

    pdf.y = headerBottomY + 10;

    // Subtle draft notice banner when the pay period is still open.
    if (document['isDraft'] === true) {
      const noticeY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y;
      const noticeHeight: Lib_Pdf_Runner_RenderTimesheet_Number = 22;

      pdf.save();

      pdf.roundedRect(margin, noticeY, contentWidth, noticeHeight, 4).fillAndStroke('#fdf8f0', '#e8d0a9');

      pdf.roundedRect(margin, noticeY, contentWidth, noticeHeight, 4).clip();

      pdf.rect(margin, noticeY, 3.5, noticeHeight).fill('#b45309');

      pdf.restore();

      pdf.font('Helvetica').fontSize(8).fillColor('#78350f');

      pdf.text(
        'Draft preview: figures are provisional and may change before this pay period is locked.',
        margin + 11,
        noticeY + 7,
        {
          lineBreak: false,
          width: contentWidth - 18,
        },
      );

      pdf.y = noticeY + noticeHeight + 10;
    }

    // Employee & schedule metadata card.
    const metaY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y;
    const metaHeight: Lib_Pdf_Runner_RenderTimesheet_Number = 40;

    pdf.save();

    pdf.roundedRect(margin, metaY, contentWidth, metaHeight, 5).fillAndStroke('#faf7f2', '#e7e0d6');

    pdf.restore();

    pdf.font('Helvetica-Bold').fontSize(11.5).fillColor('#1c1917');

    pdf.text(sanitizeText(document['employeeName']), margin + 12, metaY + 8, {
      lineBreak: false,
      width: 260,
    });

    pdf.font('Helvetica').fontSize(8).fillColor('#57534e');

    pdf.text(sanitizeText(`Payroll ID: ${document['payrollId']}`), margin + 12, metaY + 24, {
      lineBreak: false,
      width: 260,
    });

    pdf.font('Helvetica').fontSize(8).fillColor('#57534e');

    pdf.text(sanitizeText(`Workweek starts: ${document['workweekStartLabel']}`), margin + 272, metaY + 9, {
      align: 'right',
      lineBreak: false,
      width: contentWidth - 284,
    });

    pdf.text(sanitizeText(`Time zone: ${document['timeZoneLabel']}`), margin + 272, metaY + 23, {
      align: 'right',
      lineBreak: false,
      width: contentWidth - 284,
    });

    pdf.y = metaY + metaHeight + 12;

    // Horizontal KPI summary metrics strip (6 crisp aligned cards).
    const kpiCards: Lib_Pdf_Runner_RenderTimesheet_KpiCards = [
      {
        highlight: false,
        label: 'REGULAR',
        value: sanitizeText(document['periodTotals']['regular']),
      },
      {
        highlight: false,
        label: 'WEEKLY OT',
        value: sanitizeText(document['periodTotals']['weeklyOvertime']),
      },
      {
        highlight: false,
        label: 'PTO',
        value: sanitizeText(document['periodTotals']['pto']),
      },
      {
        highlight: false,
        label: 'SICK',
        value: sanitizeText(document['periodTotals']['sick']),
      },
      {
        highlight: false,
        label: 'HOLIDAY',
        value: sanitizeText(document['periodTotals']['holiday']),
      },
      {
        highlight: true,
        label: 'TOTAL PAID',
        value: sanitizeText(document['periodTotals']['total']),
      },
    ];
    const kpiGap: Lib_Pdf_Runner_RenderTimesheet_Number = 8;
    const kpiWidth: Lib_Pdf_Runner_RenderTimesheet_Number = (contentWidth - (kpiGap * (kpiCards.length - 1))) / kpiCards.length;
    const kpiHeight: Lib_Pdf_Runner_RenderTimesheet_Number = 44;
    const kpiY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y;

    for (let cardIndex = 0; cardIndex < kpiCards.length; cardIndex += 1) {
      const card: Lib_Pdf_Runner_RenderTimesheet_KpiCardMaybe = kpiCards[cardIndex];

      if (card === undefined) {
        continue;
      }

      const cardX: Lib_Pdf_Runner_RenderTimesheet_Number = margin + (cardIndex * (kpiWidth + kpiGap));
      const cardFill: Lib_Pdf_Runner_RenderTimesheet_String = (card['highlight'] === true) ? palette['accentSoft'] : '#ffffff';
      const cardStroke: Lib_Pdf_Runner_RenderTimesheet_String = (card['highlight'] === true) ? palette['accentBorder'] : '#e7e0d6';
      const labelColor: Lib_Pdf_Runner_RenderTimesheet_String = (card['highlight'] === true) ? palette['accentStrong'] : '#78716c';
      const valueColor: Lib_Pdf_Runner_RenderTimesheet_String = (card['highlight'] === true) ? palette['accent'] : '#1c1917';

      pdf.save();

      pdf.roundedRect(cardX, kpiY, kpiWidth, kpiHeight, 5).fillAndStroke(cardFill, cardStroke);

      pdf.restore();

      pdf.font('Helvetica-Bold').fontSize(6.5).fillColor(labelColor);

      pdf.text(card['label'], cardX + 6, kpiY + 8, {
        align: 'right',
        lineBreak: false,
        width: kpiWidth - 12,
      });

      pdf.font('Helvetica-Bold').fontSize(13).fillColor(valueColor);

      pdf.text(card['value'], cardX + 6, kpiY + 21, {
        align: 'right',
        lineBreak: false,
        width: kpiWidth - 12,
      });
    }

    pdf.y = kpiY + kpiHeight + 8;

    if (document['periodTotals']['roundingDiff'] !== null && document['periodTotals']['roundingDiff'] !== '') {
      pdf.font('Helvetica').fontSize(7.5).fillColor('#57534e');

      pdf.text(sanitizeText(`Rounding adjustment applied: ${document['periodTotals']['roundingDiff']}`), margin, pdf.y, { width: contentWidth });

      pdf.y += 3;
    }

    pdf.font('Helvetica').fontSize(7.5).fillColor('#78716c');

    pdf.text(sanitizeText(document['disclaimer']), margin, pdf.y, { width: contentWidth });

    pdf.y += 14;

    // Workweek tables.
    if (document['weeks'].length === 0) {
      pdf.save();

      pdf.roundedRect(margin, pdf.y, contentWidth, 30, 4).fillAndStroke('#faf7f2', '#e7e0d6');

      pdf.restore();

      pdf.font('Helvetica').fontSize(8.5).fillColor('#78716c');

      pdf.text('No time entries recorded in this pay period.', margin + 12, pdf.y + 10, { width: contentWidth - 24 });

      pdf.y += 40;
    }

    for (const week of document['weeks']) {
      ensureSpace(64);

      const weekHeadingY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y;

      pdf.font('Helvetica-Bold').fontSize(10).fillColor('#1c1917');

      pdf.text(sanitizeText(week['title']), margin, weekHeadingY, {
        lineBreak: false,
        width: 260,
      });

      if (week['badges'].length > 0) {
        let badgeRightX: Lib_Pdf_Runner_RenderTimesheet_Number = margin + contentWidth;

        pdf.font('Helvetica-Bold').fontSize(7);

        for (let badgeIndex = week['badges'].length - 1; badgeIndex >= 0; badgeIndex -= 1) {
          const badgeLabel: Lib_Pdf_Runner_RenderTimesheet_String = sanitizeText(week['badges'][badgeIndex] ?? '');

          if (badgeLabel === '') {
            continue;
          }

          const badgeWidth: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.widthOfString(badgeLabel) + 12;
          const badgeX: Lib_Pdf_Runner_RenderTimesheet_Number = badgeRightX - badgeWidth;

          pdf.save();

          pdf.roundedRect(badgeX, weekHeadingY - 1, badgeWidth, 14, 3).fillAndStroke('#f5efe6', '#e2cdb4');

          pdf.restore();

          pdf.font('Helvetica-Bold').fontSize(7).fillColor('#78350f');

          pdf.text(badgeLabel, badgeX, weekHeadingY + 2.5, {
            align: 'center',
            lineBreak: false,
            width: badgeWidth,
          });

          badgeRightX = badgeX - 6;
        }
      }

      pdf.y = weekHeadingY + 18;

      drawTableHeader();

      for (let rowIndex = 0; rowIndex < week['rows'].length; rowIndex += 1) {
        const row: Lib_Pdf_Runner_RenderTimesheet_RowMaybe = week['rows'][rowIndex];

        if (row === undefined) {
          continue;
        }

        const cells: Lib_Pdf_Runner_RenderTimesheet_Cells = [
          sanitizeText(row['date']),
          sanitizeText(row['day']),
          sanitizeText(row['type']),
          sanitizeText(row['clockIn']),
          sanitizeText(row['clockOut']),
          sanitizeText(row['breaks']),
          sanitizeText(row['hours']),
          sanitizeText(row['notes']),
        ];

        pdf.font('Helvetica').fontSize(8.25);

        let maxRowHeight: Lib_Pdf_Runner_RenderTimesheet_Number = 22;

        for (let colIndex = 0; colIndex < columns.length; colIndex += 1) {
          const column: Lib_Pdf_Runner_RenderTimesheet_ColumnMaybe = columns[colIndex];
          const textValue: Lib_Pdf_Runner_RenderTimesheet_String = cells[colIndex] ?? '';

          if (column !== undefined && textValue !== '') {
            const measured: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.heightOfString(textValue, { width: column['width'] - 10 }) + 11;

            if (measured > maxRowHeight) {
              maxRowHeight = measured;
            }
          }
        }

        if (pdf.y + maxRowHeight > bottomLimit) {
          pdf.addPage();

          drawContinuationHeader();

          drawTableHeader();
        }

        const rowY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y;

        if (rowIndex % 2 === 1) {
          pdf.save();

          pdf.rect(margin, rowY, contentWidth, maxRowHeight).fill('#fcfaf7');

          pdf.restore();
        }

        let cellX: Lib_Pdf_Runner_RenderTimesheet_Number = margin + 5;

        for (let colIndex = 0; colIndex < columns.length; colIndex += 1) {
          const column: Lib_Pdf_Runner_RenderTimesheet_ColumnMaybe = columns[colIndex];
          const textValue: Lib_Pdf_Runner_RenderTimesheet_String = cells[colIndex] ?? '';

          if (column !== undefined) {
            const isHoursCol: Lib_Pdf_Runner_RenderTimesheet_Bool = colIndex === 6;
            const isPlaceholder: Lib_Pdf_Runner_RenderTimesheet_Bool = textValue === '-';

            if (isHoursCol === true) {
              pdf.font('Helvetica-Bold').fontSize(8.5).fillColor('#1c1917');
            } else if (isPlaceholder === true) {
              pdf.font('Helvetica').fontSize(8.25).fillColor('#a8a29e');
            } else {
              pdf.font('Helvetica').fontSize(8.25).fillColor('#292524');
            }

            pdf.text(textValue, cellX, rowY + 6, {
              align: column['align'],
              width: column['width'] - 10,
            });

            cellX += column['width'];
          }
        }

        pdf.moveTo(margin, rowY + maxRowHeight).lineTo(margin + contentWidth, rowY + maxRowHeight).strokeColor('#e7e0d6').lineWidth(0.5).stroke();

        pdf.y = rowY + maxRowHeight;
      }

      // Bold Totals summary row at the bottom of the workweek table.
      ensureSpace(28);

      const totalsY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y;
      const totalsHeight: Lib_Pdf_Runner_RenderTimesheet_Number = 24;

      pdf.save();

      pdf.rect(margin, totalsY, contentWidth, totalsHeight).fill('#f3e9dc');

      pdf.moveTo(margin, totalsY).lineTo(margin + contentWidth, totalsY).strokeColor('#d6cab8').lineWidth(0.75).stroke();

      pdf.moveTo(margin, totalsY + totalsHeight).lineTo(margin + contentWidth, totalsY + totalsHeight).strokeColor('#a89984').lineWidth(0.75).stroke();

      pdf.restore();

      pdf.font('Helvetica-Bold').fontSize(8).fillColor('#1c1917');

      pdf.text('TOTALS', margin + 6, totalsY + 8, {
        lineBreak: false,
        width: 54,
      });

      pdf.font('Helvetica').fontSize(7.75).fillColor('#44403c');

      pdf.text(sanitizeText(formatCompactTotals(week['totals'])), margin + 62, totalsY + 8, {
        lineBreak: false,
        width: hoursColumnRightX - (margin + 62) - 52,
      });

      pdf.font('Helvetica-Bold').fontSize(9).fillColor('#1c1917');

      pdf.text(sanitizeText(week['totals']['total']), hoursColumnRightX - 48 + 5, totalsY + 7.5, {
        align: 'right',
        lineBreak: false,
        width: 38,
      });

      pdf.y = totalsY + totalsHeight + 16;
    }

    // Revision changes (locked multi-revision PDFs).
    if (document['revisionChanges'].length > 0) {
      ensureSpace(46);

      drawSectionTitle(resolveRevisionChangesTitle(document['revisionLabel']));

      pdf.font('Helvetica').fontSize(8.25).fillColor('#292524');

      for (const line of document['revisionChanges']) {
        const bulletText: Lib_Pdf_Runner_RenderTimesheet_String = sanitizeText(`- ${line}`);
        const bulletHeight: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.heightOfString(bulletText, { width: contentWidth - 10 }) + 4;

        ensureSpace(bulletHeight + 2);

        pdf.text(bulletText, margin + 6, pdf.y, { width: contentWidth - 10 });

        pdf.y += 3;
      }

      pdf.y += 10;
    }

    // Manager changes audit trail.
    ensureSpace(44);

    drawSectionTitle('Changes');

    if (document['changes'].length === 0) {
      pdf.font('Helvetica').fontSize(8.25).fillColor('#78716c');

      pdf.text('No manager changes recorded in this pay period.', margin, pdf.y, { width: contentWidth });

      pdf.y += 14;
    } else {
      for (const change of document['changes']) {
        const changeLine: Lib_Pdf_Runner_RenderTimesheet_String = sanitizeText(
          `${change['date']}  |  ${change['field']}: ${change['before']} -> ${change['after']}  |  Reason: ${change['reason']}  |  By: ${change['changedBy']} (${change['changedAt']})`,
        );

        pdf.font('Helvetica').fontSize(8).fillColor('#292524');

        const lineHeight: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.heightOfString(changeLine, { width: contentWidth - 16 }) + 10;

        ensureSpace(lineHeight + 4);

        const rowY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y;

        pdf.save();

        pdf.roundedRect(margin, rowY, contentWidth, lineHeight, 3).fillAndStroke('#faf7f2', '#e7e0d6');

        pdf.restore();

        pdf.font('Helvetica').fontSize(8).fillColor('#292524');

        pdf.text(changeLine, margin + 8, rowY + 5, { width: contentWidth - 16 });

        pdf.y = rowY + lineHeight + 5;
      }

      pdf.y += 8;
    }

    // Approvals card.
    ensureSpace(84);

    drawSectionTitle('Approvals');

    const approvalRows: Lib_Pdf_Runner_RenderTimesheet_ApprovalRows = [
      {
        label: 'Employee confirmation',
        value: sanitizeText(document['approval']['confirmedLine']),
      },
      {
        label: 'Manager approval',
        value: sanitizeText(document['approval']['approvedLine']),
      },
      {
        label: 'Pay period lock',
        value: sanitizeText(document['approval']['lockedLine']),
      },
    ];
    const approvalCardY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y;
    const approvalRowHeight: Lib_Pdf_Runner_RenderTimesheet_Number = 18;
    const approvalCardHeight: Lib_Pdf_Runner_RenderTimesheet_Number = (approvalRows.length * approvalRowHeight) + 10;

    pdf.save();

    pdf.roundedRect(margin, approvalCardY, contentWidth, approvalCardHeight, 5).fillAndStroke('#faf7f2', '#e7e0d6');

    pdf.restore();

    for (let idx = 0; idx < approvalRows.length; idx += 1) {
      const item: Lib_Pdf_Runner_RenderTimesheet_ApprovalRowMaybe = approvalRows[idx];

      if (item === undefined) {
        continue;
      }

      const itemY: Lib_Pdf_Runner_RenderTimesheet_Number = approvalCardY + 7 + (idx * approvalRowHeight);

      pdf.font('Helvetica-Bold').fontSize(8).fillColor('#57534e');

      pdf.text(item['label'], margin + 12, itemY, {
        lineBreak: false,
        width: 120,
      });

      pdf.font('Helvetica').fontSize(8.25).fillColor('#1c1917');

      pdf.text(item['value'], margin + 136, itemY, {
        lineBreak: false,
        width: contentWidth - 148,
      });
    }

    pdf.y = approvalCardY + approvalCardHeight + 16;

    // Optional signature lines block.
    if (document['showSignatureLines'] === true) {
      ensureSpace(72);

      const sigY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.y + 24;
      const halfWidth: Lib_Pdf_Runner_RenderTimesheet_Number = (contentWidth - 28) / 2;
      const dateWidth: Lib_Pdf_Runner_RenderTimesheet_Number = 84;
      const sigWidth: Lib_Pdf_Runner_RenderTimesheet_Number = halfWidth - dateWidth - 10;

      pdf.moveTo(margin, sigY).lineTo(margin + sigWidth, sigY).strokeColor('#a89984').lineWidth(0.75).stroke();

      pdf.moveTo(margin + sigWidth + 10, sigY).lineTo(margin + halfWidth, sigY).stroke();

      const rightX: Lib_Pdf_Runner_RenderTimesheet_Number = margin + halfWidth + 28;

      pdf.moveTo(rightX, sigY).lineTo(rightX + sigWidth, sigY).stroke();

      pdf.moveTo(rightX + sigWidth + 10, sigY).lineTo(rightX + halfWidth, sigY).stroke();

      pdf.font('Helvetica').fontSize(7.75).fillColor('#57534e');

      pdf.text('Employee signature', margin, sigY + 5, { width: sigWidth });

      pdf.text('Date', margin + sigWidth + 10, sigY + 5, { width: dateWidth });

      pdf.text('Manager signature', rightX, sigY + 5, { width: sigWidth });

      pdf.text('Date', rightX + sigWidth + 10, sigY + 5, { width: dateWidth });
    }

    // Walk buffered pages after layout finishes to stamp clean left/right footers on every page.
    const range: Lib_Pdf_Runner_RenderTimesheet_Range = pdf.bufferedPageRange();

    for (let offset = 0; offset < range['count']; offset += 1) {
      pdf.switchToPage(range['start'] + offset);

      const footerY: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.page.height - 32;
      const savedBottomMargin: Lib_Pdf_Runner_RenderTimesheet_Number = pdf.page.margins.bottom;

      pdf.page.margins.bottom = 0;

      pdf.save();

      pdf.moveTo(margin, footerY - 7).lineTo(margin + contentWidth, footerY - 7).strokeColor('#e7e0d6').lineWidth(0.75).stroke();

      pdf.font('Helvetica').fontSize(7.5).fillColor('#78716c');

      pdf.text(
        sanitizeText(`Document #${String(document['documentNumber'])}  |  Generated ${document['generatedAtLabel']}`),
        margin,
        footerY,
        {
          align: 'left',
          lineBreak: false,
          width: contentWidth - 110,
        },
      );

      pdf.font('Helvetica-Bold').fontSize(7.5).fillColor('#57534e');

      pdf.text(
        sanitizeText(`Page ${String(offset + 1)} of ${String(range['count'])}`),
        margin + contentWidth - 110,
        footerY,
        {
          align: 'right',
          lineBreak: false,
          width: 110,
        },
      );

      pdf.restore();

      pdf.page.margins.bottom = savedBottomMargin;
    }

    pdf.end();

    return finished;
  }
}

/**
 * Lib - Pdf - Format Compact Totals.
 *
 * Builds a concise category breakdown for each workweek's bold Totals summary
 * row, appending rounding differences only when rounding changed the total.
 *
 * @param {Lib_Pdf_FormatCompactTotals_Totals} totals - Totals.
 *
 * @returns {Lib_Pdf_FormatCompactTotals_Returns}
 *
 * @since 1.0.0
 */
function formatCompactTotals(totals: Lib_Pdf_FormatCompactTotals_Totals): Lib_Pdf_FormatCompactTotals_Returns {
  const parts: Lib_Pdf_FormatCompactTotals_Parts = [
    `Reg ${totals['regular']}`,
    `OT ${totals['weeklyOvertime']}`,
    `PTO ${totals['pto']}`,
    `Sick ${totals['sick']}`,
    `Hol ${totals['holiday']}`,
  ];

  if (totals['roundingDiff'] !== null && totals['roundingDiff'] !== '') {
    parts.push(`Rounding ${totals['roundingDiff']}`);
  }

  return parts.join('  |  ');
}

/**
 * Lib - Pdf - Resolve Revision Changes Title.
 *
 * Derives the "Changes since revision N" heading from a locked Revision label
 * so multi-revision PDFs identify the immediately preceding locked snapshot.
 *
 * @param {Lib_Pdf_ResolveRevisionChangesTitle_RevisionLabel} revisionLabel - Revision label.
 *
 * @returns {Lib_Pdf_ResolveRevisionChangesTitle_Returns}
 *
 * @since 1.0.0
 */
function resolveRevisionChangesTitle(revisionLabel: Lib_Pdf_ResolveRevisionChangesTitle_RevisionLabel): Lib_Pdf_ResolveRevisionChangesTitle_Returns {
  const parts: Lib_Pdf_ResolveRevisionChangesTitle_Parts = revisionLabel.trim().split(' ');
  const revisionNumber: Lib_Pdf_ResolveRevisionChangesTitle_RevisionNumber = Number(parts[parts.length - 1]);

  if (Number.isInteger(revisionNumber) === true && revisionNumber >= 2) {
    return `Changes since revision ${String(revisionNumber - 1)}`;
  }

  return 'Changes since last revision';
}

/**
 * Lib - Pdf - Sanitize Text.
 *
 * Normalizes arrows, non-breaking spaces, and non-breaking hyphens into
 * WinAnsi-safe equivalents so Helvetica renders every line cleanly without glyphs
 * dropping out in PDF viewers.
 *
 * @param {Lib_Pdf_SanitizeText_Text} text - Text.
 *
 * @returns {Lib_Pdf_SanitizeText_Returns}
 *
 * @since 1.0.0
 */
function sanitizeText(text: Lib_Pdf_SanitizeText_Text): Lib_Pdf_SanitizeText_Returns {
  return text
    .replaceAll('\u2192', '->')
    .replaceAll('\u2011', '-')
    .replaceAll('\u00A0', ' ')
    .replaceAll('\u00B7', '|');
}
