/**
 * Notice Disclaimer Test Types.
 *
 * @since 1.0.0
 */
export type Tests_Web_NoticeDisclaimer_Bool = boolean;

export type Tests_Web_NoticeDisclaimer_StorageMap = Map<string, string>;

export type Tests_Web_NoticeDisclaimer_Storage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};
