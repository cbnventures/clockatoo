import type {
  Dispatch,
  FormEvent,
  JSX,
  RefObject,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_FieldErrorMap,
  Web_Shared_PersonRole,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';
import type { Web_Lib_NoticePreview_ResolvedTemplateVariable } from '@/types/web/lib/notice-preview.d.ts';

/**
 * Notice View.
 *
 * @since 1.0.0
 */
export type Web_Views_NoticeView_NoticeView_Props = {
  currentRole: Web_Shared_PersonRole;
  onSessionRefresh: () => Promise<void>;
};

export type Web_Views_NoticeView_NoticeView_Returns = JSX.Element;

export type Web_Views_NoticeView_AckRow = {
  acknowledgedAt: string | null;
  acknowledgedVersion: string | null;
  current: boolean;
  displayName: string;
  personId: number;
  role: Web_Shared_PersonRole;
};

export type Web_Views_NoticeView_VersionRow = {
  bodyMarkdown: string;
  publishedAt: string;
  publishedBy: number;
  version: string;
};

export type Web_Views_NoticeView_Preview = {
  adminBanner: string;
  bodyMarkdown: string;
  canPublish: boolean;
  missingFields: string[];
  nextVersion: string;
  templateVariables: string[];
};

export type Web_Views_NoticeView_AdminResponse = {
  acknowledgments: Web_Views_NoticeView_AckRow[];
  adminBanner: string;
  defaultTemplateMarkdown: string;
  instanceId: string;
  latestVersion: {
    publishedAt: string;
    version: string;
  } | null;
  preview: Web_Views_NoticeView_Preview;
  settings: {
    away_clock_in_enabled: boolean;
    company_name: string | null;
    location_retention_days: number;
    notice_ack_required: boolean;
    notice_backup_option: 'A' | 'B' | null;
    notice_backup_rolling_days: number | null;
    notice_fallback_device_info: string | null;
    notice_network_provider: string | null;
    photo_retention_days: number;
    privacy_contact: string | null;
    records_retention_years: number | null;
    refused_log_retention_days: number;
    require_location: boolean;
    require_photo: boolean;
    review_extra_days: number;
    time_zone: string | null;
    timesheet_contact: string | null;
    view_log_retention_days: number;
  };
  templateMarkdown: string;
  versions: Web_Views_NoticeView_VersionRow[];
};

export type Web_Views_NoticeView_Bool = boolean;

export type Web_Views_NoticeView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_NoticeView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_NoticeView_MessageState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_NoticeView_DataState = [
  Web_Views_NoticeView_AdminResponse | undefined,
  Dispatch<SetStateAction<Web_Views_NoticeView_AdminResponse | undefined>>,
];

export type Web_Views_NoticeView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_NoticeView_SelectedAckState = [
  Web_Views_NoticeView_AckRow | undefined,
  Dispatch<SetStateAction<Web_Views_NoticeView_AckRow | undefined>>,
];

export type Web_Views_NoticeView_AdminResult = Web_Shared_ApiResult<Web_Views_NoticeView_AdminResponse>;

export type Web_Views_NoticeView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Views_NoticeView_VoidAsync = () => Promise<void>;

export type Web_Views_NoticeView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_NoticeView_SelectOptions = Web_Shared_SelectOptions;

export type Web_Views_NoticeView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_NoticeView_NullableNumber = number | null;

export type Web_Views_NoticeView_DisabledReason = string | undefined;

export type Web_Views_NoticeView_TextareaRef = RefObject<HTMLTextAreaElement | null>;

export type Web_Views_NoticeView_TextareaNode = HTMLTextAreaElement | null;

export type Web_Views_NoticeView_InsertVariableHandler = (token: string) => void;

export type Web_Views_NoticeView_ResolvedVariables = Web_Lib_NoticePreview_ResolvedTemplateVariable[];

export type Web_Views_NoticeView_MatchedVersion = Web_Views_NoticeView_VersionRow | undefined;
