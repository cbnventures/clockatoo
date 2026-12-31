import type {
  Dispatch,
  JSX,
  SetStateAction,
} from 'react';

import type { Web_Lib_LocationMapLayout_Result } from '../lib/location-map-layout.d.ts';
import type { Web_Shared_PunchLocationEvidence } from '../shared.d.ts';

/**
 * Location Diagram.
 *
 * @since 1.0.0
 */
export type Web_Components_LocationDiagram_Props = {
  compact?: boolean;
  location: Web_Shared_PunchLocationEvidence;
  tilesEnabled?: boolean;
};

export type Web_Components_LocationDiagram_Returns = JSX.Element;

export type Web_Components_LocationDiagram_Location = Web_Shared_PunchLocationEvidence;

export type Web_Components_LocationDiagram_Number = number;

export type Web_Components_LocationDiagram_String = string;

export type Web_Components_LocationDiagram_Bool = boolean;

export type Web_Components_LocationDiagram_Layout = Web_Lib_LocationMapLayout_Result;

export type Web_Components_LocationDiagram_FailedKey = string | null;

export type Web_Components_LocationDiagram_FailedKeyState = [
  Web_Components_LocationDiagram_FailedKey,
  Dispatch<SetStateAction<Web_Components_LocationDiagram_FailedKey>>,
];
