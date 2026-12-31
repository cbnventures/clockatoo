import type { ReactNode } from 'react';

/**
 * Components.
 *
 * @since 1.0.0
 */
export type Web_Components_Icon_Name =
  | 'activity'
  | 'add'
  | 'archive'
  | 'arrow-down'
  | 'arrow-up'
  | 'bell'
  | 'bot'
  | 'check'
  | 'chevron'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-up'
  | 'clock'
  | 'containers'
  | 'copy'
  | 'download'
  | 'duplicate'
  | 'edit'
  | 'external'
  | 'features'
  | 'folder'
  | 'grip'
  | 'history'
  | 'image'
  | 'import'
  | 'invite'
  | 'key'
  | 'label'
  | 'logout'
  | 'logs'
  | 'menu'
  | 'more'
  | 'overview'
  | 'pause'
  | 'play'
  | 'plug'
  | 'refresh'
  | 'remove'
  | 'search'
  | 'send'
  | 'server'
  | 'settings'
  | 'shield'
  | 'signal'
  | 'sliders-horizontal'
  | 'stop'
  | 'torrent'
  | 'upload'
  | 'users'
  | 'variable'
  | 'warning'
  | 'x';

export type Web_Components_IconName = Web_Components_Icon_Name;

export type Web_Components_Icon_Props = {
  name: Web_Components_Icon_Name;
  size?: number;
};

export type Web_Components_Button_Props = {
  block?: boolean;
  children?: ReactNode;
  disabled?: boolean;
  icon?: Web_Components_Icon_Name;
  initialFocus?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: Web_Components_Button_Variant;
};

export type Web_Components_ConfirmDialog_Props = {
  busy: boolean;
  busyLabel: string;
  children?: ReactNode;
  confirmDisabled?: boolean;
  confirmLabel: string;
  describedBy?: string[];
  error: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
  open: boolean;
  title: string;
  tone?: 'danger' | 'primary';
};

/**
 * Components.
 *
 * @since 1.0.0
 */
export type Web_Components_View =
  | 'review'
  | 'security'
  | 'settings'
  | 'timesheets'
  | 'today';

/**
 * Components.
 *
 * @since 1.0.0
 */
export type Web_Components_TotpDialog_Mode = 'disable' | 'recovery' | 'setup' | null;

export type Web_Components_TotpDialog_Props = {
  mode: Web_Components_TotpDialog_Mode;
  onAuthenticatorEnabled: () => void;
  onChanged: () => Promise<void>;
  onClose: () => void;
};

/**
 * Components.
 *
 * @since 1.0.0
 */
export type Web_Components_Button_Variant = 'danger' | 'primary' | 'quiet' | 'secondary';

export type Web_Components_AccountMenu_Props = {
  detail?: ReactNode;
  onLogout: () => void;
  onViewChange: (view: Web_Components_View) => void;
  username: string;
};

export type Web_Components_AppShell_PhoneSheet = {
  content: ReactNode;
  id: string;
  onClose: () => void;
  title: string;
};

export type Web_Components_AppShell_Props = {
  accountDetail?: ReactNode;
  activeView: Web_Components_View;
  badges?: Partial<Record<Web_Components_View, number>>;
  brandTitle?: string;
  canOpen?: (permission: string) => boolean;
  children: ReactNode;
  mobileMeta?: ReactNode;
  notice?: ReactNode;
  onLogout: () => void;
  onViewChange: (view: Web_Components_View) => void;
  phonePageTop?: ReactNode;
  phoneSheet?: Web_Components_AppShell_PhoneSheet;
  sidebarNavigationSlot?: ReactNode;
  sidebarTop?: ReactNode;
  username: string;
};
