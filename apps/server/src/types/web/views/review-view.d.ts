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
  Web_Shared_PersonSummary,
  Web_Shared_PhotoModalTarget,
  Web_Shared_RefusedPunchRecord,
  Web_Shared_ReviewItemRecord,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';

/**
 * Review View.
 *
 * @since 1.0.0
 */
export type Web_Views_ReviewView_KindFilter = 'all' | 'flags' | 'refused' | 'requests';

export type Web_Views_ReviewView_StateFilter = 'all' | 'open';

export type Web_Views_ReviewView_QueueResponse = {
  items: Web_Shared_ReviewItemRecord[];
  openCounts: {
    flags: number;
    refusedToday: number;
    requests: number;
    total: number;
  };
  refusedPunches: Web_Shared_RefusedPunchRecord[];
};

export type Web_Views_ReviewView_PeopleResponse = {
  people: Web_Shared_PersonSummary[];
};

export type Web_Views_ReviewView_Props = {
  currentPersonId: number;
  currentRole: Web_Shared_PersonRole;
  initialKind?: Web_Views_ReviewView_KindFilter | undefined;
  onOpenTimesheet: (personId: number, editEntryId?: number) => void;
  onSessionRefresh: () => Promise<void>;
  timeZone: string | null;
};

export type Web_Views_ReviewView_Returns = JSX.Element;

export type Web_Views_ReviewView_KindState = [
  Web_Views_ReviewView_KindFilter,
  Dispatch<SetStateAction<Web_Views_ReviewView_KindFilter>>,
];

export type Web_Views_ReviewView_StateFilterState = [
  Web_Views_ReviewView_StateFilter,
  Dispatch<SetStateAction<Web_Views_ReviewView_StateFilter>>,
];

export type Web_Views_ReviewView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_ReviewView_PeopleState = [
  Web_Shared_PersonSummary[],
  Dispatch<SetStateAction<Web_Shared_PersonSummary[]>>,
];

export type Web_Views_ReviewView_Queue = Web_Views_ReviewView_QueueResponse | undefined;

export type Web_Views_ReviewView_QueueState = [
  Web_Views_ReviewView_Queue,
  Dispatch<SetStateAction<Web_Views_ReviewView_Queue>>,
];

export type Web_Views_ReviewView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_ReviewView_MessageState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_ReviewView_IdsState = [
  number[],
  Dispatch<SetStateAction<number[]>>,
];

export type Web_Views_ReviewView_PhotoState = [
  Web_Shared_PhotoModalTarget | undefined,
  Dispatch<SetStateAction<Web_Shared_PhotoModalTarget | undefined>>,
];

export type Web_Views_ReviewView_ActiveAction = {
  breakDecision?: 'keep_unpaid' | 'pay' | undefined;
  item: Web_Shared_ReviewItemRecord;
  mode: 'accept' | 'approve' | 'clock_out' | 'decline';
} | undefined;

export type Web_Views_ReviewView_ActiveActionState = [
  Web_Views_ReviewView_ActiveAction,
  Dispatch<SetStateAction<Web_Views_ReviewView_ActiveAction>>,
];

export type Web_Views_ReviewView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_ReviewView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_ReviewView_QueueResult = Web_Shared_ApiResult<Web_Views_ReviewView_QueueResponse>;

export type Web_Views_ReviewView_PeopleResult = Web_Shared_ApiResult<Web_Views_ReviewView_PeopleResponse>;

export type Web_Views_ReviewView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>> | undefined;

export type Web_Views_ReviewView_LoadQueueFn = (overrides?: {
  endDate?: string;
  kind?: Web_Views_ReviewView_KindFilter;
  personId?: string;
  startDate?: string;
  state?: Web_Views_ReviewView_StateFilter;
}) => Promise<void>;

export type Web_Views_ReviewView_LoadPeopleFn = () => Promise<void>;

export type Web_Views_ReviewView_ToggleSelectFn = (itemId: number) => void;

export type Web_Views_ReviewView_OpenActionFn = (item: Web_Shared_ReviewItemRecord, mode: 'accept' | 'approve' | 'clock_out' | 'decline', breakDecision?: 'keep_unpaid' | 'pay') => void;

export type Web_Views_ReviewView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_ReviewView_SearchParams = URLSearchParams;

export type Web_Views_ReviewView_SelectOptions = Web_Shared_SelectOptions;

export type Web_Views_ReviewView_Bool = boolean;

export type Web_Views_ReviewView_String = string;

export type Web_Views_ReviewView_ItemIds = number[];

export type Web_Views_ReviewView_BoolRef = RefObject<boolean>;

export type Web_Views_ReviewView_DialogRef = RefObject<HTMLElement | null>;

export type Web_Views_ReviewView_ErrorRef = RefObject<HTMLDivElement | null>;

export type Web_Views_ReviewView_VoidFn = () => void;
