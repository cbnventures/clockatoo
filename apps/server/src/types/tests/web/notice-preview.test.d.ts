/**
 * Notice Preview.
 *
 * @since 1.0.0
 */
export type Tests_Web_NoticePreview_Rendered = string;

export type Tests_Web_NoticePreview_VariableEntry = {
  token: string;
  value: string;
};

export type Tests_Web_NoticePreview_VariableList = Tests_Web_NoticePreview_VariableEntry[];

export type Tests_Web_NoticePreview_TokenMap = Map<string, string>;

export type Tests_Web_NoticePreview_InsertResult = {
  nextCursor: number;
  nextValue: string;
};
