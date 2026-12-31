import type {
  ChangeEvent,
  Dispatch,
  JSX,
  RefObject,
  SetStateAction,
} from 'react';

import type { Web_Shared_ApiResult } from '../shared.d.ts';

export type Web_Components_CompanyLogoField_Props = {
  disabled?: boolean;
  inputId: string;
  logoUrl: string | null;
  onLogoChange: (nextUrl: string | null) => void;
};

export type Web_Components_CompanyLogoField_Returns = JSX.Element;

export type Web_Components_CompanyLogoField_Status = 'idle' | 'removing' | 'uploading';

export type Web_Components_CompanyLogoField_StatusState = [
  Web_Components_CompanyLogoField_Status,
  Dispatch<SetStateAction<Web_Components_CompanyLogoField_Status>>,
];

export type Web_Components_CompanyLogoField_String = string;

export type Web_Components_CompanyLogoField_StringState = [
  string,
  Dispatch<SetStateAction<string>>,
];

export type Web_Components_CompanyLogoField_InputRef = RefObject<HTMLInputElement | null>;

export type Web_Components_CompanyLogoField_File = File | undefined;

export type Web_Components_CompanyLogoField_FileList = FileList | null;

export type Web_Components_CompanyLogoField_Response = Response;

export type Web_Components_CompanyLogoField_Payload = Record<string, unknown>;

export type Web_Components_CompanyLogoField_MaybePayload = Web_Components_CompanyLogoField_Payload | undefined;

export type Web_Components_CompanyLogoField_DeleteResponse = {
  companyLogoUrl: null;
};

export type Web_Components_CompanyLogoField_DeleteResult = Web_Shared_ApiResult<Web_Components_CompanyLogoField_DeleteResponse>;

export type Web_Components_CompanyLogoField_ChangeHandler = (event: ChangeEvent<HTMLInputElement>) => Promise<void>;

export type Web_Components_CompanyLogoField_VoidAsync = () => Promise<void>;
