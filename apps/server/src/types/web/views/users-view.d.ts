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
  Web_Shared_SelectOptions,
  Web_Shared_UserRole,
  Web_Shared_UserStatus,
  Web_Shared_UserSummary,
} from '../shared.d.ts';

/**
 * Users View.
 *
 * @since 1.0.0
 */
export type Web_Views_UsersView_Props = {
  currentUserId: number;
  onSessionRefresh: () => Promise<void>;
};

export type Web_Views_UsersView_Returns = JSX.Element;

export type Web_Views_UsersView_UsersResponse = {
  users: Web_Shared_UserSummary[];
};

export type Web_Views_UsersView_PasswordLinkResponse = {
  expiresAt: string;
  url: string;
};

export type Web_Views_UsersView_IssuedLink = {
  expiresAt: string;
  url: string;
  userName: string;
};

export type Web_Views_UsersView_UsersState = [
  Web_Shared_UserSummary[],
  Dispatch<SetStateAction<Web_Shared_UserSummary[]>>,
];

export type Web_Views_UsersView_Bool = boolean;

export type Web_Views_UsersView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_UsersView_String = string;

export type Web_Views_UsersView_MaybeString = string | undefined;

export type Web_Views_UsersView_Number = number;

export type Web_Views_UsersView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_UsersView_ErrorState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_UsersView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_UsersView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_UsersView_IssuedLinkValue = Web_Views_UsersView_IssuedLink | undefined;

export type Web_Views_UsersView_IssuedLinkState = [
  Web_Views_UsersView_IssuedLink | undefined,
  Dispatch<SetStateAction<Web_Views_UsersView_IssuedLink | undefined>>,
];

export type Web_Views_UsersView_EditingUser = Web_Shared_UserSummary | undefined;

export type Web_Views_UsersView_EditingUserState = [
  Web_Shared_UserSummary | undefined,
  Dispatch<SetStateAction<Web_Shared_UserSummary | undefined>>,
];

export type Web_Views_UsersView_UsersResult = Web_Shared_ApiResult<Web_Views_UsersView_UsersResponse>;

export type Web_Views_UsersView_PasswordLinkResult = Web_Shared_ApiResult<Web_Views_UsersView_PasswordLinkResponse>;

export type Web_Views_UsersView_GenericResult = Web_Shared_ApiResult<Record<string, unknown>>;

export type Web_Views_UsersView_RoleOptions = Web_Shared_SelectOptions;

export type Web_Views_UsersView_VoidAsync = () => Promise<void>;

export type Web_Views_UsersView_VoidFn = () => void;

export type Web_Views_UsersView_DialogRef = RefObject<HTMLElement | null>;

export type Web_Views_UsersView_ErrorRef = RefObject<HTMLDivElement | null>;

export type Web_Views_UsersView_BoolRef = RefObject<boolean>;

export type Web_Views_UsersView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_UsersView_IssueLinkHandler = (userId: number, userName: string) => Promise<void>;

export type Web_Views_UsersView_ArchiveHandler = (userId: number, nextStatus: Web_Shared_UserStatus) => Promise<void>;

export type Web_Views_UsersView_FormatMeta_User = Web_Shared_UserSummary;

export type Web_Views_UsersView_FormatMeta_Parts = string[];

export type Web_Views_UsersView_FormatMeta_RoleLabel = string;

export type Web_Views_UsersView_FormatMeta_Returns = string;

export type Web_Views_UsersView_Role = Web_Shared_UserRole;
