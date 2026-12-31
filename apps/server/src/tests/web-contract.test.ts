import {
  readdirSync,
  readFileSync,
  statSync,
} from 'node:fs';
import {
  join,
  resolve,
} from 'node:path';

import {
  describe,
  expect,
  it,
} from 'vitest';

import type {
  Tests_WebContract_WalkFiles_Directory,
  Tests_WebContract_WalkFiles_Entries,
  Tests_WebContract_WalkFiles_FullPath,
  Tests_WebContract_WalkFiles_Results,
  Tests_WebContract_WalkFiles_Returns,
  Tests_WebContract_WebContracts_Content,
  Tests_WebContract_WebContracts_Files,
  Tests_WebContract_WebContracts_FormTag,
  Tests_WebContract_WebContracts_Index,
  Tests_WebContract_WebContracts_RouteFiles,
  Tests_WebContract_WebContracts_SchemaBlock,
  Tests_WebContract_WebContracts_TagEnd,
  Tests_WebContract_WebContracts_UnsafeKeys,
} from '../types/tests/web-contract.test.d.ts';

/**
 * Tests - Web Contract - Walk Files.
 *
 * Recursively collects every TypeScript and TSX source file inside a folder
 * so contract checks cover every new screen automatically.
 *
 * @param {Tests_WebContract_WalkFiles_Directory} directory - Directory.
 *
 * @returns {Tests_WebContract_WalkFiles_Returns}
 *
 * @since 1.0.0
 */
function walkFiles(directory: Tests_WebContract_WalkFiles_Directory): Tests_WebContract_WalkFiles_Returns {
  const results: Tests_WebContract_WalkFiles_Results = [];
  const entries: Tests_WebContract_WalkFiles_Entries = readdirSync(directory);

  for (const entry of entries) {
    const fullPath: Tests_WebContract_WalkFiles_FullPath = join(directory, entry);

    if (statSync(fullPath).isDirectory() === true) {
      results.push(...walkFiles(fullPath));
    } else if (fullPath.endsWith('.tsx') === true || fullPath.endsWith('.ts') === true) {
      results.push(fullPath);
    }
  }

  return results;
}

/**
 * Tests - Web Contract - Web Contracts.
 *
 * Enforces UI and legal guardrails across every web view and route file:
 * novalidate on every form, zero file inputs or native selects, zero raw HTML
 * injection, zero face-detection APIs, and zero PII in route query strings.
 *
 * @since 1.0.0
 */
describe('webContracts', () => {
  it('enforces novalidate on every form and forbids file pickers, native selects, dialogs, and biometrics', () => {
    const webFiles: Tests_WebContract_WebContracts_Files = walkFiles(resolve(process.cwd(), 'src/web'));

    expect(webFiles.length).toBeGreaterThan(0);

    for (const file of webFiles) {
      const content: Tests_WebContract_WebContracts_Content = readFileSync(file, 'utf8');

      // Every <form> element must specify noValidate.
      let cursor: Tests_WebContract_WebContracts_Index = content.indexOf('<form');

      while (cursor !== -1) {
        const tagEnd: Tests_WebContract_WebContracts_TagEnd = content.indexOf('>', cursor);
        const formTag: Tests_WebContract_WebContracts_FormTag = content.slice(cursor, tagEnd + 1);

        expect(formTag, `Missing noValidate in ${file}`).toContain('noValidate');

        cursor = content.indexOf('<form', tagEnd + 1);
      }

      // Zero photo-library file pickers anywhere except the admin-only CompanyLogoField.
      if (file.endsWith('company-logo-field.tsx') === false) {
        expect(content, `File input found in ${file}`).not.toContain('type="file"');

        expect(content, `File input found in ${file}`).not.toContain('type=\'file\'');
      }

      // Zero native selects, native date/time pickers, or browser blocking dialogs.
      expect(content, `Native select found in ${file}`).not.toContain('<select');

      expect(content, `Native date picker found in ${file}`).not.toContain('type="date"');

      expect(content, `Native date picker found in ${file}`).not.toContain('type=\'date\'');

      expect(content, `Native time picker found in ${file}`).not.toContain('type="time"');

      expect(content, `Native time picker found in ${file}`).not.toContain('type=\'time\'');

      expect(content, `Native datetime picker found in ${file}`).not.toContain('type="datetime-local"');

      expect(content, `window.alert found in ${file}`).not.toContain('window.alert(');

      expect(content, `window.confirm found in ${file}`).not.toContain('window.confirm(');

      expect(content, `dangerouslySetInnerHTML found in ${file}`).not.toContain('dangerouslySetInnerHTML');

      // Zero face-detection or speech-recognition browser APIs.
      expect(content, `FaceDetector found in ${file}`).not.toContain('FaceDetector');

      expect(content, `SpeechRecognition found in ${file}`).not.toContain('SpeechRecognition');
    }

    return;
  });

  it('never reads sensitive tokens, passwords, photos, or coordinates from URL query strings', () => {
    const routeFiles: Tests_WebContract_WebContracts_RouteFiles = walkFiles(resolve(process.cwd(), 'src/routes'));
    const unsafeKeys: Tests_WebContract_WebContracts_UnsafeKeys = [
      'token:',
      'password:',
      'pin:',
      'photo:',
      'photoBase64:',
      'latitude:',
      'longitude:',
      'accuracy:',
      'clientIp:',
      'address:',
      'firstName:',
      'lastName:',
      'displayName:',
      'signInName:',
      'email:',
      'phone:',
      'note:',
      'reason:',
    ];

    expect(routeFiles.length).toBeGreaterThan(0);

    for (const file of routeFiles) {
      const content: Tests_WebContract_WebContracts_Content = readFileSync(file, 'utf8');

      expect(content, `Unexpected req.query access in ${file}`).not.toContain('req.query');

      expect(content, `Direct request.query property access in ${file}`).not.toContain('request.query.');

      expect(content, `Direct request.query bracket access in ${file}`).not.toContain('request.query[');

      if (content.includes('request.query') === true) {
        expect(content, `request.query must pass through parseSafeQuery in ${file}`).toContain('parseSafeQuery(request.query,');

        expect(content, `Query schema must call .strict() in ${file}`).toContain('.strict()');

        const schemaStart: Tests_WebContract_WebContracts_Index = content.indexOf('QuerySchema');
        const schemaEnd: Tests_WebContract_WebContracts_TagEnd = content.indexOf('.strict()', schemaStart);

        if (schemaStart !== -1 && schemaEnd !== -1) {
          const schemaBlock: Tests_WebContract_WebContracts_SchemaBlock = content.slice(schemaStart, schemaEnd);

          for (const key of unsafeKeys) {
            expect(schemaBlock, `Sensitive query key ${key} found in ${file}`).not.toContain(key);
          }
        }
      }
    }

    return;
  });

  it('matches Outpost auth, startup, and 2FA screen parity without example placeholders', () => {
    const authSource: Tests_WebContract_WebContracts_Content = readFileSync(resolve(process.cwd(), 'src/web/views/auth-view.tsx'), 'utf8');
    const appSource: Tests_WebContract_WebContracts_Content = readFileSync(resolve(process.cwd(), 'src/web/app.tsx'), 'utf8');

    expect((authSource.split('id="first-admin-code"')[1] ?? '').split('/>')[0]).toContain('placeholder="XXXXX-XXXXX-XXXXX"');

    expect((authSource.split('id="sign-in-second-factor"')[1] ?? '').split('/>')[0]).toContain('placeholder="123456 or XXXXX-XXXXX"');

    expect(authSource).not.toContain('placeholder="Jane"');

    expect(authSource).not.toContain('placeholder="Doe"');

    expect(authSource).not.toContain('placeholder="jane"');

    expect(authSource).not.toContain('placeholder="maple-river-cobalt-12"');

    expect(authSource).not.toContain('Back to time clock');

    expect(authSource).toContain('Use your account to continue.');

    expect(authSource).toContain('Please wait…');

    expect(authSource).toContain('text-button auth-back');

    expect(authSource).toContain('Start over');

    expect(appSource).toContain('Opening Clockatoo');

    return;
  });

  return;
});
