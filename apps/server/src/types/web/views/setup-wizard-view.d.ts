import type {
  Dispatch,
  FormEvent,
  JSX,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_ApiResult,
  Web_Shared_FieldErrorMap,
  Web_Shared_SelectOptions,
  Web_Shared_SetupChecklist,
} from '../shared.d.ts';
import type { Web_Views_NoticeView_AdminResponse } from './notice-view.d.ts';
import type { Web_Views_OfficeView_OfficeResponse } from './office-view.d.ts';

/**
 * Setup Wizard View.
 *
 * @since 1.0.0
 */
export type Web_Views_SetupWizardView_Step = 1 | 2 | 3 | 4;

export type Web_Views_SetupWizardView_SetupWizardView_Props = {
  checkinUrl: string;
  completed: boolean;
  onOpenConsole: () => void;
  onSessionRefresh: () => Promise<void>;
  onSkipToConsole: () => void;
  onWizardCompleted: () => void;
  setupChecklist: Web_Shared_SetupChecklist;
};

export type Web_Views_SetupWizardView_SetupWizardView_Returns = JSX.Element;

export type Web_Views_SetupWizardView_FirstIncompleteStep_Checklist = Web_Shared_SetupChecklist;

export type Web_Views_SetupWizardView_FirstIncompleteStep_Returns = Web_Views_SetupWizardView_Step;

export type Web_Views_SetupWizardView_StepState = [
  Web_Views_SetupWizardView_Step,
  Dispatch<SetStateAction<Web_Views_SetupWizardView_Step>>,
];

export type Web_Views_SetupWizardView_Bool = boolean;

export type Web_Views_SetupWizardView_BoolState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Views_SetupWizardView_String = string;

export type Web_Views_SetupWizardView_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Views_SetupWizardView_MessageState = [
  string | undefined,
  Dispatch<SetStateAction<string | undefined>>,
];

export type Web_Views_SetupWizardView_FieldMap = Web_Shared_FieldErrorMap;

export type Web_Views_SetupWizardView_FieldErrorState = [
  Web_Shared_FieldErrorMap,
  Dispatch<SetStateAction<Web_Shared_FieldErrorMap>>,
];

export type Web_Views_SetupWizardView_SelectOptions = Web_Shared_SelectOptions;

export type Web_Views_SetupWizardView_OfficeResult = Web_Shared_ApiResult<Web_Views_OfficeView_OfficeResponse>;

export type Web_Views_SetupWizardView_NoticeResult = Web_Shared_ApiResult<Web_Views_NoticeView_AdminResponse>;

export type Web_Views_SetupWizardView_NoticeAdminState = [
  Web_Views_NoticeView_AdminResponse | undefined,
  Dispatch<SetStateAction<Web_Views_NoticeView_AdminResponse | undefined>>,
];

export type Web_Views_SetupWizardView_NoticeSettings = Web_Views_NoticeView_AdminResponse['settings'] | undefined;

export type Web_Views_SetupWizardView_GenericResult = Web_Shared_ApiResult<{
  setupChecklist?: Web_Shared_SetupChecklist;
}>;

export type Web_Views_SetupWizardView_SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

export type Web_Views_SetupWizardView_VoidAsync = () => Promise<void>;

export type Web_Views_SetupWizardView_VoidSync = () => void;

export type Web_Views_SetupWizardView_NullableNumber = number | null;

export type Web_Views_SetupWizardView_ParsedNumber = number;
