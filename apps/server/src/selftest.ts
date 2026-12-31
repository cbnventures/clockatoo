import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';

import { Runner as Database } from './lib/database.js';
import { Runner as Image } from './lib/image.js';
import { Runner as Pdf } from './lib/pdf.js';
import { Runner as Qr } from './lib/qr.js';
import { Runner as Spreadsheet } from './lib/spreadsheet.js';
import { createTestCard } from './lib/test-card.js';

import type {
  Selftest_CheckDatabase_BackupPath,
  Selftest_CheckDatabase_Copy,
  Selftest_CheckDatabase_Database,
  Selftest_CheckDatabase_Directory,
  Selftest_CheckDatabase_Doubled,
  Selftest_CheckDatabase_JournalMode,
  Selftest_CheckDatabase_Returns,
  Selftest_CheckDatabase_Rows,
  Selftest_CheckDatabase_Version,
  Selftest_CheckPdf_Pages,
  Selftest_CheckPdf_Pdf,
  Selftest_CheckPdf_Returns,
  Selftest_CheckPdf_Text,
  Selftest_CheckPhoto_Average,
  Selftest_CheckPhoto_Durations,
  Selftest_CheckPhoto_Photo,
  Selftest_CheckPhoto_Returns,
  Selftest_CheckPhoto_StartedAt,
  Selftest_CheckPhoto_Upload,
  Selftest_CheckQrCode_Address,
  Selftest_CheckQrCode_Returns,
  Selftest_CheckQrCode_Svg,
  Selftest_CheckQrCode_Symbol,
  Selftest_CheckSpreadsheet_Returns,
  Selftest_CheckSpreadsheet_Xlsx,
  Selftest_FormatReport_Environment,
  Selftest_FormatReport_Lines,
  Selftest_FormatReport_NameWidth,
  Selftest_FormatReport_Report,
  Selftest_FormatReport_Returns,
  Selftest_FormatReport_Status,
  Selftest_FormatReport_Summary,
  Selftest_RejectsOrphanPunch_Database,
  Selftest_RejectsOrphanPunch_Returns,
  Selftest_RunCheck_Check,
  Selftest_RunCheck_Detail,
  Selftest_RunCheck_Returns,
  Selftest_RunCheck_StartedAt,
  Selftest_RunSelftest_Checks,
  Selftest_RunSelftest_Results,
  Selftest_RunSelftest_Returns,
  Selftest_SelftestChecks,
} from './types/selftest.d.ts';

/**
 * Selftest - Checks.
 *
 * One check per library the app depends on. They run on the target machine,
 * including CPUs without AVX, before an image is trusted there.
 *
 * @since 1.0.0
 */
export const selftestChecks: Selftest_SelftestChecks = [
  {
    name: 'Database',
    run: checkDatabase,
  },
  {
    name: 'Photo re-encoding',
    run: checkPhoto,
  },
  {
    name: 'PDF',
    run: checkPdf,
  },
  {
    name: 'Spreadsheet',
    run: checkSpreadsheet,
  },
  {
    name: 'QR code',
    run: checkQrCode,
  },
];

/**
 * Selftest - Run Selftest.
 *
 * Runs every check and collects a result for each one. A failing check never
 * stops the others, so one run shows everything that is wrong.
 *
 * @param {Selftest_RunSelftest_Checks} checks - Checks.
 *
 * @returns {Selftest_RunSelftest_Returns}
 *
 * @since 1.0.0
 */
export async function runSelftest(checks: Selftest_RunSelftest_Checks): Selftest_RunSelftest_Returns {
  const results: Selftest_RunSelftest_Results = [];

  // Checks run one after another so each duration measures that check alone.
  await checks.reduce(async (previous, check) => {
    await previous;

    results.push(await runCheck(check));

    return;
  }, Promise.resolve());

  return {
    failedCount: results.filter((result) => result['passed'] === false).length,
    results,
  };
}

/**
 * Selftest - Format Report.
 *
 * Turns a run into the text the command prints: the Node.js version, one
 * line per check with its time, and a closing summary.
 *
 * @param {Selftest_FormatReport_Report}      report      - Report.
 * @param {Selftest_FormatReport_Environment} environment - Environment.
 *
 * @returns {Selftest_FormatReport_Returns}
 *
 * @since 1.0.0
 */
export function formatReport(report: Selftest_FormatReport_Report, environment: Selftest_FormatReport_Environment): Selftest_FormatReport_Returns {
  const nameWidth: Selftest_FormatReport_NameWidth = Math.max(...report['results'].map((result) => result['name'].length));
  const lines: Selftest_FormatReport_Lines = [
    'Clockatoo self-test',
    `Node.js ${environment['nodeVersion']} on ${environment['platform']} (${environment['architecture']})`,
    '',
  ];

  for (const result of report['results']) {
    const status: Selftest_FormatReport_Status = (result['passed'] === true) ? 'Passed' : 'Failed';

    lines.push(`${status}  ${result['name'].padEnd(nameWidth)}  ${result['detail']} (${Math.round(result['durationInMilliseconds'])} ms)`);
  }

  const summary: Selftest_FormatReport_Summary = (report['failedCount'] === 0) ? `All ${report['results'].length} checks passed.` : `${report['failedCount']} of ${report['results'].length} checks failed.`;

  lines.push('', summary, '');

  return lines.join('\n');
}

/**
 * Selftest - Check Database.
 *
 * Exercises the SQLite features the app relies on in a throwaway folder:
 * write-ahead logging, foreign keys, a JavaScript function, and backups.
 *
 * @returns {Selftest_CheckDatabase_Returns}
 *
 * @since 1.0.0
 */
async function checkDatabase(): Selftest_CheckDatabase_Returns {
  const directory: Selftest_CheckDatabase_Directory = await mkdtemp(join(tmpdir(), 'clockatoo-selftest-'));
  const backupPath: Selftest_CheckDatabase_BackupPath = join(directory, 'backup.sqlite');
  let version: Selftest_CheckDatabase_Version = '';

  try {
    const database: Selftest_CheckDatabase_Database = new Database(join(directory, 'records.sqlite'));

    try {
      const journalMode: Selftest_CheckDatabase_JournalMode = database.get('PRAGMA journal_mode;', []);

      if (journalMode === undefined || journalMode['journal_mode'] !== 'wal') {
        throw new Error('SQLite did not turn on write-ahead logging.');
      }

      database.exec('CREATE TABLE people (id INTEGER PRIMARY KEY, display_name TEXT NOT NULL);');

      database.exec('CREATE TABLE punches (id INTEGER PRIMARY KEY, person_id INTEGER NOT NULL REFERENCES people (id));');

      database.run('INSERT INTO people (display_name) VALUES (?);', ['José Núñez']);

      if (rejectsOrphanPunch(database) === false) {
        throw new Error('SQLite did not enforce foreign keys.');
      }

      database.defineFunction('selftest_double', (value) => Number(value) * 2);

      const doubled: Selftest_CheckDatabase_Doubled = database.get('SELECT selftest_double(?) AS value;', [21]);

      if (doubled === undefined || doubled['value'] !== 42) {
        throw new Error('SQLite could not call a JavaScript function.');
      }

      await database.backupTo(backupPath);

      version = database.sqliteVersion();
    } finally {
      database.close();
    }

    const copy: Selftest_CheckDatabase_Copy = new Database(backupPath);

    try {
      const rows: Selftest_CheckDatabase_Rows = copy.all('SELECT display_name FROM people;', []);

      if (rows.length !== 1) {
        throw new Error('The backup copy is missing rows.');
      }
    } finally {
      copy.close();
    }
  } finally {
    await rm(directory, {
      force: true,
      recursive: true,
    });
  }

  return `SQLite ${version}`;
}

/**
 * Selftest - Check Pdf.
 *
 * Writes a one-page PDF with accented names, the way timesheets carry them,
 * and checks that the file is complete.
 *
 * @returns {Selftest_CheckPdf_Returns}
 *
 * @since 1.0.0
 */
async function checkPdf(): Selftest_CheckPdf_Returns {
  const pdf: Selftest_CheckPdf_Pdf = await Pdf.renderText({
    title: 'Clockatoo self-test',
    lines: [
      'José Núñez',
      'Zoë Ångström',
    ],
  });
  const text: Selftest_CheckPdf_Text = pdf.toString('latin1');
  const pages: Selftest_CheckPdf_Pages = text.split('/Type /Page\n').length - 1;

  if (
    text.startsWith('%PDF-') === false
    || text.trimEnd().endsWith('%%EOF') === false
    || pages !== 1
  ) {
    throw new Error('The PDF file is incomplete.');
  }

  return `${pages} page, ${Math.ceil(pdf.length / 1024)} KB`;
}

/**
 * Selftest - Check Photo.
 *
 * Re-encodes a full-size 1,600 x 1,200 test card three times and reports the
 * average time, the number that decides whether the JPEG codec is fast enough.
 *
 * @returns {Selftest_CheckPhoto_Returns}
 *
 * @since 1.0.0
 */
function checkPhoto(): Selftest_CheckPhoto_Returns {
  const upload: Selftest_CheckPhoto_Upload = Image.encodeRgba(createTestCard(1600, 1200), 1600, 1200, 90);
  const durations: Selftest_CheckPhoto_Durations = [];
  let photo: Selftest_CheckPhoto_Photo = undefined;

  for (let run = 0; run < 3; run += 1) {
    const startedAt: Selftest_CheckPhoto_StartedAt = performance.now();

    photo = Image.reencodeJpeg(upload);

    durations.push(performance.now() - startedAt);
  }

  if (
    photo === undefined
    || photo['width'] !== 800
    || photo['height'] !== 600
  ) {
    throw new Error('The re-encoded photo is not 800 x 600 pixels.');
  }

  const average: Selftest_CheckPhoto_Average = durations.reduce((total, duration) => total + duration, 0) / durations.length;

  return `1600 x 1200 to 800 x 600 in ${Math.round(average)} ms each, 3 runs`;
}

/**
 * Selftest - Check Qr Code.
 *
 * Draws the QR code for a sample address and checks that the symbol size
 * matches its version, as the QR code standard requires.
 *
 * @returns {Selftest_CheckQrCode_Returns}
 *
 * @since 1.0.0
 */
async function checkQrCode(): Selftest_CheckQrCode_Returns {
  const address: Selftest_CheckQrCode_Address = 'https://clock.example.com/clock';
  const svg: Selftest_CheckQrCode_Svg = await Qr.toSvg(address);
  const symbol: Selftest_CheckQrCode_Symbol = Qr.inspect(address);

  if (
    svg.startsWith('<svg') === false
    || symbol['size'] !== 17 + (4 * symbol['version'])
  ) {
    throw new Error('The QR code is malformed.');
  }

  return `version ${symbol['version']}, ${symbol['size']} x ${symbol['size']} modules`;
}

/**
 * Selftest - Check Spreadsheet.
 *
 * Writes a two-sheet Excel workbook with text, number, and date cells and
 * checks that the file is a complete workbook archive.
 *
 * @returns {Selftest_CheckSpreadsheet_Returns}
 *
 * @since 1.0.0
 */
async function checkSpreadsheet(): Selftest_CheckSpreadsheet_Returns {
  const xlsx: Selftest_CheckSpreadsheet_Xlsx = await Spreadsheet.renderWorkbook([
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

  // An Excel workbook is a ZIP archive, which starts with the bytes "PK".
  if (
    xlsx[0] !== 80
    || xlsx[1] !== 75
    || xlsx.includes('xl/workbook.xml') === false
  ) {
    throw new Error('The Excel file is incomplete.');
  }

  return `2 sheets, ${Math.ceil(xlsx.length / 1024)} KB`;
}

/**
 * Selftest - Rejects Orphan Punch.
 *
 * Tries to save a punch for a person who does not exist. SQLite must refuse
 * it when foreign keys are enforced.
 *
 * @param {Selftest_RejectsOrphanPunch_Database} database - Database.
 *
 * @returns {Selftest_RejectsOrphanPunch_Returns}
 *
 * @since 1.0.0
 */
function rejectsOrphanPunch(database: Selftest_RejectsOrphanPunch_Database): Selftest_RejectsOrphanPunch_Returns {
  try {
    database.run('INSERT INTO punches (person_id) VALUES (?);', [99]);
  } catch (error) {
    // Only the foreign key error counts. Any other failure, such as a missing table, proves nothing.
    return (error instanceof Error && error.message.includes('FOREIGN KEY constraint failed') === true);
  }

  return false;
}

/**
 * Selftest - Run Check.
 *
 * Times one check and turns its outcome into a result. A thrown error becomes
 * a failed result that carries the error message.
 *
 * @param {Selftest_RunCheck_Check} check - Check.
 *
 * @returns {Selftest_RunCheck_Returns}
 *
 * @since 1.0.0
 */
async function runCheck(check: Selftest_RunCheck_Check): Selftest_RunCheck_Returns {
  const startedAt: Selftest_RunCheck_StartedAt = performance.now();

  try {
    const detail: Selftest_RunCheck_Detail = await check.run();

    return {
      detail,
      durationInMilliseconds: performance.now() - startedAt,
      name: check['name'],
      passed: true,
    };
  } catch (error) {
    return {
      detail: (error instanceof Error) ? error.message : String(error),
      durationInMilliseconds: performance.now() - startedAt,
      name: check['name'],
      passed: false,
    };
  }
}
