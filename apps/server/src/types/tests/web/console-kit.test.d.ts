import type {
  Web_Navigation_Browser,
  Web_Navigation_Group,
  Web_Navigation_Item,
  Web_Navigation_Items,
  Web_Navigation_SheetGroup,
  Web_Navigation_SheetLevel,
  Web_Navigation_SheetStack,
  Web_Navigation_Tabs,
} from '@/types/web/navigation.d.ts';

/**
 * Console Kit.
 *
 * @since 1.0.0
 */
export type Tests_Web_ConsoleKit_Items = Web_Navigation_Items;

export type Tests_Web_ConsoleKit_Tabs = Web_Navigation_Tabs;

export type Tests_Web_ConsoleKit_Level = Web_Navigation_SheetLevel;

export type Tests_Web_ConsoleKit_FirstGroup = Web_Navigation_SheetGroup | undefined;

export type Tests_Web_ConsoleKit_Stack = Web_Navigation_SheetStack;

export type Tests_Web_ConsoleKit_FirstItem = Web_Navigation_Item | undefined;

export type Tests_Web_ConsoleKit_Browser = Web_Navigation_Browser;

export type Tests_Web_ConsoleKit_Listener = (() => void) | undefined;

export type Tests_Web_ConsoleKit_ActiveListener = () => void;

export type Tests_Web_ConsoleKit_Cleanup = () => void;

export type Tests_Web_ConsoleKit_PathList = string[];

export type Tests_Web_ConsoleKit_GroupItem = Web_Navigation_Item;

export type Tests_Web_ConsoleKit_FoundGroup = Web_Navigation_Group | undefined;

export type Tests_Web_ConsoleKit_SourceText = string;
