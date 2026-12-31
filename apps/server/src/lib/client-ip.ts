import {
  cidrContainsAddress,
  isPrivateAddress,
  normalizeIpAddress,
  toOfficeNetworkCidr,
} from './network.js';

import type {
  Lib_ClientIp_ReadSingleHeader_Headers,
  Lib_ClientIp_ReadSingleHeader_Joined,
  Lib_ClientIp_ReadSingleHeader_Name,
  Lib_ClientIp_ReadSingleHeader_Raw,
  Lib_ClientIp_ReadSingleHeader_Returns,
  Lib_ClientIp_ResolveClientAddress_Candidate,
  Lib_ClientIp_ResolveClientAddress_ClientIpHeader,
  Lib_ClientIp_ResolveClientAddress_Entries,
  Lib_ClientIp_ResolveClientAddress_Entry,
  Lib_ClientIp_ResolveClientAddress_Fallback,
  Lib_ClientIp_ResolveClientAddress_HeaderRaw,
  Lib_ClientIp_ResolveClientAddress_Headers,
  Lib_ClientIp_ResolveClientAddress_Normalized,
  Lib_ClientIp_ResolveClientAddress_PeerAddress,
  Lib_ClientIp_ResolveClientAddress_ProxyTrusted,
  Lib_ClientIp_ResolveClientAddress_RemoteAddress,
  Lib_ClientIp_ResolveClientAddress_Returns,
  Lib_ClientIp_ResolveClientAddress_TrustedProxies,
  Lib_ClientIp_Runner_Constructor_MaximumEntries,
  Lib_ClientIp_Runner_Entries,
  Lib_ClientIp_Runner_GetSharedPrivateWarning_Address,
  Lib_ClientIp_Runner_GetSharedPrivateWarning_Clients,
  Lib_ClientIp_Runner_GetSharedPrivateWarning_ClientSet,
  Lib_ClientIp_Runner_GetSharedPrivateWarning_Count,
  Lib_ClientIp_Runner_GetSharedPrivateWarning_Counts,
  Lib_ClientIp_Runner_GetSharedPrivateWarning_DistinctClients,
  Lib_ClientIp_Runner_GetSharedPrivateWarning_Returns,
  Lib_ClientIp_Runner_GetSharedPrivateWarning_TopAddress,
  Lib_ClientIp_Runner_GetSharedPrivateWarning_TopClientSet,
  Lib_ClientIp_Runner_GetSharedPrivateWarning_TopCount,
  Lib_ClientIp_Runner_MaximumEntries,
  Lib_ClientIp_Runner_Record_Address,
  Lib_ClientIp_Runner_Record_ClientKey,
  Lib_ClientIp_Runner_Record_Normalized,
  Lib_ClientIp_Runner_Record_Returns,
  Lib_ClientIp_ToRateLimitKey_Address,
  Lib_ClientIp_ToRateLimitKey_Cidr,
  Lib_ClientIp_ToRateLimitKey_Normalized,
  Lib_ClientIp_ToRateLimitKey_Returns,
} from '../types/lib/client-ip.d.ts';

/**
 * Lib - Client IP - Resolve Client Address.
 *
 * Determines the visitor's real address from the socket peer, trusting the
 * configured header only when the connecting peer matches TRUSTED_PROXIES.
 *
 * @param {Lib_ClientIp_ResolveClientAddress_RemoteAddress}  remoteAddress  - Remote address.
 * @param {Lib_ClientIp_ResolveClientAddress_Headers}        headers        - Headers.
 * @param {Lib_ClientIp_ResolveClientAddress_TrustedProxies} trustedProxies - Trusted proxies.
 * @param {Lib_ClientIp_ResolveClientAddress_ClientIpHeader} clientIpHeader - Client ip header.
 *
 * @returns {Lib_ClientIp_ResolveClientAddress_Returns}
 *
 * @since 1.0.0
 */
export function resolveClientAddress(remoteAddress: Lib_ClientIp_ResolveClientAddress_RemoteAddress, headers: Lib_ClientIp_ResolveClientAddress_Headers, trustedProxies: Lib_ClientIp_ResolveClientAddress_TrustedProxies, clientIpHeader: Lib_ClientIp_ResolveClientAddress_ClientIpHeader): Lib_ClientIp_ResolveClientAddress_Returns {
  const peerAddress: Lib_ClientIp_ResolveClientAddress_PeerAddress = (remoteAddress === undefined) ? undefined : normalizeIpAddress(remoteAddress);

  if (peerAddress === undefined) {
    return {
      address: undefined,
      mode: 'direct',
      peerAddress: undefined,
      proxyTrusted: false,
    };
  }

  const proxyTrusted: Lib_ClientIp_ResolveClientAddress_ProxyTrusted = trustedProxies.some((cidr) => cidrContainsAddress(cidr, peerAddress));

  if (proxyTrusted === false) {
    return {
      address: peerAddress,
      mode: 'direct',
      peerAddress,
      proxyTrusted: false,
    };
  }

  const headerRaw: Lib_ClientIp_ResolveClientAddress_HeaderRaw = readSingleHeader(headers, clientIpHeader);

  if (headerRaw === undefined) {
    return {
      address: peerAddress,
      mode: 'direct',
      peerAddress,
      proxyTrusted: true,
    };
  }

  if (clientIpHeader === 'cf-connecting-ip') {
    const normalized: Lib_ClientIp_ResolveClientAddress_Normalized = (headerRaw.includes(',') === true) ? undefined : normalizeIpAddress(headerRaw);

    return {
      address: normalized,
      mode: 'tunnel',
      peerAddress,
      proxyTrusted: true,
    };
  }

  const entries: Lib_ClientIp_ResolveClientAddress_Entries = headerRaw.split(',').map((part) => part.trim());
  let fallback: Lib_ClientIp_ResolveClientAddress_Fallback = undefined;

  for (let index = entries.length - 1; index >= 0; index -= 1) {
    const entry: Lib_ClientIp_ResolveClientAddress_Entry = entries[index] ?? '';
    const candidate: Lib_ClientIp_ResolveClientAddress_Candidate = normalizeIpAddress(entry);

    if (candidate === undefined) {
      return {
        address: undefined,
        mode: 'trusted_proxy',
        peerAddress,
        proxyTrusted: true,
      };
    }

    fallback = candidate;

    if (trustedProxies.some((cidr) => cidrContainsAddress(cidr, candidate)) === false) {
      return {
        address: candidate,
        mode: 'trusted_proxy',
        peerAddress,
        proxyTrusted: true,
      };
    }
  }

  return {
    address: fallback,
    mode: 'trusted_proxy',
    peerAddress,
    proxyTrusted: true,
  };
}

/**
 * Lib - Client IP - To Rate Limit Key.
 *
 * Returns the bucket key used by rate limiters: exact IPv4 address, or the
 * IPv6 /64 prefix so privacy-address rotation stays under the same limit.
 *
 * @param {Lib_ClientIp_ToRateLimitKey_Address} address - Address.
 *
 * @returns {Lib_ClientIp_ToRateLimitKey_Returns}
 *
 * @since 1.0.0
 */
export function toRateLimitKey(address: Lib_ClientIp_ToRateLimitKey_Address): Lib_ClientIp_ToRateLimitKey_Returns {
  if (address === undefined) {
    return 'unknown';
  }

  const normalized: Lib_ClientIp_ToRateLimitKey_Normalized = normalizeIpAddress(address);

  if (normalized === undefined) {
    return 'unknown';
  }

  if (normalized.includes(':') === false) {
    return normalized;
  }

  const cidr: Lib_ClientIp_ToRateLimitKey_Cidr = toOfficeNetworkCidr(normalized);

  return cidr ?? normalized;
}

/**
 * Lib - Client IP.
 *
 * Watches recent requests in memory to detect when many distinct browsers
 * arrive from one private gateway address, such as Docker userland proxy.
 *
 * @since 1.0.0
 */
export class Runner {
  /**
   * Lib - Client IP - Entries.
   *
   * Bounded ring of recent private-address observations. Kept in memory only
   * and never written to disk or logs.
   *
   * @private
   *
   * @since 1.0.0
   */
  readonly #entries: Lib_ClientIp_Runner_Entries = [];

  /**
   * Lib - Client IP - Maximum Entries.
   *
   * Upper bound on how many recent observations are kept in memory so traffic
   * spikes cannot grow heap usage without limit.
   *
   * @private
   *
   * @since 1.0.0
   */
  readonly #maximumEntries: Lib_ClientIp_Runner_MaximumEntries;

  /**
   * Lib - Client IP - Constructor.
   *
   * Creates a tracker with a bounded window of recent requests used to check
   * for hidden client addresses behind a Docker bridge gateway.
   *
   * @param {Lib_ClientIp_Runner_Constructor_MaximumEntries} [maximumEntries] - Maximum entries.
   *
   * @since 1.0.0
   */
  public constructor(maximumEntries: Lib_ClientIp_Runner_Constructor_MaximumEntries = 40) {
    this.#maximumEntries = maximumEntries;

    return;
  }

  /**
   * Lib - Client IP - Get Shared Private Warning.
   *
   * Reports a warning when at least six recent requests from multiple clients
   * share one private address and account for most recent private traffic.
   *
   * @returns {Lib_ClientIp_Runner_GetSharedPrivateWarning_Returns}
   *
   * @since 1.0.0
   */
  public getSharedPrivateWarning(): Lib_ClientIp_Runner_GetSharedPrivateWarning_Returns {
    if (this.#entries.length < 6) {
      return undefined;
    }

    const counts: Lib_ClientIp_Runner_GetSharedPrivateWarning_Counts = new Map();
    const clients: Lib_ClientIp_Runner_GetSharedPrivateWarning_Clients = new Map();

    for (const entry of this.#entries) {
      counts.set(entry['address'], (counts.get(entry['address']) ?? 0) + 1);

      const clientSet: Lib_ClientIp_Runner_GetSharedPrivateWarning_ClientSet = clients.get(entry['address']) ?? new Set();

      clientSet.add(entry['clientKey']);

      clients.set(entry['address'], clientSet);
    }

    let topAddress: Lib_ClientIp_Runner_GetSharedPrivateWarning_TopAddress = undefined;
    let topCount: Lib_ClientIp_Runner_GetSharedPrivateWarning_TopCount = 0;

    for (const countEntry of counts.entries()) {
      const address: Lib_ClientIp_Runner_GetSharedPrivateWarning_Address = countEntry[0];
      const count: Lib_ClientIp_Runner_GetSharedPrivateWarning_Count = countEntry[1];

      if (count > topCount) {
        topAddress = address;
        topCount = count;
      }
    }

    if (topAddress === undefined) {
      return undefined;
    }

    const topClientSet: Lib_ClientIp_Runner_GetSharedPrivateWarning_TopClientSet = clients.get(topAddress);
    const distinctClients: Lib_ClientIp_Runner_GetSharedPrivateWarning_DistinctClients = (topClientSet === undefined) ? 0 : topClientSet.size;

    if (
      topCount < 6
      || distinctClients < 2
      || topCount * 5 < this.#entries.length * 4
    ) {
      return undefined;
    }

    return {
      address: topAddress,
      distinctClients,
      requestCount: topCount,
      shared: true,
    };
  }

  /**
   * Lib - Client IP - Record.
   *
   * Records one request whose resolved address is a non-loopback private IP,
   * paired with an opaque client fingerprint such as a hashed user-agent key.
   *
   * @param {Lib_ClientIp_Runner_Record_Address}   address   - Address.
   * @param {Lib_ClientIp_Runner_Record_ClientKey} clientKey - Client key.
   *
   * @returns {Lib_ClientIp_Runner_Record_Returns}
   *
   * @since 1.0.0
   */
  public record(address: Lib_ClientIp_Runner_Record_Address, clientKey: Lib_ClientIp_Runner_Record_ClientKey): Lib_ClientIp_Runner_Record_Returns {
    if (address === undefined) {
      return;
    }

    const normalized: Lib_ClientIp_Runner_Record_Normalized = normalizeIpAddress(address);

    if (normalized === undefined || isPrivateAddress(normalized) === false) {
      return;
    }

    this.#entries.push({
      address: normalized,
      clientKey,
    });

    if (this.#entries.length > this.#maximumEntries) {
      this.#entries.shift();
    }

    return;
  }
}

/**
 * Lib - Client IP - Read Single Header.
 *
 * Extracts a lowercase header value from Node's incoming headers map, joining
 * repeated headers with commas and treating blank values as absent.
 *
 * @param {Lib_ClientIp_ReadSingleHeader_Headers} headers - Headers.
 * @param {Lib_ClientIp_ReadSingleHeader_Name}    name    - Name.
 *
 * @returns {Lib_ClientIp_ReadSingleHeader_Returns}
 *
 * @since 1.0.0
 */
function readSingleHeader(headers: Lib_ClientIp_ReadSingleHeader_Headers, name: Lib_ClientIp_ReadSingleHeader_Name): Lib_ClientIp_ReadSingleHeader_Returns {
  const raw: Lib_ClientIp_ReadSingleHeader_Raw = headers[name];

  if (raw === undefined) {
    return undefined;
  }

  const joined: Lib_ClientIp_ReadSingleHeader_Joined = (Array.isArray(raw) === true) ? raw.join(', ') : raw;

  return (joined.trim() === '') ? undefined : joined.trim();
}
