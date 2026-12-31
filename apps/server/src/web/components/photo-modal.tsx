import { useEffect } from 'react';

import type {
  Web_Components_PhotoModal_HandleKeyDown,
  Web_Components_PhotoModal_Props,
  Web_Components_PhotoModal_Returns,
} from '@/types/web/components/photo-modal.d.ts';

/**
 * Photo Modal - Photo Modal.
 *
 * Displays an enlarged punch photo inside an accessible dialog overlay with
 * Escape-to-close support and strict no-store image loading from the server.
 *
 * @param {Web_Components_PhotoModal_Props} props - Props.
 *
 * @returns {Web_Components_PhotoModal_Returns}
 *
 * @since 1.0.0
 */
export function PhotoModal(props: Web_Components_PhotoModal_Props): Web_Components_PhotoModal_Returns {
  useEffect(() => {
    if (props['target'] === undefined) {
      return undefined;
    }

    /**
     * Photo Modal - Photo Modal - Handle Key Down.
     *
     * Closes the punch photo viewer dialog when the visitor presses Escape so
     * keyboard navigation always leaves the overlay cleanly.
     *
     * @param {KeyboardEvent} event - Event.
     *
     * @returns {void}
     *
     * @since 1.0.0
     */
    const handleKeyDown: Web_Components_PhotoModal_HandleKeyDown = (event) => {
      if (event['key'] === 'Escape') {
        props.onClose();
      }

      return;
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);

      return;
    };
  }, [
    props['target'],
    props['onClose'],
  ]);

  if (props['target'] === undefined) {
    return null;
  }

  return (
    <div
      aria-label={props['target']['title']}
      aria-modal="true"
      className="modal-backdrop"
      role="dialog"
    >
      <div className="modal-card">
        <div className="list-card-header">
          <h3 className="status-card-title">{props['target']['title']}</h3>
          <button
            className="button button-small button-secondary"
            onClick={() => {
              props.onClose();

              return;
            }}
            type="button"
          >
            Close
          </button>
        </div>

        <p className="list-card-meta">{props['target']['caption']}</p>

        <div className="modal-photo-frame">
          <img
            alt={props['target']['title']}
            className="modal-photo"
            src={`/api/v1/punches/${String(props['target']['punchId'])}/photo`}
          />
        </div>
      </div>
    </div>
  );
}
