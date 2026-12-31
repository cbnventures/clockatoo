import type {
  JSX,
  MutableRefObject,
  RefObject,
} from 'react';

/**
 * Notice Acknowledgment Modal.
 *
 * @since 1.0.0
 */
export type Web_Components_NoticeAcknowledgmentModal_Props = {
  acknowledgedAt: string | null;
  bodyMarkdown: string | undefined;
  displayName: string;
  onClose: () => void;
  open: boolean;
  timeZone: string | null;
  version: string;
};

export type Web_Components_NoticeAcknowledgmentModal_Returns = JSX.Element | null;

export type Web_Components_NoticeAcknowledgmentModal_Bool = boolean;

export type Web_Components_NoticeAcknowledgmentModal_Id = string;

export type Web_Components_NoticeAcknowledgmentModal_DialogRef = RefObject<HTMLElement | null>;

export type Web_Components_NoticeAcknowledgmentModal_BackdropPointerRef = MutableRefObject<boolean>;

export type Web_Components_NoticeAcknowledgmentModal_FormattedTimestamp = string;
