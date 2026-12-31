import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  describe,
  expect,
  it,
} from 'vitest';

import type {
  Tests_TimesheetsUi_Content,
  Tests_TimesheetsUi_Section,
} from '../types/tests/timesheets-ui.test.d.ts';

/**
 * Tests - Timesheets UI - Timesheets UI Contracts.
 *
 * Verifies that Timesheets separates the All / Needs approval filter toggle
 * from the period action buttons and renders Export payroll files inside a
 * standard accessible modal dialog instead of an inline panel.
 *
 * @since 1.0.0
 */
describe('timesheetsUiContracts', () => {
  it('keeps Needs approval out of the action-button row and renders an All / Needs approval filter pill group', () => {
    const viewSource: Tests_TimesheetsUi_Content = readFileSync(resolve(process.cwd(), 'src/web/views/timesheets-view.tsx'), 'utf8');
    const actionsSection: Tests_TimesheetsUi_Section = (viewSource.split('className="timesheets-toolbar-actions"')[1] ?? '').split('</div>')[0] ?? '';

    expect(actionsSection).not.toContain('Needs approval');

    expect(actionsSection).not.toContain('filter-pill');

    expect(viewSource).toContain('aria-label="Filter timesheets"');

    expect(viewSource).toContain('className="filter-pill-row"');

    expect(viewSource).toContain('role="group"');

    return;
  });

  it('opens Export payroll files in an accessible role=dialog modal with focus and Escape management', () => {
    const viewSource: Tests_TimesheetsUi_Content = readFileSync(resolve(process.cwd(), 'src/web/views/timesheets-view.tsx'), 'utf8');

    expect(viewSource).toContain('useDialogFocus');

    expect(viewSource).toContain('useEscapeKey');

    expect(viewSource).toContain('className="dialog-backdrop"');

    expect(viewSource).toContain('role="dialog"');

    expect(viewSource).toContain('aria-modal="true"');

    expect(viewSource).toContain('Export payroll files');

    expect(viewSource).not.toContain([
      '<section className="status-card highlight-card">',
      '            <div className="list-card-header list-card-header-top">',
    ].join('\n'));

    return;
  });

  return;
});
