import type { Runner as Database } from '../../lib/database.js';
import type {
  Shared_ActorContext,
  Shared_AppSettings,
  Shared_Clock,
  Shared_DatabaseRow,
  Shared_DatabaseRows,
  Shared_NoticeAcknowledgment,
  Shared_NoticeAcknowledgmentStatuses,
  Shared_NoticePreview,
  Shared_NoticeVersion,
  Shared_NoticeVersions,
  Shared_PersonSummary,
} from '../shared.d.ts';

/**
 * Lib - Notice - Acknowledge Notice.
 *
 * @since 1.0.0
 */
export type Lib_Notice_AcknowledgeNotice_Database = Database;

export type Lib_Notice_AcknowledgeNotice_Input_DeviceId = number | undefined;

export type Lib_Notice_AcknowledgeNotice_Input_PersonId = number;

export type Lib_Notice_AcknowledgeNotice_Input_Version = string;

export type Lib_Notice_AcknowledgeNotice_Input = {
  deviceId?: Lib_Notice_AcknowledgeNotice_Input_DeviceId;
  personId: Lib_Notice_AcknowledgeNotice_Input_PersonId;
  version: Lib_Notice_AcknowledgeNotice_Input_Version;
};

export type Lib_Notice_AcknowledgeNotice_Clock = Shared_Clock;

export type Lib_Notice_AcknowledgeNotice_Returns = Shared_NoticeAcknowledgment;

export type Lib_Notice_AcknowledgeNotice_VersionRow = Shared_DatabaseRow | undefined;

export type Lib_Notice_AcknowledgeNotice_ExistingRow = Shared_DatabaseRow | undefined;

export type Lib_Notice_AcknowledgeNotice_Person = Shared_PersonSummary | undefined;

export type Lib_Notice_AcknowledgeNotice_NowIso = string;

export type Lib_Notice_AcknowledgeNotice_DeviceId = number | null;

/**
 * Lib - Notice - Admin Not Legal Advice Banner.
 *
 * @since 1.0.0
 */
export type Lib_Notice_AdminNotLegalAdviceBanner = string;

/**
 * Lib - Notice - Default Notice Template Markdown.
 *
 * @since 1.0.0
 */
export type Lib_Notice_DefaultNoticeTemplateMarkdown = string;

/**
 * Lib - Notice - Format Days Phrase.
 *
 * @since 1.0.0
 */
export type Lib_Notice_FormatDaysPhrase_Days = number;

export type Lib_Notice_FormatDaysPhrase_Returns = string;

/**
 * Lib - Notice - Format Effective Date.
 *
 * @since 1.0.0
 */
export type Lib_Notice_FormatEffectiveDate_Instant = Date;

export type Lib_Notice_FormatEffectiveDate_TimeZone = string | null;

export type Lib_Notice_FormatEffectiveDate_Returns = string;

/**
 * Lib - Notice - Format View Log Phrase.
 *
 * @since 1.0.0
 */
export type Lib_Notice_FormatViewLogPhrase_Days = number;

export type Lib_Notice_FormatViewLogPhrase_Returns = string;

export type Lib_Notice_FormatViewLogPhrase_Years = number;

/**
 * Lib - Notice - Get Latest Notice Version.
 *
 * @since 1.0.0
 */
export type Lib_Notice_GetLatestNoticeVersion_Database = Database;

export type Lib_Notice_GetLatestNoticeVersion_Returns = Shared_NoticeVersion | null;

export type Lib_Notice_GetLatestNoticeVersion_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Notice - Has Person Acknowledged Notice.
 *
 * @since 1.0.0
 */
export type Lib_Notice_HasPersonAcknowledgedNotice_Database = Database;

export type Lib_Notice_HasPersonAcknowledgedNotice_PersonId = number;

export type Lib_Notice_HasPersonAcknowledgedNotice_Version = string;

export type Lib_Notice_HasPersonAcknowledgedNotice_Returns = boolean;

export type Lib_Notice_HasPersonAcknowledgedNotice_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Notice - Has Stored Evidence.
 *
 * @since 1.0.0
 */
export type Lib_Notice_HasStoredEvidence_Evidence = Database | undefined;

export type Lib_Notice_HasStoredEvidence_Column = 'latitude' | 'photo_jpeg';

export type Lib_Notice_HasStoredEvidence_Returns = boolean;

export type Lib_Notice_HasStoredEvidence_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Notice - List Notice Acknowledgments.
 *
 * @since 1.0.0
 */
export type Lib_Notice_ListNoticeAcknowledgments_Database = Database;

export type Lib_Notice_ListNoticeAcknowledgments_Returns = Shared_NoticeAcknowledgmentStatuses;

export type Lib_Notice_ListNoticeAcknowledgments_Latest = Shared_NoticeVersion | null;

export type Lib_Notice_ListNoticeAcknowledgments_PeopleRows = Shared_DatabaseRows;

export type Lib_Notice_ListNoticeAcknowledgments_AckRows = Shared_DatabaseRows;

export type Lib_Notice_ListNoticeAcknowledgments_LatestByPerson = Map<number, Shared_DatabaseRow>;

export type Lib_Notice_ListNoticeAcknowledgments_PersonId = number;

export type Lib_Notice_ListNoticeAcknowledgments_Ack = Shared_DatabaseRow | undefined;

export type Lib_Notice_ListNoticeAcknowledgments_Version = string | null;

export type Lib_Notice_ListNoticeAcknowledgments_Role = 'admin' | 'employee' | 'manager';

/**
 * Lib - Notice - List Notice Versions.
 *
 * @since 1.0.0
 */
export type Lib_Notice_ListNoticeVersions_Database = Database;

export type Lib_Notice_ListNoticeVersions_Returns = Shared_NoticeVersions;

export type Lib_Notice_ListNoticeVersions_Rows = Shared_DatabaseRows;

/**
 * Lib - Notice - Map Notice Version Row.
 *
 * @since 1.0.0
 */
export type Lib_Notice_MapNoticeVersionRow_Row = Shared_DatabaseRow;

export type Lib_Notice_MapNoticeVersionRow_Returns = Shared_NoticeVersion;

/**
 * Lib - Notice - Publish Staff Notice.
 *
 * @since 1.0.0
 */
export type Lib_Notice_PublishStaffNotice_Records = Database;

export type Lib_Notice_PublishStaffNotice_Evidence = Database | undefined;

export type Lib_Notice_PublishStaffNotice_Context = Shared_ActorContext;

export type Lib_Notice_PublishStaffNotice_Returns = Shared_NoticeVersion;

export type Lib_Notice_PublishStaffNotice_Clock = Shared_Clock;

export type Lib_Notice_PublishStaffNotice_Preview = Shared_NoticePreview;

export type Lib_Notice_PublishStaffNotice_NowIso = string;

export type Lib_Notice_PublishStaffNotice_Version = string;

export type Lib_Notice_PublishStaffNotice_Row = Shared_DatabaseRow | undefined;

/**
 * Lib - Notice - Render Staff Notice.
 *
 * @since 1.0.0
 */
export type Lib_Notice_RenderStaffNotice_Records = Database;

export type Lib_Notice_RenderStaffNotice_Evidence = Database | undefined;

export type Lib_Notice_RenderStaffNotice_Options_Clock = Shared_Clock | undefined;

export type Lib_Notice_RenderStaffNotice_Options_TemplateOverride = string | undefined;

export type Lib_Notice_RenderStaffNotice_Options_VersionOverride = string | undefined;

export type Lib_Notice_RenderStaffNotice_Options = {
  clock?: Lib_Notice_RenderStaffNotice_Options_Clock;
  templateOverride?: Lib_Notice_RenderStaffNotice_Options_TemplateOverride;
  versionOverride?: Lib_Notice_RenderStaffNotice_Options_VersionOverride;
};

export type Lib_Notice_RenderStaffNotice_Returns = Shared_NoticePreview;

export type Lib_Notice_RenderStaffNotice_Clock = Shared_Clock;

export type Lib_Notice_RenderStaffNotice_Settings = Shared_AppSettings;

export type Lib_Notice_RenderStaffNotice_EffectiveTimesheetContact = string | null;

export type Lib_Notice_RenderStaffNotice_NextVersion = string;

export type Lib_Notice_RenderStaffNotice_MissingFields = string[];

export type Lib_Notice_RenderStaffNotice_Template = string;

export type Lib_Notice_RenderStaffNotice_HasPhotos = boolean;

export type Lib_Notice_RenderStaffNotice_HasLocations = boolean;

export type Lib_Notice_RenderStaffNotice_BackupNote = string;

export type Lib_Notice_RenderStaffNotice_RollingPeriod = string;

export type Lib_Notice_RenderStaffNotice_RecordsPhrase = string;

export type Lib_Notice_RenderStaffNotice_ReviewHoldPeriod = string;

export type Lib_Notice_RenderStaffNotice_PhotoLine = string;

export type Lib_Notice_RenderStaffNotice_LocationLine = string;

export type Lib_Notice_RenderStaffNotice_AwayLine = string;

export type Lib_Notice_RenderStaffNotice_DeviceOptionLine = string;

export type Lib_Notice_RenderStaffNotice_ProviderLine = string;

export type Lib_Notice_RenderStaffNotice_ReviewLine = string;

export type Lib_Notice_RenderStaffNotice_MapLinksLine = string;

export type Lib_Notice_RenderStaffNotice_Replacements = Record<string, string>;

export type Lib_Notice_RenderStaffNotice_RenderedLines = string[];

export type Lib_Notice_RenderStaffNotice_Line = string;

export type Lib_Notice_RenderStaffNotice_BodyMarkdown = string;

export type Lib_Notice_RenderStaffNotice_Unresolved = boolean;

/**
 * Lib - Notice - Republish Notice If Published.
 *
 * @since 1.0.0
 */
export type Lib_Notice_RepublishNoticeIfPublished_Records = Database;

export type Lib_Notice_RepublishNoticeIfPublished_Evidence = Database | undefined;

export type Lib_Notice_RepublishNoticeIfPublished_Context = Shared_ActorContext;

export type Lib_Notice_RepublishNoticeIfPublished_Returns = Shared_NoticeVersion | undefined;

export type Lib_Notice_RepublishNoticeIfPublished_Latest = Shared_NoticeVersion | null;

export type Lib_Notice_RepublishNoticeIfPublished_Preview = Shared_NoticePreview;

export type Lib_Notice_RepublishNoticeIfPublished_Clock = Shared_Clock;

export type Lib_Notice_RepublishNoticeIfPublished_NowIso = string;

export type Lib_Notice_RepublishNoticeIfPublished_Version = string;

export type Lib_Notice_RepublishNoticeIfPublished_Row = Shared_DatabaseRow | undefined;
