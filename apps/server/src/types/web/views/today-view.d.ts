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
  Web_Shared_PhotoModalTarget,
  Web_Shared_TodayPersonCard,
} from '../shared.d.ts';

/**
 * Today View.
 *
 * @since 1.0.0
 */
export type Web_Views_TodayView_BoardResponse = {
  cards: Web_Shared_TodayPersonCard[];
  clockedInCount: number;
  needsReviewCount: number;
  openReviewCount: number;
  refusedTodayCount: number;
  todayDate: string;
  totalCount: number;
  workweekStartDate: string;
};

export type Web_Views_TodayView_TodayView_Props = {
  currentPersonId: number;
  currentRole: Web_Shared_PersonRole;
  onOpenReviewRefused: () => void;
  onOpenTimesheet: (personId: number) => void;
  onSessionRefresh: () => Promise<void>;
  timeZone: string | null;
};

export type Web_Views_TodayView_TodayView_Returns = JSX.Element;

export type Web_Views_TodayView_FilterMode = 'all' | 'clocked_in' | 'needs_review';

export type Web_Views_TodayView_FilterState = [
  Web_Views_TodayView_FilterMode,
  Dispatch<SetStateAction<Web_Views_TodayView_FilterMode>>,
];

export type Web_Views_TodayView_BoardState = [
  Web_Views_TodayView_BoardResponse | undefined,
  Dispatch<SetStateAction<Web_Views_TodayView_BoardResponse | undefined>>,
];

export type Web_Views_TodayView_Board = Web_Views_TodayView_BoardResponse | undefined;

export type Web_Views_TodayView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_TodayView_MessageState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_TodayView_PhotoState = [
  Web_Shared_PhotoModalTarget | undefined,
  Dispatch<SetStateAction<Web_Shared_PhotoModalTarget | undefined>>,
];

export type Web_Views_TodayView_ActionTarget = {
  card: Web_Shared_TodayPersonCard;
  mode: 'add' | 'clock_out';
} | undefined;

export type Web_Views_TodayView_ActionTargetState = [
  Web_Views_TodayView_ActionTarget,
  Dispatch<SetStateAction<Web_Views_TodayView_ActionTarget>>,
];

export type Web_Views_TodayView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_TodayView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_TodayView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_TodayView_BoardResult = Web_Shared_ApiResult<Web_Views_TodayView_BoardResponse>;

export type Web_Views_TodayView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>> | undefined;

export type Web_Views_TodayView_LoadBoardFn = (nextFilter?: Web_Views_TodayView_FilterMode) => Promise<void>;

export type Web_Views_TodayView_OpenActionFn = (card: Web_Shared_TodayPersonCard, mode: 'add' | 'clock_out') => void;

export type Web_Views_TodayView_VoidFn = () => void;

export type Web_Views_TodayView_DialogRef = RefObject<HTMLElement | null>;

export type Web_Views_TodayView_BoolRef = RefObject<boolean>;

export type Web_Views_TodayView_ErrorRef = RefObject<HTMLDivElement | null>;

export type Web_Views_TodayView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_TodayView_Bool = boolean;

export type Web_Views_TodayView_String = string;

export type Web_Views_TodayView_Number = number;

export type Web_Views_TodayView_FlagCounts = Map<string, number>;

export type Web_Views_TodayView_GroupedFlag = {
  count: number;
  kind: string;
};

export type Web_Views_TodayView_GroupedFlags = Web_Views_TodayView_GroupedFlag[];

export type Web_Views_TodayView_GroupOpenFlags_Flags = Web_Shared_TodayPersonCard['openFlags'];

export type Web_Views_TodayView_GroupOpenFlags_Returns = Web_Views_TodayView_GroupedFlags;
