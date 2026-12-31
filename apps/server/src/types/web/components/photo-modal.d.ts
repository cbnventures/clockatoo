import type { JSX } from 'react';

import type { Web_Shared_PhotoModalTarget } from '../shared.d.ts';

/**
 * Photo Modal.
 *
 * @since 1.0.0
 */
export type Web_Components_PhotoModal_Props = {
  onClose: () => void;
  target: Web_Shared_PhotoModalTarget | undefined;
};

export type Web_Components_PhotoModal_Returns = JSX.Element | null;

export type Web_Components_PhotoModal_HandleKeyDown = (event: KeyboardEvent) => void;
