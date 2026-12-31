import type {
  Dispatch,
  FormEvent,
  JSX,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_FieldErrorMap,
  Web_Shared_PersonSummary,
} from '../shared.d.ts';

/**
 * Auth View.
 *
 * @since 1.0.0
 */
export type Web_Views_AuthView_FirstAdminForm_Props = {
  insecureHttpBlocked: boolean;
  onSuccess: () => Promise<void>;
};

export type Web_Views_AuthView_FirstAdminForm_Returns = JSX.Element;

export type Web_Views_AuthView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_AuthView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_AuthView_Bool = boolean;

export type Web_Views_AuthView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_AuthView_VoidAsync = () => Promise<void>;

export type Web_Views_AuthView_ErrorState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_AuthView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_AuthView_SubmitEvent = FormEvent<HTMLFormElement>;

export type Web_Views_AuthView_HandleSubmit = (event: Web_Views_AuthView_SubmitEvent) => Promise<void>;

export type Web_Views_AuthView_PersonResponse = {
  person: Web_Shared_PersonSummary;
};

export type Web_Views_AuthView_PersonResult = Web_Shared_ApiResult<Web_Views_AuthView_PersonResponse>;

/**
 * Auth View.
 *
 * @since 1.0.0
 */
export type Web_Views_AuthView_StaffSignInForm_Props = {
  insecureHttpBlocked: boolean;
  onSuccess: () => Promise<void>;
};

export type Web_Views_AuthView_SignInResponse = {
  challengeId?: string;
  person?: Web_Shared_PersonSummary;
  secondFactorRequired?: boolean;
};

export type Web_Views_AuthView_SignInResult = Web_Shared_ApiResult<Web_Views_AuthView_SignInResponse>;

export type Web_Views_AuthView_StaffSignInForm_Returns = JSX.Element;

/**
 * Auth View.
 *
 * @since 1.0.0
 */
export type Web_Views_AuthView_SetPasswordForm_Props = {
  insecureHttpBlocked: boolean;
  onCancel: () => void;
  onSuccess: () => Promise<void>;
  token: string;
};

export type Web_Views_AuthView_SetPasswordForm_Returns = JSX.Element;
