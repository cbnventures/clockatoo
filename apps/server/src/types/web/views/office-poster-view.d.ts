import type {
  Dispatch,
  JSX,
  SetStateAction,
} from 'react';

import type {
  Web_Views_OfficeView_PosterResult,
  Web_Views_OfficeView_QrPosterResponse,
} from './office-view.d.ts';

/**
 * Office Poster View.
 *
 * @since 1.0.0
 */
export type Web_Views_OfficePosterView_OfficePosterView_Returns = JSX.Element;

export type Web_Views_OfficePosterView_OfficePosterView_ResultState = [
  Web_Views_OfficeView_PosterResult | undefined,
  Dispatch<SetStateAction<Web_Views_OfficeView_PosterResult | undefined>>,
];

export type Web_Views_OfficePosterView_OfficePosterView_ImageState = [
  'loading' | 'ready' | 'failed',
  Dispatch<SetStateAction<'loading' | 'ready' | 'failed'>>,
];

export type Web_Views_OfficePosterView_OfficePosterView_Poster = Web_Views_OfficeView_QrPosterResponse | undefined;
