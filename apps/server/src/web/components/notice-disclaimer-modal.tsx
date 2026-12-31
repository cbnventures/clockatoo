import {
  useId,
  useRef,
} from 'react';

import {
  Button,
  Icon,
} from '@/web/primitives.tsx';
import { useDialogFocus } from '@/web/use-dialog-focus.ts';
import { useEscapeKey } from '@/web/use-escape-key.ts';

import type {
  Web_Components_NoticeDisclaimerModal_BackdropPointerRef,
  Web_Components_NoticeDisclaimerModal_Bool,
  Web_Components_NoticeDisclaimerModal_DialogRef,
  Web_Components_NoticeDisclaimerModal_Id,
  Web_Components_NoticeDisclaimerModal_Paragraphs,
  Web_Components_NoticeDisclaimerModal_Props,
  Web_Components_NoticeDisclaimerModal_Returns,
} from '@/types/web/components/notice-disclaimer-modal.d.ts';

/**
 * Notice Disclaimer Modal - Notice Disclaimer Modal.
 *
 * Presents the one-time staff notice legal disclaimer in a centered accessible
 * dialog with plain message copy, focus trapping, and optional Cancel/Escape
 * dismissal when triggered before publishing from Setup Wizard Step 5.
 *
 * @param {Web_Components_NoticeDisclaimerModal_Props} props - Props.
 *
 * @returns {Web_Components_NoticeDisclaimerModal_Returns}
 *
 * @since 1.0.0
 */
export function NoticeDisclaimerModal(props: Web_Components_NoticeDisclaimerModal_Props): Web_Components_NoticeDisclaimerModal_Returns {
  const open: Web_Components_NoticeDisclaimerModal_Bool = props['open'] === true && props['message'].trim() !== '';
  const busy: Web_Components_NoticeDisclaimerModal_Bool = props['busy'] === true;
  const canCancel: Web_Components_NoticeDisclaimerModal_Bool = props['onCancel'] !== undefined;
  const titleId: Web_Components_NoticeDisclaimerModal_Id = useId();
  const messageId: Web_Components_NoticeDisclaimerModal_Id = useId();
  const dialogRef: Web_Components_NoticeDisclaimerModal_DialogRef = useDialogFocus(open);
  const backdropPointerDownRef: Web_Components_NoticeDisclaimerModal_BackdropPointerRef = useRef(false);
  const paragraphs: Web_Components_NoticeDisclaimerModal_Paragraphs = props['message']
    .split('\n\n')
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== '');

  useEscapeKey(() => {
    if (props['onCancel'] !== undefined && busy === false) {
      props.onCancel();
    }

    return;
  }, open === true && canCancel === true);

  if (open === false) {
    return null;
  }

  return (
    <div
      className="dialog-backdrop"
      onClick={(event) => {
        const shouldClose: Web_Components_NoticeDisclaimerModal_Bool = (
          backdropPointerDownRef['current'] === true
          && event['target'] === event['currentTarget']
          && props['onCancel'] !== undefined
          && busy === false
        );

        backdropPointerDownRef.current = false;

        if (shouldClose === true && props['onCancel'] !== undefined) {
          props.onCancel();
        }

        return;
      }}
      onPointerDown={(event) => {
        const isBackdrop: Web_Components_NoticeDisclaimerModal_Bool = event['target'] === event['currentTarget'];

        backdropPointerDownRef.current = isBackdrop;

        if (isBackdrop === true && canCancel === true) {
          event.preventDefault();
        }

        return;
      }}
      role="presentation"
    >
      <section
        aria-describedby={messageId}
        aria-labelledby={titleId}
        aria-modal="true"
        className="dialog"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="dialog-heading">
          <h2 id={titleId}>{props['title']}</h2>
          {
            (canCancel === true) && (
              <button
                aria-label="Close"
                className="icon-button"
                disabled={busy}
                onClick={() => {
                  if (props['onCancel'] !== undefined) {
                    props.onCancel();
                  }

                  return;
                }}
                type="button"
              >
                <Icon name="x" size={18} />
              </button>
            )
          }
        </div>

        <div className="dialog-message-stack" id={messageId}>
          {
            paragraphs.map((paragraph, index) => (
              <p className="dialog-message" key={String(index)}>{paragraph}</p>
            ))
          }
        </div>

        <div className="dialog-actions">
          {
            (canCancel === true) && (
              <Button
                disabled={busy}
                onClick={() => {
                  if (props['onCancel'] !== undefined) {
                    props.onCancel();
                  }

                  return;
                }}
              >
                Cancel
              </Button>
            )
          }

          <Button
            disabled={busy}
            onClick={() => {
              props.onConfirm();

              return;
            }}
            variant="primary"
          >
            {props['confirmLabel']}
          </Button>
        </div>
      </section>
    </div>
  );
}
