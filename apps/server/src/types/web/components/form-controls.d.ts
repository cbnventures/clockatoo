import type {
  Dispatch,
  JSX,
  KeyboardEvent,
  RefObject,
  SetStateAction,
} from 'react';

import type {
  Web_Shared_SelectOption,
  Web_Shared_SelectOptions,
} from '../shared.d.ts';

/**
 * Form Controls.
 *
 * @since 1.0.0
 */
export type Web_Components_FormControls_CustomSelect_Props = {
  describedBy?: string | undefined;
  disabled?: boolean | undefined;
  id: string;
  invalid?: boolean | undefined;
  label: string;
  onChange: (value: string) => void;
  options: Web_Shared_SelectOptions;
  placeholder?: string | undefined;
  value: string;
};

export type Web_Components_FormControls_CustomSelect_Returns = JSX.Element;

export type Web_Components_FormControls_CustomSelect_OpenState = [
  boolean,
  Dispatch<SetStateAction<boolean>>,
];

export type Web_Components_FormControls_CustomSelect_ContainerRef = RefObject<HTMLDivElement | null>;

export type Web_Components_FormControls_CustomSelect_TriggerRef = RefObject<HTMLButtonElement | null>;

export type Web_Components_FormControls_CustomSelect_Selected = Web_Shared_SelectOption | undefined;

export type Web_Components_FormControls_CustomSelect_DisplayText = string;

export type Web_Components_FormControls_CustomSelect_HandleDocumentClick = (event: MouseEvent) => void;

export type Web_Components_FormControls_CustomSelect_HandleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => void;

export type Web_Components_FormControls_CustomSelect_CurrentIndex = number;

export type Web_Components_FormControls_CustomSelect_NextOption = Web_Shared_SelectOption | undefined;

/**
 * Form Controls.
 *
 * @since 1.0.0
 */
export type Web_Components_FormControls_FieldError_Props = {
  id: string;
  message: string | undefined;
};

export type Web_Components_FormControls_FieldError_Returns = JSX.Element | null;
