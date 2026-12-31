import type {
  Web_Lib_NoticePreview_BuildNoticeReplacements_Bool,
  Web_Lib_NoticePreview_FormatDaysPhrase_Days,
  Web_Lib_NoticePreview_FormatDaysPhrase_Returns,
  Web_Lib_NoticePreview_FormatEffectiveDate_Instant,
  Web_Lib_NoticePreview_FormatEffectiveDate_Returns,
  Web_Lib_NoticePreview_FormatEffectiveDate_TimeZone,
  Web_Lib_NoticePreview_FormatEffectiveDate_Trimmed,
  Web_Lib_NoticePreview_FormatViewLogPhrase_Days,
  Web_Lib_NoticePreview_FormatViewLogPhrase_Returns,
  Web_Lib_NoticePreview_FormatViewLogPhrase_Years,
  Web_Lib_NoticePreview_InsertTemplateVariableToken_CurrentValue,
  Web_Lib_NoticePreview_InsertTemplateVariableToken_Index,
  Web_Lib_NoticePreview_InsertTemplateVariableToken_Returns,
  Web_Lib_NoticePreview_InsertTemplateVariableToken_SelectionEnd,
  Web_Lib_NoticePreview_InsertTemplateVariableToken_SelectionStart,
  Web_Lib_NoticePreview_InsertTemplateVariableToken_Token,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_BackupNote,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_Input,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_Line,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_Now,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_RecordsPhrase,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_RenderedLines,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_Replacements,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_Returns,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_ReviewHoldPeriod,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_RollingNumber,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_RollingPeriod,
  Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed,
  Web_Lib_NoticePreview_ResolveNoticeTemplateVariables_Input,
  Web_Lib_NoticePreview_ResolveNoticeTemplateVariables_Returns,
} from '@/types/web/lib/notice-preview.d.ts';

/**
 * Notice Preview - Insert Template Variable Token.
 *
 * Inserts a template variable token at the active selection range (or at the
 * end when no selection bounds are available) and returns the next text and
 * caret offset.
 *
 * @param {Web_Lib_NoticePreview_InsertTemplateVariableToken_CurrentValue}   currentValue   - Current value.
 * @param {Web_Lib_NoticePreview_InsertTemplateVariableToken_Token}          token          - Token.
 * @param {Web_Lib_NoticePreview_InsertTemplateVariableToken_SelectionStart} selectionStart - Selection start.
 * @param {Web_Lib_NoticePreview_InsertTemplateVariableToken_SelectionEnd}   selectionEnd   - Selection end.
 *
 * @returns {Web_Lib_NoticePreview_InsertTemplateVariableToken_Returns}
 *
 * @since 1.0.0
 */
export function insertTemplateVariableToken(
  currentValue: Web_Lib_NoticePreview_InsertTemplateVariableToken_CurrentValue,
  token: Web_Lib_NoticePreview_InsertTemplateVariableToken_Token,
  selectionStart: Web_Lib_NoticePreview_InsertTemplateVariableToken_SelectionStart,
  selectionEnd: Web_Lib_NoticePreview_InsertTemplateVariableToken_SelectionEnd,
): Web_Lib_NoticePreview_InsertTemplateVariableToken_Returns {
  const start: Web_Lib_NoticePreview_InsertTemplateVariableToken_Index = (selectionStart !== null) ? Math.max(0, Math.min(selectionStart, currentValue.length)) : currentValue.length;
  const end: Web_Lib_NoticePreview_InsertTemplateVariableToken_Index = (selectionEnd !== null) ? Math.max(start, Math.min(selectionEnd, currentValue.length)) : start;
  const nextValue: Web_Lib_NoticePreview_InsertTemplateVariableToken_CurrentValue = `${currentValue.slice(0, start)}${token}${currentValue.slice(end)}`;

  return {
    nextCursor: start + token.length,
    nextValue,
  };
}

/**
 * Notice Preview - Resolve Notice Template Variables.
 *
 * Computes the live resolved display value for every active staff notice
 * template variable from current form state, returning an empty string for
 * blank optional or unset fields so the sidebar can render a muted "(empty)".
 *
 * @param {Web_Lib_NoticePreview_ResolveNoticeTemplateVariables_Input} input - Input.
 *
 * @returns {Web_Lib_NoticePreview_ResolveNoticeTemplateVariables_Returns}
 *
 * @since 1.0.0
 */
export function resolveNoticeTemplateVariables(input: Web_Lib_NoticePreview_ResolveNoticeTemplateVariables_Input): Web_Lib_NoticePreview_ResolveNoticeTemplateVariables_Returns {
  const replacements: Web_Lib_NoticePreview_RenderLiveNoticePreview_Replacements = buildNoticeReplacements(input, true);

  return Object.entries(replacements).map((entry) => ({
    token: entry[0],
    value: entry[1],
  }));
}

/**
 * Notice Preview - Render Live Notice Preview.
 *
 * Renders the staff notice Markdown live in the browser from unsaved wizard
 * inputs so administrators can read the exact notice before publishing it.
 *
 * @param {Web_Lib_NoticePreview_RenderLiveNoticePreview_Input} input - Input.
 *
 * @returns {Web_Lib_NoticePreview_RenderLiveNoticePreview_Returns}
 *
 * @since 1.0.0
 */
export function renderLiveNoticePreview(input: Web_Lib_NoticePreview_RenderLiveNoticePreview_Input): Web_Lib_NoticePreview_RenderLiveNoticePreview_Returns {
  if (input['templateMarkdown'].trim() === '') {
    return '';
  }

  const replacements: Web_Lib_NoticePreview_RenderLiveNoticePreview_Replacements = buildNoticeReplacements(input, false);
  const renderedLines: Web_Lib_NoticePreview_RenderLiveNoticePreview_RenderedLines = [];

  for (const rawLine of input['templateMarkdown'].split('\n')) {
    let line: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = rawLine;

    line = line
      .replaceAll('{{OPTIONAL_AWAY_DAYS_LINE}}', replacements['{{OPTIONAL_AWAY_DAYS_LINE}}'] ?? '')
      .replaceAll('{{OPTIONAL_DEVICE_OPTION_LINE}}', replacements['{{OPTIONAL_DEVICE_OPTION_LINE}}'] ?? '')
      .replaceAll('{{OPTIONAL_PHOTO_RETENTION_LINE}}', replacements['{{OPTIONAL_PHOTO_RETENTION_LINE}}'] ?? '')
      .replaceAll('{{LOCATION_OR_NETWORK_RETENTION_LINE}}', replacements['{{LOCATION_OR_NETWORK_RETENTION_LINE}}'] ?? '')
      .replaceAll('{{OPTIONAL_NETWORK_PROVIDER_LINE}}', replacements['{{OPTIONAL_NETWORK_PROVIDER_LINE}}'] ?? '')
      .replaceAll('{{OPTIONAL_REVIEW_HOLD_LINE}}', replacements['{{OPTIONAL_REVIEW_HOLD_LINE}}'] ?? '')
      .replaceAll('{{OPTIONAL_MAP_LINKS_LINE}}', replacements['{{OPTIONAL_MAP_LINKS_LINE}}'] ?? '');

    if (
      rawLine.trim().startsWith('{{OPTIONAL_') === true
      && line.trim() === ''
    ) {
      continue;
    }

    for (const entry of Object.entries(replacements)) {
      line = line.replaceAll(entry[0], entry[1]);
    }

    renderedLines.push(line);
  }

  return renderedLines.join('\n').trim();
}

/**
 * Notice Preview - Build Notice Replacements.
 *
 * Builds the canonical 22-entry template variable replacement map either for
 * Markdown rendering (keeping unresolved tokens) or for the live variables
 * sidebar (expanding inner tokens and leaving unset values blank).
 *
 * @param {Web_Lib_NoticePreview_ResolveNoticeTemplateVariables_Input}  input          - Input.
 * @param {Web_Lib_NoticePreview_BuildNoticeReplacements_Bool}          forDisplayList - For display list.
 *
 * @returns {Web_Lib_NoticePreview_RenderLiveNoticePreview_Replacements}
 *
 * @since 1.0.0
 */
function buildNoticeReplacements(
  input: Web_Lib_NoticePreview_ResolveNoticeTemplateVariables_Input,
  forDisplayList: Web_Lib_NoticePreview_BuildNoticeReplacements_Bool,
): Web_Lib_NoticePreview_RenderLiveNoticePreview_Replacements {
  const now: Web_Lib_NoticePreview_RenderLiveNoticePreview_Now = input['now'] ?? new Date();
  const companyName: Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed = input['companyName'].trim();
  const privacyContact: Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed = input['privacyContact'].trim();
  const timesheetContact: Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed = input['timesheetContact'].trim();
  const fallbackDevice: Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed = input['fallbackDeviceInfo'].trim();
  const networkProvider: Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed = input['networkProvider'].trim();
  const rawRolling: Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed = input['backupRollingDays'].trim();
  const parsedRolling: Web_Lib_NoticePreview_RenderLiveNoticePreview_RollingNumber = (rawRolling !== '') ? Number(rawRolling) : null;
  const hasValidRolling: Web_Lib_NoticePreview_BuildNoticeReplacements_Bool = (
    parsedRolling !== null
    && Number.isInteger(parsedRolling) === true
    && parsedRolling >= 1
    && parsedRolling <= 365
  );
  const unsetRolling: Web_Lib_NoticePreview_RenderLiveNoticePreview_RollingPeriod = (forDisplayList === true) ? '' : '{{BACKUP_ROLLING_PERIOD}}';
  const rollingPeriod: Web_Lib_NoticePreview_RenderLiveNoticePreview_RollingPeriod = (hasValidRolling === true && parsedRolling !== null) ? formatDaysPhrase(parsedRolling) : unsetRolling;
  let backupNote: Web_Lib_NoticePreview_RenderLiveNoticePreview_BackupNote = (forDisplayList === true) ? '' : '{{BACKUP_RETENTION_NOTE}}';

  if (input['backupOption'] === 'A') {
    backupNote = 'Punch photos, exact locations and network addresses are stored separately and are not copied into our long-term backups, so once they are deleted from the time clock, no backup keeps them.';
  } else if (input['backupOption'] === 'B') {
    const rollingText: Web_Lib_NoticePreview_RenderLiveNoticePreview_RollingPeriod = (hasValidRolling === true) ? rollingPeriod : '{{BACKUP_ROLLING_PERIOD}}';

    backupNote = `Our backups may contain punch photos, exact locations and network addresses. Backups are encrypted and overwritten on a rolling basis, so a deleted item can remain in a backup for up to ${rollingText} after it is deleted from the time clock.`;
  }

  const photoRetentionPeriod: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = formatDaysPhrase(input['photoRetentionDays']);
  const locationRetentionPeriod: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = formatDaysPhrase(input['locationRetentionDays']);
  const recordsPhrase: Web_Lib_NoticePreview_RenderLiveNoticePreview_RecordsPhrase = (input['recordsRetentionYears'] === null) ? 'with no planned deletion date' : `for at least ${String(input['recordsRetentionYears'])} years`;
  const reviewHoldPeriod: Web_Lib_NoticePreview_RenderLiveNoticePreview_ReviewHoldPeriod = (input['reviewExtraDays'] === 1) ? '1 more day' : `${String(input['reviewExtraDays'])} more days`;
  const photoPeriodToken: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (forDisplayList === true) ? photoRetentionPeriod : '{{PHOTO_RETENTION_PERIOD}}';
  const locationPeriodToken: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (forDisplayList === true) ? locationRetentionPeriod : '{{LOCATION_RETENTION_PERIOD}}';
  const fallbackToken: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (forDisplayList === true) ? fallbackDevice : '{{FALLBACK_DEVICE_INFO}}';
  const providerToken: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (forDisplayList === true) ? networkProvider : '{{NETWORK_PROVIDER}}';
  const reviewHoldToken: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (forDisplayList === true) ? reviewHoldPeriod : '{{REVIEW_HOLD_PERIOD}}';
  const photoLine: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (input['requirePhoto'] === true) ? `- **Punch photos:** Deleted automatically at the first nightly cleanup after ${photoPeriodToken}. After that, we keep only whether a photo was taken.` : '';
  const locationLine: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (input['requireLocation'] === true) ? `- **Exact locations and network addresses:** Your exact location reading (map coordinates and accuracy) and the network address (IP address) your device used are deleted automatically at the first nightly cleanup after ${locationPeriodToken}. After that, we keep only the result of the location check, such as "inside office area", never the location or the address itself.` : `- **Network addresses:** The network address (IP address) your device used is deleted automatically at the first nightly cleanup after ${locationPeriodToken}. After that, the address itself is not kept.`;
  const awayLine: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (input['awayClockInEnabled'] === true) ? '- **Approved away days:** On a day a manager approves ahead of time for work away from the office, you can clock in and out from where you are working. The same live photo and location check apply, so the location saved is wherever you are when you tap, for example a client site or your home.' : '';
  const deviceOptionLine: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (fallbackDevice !== '') ? `- **Device option:** ${fallbackToken}` : '';
  const providerLine: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (networkProvider !== '') ? `- **Network provider:** Your device reaches our server through ${providerToken}, a network service we use. The connection is encrypted in transit but is not end-to-end encrypted: ${providerToken} decrypts it briefly to pass it along. The app tells ${providerToken} not to store anything that contains photos, locations or other personal data. ${providerToken} may keep your network address and basic request details, such as the time, the page requested and your browser type, in its own logs for a limited time under its own terms, separate from the periods above.` : '';
  const reviewLine: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (input['reviewExtraDays'] > 0) ? `- **Open timesheet questions:** If a punch is linked to an open question on your timesheet, such as a missing clock-out or a fix request, the photo, exact location and network address collected with it (if any) may be kept up to ${reviewHoldToken} after the normal period so the question can be settled. They are deleted at the next nightly cleanup once the question is closed or that time runs out.` : '';
  const mapLinksLine: Web_Lib_NoticePreview_RenderLiveNoticePreview_Line = (input['requireLocation'] === true) ? '- **Map links:** If a manager opens a punch location in a map service, that location is sent to that map service.' : '';
  const unsetCompany: Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed = (forDisplayList === true) ? '' : '{{COMPANY_NAME}}';
  const unsetPrivacy: Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed = (forDisplayList === true) ? '' : '{{PRIVACY_CONTACT}}';
  const unsetTimesheet: Web_Lib_NoticePreview_RenderLiveNoticePreview_Trimmed = (forDisplayList === true) ? '' : '{{TIMESHEET_CONTACT}}';

  return {
    '{{BACKUP_RETENTION_NOTE}}': backupNote,
    '{{BACKUP_ROLLING_PERIOD}}': rollingPeriod,
    '{{COMPANY_NAME}}': (companyName !== '') ? companyName : unsetCompany,
    '{{EFFECTIVE_DATE}}': formatEffectiveDate(now, input['timeZone']),
    '{{FALLBACK_DEVICE_INFO}}': fallbackDevice,
    '{{LOCATION_OR_NETWORK_RETENTION_LINE}}': locationLine,
    '{{LOCATION_RETENTION_PERIOD}}': locationRetentionPeriod,
    '{{NETWORK_PROVIDER}}': networkProvider,
    '{{NOTICE_VERSION}}': 'Assigned on publish',
    '{{OPTIONAL_AWAY_DAYS_LINE}}': awayLine,
    '{{OPTIONAL_DEVICE_OPTION_LINE}}': deviceOptionLine,
    '{{OPTIONAL_MAP_LINKS_LINE}}': mapLinksLine,
    '{{OPTIONAL_NETWORK_PROVIDER_LINE}}': providerLine,
    '{{OPTIONAL_PHOTO_RETENTION_LINE}}': photoLine,
    '{{OPTIONAL_REVIEW_HOLD_LINE}}': reviewLine,
    '{{PHOTO_RETENTION_PERIOD}}': photoRetentionPeriod,
    '{{PRIVACY_CONTACT}}': (privacyContact !== '') ? privacyContact : unsetPrivacy,
    '{{RECORDS_RETENTION_PHRASE}}': recordsPhrase,
    '{{REFUSED_LOG_PERIOD}}': formatDaysPhrase(input['refusedLogRetentionDays']),
    '{{REVIEW_HOLD_PERIOD}}': reviewHoldPeriod,
    '{{TIMESHEET_CONTACT}}': (timesheetContact !== '') ? timesheetContact : unsetTimesheet,
    '{{VIEW_LOG_PERIOD}}': formatViewLogPhrase(input['viewLogRetentionDays']),
  };
}

/**
 * Notice Preview - Format Days Phrase.
 *
 * Formats a positive day count as "1 day" or "N days" to match the server
 * notice renderer.
 *
 * @param {Web_Lib_NoticePreview_FormatDaysPhrase_Days} days - Days.
 *
 * @returns {Web_Lib_NoticePreview_FormatDaysPhrase_Returns}
 *
 * @since 1.0.0
 */
function formatDaysPhrase(days: Web_Lib_NoticePreview_FormatDaysPhrase_Days): Web_Lib_NoticePreview_FormatDaysPhrase_Returns {
  return (days === 1) ? '1 day' : `${String(days)} days`;
}

/**
 * Notice Preview - Format Effective Date.
 *
 * Formats the effective date in the selected office time zone, falling back to
 * UTC when no valid time zone is selected yet.
 *
 * @param {Web_Lib_NoticePreview_FormatEffectiveDate_Instant}  instant  - Instant.
 * @param {Web_Lib_NoticePreview_FormatEffectiveDate_TimeZone} timeZone - Time zone.
 *
 * @returns {Web_Lib_NoticePreview_FormatEffectiveDate_Returns}
 *
 * @since 1.0.0
 */
function formatEffectiveDate(instant: Web_Lib_NoticePreview_FormatEffectiveDate_Instant, timeZone: Web_Lib_NoticePreview_FormatEffectiveDate_TimeZone): Web_Lib_NoticePreview_FormatEffectiveDate_Returns {
  const trimmed: Web_Lib_NoticePreview_FormatEffectiveDate_Trimmed = timeZone.trim();

  try {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'long',
      timeZone: (trimmed !== '') ? trimmed : 'UTC',
      year: 'numeric',
    }).format(instant);
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
      year: 'numeric',
    }).format(instant);
  }
}

/**
 * Notice Preview - Format View Log Phrase.
 *
 * Formats the view-log retention duration in whole years when divisible by 365
 * and in days otherwise.
 *
 * @param {Web_Lib_NoticePreview_FormatViewLogPhrase_Days} days - Days.
 *
 * @returns {Web_Lib_NoticePreview_FormatViewLogPhrase_Returns}
 *
 * @since 1.0.0
 */
function formatViewLogPhrase(days: Web_Lib_NoticePreview_FormatViewLogPhrase_Days): Web_Lib_NoticePreview_FormatViewLogPhrase_Returns {
  if (days % 365 === 0) {
    const years: Web_Lib_NoticePreview_FormatViewLogPhrase_Years = days / 365;

    return (years === 1) ? '1 year' : `${String(years)} years`;
  }

  return formatDaysPhrase(days);
}
