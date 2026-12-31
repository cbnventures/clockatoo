import {
  useId,
  useRef,
} from 'react';

import { MarkdownView } from '@/web/components/markdown-view.tsx';
import { formatDateTimeInZone } from '@/web/lib/formatters.ts';
import {
  Button,
  Icon,
} from '@/web/primitives.tsx';
import { useDialogFocus } from '@/web/use-dialog-focus.ts';
import { useEscapeKey } from '@/web/use-escape-key.ts';

import type {
  Web_Components_NoticeAcknowledgmentModal_BackdropPointerRef,
  Web_Components_NoticeAcknowledgmentModal_Bool,
  Web_Components_NoticeAcknowledgmentModal_DialogRef,
  Web_Components_NoticeAcknowledgmentModal_FormattedTimestamp,
  Web_Components_NoticeAcknowledgmentModal_Id,
  Web_Components_NoticeAcknowledgmentModal_Props,
  Web_Components_NoticeAcknowledgmentModal_Returns,
} from '@/types/web/components/notice-acknowledgment-modal.d.ts';

/**
 * Notice Acknowledgment Modal - Notice Acknowledgment Modal.
 *
 * Displays the exact rendered staff notice version an employee accepted in a
 * centered accessible modal alongside their name, full version UUID, and
 * acknowledgment timestamp.
 *
 * @param {Web_Components_NoticeAcknowledgmentModal_Props} props - Props.
 *
 * @returns {Web_Components_NoticeAcknowledgmentModal_Returns}
 *
 * @since 1.0.0
 */
export function NoticeAcknowledgmentModal(props: Web_Components_NoticeAcknowledgmentModal_Props): Web_Components_NoticeAcknowledgmentModal_Returns {
  const open: Web_Components_NoticeAcknowledgmentModal_Bool = props['open'] === true;
  const titleId: Web_Components_NoticeAcknowledgmentModal_Id = useId();
  const dialogRef: Web_Components_NoticeAcknowledgmentModal_DialogRef = useDialogFocus(open);
  const backdropPointerDownRef: Web_Components_NoticeAcknowledgmentModal_BackdropPointerRef = useRef(false);

  useEscapeKey(() => {
    props.onClose();

    return;
  }, open);

  if (open === false) {
    return null;
  }

  const acknowledgedLabel: Web_Components_NoticeAcknowledgmentModal_FormattedTimestamp = (props['acknowledgedAt'] !== null) ? formatDateTimeInZone(props['acknowledgedAt'], props['timeZone']) : 'Not recorded';

  return (
    <div
      className="dialog-backdrop"
      onClick={(event) => {
        const shouldClose: Web_Components_NoticeAcknowledgmentModal_Bool = (
          backdropPointerDownRef['current'] === true
          && event['target'] === event['currentTarget']
        );

        backdropPointerDownRef.current = false;

        if (shouldClose === true) {
          props.onClose();
        }

        return;
      }}
      onPointerDown={(event) => {
        const isBackdrop: Web_Components_NoticeAcknowledgmentModal_Bool = event['target'] === event['currentTarget'];

        backdropPointerDownRef.current = isBackdrop;

        if (isBackdrop === true) {
          event.preventDefault();
        }

        return;
      }}
      role="presentation"
    >
      <section
        aria-labelledby={titleId}
        aria-modal="true"
        className="dialog dialog-form-wide"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="dialog-heading">
          <div>
            <h2 id={titleId}>Acknowledged staff notice</h2>
            <p>{props['displayName']}</p>
          </div>
          <button
            aria-label="Close"
            className="icon-button"
            onClick={() => {
              props.onClose();

              return;
            }}
            type="button"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <dl className="notice-ack-modal-meta">
          <div>
            <dt className="kv-label">Employee</dt>
            <dd className="kv-value">{props['displayName']}</dd>
          </div>
          <div>
            <dt className="kv-label">Acknowledged</dt>
            <dd className="kv-value">{acknowledgedLabel}</dd>
          </div>
          <div>
            <dt className="kv-label">Notice version</dt>
            <dd className="kv-value">
              <code className="monospace">{props['version']}</code>
            </dd>
          </div>
        </dl>

        <div className="notice-preview-box notice-ack-modal-body">
          {(props['bodyMarkdown'] !== undefined && props['bodyMarkdown'].trim() !== '') ? (
            <MarkdownView markdown={props['bodyMarkdown']} />
          ) : (
            <p className="status-card-meta">The text for this notice version is no longer available.</p>
          )}
        </div>

        <div className="dialog-actions">
          <Button
            onClick={() => {
              props.onClose();

              return;
            }}
            variant="primary"
          >
            Close
          </Button>
        </div>
      </section>
    </div>
  );
}
