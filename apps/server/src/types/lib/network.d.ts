import type { Shared_CidrResult } from '../shared.d.ts';

/**
 * Lib - Network - Cidr Contains Address.
 *
 * @since 1.0.0
 */
export type Lib_Network_CidrContainsAddress_Cidr = string;

export type Lib_Network_CidrContainsAddress_Address = string;

export type Lib_Network_CidrContainsAddress_Returns = boolean;

export type Lib_Network_CidrContainsAddress_ParsedCidr = Lib_Network_ParsedCidr | undefined;

export type Lib_Network_CidrContainsAddress_ParsedAddress = Lib_Network_ParsedAddress | undefined;

/**
 * Lib - Network - Format Ipv4.
 *
 * @since 1.0.0
 */
export type Lib_Network_FormatIpv4_Octet = number;

export type Lib_Network_FormatIpv4_Octets = Lib_Network_FormatIpv4_Octet[];

export type Lib_Network_FormatIpv4_Returns = string;

/**
 * Lib - Network - Format Ipv6.
 *
 * @since 1.0.0
 */
export type Lib_Network_FormatIpv6_Group = number;

export type Lib_Network_FormatIpv6_Groups = Lib_Network_FormatIpv6_Group[];

export type Lib_Network_FormatIpv6_Returns = string;

export type Lib_Network_FormatIpv6_BestStart = number;

export type Lib_Network_FormatIpv6_BestLength = number;

export type Lib_Network_FormatIpv6_CurrentStart = number;

export type Lib_Network_FormatIpv6_CurrentLength = number;

export type Lib_Network_FormatIpv6_Left = string;

export type Lib_Network_FormatIpv6_Right = string;

/**
 * Lib - Network - Is All Digits.
 *
 * @since 1.0.0
 */
export type Lib_Network_IsAllDigits_Text = string;

export type Lib_Network_IsAllDigits_Returns = boolean;

export type Lib_Network_IsAllDigits_Code = number;

/**
 * Lib - Network - Is All Hex.
 *
 * @since 1.0.0
 */
export type Lib_Network_IsAllHex_Text = string;

export type Lib_Network_IsAllHex_Returns = boolean;

export type Lib_Network_IsAllHex_Code = number;

/**
 * Lib - Network - Is Ipv4 Mapped Ipv6.
 *
 * @since 1.0.0
 */
export type Lib_Network_IsIpv4MappedIpv6_Group = number;

export type Lib_Network_IsIpv4MappedIpv6_Groups = Lib_Network_IsIpv4MappedIpv6_Group[];

export type Lib_Network_IsIpv4MappedIpv6_Returns = boolean;

/**
 * Lib - Network - Is Loopback Address.
 *
 * @since 1.0.0
 */
export type Lib_Network_IsLoopbackAddress_Address = string;

export type Lib_Network_IsLoopbackAddress_Returns = boolean;

export type Lib_Network_IsLoopbackAddress_Parsed = Lib_Network_ParsedAddress | undefined;

/**
 * Lib - Network - Is Private Address.
 *
 * @since 1.0.0
 */
export type Lib_Network_IsPrivateAddress_Address = string;

export type Lib_Network_IsPrivateAddress_Returns = boolean;

export type Lib_Network_IsPrivateAddress_Parsed = Lib_Network_ParsedAddress | undefined;

export type Lib_Network_IsPrivateAddress_First = number;

export type Lib_Network_IsPrivateAddress_Second = number;

/**
 * Lib - Network - Mask Ipv4.
 *
 * @since 1.0.0
 */
export type Lib_Network_MaskIpv4_Octet = number;

export type Lib_Network_MaskIpv4_Octets = Lib_Network_MaskIpv4_Octet[];

export type Lib_Network_MaskIpv4_PrefixLength = number;

export type Lib_Network_MaskIpv4_Returns = Lib_Network_MaskIpv4_Octets;

export type Lib_Network_MaskIpv4_Masked = Lib_Network_MaskIpv4_Octets;

export type Lib_Network_MaskIpv4_KeptBits = number;

export type Lib_Network_MaskIpv4_Step = number;

export type Lib_Network_MaskIpv4_Value = number;

/**
 * Lib - Network - Mask Ipv6.
 *
 * @since 1.0.0
 */
export type Lib_Network_MaskIpv6_Group = number;

export type Lib_Network_MaskIpv6_Groups = Lib_Network_MaskIpv6_Group[];

export type Lib_Network_MaskIpv6_PrefixLength = number;

export type Lib_Network_MaskIpv6_Returns = Lib_Network_MaskIpv6_Groups;

export type Lib_Network_MaskIpv6_Masked = Lib_Network_MaskIpv6_Groups;

export type Lib_Network_MaskIpv6_KeptBits = number;

export type Lib_Network_MaskIpv6_Step = number;

export type Lib_Network_MaskIpv6_Value = number;

/**
 * Lib - Network - Normalize Cidr.
 *
 * @since 1.0.0
 */
export type Lib_Network_NormalizeCidr_Value = string;

export type Lib_Network_NormalizeCidr_Returns = Shared_CidrResult;

export type Lib_Network_NormalizeCidr_Trimmed = string;

export type Lib_Network_NormalizeCidr_Parts = string[];

export type Lib_Network_NormalizeCidr_Single = Lib_Network_ParsedAddress | undefined;

export type Lib_Network_NormalizeCidr_AddressText = string;

export type Lib_Network_NormalizeCidr_PrefixText = string;

export type Lib_Network_NormalizeCidr_PrefixLength = number;

export type Lib_Network_NormalizeCidr_Octets = number[] | undefined;

export type Lib_Network_NormalizeCidr_Groups = number[] | undefined;

/**
 * Lib - Network - Normalize Ip Address.
 *
 * @since 1.0.0
 */
export type Lib_Network_NormalizeIpAddress_Value = string;

export type Lib_Network_NormalizeIpAddress_Returns = string | undefined;

export type Lib_Network_NormalizeIpAddress_Parsed = Lib_Network_ParsedAddress | undefined;

/**
 * Lib - Network - Parse Address.
 *
 * @since 1.0.0
 */
export type Lib_Network_ParseAddress_Value = string;

export type Lib_Network_ParseAddress_AllowZone = boolean;

export type Lib_Network_ParseAddress_Returns = Lib_Network_ParsedAddress | undefined;

export type Lib_Network_ParseAddress_Trimmed = string;

export type Lib_Network_ParseAddress_ZoneIndex = number;

export type Lib_Network_ParseAddress_WithoutZone = string;

export type Lib_Network_ParseAddress_Octets = number[] | undefined;

export type Lib_Network_ParseAddress_Groups = number[] | undefined;

export type Lib_Network_ParseAddress_High = number;

export type Lib_Network_ParseAddress_Low = number;

/**
 * Lib - Network - Parse Cidr Loose.
 *
 * @since 1.0.0
 */
export type Lib_Network_ParseCidrLoose_Value = string;

export type Lib_Network_ParseCidrLoose_Returns = Lib_Network_ParsedCidr | undefined;

export type Lib_Network_ParseCidrLoose_Trimmed = string;

export type Lib_Network_ParseCidrLoose_Parts = string[];

export type Lib_Network_ParseCidrLoose_Single = Lib_Network_ParsedAddress | undefined;

export type Lib_Network_ParseCidrLoose_AddressText = string;

export type Lib_Network_ParseCidrLoose_PrefixText = string;

export type Lib_Network_ParseCidrLoose_PrefixLength = number;

export type Lib_Network_ParseCidrLoose_Octets = number[] | undefined;

export type Lib_Network_ParseCidrLoose_Groups = number[] | undefined;

/**
 * Lib - Network - Parse Ipv4 Octets.
 *
 * @since 1.0.0
 */
export type Lib_Network_ParseIpv4Octets_Text = string;

export type Lib_Network_ParseIpv4Octets_Returns = Lib_Network_ParseIpv4Octets_Octets | undefined;

export type Lib_Network_ParseIpv4Octets_Parts = string[];

export type Lib_Network_ParseIpv4Octets_Octet = number;

export type Lib_Network_ParseIpv4Octets_Octets = Lib_Network_ParseIpv4Octets_Octet[];

export type Lib_Network_ParseIpv4Octets_Numeric = number;

/**
 * Lib - Network - Parse Ipv6 Groups.
 *
 * @since 1.0.0
 */
export type Lib_Network_ParseIpv6Groups_Text = string;

export type Lib_Network_ParseIpv6Groups_Returns = Lib_Network_ParseIpv6Groups_Groups | undefined;

export type Lib_Network_ParseIpv6Groups_Parts = string[];

export type Lib_Network_ParseIpv6Groups_HasCompression = boolean;

export type Lib_Network_ParseIpv6Groups_Head = number[] | undefined;

export type Lib_Network_ParseIpv6Groups_Tail = number[] | undefined;

export type Lib_Network_ParseIpv6Groups_Missing = number;

export type Lib_Network_ParseIpv6Groups_Group = number;

export type Lib_Network_ParseIpv6Groups_Groups = Lib_Network_ParseIpv6Groups_Group[];

/**
 * Lib - Network - Parse Ipv6 Side.
 *
 * @since 1.0.0
 */
export type Lib_Network_ParseIpv6Side_Side = string;

export type Lib_Network_ParseIpv6Side_AllowIpv4Tail = boolean;

export type Lib_Network_ParseIpv6Side_Returns = Lib_Network_ParseIpv6Side_Groups | undefined;

export type Lib_Network_ParseIpv6Side_Tokens = string[];

export type Lib_Network_ParseIpv6Side_Group = number;

export type Lib_Network_ParseIpv6Side_Groups = Lib_Network_ParseIpv6Side_Group[];

export type Lib_Network_ParseIpv6Side_Token = string;

export type Lib_Network_ParseIpv6Side_IsLast = boolean;

export type Lib_Network_ParseIpv6Side_Ipv4Octets = number[] | undefined;

/**
 * Lib - Network - Parse Prefix Length.
 *
 * @since 1.0.0
 */
export type Lib_Network_ParsePrefixLength_Text = string;

export type Lib_Network_ParsePrefixLength_Maximum = number;

export type Lib_Network_ParsePrefixLength_Returns = number | undefined;

export type Lib_Network_ParsePrefixLength_Parsed = number;

/**
 * Lib - Network - Parsed Address.
 *
 * @since 1.0.0
 */
export type Lib_Network_ParsedAddress_Ipv4_Family = 4;

export type Lib_Network_ParsedAddress_Ipv4_Octet = number;

export type Lib_Network_ParsedAddress_Ipv4_Octets = Lib_Network_ParsedAddress_Ipv4_Octet[];

export type Lib_Network_ParsedAddress_Ipv4 = {
  family: Lib_Network_ParsedAddress_Ipv4_Family;
  octets: Lib_Network_ParsedAddress_Ipv4_Octets;
};

export type Lib_Network_ParsedAddress_Ipv6_Family = 6;

export type Lib_Network_ParsedAddress_Ipv6_Group = number;

export type Lib_Network_ParsedAddress_Ipv6_Groups = Lib_Network_ParsedAddress_Ipv6_Group[];

export type Lib_Network_ParsedAddress_Ipv6 = {
  family: Lib_Network_ParsedAddress_Ipv6_Family;
  groups: Lib_Network_ParsedAddress_Ipv6_Groups;
};

export type Lib_Network_ParsedAddress = Lib_Network_ParsedAddress_Ipv4 | Lib_Network_ParsedAddress_Ipv6;

/**
 * Lib - Network - Parsed Cidr.
 *
 * @since 1.0.0
 */
export type Lib_Network_ParsedCidr_Ipv4_Family = 4;

export type Lib_Network_ParsedCidr_Ipv4_Octet = number;

export type Lib_Network_ParsedCidr_Ipv4_Octets = Lib_Network_ParsedCidr_Ipv4_Octet[];

export type Lib_Network_ParsedCidr_Ipv4_PrefixLength = number;

export type Lib_Network_ParsedCidr_Ipv4 = {
  family: Lib_Network_ParsedCidr_Ipv4_Family;
  octets: Lib_Network_ParsedCidr_Ipv4_Octets;
  prefixLength: Lib_Network_ParsedCidr_Ipv4_PrefixLength;
};

export type Lib_Network_ParsedCidr_Ipv6_Family = 6;

export type Lib_Network_ParsedCidr_Ipv6_Group = number;

export type Lib_Network_ParsedCidr_Ipv6_Groups = Lib_Network_ParsedCidr_Ipv6_Group[];

export type Lib_Network_ParsedCidr_Ipv6_PrefixLength = number;

export type Lib_Network_ParsedCidr_Ipv6 = {
  family: Lib_Network_ParsedCidr_Ipv6_Family;
  groups: Lib_Network_ParsedCidr_Ipv6_Groups;
  prefixLength: Lib_Network_ParsedCidr_Ipv6_PrefixLength;
};

export type Lib_Network_ParsedCidr = Lib_Network_ParsedCidr_Ipv4 | Lib_Network_ParsedCidr_Ipv6;

/**
 * Lib - Network - To Office Network Cidr.
 *
 * @since 1.0.0
 */
export type Lib_Network_ToOfficeNetworkCidr_Address = string;

export type Lib_Network_ToOfficeNetworkCidr_Returns = string | undefined;

export type Lib_Network_ToOfficeNetworkCidr_Parsed = Lib_Network_ParsedAddress | undefined;
