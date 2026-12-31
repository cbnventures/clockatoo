import type {
  Shared_ClientIpHeader,
  Shared_ResolvedClientAddress,
  Shared_SharedAddressWarning,
} from '../shared.d.ts';

/**
 * Lib - Client IP - Resolve Client Address.
 *
 * @since 1.0.0
 */
export type Lib_ClientIp_ResolveClientAddress_RemoteAddress = string | undefined;

export type Lib_ClientIp_ResolveClientAddress_HeaderValue = string | string[] | undefined;

export type Lib_ClientIp_ResolveClientAddress_Headers = Record<string, Lib_ClientIp_ResolveClientAddress_HeaderValue>;

export type Lib_ClientIp_ResolveClientAddress_TrustedProxy = string;

export type Lib_ClientIp_ResolveClientAddress_TrustedProxies = Lib_ClientIp_ResolveClientAddress_TrustedProxy[];

export type Lib_ClientIp_ResolveClientAddress_ClientIpHeader = Shared_ClientIpHeader;

export type Lib_ClientIp_ResolveClientAddress_Returns = Shared_ResolvedClientAddress;

export type Lib_ClientIp_ResolveClientAddress_PeerAddress = string | undefined;

export type Lib_ClientIp_ResolveClientAddress_ProxyTrusted = boolean;

export type Lib_ClientIp_ResolveClientAddress_HeaderRaw = string | undefined;

export type Lib_ClientIp_ResolveClientAddress_Normalized = string | undefined;

export type Lib_ClientIp_ResolveClientAddress_Entries = string[];

export type Lib_ClientIp_ResolveClientAddress_Entry = string;

export type Lib_ClientIp_ResolveClientAddress_Candidate = string | undefined;

export type Lib_ClientIp_ResolveClientAddress_Fallback = string | undefined;

/**
 * Lib - Client IP - Read Single Header.
 *
 * @since 1.0.0
 */
export type Lib_ClientIp_ReadSingleHeader_Headers = Record<string, string | string[] | undefined>;

export type Lib_ClientIp_ReadSingleHeader_Name = string;

export type Lib_ClientIp_ReadSingleHeader_Returns = string | undefined;

export type Lib_ClientIp_ReadSingleHeader_Raw = string | string[] | undefined;

export type Lib_ClientIp_ReadSingleHeader_Joined = string;

/**
 * Lib - Client IP - Runner.
 *
 * @since 1.0.0
 */
export type Lib_ClientIp_Runner_Entry_Address = string;

export type Lib_ClientIp_Runner_Entry_ClientKey = string;

export type Lib_ClientIp_Runner_Entry = {
  address: Lib_ClientIp_Runner_Entry_Address;
  clientKey: Lib_ClientIp_Runner_Entry_ClientKey;
};

export type Lib_ClientIp_Runner_Entries = Lib_ClientIp_Runner_Entry[];

export type Lib_ClientIp_Runner_MaximumEntries = number;

export type Lib_ClientIp_Runner_Constructor_MaximumEntries = number;

export type Lib_ClientIp_Runner_Record_Address = string | undefined;

export type Lib_ClientIp_Runner_Record_ClientKey = string;

export type Lib_ClientIp_Runner_Record_Returns = void;

export type Lib_ClientIp_Runner_Record_Normalized = string | undefined;

export type Lib_ClientIp_Runner_GetSharedPrivateWarning_Returns = Shared_SharedAddressWarning | undefined;

export type Lib_ClientIp_Runner_GetSharedPrivateWarning_Counts = Map<string, number>;

export type Lib_ClientIp_Runner_GetSharedPrivateWarning_Clients = Map<string, Set<string>>;

export type Lib_ClientIp_Runner_GetSharedPrivateWarning_ClientSet = Set<string>;

export type Lib_ClientIp_Runner_GetSharedPrivateWarning_TopAddress = string | undefined;

export type Lib_ClientIp_Runner_GetSharedPrivateWarning_TopCount = number;

export type Lib_ClientIp_Runner_GetSharedPrivateWarning_Address = string;

export type Lib_ClientIp_Runner_GetSharedPrivateWarning_Count = number;

export type Lib_ClientIp_Runner_GetSharedPrivateWarning_TopClientSet = Set<string> | undefined;

export type Lib_ClientIp_Runner_GetSharedPrivateWarning_DistinctClients = number;

/**
 * Lib - Client IP - To Rate Limit Key.
 *
 * @since 1.0.0
 */
export type Lib_ClientIp_ToRateLimitKey_Address = string | undefined;

export type Lib_ClientIp_ToRateLimitKey_Returns = string;

export type Lib_ClientIp_ToRateLimitKey_Normalized = string | undefined;

export type Lib_ClientIp_ToRateLimitKey_Cidr = string | undefined;
