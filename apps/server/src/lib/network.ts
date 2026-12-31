import type {
  Lib_Network_CidrContainsAddress_Address,
  Lib_Network_CidrContainsAddress_Cidr,
  Lib_Network_CidrContainsAddress_ParsedAddress,
  Lib_Network_CidrContainsAddress_ParsedCidr,
  Lib_Network_CidrContainsAddress_Returns,
  Lib_Network_FormatIpv4_Octets,
  Lib_Network_FormatIpv4_Returns,
  Lib_Network_FormatIpv6_BestLength,
  Lib_Network_FormatIpv6_BestStart,
  Lib_Network_FormatIpv6_CurrentLength,
  Lib_Network_FormatIpv6_CurrentStart,
  Lib_Network_FormatIpv6_Groups,
  Lib_Network_FormatIpv6_Left,
  Lib_Network_FormatIpv6_Returns,
  Lib_Network_FormatIpv6_Right,
  Lib_Network_IsAllDigits_Code,
  Lib_Network_IsAllDigits_Returns,
  Lib_Network_IsAllDigits_Text,
  Lib_Network_IsAllHex_Code,
  Lib_Network_IsAllHex_Returns,
  Lib_Network_IsAllHex_Text,
  Lib_Network_IsIpv4MappedIpv6_Groups,
  Lib_Network_IsIpv4MappedIpv6_Returns,
  Lib_Network_IsLoopbackAddress_Address,
  Lib_Network_IsLoopbackAddress_Parsed,
  Lib_Network_IsLoopbackAddress_Returns,
  Lib_Network_IsPrivateAddress_Address,
  Lib_Network_IsPrivateAddress_First,
  Lib_Network_IsPrivateAddress_Parsed,
  Lib_Network_IsPrivateAddress_Returns,
  Lib_Network_IsPrivateAddress_Second,
  Lib_Network_MaskIpv4_KeptBits,
  Lib_Network_MaskIpv4_Masked,
  Lib_Network_MaskIpv4_Octets,
  Lib_Network_MaskIpv4_PrefixLength,
  Lib_Network_MaskIpv4_Returns,
  Lib_Network_MaskIpv4_Step,
  Lib_Network_MaskIpv4_Value,
  Lib_Network_MaskIpv6_Groups,
  Lib_Network_MaskIpv6_KeptBits,
  Lib_Network_MaskIpv6_Masked,
  Lib_Network_MaskIpv6_PrefixLength,
  Lib_Network_MaskIpv6_Returns,
  Lib_Network_MaskIpv6_Step,
  Lib_Network_MaskIpv6_Value,
  Lib_Network_NormalizeCidr_AddressText,
  Lib_Network_NormalizeCidr_Groups,
  Lib_Network_NormalizeCidr_Octets,
  Lib_Network_NormalizeCidr_Parts,
  Lib_Network_NormalizeCidr_PrefixLength,
  Lib_Network_NormalizeCidr_PrefixText,
  Lib_Network_NormalizeCidr_Returns,
  Lib_Network_NormalizeCidr_Single,
  Lib_Network_NormalizeCidr_Trimmed,
  Lib_Network_NormalizeCidr_Value,
  Lib_Network_NormalizeIpAddress_Parsed,
  Lib_Network_NormalizeIpAddress_Returns,
  Lib_Network_NormalizeIpAddress_Value,
  Lib_Network_ParseAddress_AllowZone,
  Lib_Network_ParseAddress_Groups,
  Lib_Network_ParseAddress_High,
  Lib_Network_ParseAddress_Low,
  Lib_Network_ParseAddress_Octets,
  Lib_Network_ParseAddress_Returns,
  Lib_Network_ParseAddress_Trimmed,
  Lib_Network_ParseAddress_Value,
  Lib_Network_ParseAddress_WithoutZone,
  Lib_Network_ParseAddress_ZoneIndex,
  Lib_Network_ParseCidrLoose_AddressText,
  Lib_Network_ParseCidrLoose_Groups,
  Lib_Network_ParseCidrLoose_Octets,
  Lib_Network_ParseCidrLoose_Parts,
  Lib_Network_ParseCidrLoose_PrefixLength,
  Lib_Network_ParseCidrLoose_PrefixText,
  Lib_Network_ParseCidrLoose_Returns,
  Lib_Network_ParseCidrLoose_Single,
  Lib_Network_ParseCidrLoose_Trimmed,
  Lib_Network_ParseCidrLoose_Value,
  Lib_Network_ParseIpv4Octets_Numeric,
  Lib_Network_ParseIpv4Octets_Octets,
  Lib_Network_ParseIpv4Octets_Parts,
  Lib_Network_ParseIpv4Octets_Returns,
  Lib_Network_ParseIpv4Octets_Text,
  Lib_Network_ParseIpv6Groups_HasCompression,
  Lib_Network_ParseIpv6Groups_Head,
  Lib_Network_ParseIpv6Groups_Missing,
  Lib_Network_ParseIpv6Groups_Parts,
  Lib_Network_ParseIpv6Groups_Returns,
  Lib_Network_ParseIpv6Groups_Tail,
  Lib_Network_ParseIpv6Groups_Text,
  Lib_Network_ParseIpv6Side_AllowIpv4Tail,
  Lib_Network_ParseIpv6Side_Groups,
  Lib_Network_ParseIpv6Side_Ipv4Octets,
  Lib_Network_ParseIpv6Side_IsLast,
  Lib_Network_ParseIpv6Side_Returns,
  Lib_Network_ParseIpv6Side_Side,
  Lib_Network_ParseIpv6Side_Token,
  Lib_Network_ParseIpv6Side_Tokens,
  Lib_Network_ParsePrefixLength_Maximum,
  Lib_Network_ParsePrefixLength_Parsed,
  Lib_Network_ParsePrefixLength_Returns,
  Lib_Network_ParsePrefixLength_Text,
  Lib_Network_ToOfficeNetworkCidr_Address,
  Lib_Network_ToOfficeNetworkCidr_Parsed,
  Lib_Network_ToOfficeNetworkCidr_Returns,
} from '../types/lib/network.d.ts';

/**
 * Lib - Network - Cidr Contains Address.
 *
 * Checks whether an IP address falls inside a CIDR range of the same family.
 * IPv4-mapped IPv6 addresses are compared against IPv4 ranges transparently.
 *
 * @param {Lib_Network_CidrContainsAddress_Cidr}    cidr    - Cidr.
 * @param {Lib_Network_CidrContainsAddress_Address} address - Address.
 *
 * @returns {Lib_Network_CidrContainsAddress_Returns}
 *
 * @since 1.0.0
 */
export function cidrContainsAddress(cidr: Lib_Network_CidrContainsAddress_Cidr, address: Lib_Network_CidrContainsAddress_Address): Lib_Network_CidrContainsAddress_Returns {
  const parsedCidr: Lib_Network_CidrContainsAddress_ParsedCidr = parseCidrLoose(cidr);
  const parsedAddress: Lib_Network_CidrContainsAddress_ParsedAddress = parseAddress(address, true);

  if (parsedCidr === undefined || parsedAddress === undefined) {
    return false;
  }

  if (parsedCidr['family'] !== parsedAddress['family']) {
    return false;
  }

  if (parsedCidr['family'] === 4 && parsedAddress['family'] === 4) {
    return formatIpv4(maskIpv4(parsedAddress['octets'], parsedCidr['prefixLength'])) === formatIpv4(parsedCidr['octets']);
  }

  if (parsedCidr['family'] === 6 && parsedAddress['family'] === 6) {
    return formatIpv6(maskIpv6(parsedAddress['groups'], parsedCidr['prefixLength'])) === formatIpv6(parsedCidr['groups']);
  }

  return false;
}

/**
 * Lib - Network - Is Loopback Address.
 *
 * Reports whether an address belongs to loopback (127.0.0.0/8 or ::1).
 * Used to tell local proxies apart from network-facing connections.
 *
 * @param {Lib_Network_IsLoopbackAddress_Address} address - Address.
 *
 * @returns {Lib_Network_IsLoopbackAddress_Returns}
 *
 * @since 1.0.0
 */
export function isLoopbackAddress(address: Lib_Network_IsLoopbackAddress_Address): Lib_Network_IsLoopbackAddress_Returns {
  const parsed: Lib_Network_IsLoopbackAddress_Parsed = parseAddress(address, true);

  if (parsed === undefined) {
    return false;
  }

  if (parsed['family'] === 4) {
    return parsed['octets'][0] === 127;
  }

  return formatIpv6(parsed['groups']) === '::1';
}

/**
 * Lib - Network - Is Private Address.
 *
 * Reports whether an address belongs to a non-loopback private or link-local
 * range, including RFC 1918, CGNAT, IPv4 link-local, IPv6 ULA, and fe80::/10.
 *
 * @param {Lib_Network_IsPrivateAddress_Address} address - Address.
 *
 * @returns {Lib_Network_IsPrivateAddress_Returns}
 *
 * @since 1.0.0
 */
export function isPrivateAddress(address: Lib_Network_IsPrivateAddress_Address): Lib_Network_IsPrivateAddress_Returns {
  const parsed: Lib_Network_IsPrivateAddress_Parsed = parseAddress(address, true);

  if (parsed === undefined) {
    return false;
  }

  if (parsed['family'] === 4) {
    const first: Lib_Network_IsPrivateAddress_First = parsed['octets'][0] ?? -1;
    const second: Lib_Network_IsPrivateAddress_Second = parsed['octets'][1] ?? -1;

    return (
      first === 10
      || (
        first === 172
        && second >= 16
        && second <= 31
      )
      || (
        first === 192
        && second === 168
      )
      || (
        first === 169
        && second === 254
      )
      || (
        first === 100
        && second >= 64
        && second <= 127
      )
    );
  }

  const first: Lib_Network_IsPrivateAddress_First = parsed['groups'][0] ?? -1;

  return (
    (
      first >= 64512
      && first <= 65023
    )
    || (
      first >= 65152
      && first <= 65215
    )
  );
}

/**
 * Lib - Network - Normalize Cidr.
 *
 * Parses an address or CIDR range and masks host bits to the canonical network
 * address. Ranges broader than /8 for IPv4 or /32 for IPv6 are refused.
 *
 * @param {Lib_Network_NormalizeCidr_Value} value - Value.
 *
 * @returns {Lib_Network_NormalizeCidr_Returns}
 *
 * @since 1.0.0
 */
export function normalizeCidr(value: Lib_Network_NormalizeCidr_Value): Lib_Network_NormalizeCidr_Returns {
  const trimmed: Lib_Network_NormalizeCidr_Trimmed = value.trim();

  if (trimmed === '') {
    return {
      reason: 'invalid',
      valid: false,
    };
  }

  const parts: Lib_Network_NormalizeCidr_Parts = trimmed.split('/');

  if (parts.length > 2) {
    return {
      reason: 'invalid',
      valid: false,
    };
  }

  if (parts.length === 1) {
    const single: Lib_Network_NormalizeCidr_Single = parseAddress(parts[0] ?? '', false);

    if (single === undefined) {
      return {
        reason: 'invalid',
        valid: false,
      };
    }

    if (single['family'] === 4) {
      return {
        cidr: `${formatIpv4(single['octets'])}/32`,
        valid: true,
      };
    }

    return {
      cidr: `${formatIpv6(single['groups'])}/128`,
      valid: true,
    };
  }

  const addressText: Lib_Network_NormalizeCidr_AddressText = parts[0] ?? '';
  const prefixText: Lib_Network_NormalizeCidr_PrefixText = parts[1] ?? '';
  const octets: Lib_Network_NormalizeCidr_Octets = parseIpv4Octets(addressText);

  if (octets !== undefined) {
    const prefixLength: Lib_Network_NormalizeCidr_PrefixLength = parsePrefixLength(prefixText, 32) ?? -1;

    if (prefixLength === -1) {
      return {
        reason: 'invalid',
        valid: false,
      };
    }

    if (prefixLength < 8) {
      return {
        reason: 'too_broad',
        valid: false,
      };
    }

    return {
      cidr: `${formatIpv4(maskIpv4(octets, prefixLength))}/${String(prefixLength)}`,
      valid: true,
    };
  }

  const groups: Lib_Network_NormalizeCidr_Groups = parseIpv6Groups(addressText);

  if (groups === undefined || isIpv4MappedIpv6(groups) === true) {
    return {
      reason: 'invalid',
      valid: false,
    };
  }

  const prefixLength: Lib_Network_NormalizeCidr_PrefixLength = parsePrefixLength(prefixText, 128) ?? -1;

  if (prefixLength === -1) {
    return {
      reason: 'invalid',
      valid: false,
    };
  }

  if (prefixLength < 32) {
    return {
      reason: 'too_broad',
      valid: false,
    };
  }

  return {
    cidr: `${formatIpv6(maskIpv6(groups, prefixLength))}/${String(prefixLength)}`,
    valid: true,
  };
}

/**
 * Lib - Network - Normalize IP Address.
 *
 * Converts a plain IPv4, IPv4-mapped IPv6, or IPv6 string into one canonical
 * lowercase form, dropping spaces and IPv6 zones. Invalid text returns undefined.
 *
 * @param {Lib_Network_NormalizeIpAddress_Value} value - Value.
 *
 * @returns {Lib_Network_NormalizeIpAddress_Returns}
 *
 * @since 1.0.0
 */
export function normalizeIpAddress(value: Lib_Network_NormalizeIpAddress_Value): Lib_Network_NormalizeIpAddress_Returns {
  const parsed: Lib_Network_NormalizeIpAddress_Parsed = parseAddress(value, true);

  if (parsed === undefined) {
    return undefined;
  }

  if (parsed['family'] === 4) {
    return formatIpv4(parsed['octets']);
  }

  return formatIpv6(parsed['groups']);
}

/**
 * Lib - Network - To Office Network Cidr.
 *
 * Turns a client address into the office network range that "Save as office
 * network" stores: exact /32 for IPv4, and the /64 network prefix for IPv6.
 *
 * @param {Lib_Network_ToOfficeNetworkCidr_Address} address - Address.
 *
 * @returns {Lib_Network_ToOfficeNetworkCidr_Returns}
 *
 * @since 1.0.0
 */
export function toOfficeNetworkCidr(address: Lib_Network_ToOfficeNetworkCidr_Address): Lib_Network_ToOfficeNetworkCidr_Returns {
  const parsed: Lib_Network_ToOfficeNetworkCidr_Parsed = parseAddress(address, true);

  if (parsed === undefined) {
    return undefined;
  }

  if (parsed['family'] === 4) {
    return `${formatIpv4(parsed['octets'])}/32`;
  }

  return `${formatIpv6(maskIpv6(parsed['groups'], 64))}/64`;
}

/**
 * Lib - Network - Format Ipv4.
 *
 * Joins four numeric octets into dotted-quad notation so normalized IPv4
 * values and masked CIDR prefixes share one string representation.
 *
 * @param {Lib_Network_FormatIpv4_Octets} octets - Octets.
 *
 * @returns {Lib_Network_FormatIpv4_Returns}
 *
 * @since 1.0.0
 */
function formatIpv4(octets: Lib_Network_FormatIpv4_Octets): Lib_Network_FormatIpv4_Returns {
  return octets.map((octet) => String(octet)).join('.');
}

/**
 * Lib - Network - Format Ipv6.
 *
 * Formats eight 16-bit groups in canonical RFC 5952 lowercase shorthand,
 * compressing only the first longest run of two or more zero groups.
 *
 * @param {Lib_Network_FormatIpv6_Groups} groups - Groups.
 *
 * @returns {Lib_Network_FormatIpv6_Returns}
 *
 * @since 1.0.0
 */
function formatIpv6(groups: Lib_Network_FormatIpv6_Groups): Lib_Network_FormatIpv6_Returns {
  let bestStart: Lib_Network_FormatIpv6_BestStart = -1;
  let bestLength: Lib_Network_FormatIpv6_BestLength = 0;
  let currentStart: Lib_Network_FormatIpv6_CurrentStart = -1;
  let currentLength: Lib_Network_FormatIpv6_CurrentLength = 0;

  for (let index = 0; index < groups.length; index += 1) {
    if (groups[index] === 0) {
      if (currentStart === -1) {
        currentStart = index;
        currentLength = 1;
      } else {
        currentLength += 1;
      }

      if (currentLength >= 2 && currentLength > bestLength) {
        bestStart = currentStart;
        bestLength = currentLength;
      }
    } else {
      currentStart = -1;
      currentLength = 0;
    }
  }

  if (bestStart === -1) {
    return groups.map((group) => group.toString(16)).join(':');
  }

  const left: Lib_Network_FormatIpv6_Left = groups.slice(0, bestStart).map((group) => group.toString(16)).join(':');
  const right: Lib_Network_FormatIpv6_Right = groups.slice(bestStart + bestLength).map((group) => group.toString(16)).join(':');

  return `${left}::${right}`;
}

/**
 * Lib - Network - Is All Digits.
 *
 * Checks that every character in a non-empty string is an ASCII decimal digit
 * so octets and prefix lengths reject signs, spaces, and letters.
 *
 * @param {Lib_Network_IsAllDigits_Text} text - Text.
 *
 * @returns {Lib_Network_IsAllDigits_Returns}
 *
 * @since 1.0.0
 */
function isAllDigits(text: Lib_Network_IsAllDigits_Text): Lib_Network_IsAllDigits_Returns {
  if (text.length === 0) {
    return false;
  }

  for (let index = 0; index < text.length; index += 1) {
    const code: Lib_Network_IsAllDigits_Code = text.charCodeAt(index);

    if (code < 48 || code > 57) {
      return false;
    }
  }

  return true;
}

/**
 * Lib - Network - Is All Hex.
 *
 * Checks that every character in a non-empty string is an ASCII hexadecimal
 * digit so IPv6 groups never accept signs, spaces, or non-hex characters.
 *
 * @param {Lib_Network_IsAllHex_Text} text - Text.
 *
 * @returns {Lib_Network_IsAllHex_Returns}
 *
 * @since 1.0.0
 */
function isAllHex(text: Lib_Network_IsAllHex_Text): Lib_Network_IsAllHex_Returns {
  if (text.length === 0) {
    return false;
  }

  for (let index = 0; index < text.length; index += 1) {
    const code: Lib_Network_IsAllHex_Code = text.charCodeAt(index);

    if (
      (
        code < 48
        || code > 57
      )
      && (
        code < 65
        || code > 70
      )
      && (
        code < 97
        || code > 102
      )
    ) {
      return false;
    }
  }

  return true;
}

/**
 * Lib - Network - Is Ipv4 Mapped Ipv6.
 *
 * Checks whether eight IPv6 groups match the ::ffff:0:0/96 IPv4-mapped prefix
 * so dual-stack sockets compare cleanly against plain IPv4 ranges.
 *
 * @param {Lib_Network_IsIpv4MappedIpv6_Groups} groups - Groups.
 *
 * @returns {Lib_Network_IsIpv4MappedIpv6_Returns}
 *
 * @since 1.0.0
 */
function isIpv4MappedIpv6(groups: Lib_Network_IsIpv4MappedIpv6_Groups): Lib_Network_IsIpv4MappedIpv6_Returns {
  return (
    groups[0] === 0
    && groups[1] === 0
    && groups[2] === 0
    && groups[3] === 0
    && groups[4] === 0
    && groups[5] === 65535
  );
}

/**
 * Lib - Network - Mask Ipv4.
 *
 * Clears the host bits of four IPv4 octets past the given prefix length so
 * stored CIDRs and containment checks always compare network addresses.
 *
 * @param {Lib_Network_MaskIpv4_Octets}       octets       - Octets.
 * @param {Lib_Network_MaskIpv4_PrefixLength} prefixLength - Prefix length.
 *
 * @returns {Lib_Network_MaskIpv4_Returns}
 *
 * @since 1.0.0
 */
function maskIpv4(octets: Lib_Network_MaskIpv4_Octets, prefixLength: Lib_Network_MaskIpv4_PrefixLength): Lib_Network_MaskIpv4_Returns {
  const masked: Lib_Network_MaskIpv4_Masked = [];

  for (let index = 0; index < 4; index += 1) {
    const keptBits: Lib_Network_MaskIpv4_KeptBits = Math.min(Math.max(prefixLength - (index * 8), 0), 8);
    const step: Lib_Network_MaskIpv4_Step = 2 ** (8 - keptBits);
    const value: Lib_Network_MaskIpv4_Value = octets[index] ?? 0;

    masked.push(value - (value % step));
  }

  return masked;
}

/**
 * Lib - Network - Mask Ipv6.
 *
 * Clears the host bits of eight IPv6 groups past the given prefix length so
 * stored CIDRs and /64 office networks always zero out interface identifiers.
 *
 * @param {Lib_Network_MaskIpv6_Groups}       groups       - Groups.
 * @param {Lib_Network_MaskIpv6_PrefixLength} prefixLength - Prefix length.
 *
 * @returns {Lib_Network_MaskIpv6_Returns}
 *
 * @since 1.0.0
 */
function maskIpv6(groups: Lib_Network_MaskIpv6_Groups, prefixLength: Lib_Network_MaskIpv6_PrefixLength): Lib_Network_MaskIpv6_Returns {
  const masked: Lib_Network_MaskIpv6_Masked = [];

  for (let index = 0; index < 8; index += 1) {
    const keptBits: Lib_Network_MaskIpv6_KeptBits = Math.min(Math.max(prefixLength - (index * 16), 0), 16);
    const step: Lib_Network_MaskIpv6_Step = 2 ** (16 - keptBits);
    const value: Lib_Network_MaskIpv6_Value = groups[index] ?? 0;

    masked.push(value - (value % step));
  }

  return masked;
}

/**
 * Lib - Network - Parse Address.
 *
 * Parses an IPv4 or IPv6 address into structured groups and unwraps IPv4-mapped
 * IPv6 forms into IPv4. Optionally drops an IPv6 interface zone.
 *
 * @param {Lib_Network_ParseAddress_Value}     value     - Value.
 * @param {Lib_Network_ParseAddress_AllowZone} allowZone - Allow zone.
 *
 * @returns {Lib_Network_ParseAddress_Returns}
 *
 * @since 1.0.0
 */
function parseAddress(value: Lib_Network_ParseAddress_Value, allowZone: Lib_Network_ParseAddress_AllowZone): Lib_Network_ParseAddress_Returns {
  const trimmed: Lib_Network_ParseAddress_Trimmed = value.trim();

  if (trimmed === '') {
    return undefined;
  }

  const zoneIndex: Lib_Network_ParseAddress_ZoneIndex = trimmed.indexOf('%');

  if (zoneIndex !== -1 && allowZone === false) {
    return undefined;
  }

  const withoutZone: Lib_Network_ParseAddress_WithoutZone = (zoneIndex === -1) ? trimmed : trimmed.slice(0, zoneIndex);

  if (
    zoneIndex !== -1
    && (
      withoutZone.includes(':') === false
      || zoneIndex === trimmed.length - 1
    )
  ) {
    return undefined;
  }

  const octets: Lib_Network_ParseAddress_Octets = parseIpv4Octets(withoutZone);

  if (octets !== undefined) {
    return {
      family: 4,
      octets,
    };
  }

  const groups: Lib_Network_ParseAddress_Groups = parseIpv6Groups(withoutZone);

  if (groups === undefined) {
    return undefined;
  }

  if (isIpv4MappedIpv6(groups) === true) {
    const high: Lib_Network_ParseAddress_High = groups[6] ?? 0;
    const low: Lib_Network_ParseAddress_Low = groups[7] ?? 0;

    return {
      family: 4,
      octets: [
        Math.floor(high / 256),
        high % 256,
        Math.floor(low / 256),
        low % 256,
      ],
    };
  }

  return {
    family: 6,
    groups,
  };
}

/**
 * Lib - Network - Parse Cidr Loose.
 *
 * Parses a CIDR string for membership checks without applying the office
 * network breadth limit, while still rejecting malformed syntax.
 *
 * @param {Lib_Network_ParseCidrLoose_Value} value - Value.
 *
 * @returns {Lib_Network_ParseCidrLoose_Returns}
 *
 * @since 1.0.0
 */
function parseCidrLoose(value: Lib_Network_ParseCidrLoose_Value): Lib_Network_ParseCidrLoose_Returns {
  const trimmed: Lib_Network_ParseCidrLoose_Trimmed = value.trim();

  if (trimmed === '') {
    return undefined;
  }

  const parts: Lib_Network_ParseCidrLoose_Parts = trimmed.split('/');

  if (parts.length > 2) {
    return undefined;
  }

  if (parts.length === 1) {
    const single: Lib_Network_ParseCidrLoose_Single = parseAddress(parts[0] ?? '', false);

    if (single === undefined) {
      return undefined;
    }

    if (single['family'] === 4) {
      return {
        family: 4,
        octets: single['octets'],
        prefixLength: 32,
      };
    }

    return {
      family: 6,
      groups: single['groups'],
      prefixLength: 128,
    };
  }

  const addressText: Lib_Network_ParseCidrLoose_AddressText = parts[0] ?? '';
  const prefixText: Lib_Network_ParseCidrLoose_PrefixText = parts[1] ?? '';
  const octets: Lib_Network_ParseCidrLoose_Octets = parseIpv4Octets(addressText);

  if (octets !== undefined) {
    const prefixLength: Lib_Network_ParseCidrLoose_PrefixLength = parsePrefixLength(prefixText, 32) ?? -1;

    if (prefixLength === -1) {
      return undefined;
    }

    return {
      family: 4,
      octets: maskIpv4(octets, prefixLength),
      prefixLength,
    };
  }

  const groups: Lib_Network_ParseCidrLoose_Groups = parseIpv6Groups(addressText);

  if (groups === undefined || isIpv4MappedIpv6(groups) === true) {
    return undefined;
  }

  const prefixLength: Lib_Network_ParseCidrLoose_PrefixLength = parsePrefixLength(prefixText, 128) ?? -1;

  if (prefixLength === -1) {
    return undefined;
  }

  return {
    family: 6,
    groups: maskIpv6(groups, prefixLength),
    prefixLength,
  };
}

/**
 * Lib - Network - Parse Ipv4 Octets.
 *
 * Parses strict dotted-quad IPv4 text into four integers, refusing leading
 * zeros, ports, spaces, or out-of-range values.
 *
 * @param {Lib_Network_ParseIpv4Octets_Text} text - Text.
 *
 * @returns {Lib_Network_ParseIpv4Octets_Returns}
 *
 * @since 1.0.0
 */
function parseIpv4Octets(text: Lib_Network_ParseIpv4Octets_Text): Lib_Network_ParseIpv4Octets_Returns {
  const parts: Lib_Network_ParseIpv4Octets_Parts = text.split('.');

  if (parts.length !== 4) {
    return undefined;
  }

  const octets: Lib_Network_ParseIpv4Octets_Octets = [];

  for (const part of parts) {
    if (
      part.length === 0
      || part.length > 3
      || (
        part.length > 1
        && part.startsWith('0') === true
      )
      || isAllDigits(part) === false
    ) {
      return undefined;
    }

    const numeric: Lib_Network_ParseIpv4Octets_Numeric = Number.parseInt(part, 10);

    if (numeric > 255) {
      return undefined;
    }

    octets.push(numeric);
  }

  return octets;
}

/**
 * Lib - Network - Parse Ipv6 Groups.
 *
 * Parses an IPv6 address (with optional :: compression or embedded IPv4 tail)
 * into eight 16-bit unsigned integers.
 *
 * @param {Lib_Network_ParseIpv6Groups_Text} text - Text.
 *
 * @returns {Lib_Network_ParseIpv6Groups_Returns}
 *
 * @since 1.0.0
 */
function parseIpv6Groups(text: Lib_Network_ParseIpv6Groups_Text): Lib_Network_ParseIpv6Groups_Returns {
  if (text.includes(':') === false || text.includes(':::') === true) {
    return undefined;
  }

  const parts: Lib_Network_ParseIpv6Groups_Parts = text.split('::');

  if (parts.length > 2) {
    return undefined;
  }

  const hasCompression: Lib_Network_ParseIpv6Groups_HasCompression = parts.length === 2;
  const head: Lib_Network_ParseIpv6Groups_Head = parseIpv6Side(parts[0] ?? '', hasCompression === false);

  if (head === undefined) {
    return undefined;
  }

  if (hasCompression === false) {
    return (head.length === 8) ? head : undefined;
  }

  const tail: Lib_Network_ParseIpv6Groups_Tail = parseIpv6Side(parts[1] ?? '', true);

  if (tail === undefined) {
    return undefined;
  }

  const missing: Lib_Network_ParseIpv6Groups_Missing = 8 - head.length - tail.length;

  if (missing < 1) {
    return undefined;
  }

  return [
    ...head,
    ...new Array<number>(missing).fill(0),
    ...tail,
  ];
}

/**
 * Lib - Network - Parse Ipv6 Side.
 *
 * Parses the colon-separated groups on one side of an IPv6 address, accepting
 * an embedded IPv4 quad only at the final token when allowed.
 *
 * @param {Lib_Network_ParseIpv6Side_Side}          side          - Side.
 * @param {Lib_Network_ParseIpv6Side_AllowIpv4Tail} allowIpv4Tail - Allow ipv4 tail.
 *
 * @returns {Lib_Network_ParseIpv6Side_Returns}
 *
 * @since 1.0.0
 */
function parseIpv6Side(side: Lib_Network_ParseIpv6Side_Side, allowIpv4Tail: Lib_Network_ParseIpv6Side_AllowIpv4Tail): Lib_Network_ParseIpv6Side_Returns {
  if (side === '') {
    return [];
  }

  const tokens: Lib_Network_ParseIpv6Side_Tokens = side.split(':');
  const groups: Lib_Network_ParseIpv6Side_Groups = [];

  for (let index = 0; index < tokens.length; index += 1) {
    const token: Lib_Network_ParseIpv6Side_Token = tokens[index] ?? '';
    const isLast: Lib_Network_ParseIpv6Side_IsLast = index === tokens.length - 1;

    if (token === '') {
      return undefined;
    }

    if (token.includes('.') === true) {
      if (allowIpv4Tail === false || isLast === false) {
        return undefined;
      }

      const ipv4Octets: Lib_Network_ParseIpv6Side_Ipv4Octets = parseIpv4Octets(token);

      if (ipv4Octets === undefined) {
        return undefined;
      }

      groups.push(((ipv4Octets[0] ?? 0) * 256) + (ipv4Octets[1] ?? 0));
      groups.push(((ipv4Octets[2] ?? 0) * 256) + (ipv4Octets[3] ?? 0));

      continue;
    }

    if (token.length > 4 || isAllHex(token) === false) {
      return undefined;
    }

    groups.push(Number.parseInt(token, 16));
  }

  return groups;
}

/**
 * Lib - Network - Parse Prefix Length.
 *
 * Parses a CIDR prefix length strictly as a decimal integer without signs or
 * leading zeros, within the address family's bit limit.
 *
 * @param {Lib_Network_ParsePrefixLength_Text}    text    - Text.
 * @param {Lib_Network_ParsePrefixLength_Maximum} maximum - Maximum.
 *
 * @returns {Lib_Network_ParsePrefixLength_Returns}
 *
 * @since 1.0.0
 */
function parsePrefixLength(text: Lib_Network_ParsePrefixLength_Text, maximum: Lib_Network_ParsePrefixLength_Maximum): Lib_Network_ParsePrefixLength_Returns {
  if (
    text.length === 0
    || text.length > 3
    || (
      text.length > 1
      && text.startsWith('0') === true
    )
    || isAllDigits(text) === false
  ) {
    return undefined;
  }

  const parsed: Lib_Network_ParsePrefixLength_Parsed = Number.parseInt(text, 10);

  return (parsed <= maximum) ? parsed : undefined;
}
