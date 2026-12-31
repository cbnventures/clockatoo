import type {
  JSX,
  MutableRefObject,
  RefObject,
} from 'react';

/**
 * Notice Disclaimer Modal Types.
 *
 * @since 1.0.0
 */
export type Web_Components_NoticeDisclaimerModal_Props = {
  busy?: boolean;
  confirmLabel: string;
  message: string;
  onCancel?: () => void;
  onConfirm: () => void;
  open: boolean;
  title: string;
};

export type Web_Components_NoticeDisclaimerModal_Returns = JSX.Element | null;

export type Web_Components_NoticeDisclaimerModal_Id = string;

export type Web_Components_NoticeDisclaimerModal_Bool = boolean;

export type Web_Components_NoticeDisclaimerModal_DialogRef = RefObject<HTMLElement | null>;

export type Web_Components_NoticeDisclaimerModal_BackdropPointerRef = MutableRefObject<boolean>;

export type Web_Components_NoticeDisclaimerModal_Paragraphs = string[];
