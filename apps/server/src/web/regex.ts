/**
 * Regex - Base64 Padding Pattern.
 *
 * Matches the trailing padding that Base64URL encoding drops from WebAuthn
 * credential fields.
 *
 * @since 1.0.0
 */
export const base64PaddingPattern = '=+$';

/**
 * Regex - Digit Pattern.
 *
 * Matches one digit when the password meter checks which character groups a
 * password uses.
 *
 * @since 1.0.0
 */
export const digitPattern = '\\d';

/**
 * Regex - Dotted Hostname Pattern.
 *
 * Matches a hostname made only of digits and dots, which marks an IPv4
 * address that passkeys cannot use as a relying party.
 *
 * @since 1.0.0
 */
export const dottedHostnamePattern = '^[\\d.]+$';

/**
 * Regex - Lowercase Letter Pattern.
 *
 * Matches one lowercase letter when the password meter checks which character
 * groups a password uses.
 *
 * @since 1.0.0
 */
export const lowercaseLetterPattern = '[a-z]';

/**
 * Regex - Symbol Pattern.
 *
 * Matches one character that is neither a letter nor a digit when the password
 * meter checks which character groups a password uses.
 *
 * @since 1.0.0
 */
export const symbolPattern = '[^a-zA-Z\\d]';

/**
 * Regex - Uppercase Letter Pattern.
 *
 * Matches one uppercase letter when the password meter checks which character
 * groups a password uses.
 *
 * @since 1.0.0
 */
export const uppercaseLetterPattern = '[A-Z]';

/**
 * Regex - Whitespace Pattern.
 *
 * Matches a run of whitespace so a copied setup key can be normalized without
 * the spaces that group it on screen.
 *
 * @since 1.0.0
 */
export const whitespacePattern = '\\s+';

/**
 * Regex - Year Pattern.
 *
 * Matches a four-digit year from 1900 to 2099, which the password meter treats
 * as a guessable pattern.
 *
 * @since 1.0.0
 */
export const yearPattern = '(?:19|20)\\d\\d';
