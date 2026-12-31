import type {
  Dispatch,
  FormEvent,
  JSX,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_HistoryRecord,
  Web_Shared_PersonSummary,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';

/**
 * History View.
 *
 * @since 1.0.0
 */
export type Web_Views_HistoryView_HistoryResponse = {
  availableActions: string[];
  entries: Web_Shared_HistoryRecord[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type Web_Views_HistoryView_PeopleResponse = {
  people: Web_Shared_PersonSummary[];
};

export type Web_Views_HistoryView_Props = {
  timeZone: string | null;
};

export type Web_Views_HistoryView_Returns = JSX.Element;

export type Web_Views_HistoryView_History = Web_Views_HistoryView_HistoryResponse | undefined;

export type Web_Views_HistoryView_HistoryState = [
  Web_Views_HistoryView_History,
  Dispatch<SetStateAction<Web_Views_HistoryView_History>>,
];

export type Web_Views_HistoryView_PeopleState = [
  Web_Shared_PersonSummary[],
  Dispatch<SetStateAction<Web_Shared_PersonSummary[]>>,
];

export type Web_Views_HistoryView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_HistoryView_SortDir = 'asc' | 'desc';

export type Web_Views_HistoryView_SortDirState = [
  Web_Views_HistoryView_SortDir,
  Dispatch<SetStateAction<Web_Views_HistoryView_SortDir>>,
];

export type Web_Views_HistoryView_PageState = [
  number,
  Dispatch<SetStateAction<number>>,
];

export type Web_Views_HistoryView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_HistoryView_MessageState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_HistoryView_HistoryResult = Web_Shared_ApiResult<Web_Views_HistoryView_HistoryResponse>;

export type Web_Views_HistoryView_PeopleResult = Web_Shared_ApiResult<Web_Views_HistoryView_PeopleResponse>;

export type Web_Views_HistoryView_LoadPeopleFn = () => Promise<void>;

export type Web_Views_HistoryView_LoadHistoryFn = (overrides?: {
  action?: string;
  actorId?: string;
  endDate?: string;
  page?: number;
  pageSize?: string;
  personId?: string;
  sortDir?: Web_Views_HistoryView_SortDir;
  startDate?: string;
}) => Promise<void>;

export type Web_Views_HistoryView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_HistoryView_SearchParams = URLSearchParams;

export type Web_Views_HistoryView_SelectOptions = Web_Shared_SelectOptions;

export type Web_Views_HistoryView_String = string;

export type Web_Views_HistoryView_Number = number;

export type Web_Views_HistoryView_Bool = boolean;
