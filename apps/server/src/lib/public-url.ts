import type {
  Lib_PublicUrl_Bool,
  Lib_PublicUrl_NormalizePublicUrl,
  Lib_PublicUrl_String,
  Lib_PublicUrl_Url,
} from '../types/lib/public-url.d.ts';

/**
 * Lib - Public URL - Origin Pattern.
 *
 * Matches an HTTP authority with an optional trailing slash.
 * URL parsing validates the actual hostname and port afterward.
 *
 * @since 1.0.0
 */
const originPattern = '^https?:\\/\\/[^/?#@\\\\\\s\\p{Cc}]+\\/?$';

/**
 * Lib - Public URL - DNS Label Pattern.
 *
 * Accepts a single DNS name segment.
 * A hyphen can appear inside a label, never at either end.
 *
 * @since 1.0.0
 */
const dnsLabelPattern = '^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$';

/**
 * Lib - Public URL - Normalize Public URL.
 *
 * Validates an HTTP origin before it
 * becomes the base for generated links.
 *
 * @returns {Lib_PublicUrl_NormalizePublicUrl}
 *
 * @since 1.0.0
 */
export function normalizePublicUrl(value: Lib_PublicUrl_String): Lib_PublicUrl_NormalizePublicUrl {
  const input: Lib_PublicUrl_String = value.trim();

  if (new RegExp(originPattern, 'iu').test(input) === false) {
    return null;
  }

  const url: Lib_PublicUrl_Url = URL.parse(input);

  if (url === null
    || url.hostname.length > 255
    || url.port === '0') {
    return null;
  }

  const hostname: Lib_PublicUrl_String = url.hostname;
  const dnsName: Lib_PublicUrl_String = (hostname.endsWith('.') === true) ? hostname.slice(0, -1) : hostname;
  const validHost: Lib_PublicUrl_Bool = hostname.startsWith('[')
    || dnsName.split('.').every((label) => new RegExp(dnsLabelPattern, 'iu').test(label));

  return (validHost === true) ? url.origin : null;
}
