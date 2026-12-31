import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  cidrContainsAddress,
  isLoopbackAddress,
  isPrivateAddress,
  normalizeCidr,
  normalizeIpAddress,
  toOfficeNetworkCidr,
} from '../../lib/network.js';

import type {
  Tests_Lib_Network_NormalizeCidr_RefusesRangesBroaderThanTheLimit_Ipv4,
  Tests_Lib_Network_NormalizeCidr_RefusesRangesBroaderThanTheLimit_Ipv6,
} from '../../types/tests/lib/network.test.d.ts';

/**
 * Tests - Lib - Network - Normalize IP Address.
 *
 * Checks the one written form every address is stored and compared in, so
 * the same phone never looks like two different addresses.
 *
 * @since 1.0.0
 */
describe('normalizeIpAddress', () => {
  it('keeps a plain IPv4 address', () => {
    expect(normalizeIpAddress('192.168.1.7')).toBe('192.168.1.7');

    return;
  });

  it('turns IPv4 addresses written in IPv6 form into IPv4', () => {
    expect(normalizeIpAddress('::ffff:192.168.1.7')).toBe('192.168.1.7');

    expect(normalizeIpAddress('::FFFF:c0a8:0107')).toBe('192.168.1.7');

    return;
  });

  it('writes IPv6 addresses in their short lowercase form', () => {
    expect(normalizeIpAddress('2001:0DB8:0000:0000:0000:0000:0000:0001')).toBe('2001:db8::1');

    expect(normalizeIpAddress('2001:db8:0:1:0:0:0:1')).toBe('2001:db8:0:1::1');

    expect(normalizeIpAddress('2001:db8:0:0:1:0:0:1')).toBe('2001:db8::1:0:0:1');

    expect(normalizeIpAddress('2001:db8:1:1:1:1:0:1')).toBe('2001:db8:1:1:1:1:0:1');

    expect(normalizeIpAddress('::')).toBe('::');

    expect(normalizeIpAddress('::1')).toBe('::1');

    return;
  });

  it('drops an IPv6 zone and surrounding spaces', () => {
    expect(normalizeIpAddress('fe80::1%en0')).toBe('fe80::1');

    expect(normalizeIpAddress(' 10.0.0.5 ')).toBe('10.0.0.5');

    return;
  });

  it('refuses text that is not an address', () => {
    expect(normalizeIpAddress('')).toBe(undefined);

    expect(normalizeIpAddress('1.2.3')).toBe(undefined);

    expect(normalizeIpAddress('01.2.3.4')).toBe(undefined);

    expect(normalizeIpAddress('256.1.1.1')).toBe(undefined);

    expect(normalizeIpAddress('example.com')).toBe(undefined);

    expect(normalizeIpAddress('1.2.3.4:443')).toBe(undefined);

    return;
  });

  return;
});

/**
 * Tests - Lib - Network - Normalize Cidr.
 *
 * Checks how office network ranges and trusted proxy entries are read and
 * stored: the network address with its prefix, never a host inside it.
 *
 * @since 1.0.0
 */
describe('normalizeCidr', () => {
  it('stores the network address of a range', () => {
    expect(normalizeCidr('192.168.1.77/24')).toEqual({
      cidr: '192.168.1.0/24',
      valid: true,
    });

    expect(normalizeCidr('2001:db8:abcd:12::1/64')).toEqual({
      cidr: '2001:db8:abcd:12::/64',
      valid: true,
    });

    return;
  });

  it('stores a single address as a one-address range', () => {
    expect(normalizeCidr('203.0.113.7')).toEqual({
      cidr: '203.0.113.7/32',
      valid: true,
    });

    expect(normalizeCidr('::ffff:203.0.113.7')).toEqual({
      cidr: '203.0.113.7/32',
      valid: true,
    });

    expect(normalizeCidr('2001:db8::1')).toEqual({
      cidr: '2001:db8::1/128',
      valid: true,
    });

    return;
  });

  it('refuses ranges broader than the limit', () => {
    const ipv4: Tests_Lib_Network_NormalizeCidr_RefusesRangesBroaderThanTheLimit_Ipv4 = normalizeCidr('10.0.0.0/7');
    const ipv6: Tests_Lib_Network_NormalizeCidr_RefusesRangesBroaderThanTheLimit_Ipv6 = normalizeCidr('2001:db8::/31');

    expect(ipv4).toEqual({
      reason: 'too_broad',
      valid: false,
    });

    expect(ipv6).toEqual({
      reason: 'too_broad',
      valid: false,
    });

    expect(normalizeCidr('0.0.0.0/0')).toEqual({
      reason: 'too_broad',
      valid: false,
    });

    expect(normalizeCidr('10.0.0.0/8')).toEqual({
      cidr: '10.0.0.0/8',
      valid: true,
    });

    expect(normalizeCidr('2001:db8::/32')).toEqual({
      cidr: '2001:db8::/32',
      valid: true,
    });

    return;
  });

  it('refuses text that is not a range', () => {
    for (const value of [
      '',
      '10.0.0.0/33',
      '2001:db8::/129',
      '10.0.0.0/',
      '10.0.0.0/08',
      '10.0.0.0/+8',
      '10.0.0.0/8/8',
      '::ffff:10.0.0.1/120',
      'office',
    ]) {
      expect(normalizeCidr(value)).toEqual({
        reason: 'invalid',
        valid: false,
      });
    }

    return;
  });

  return;
});

/**
 * Tests - Lib - Network - Cidr Contains Address.
 *
 * Checks the office network match itself, the hard gate on every punch.
 *
 * @since 1.0.0
 */
describe('cidrContainsAddress', () => {
  it('matches addresses inside the range only', () => {
    expect(cidrContainsAddress('192.168.1.0/24', '192.168.1.200')).toBe(true);

    expect(cidrContainsAddress('192.168.1.0/24', '192.168.2.1')).toBe(false);

    expect(cidrContainsAddress('203.0.113.7/32', '203.0.113.7')).toBe(true);

    expect(cidrContainsAddress('203.0.113.7/32', '203.0.113.8')).toBe(false);

    expect(cidrContainsAddress('2001:db8:1:2::/64', '2001:db8:1:2:ffff::9')).toBe(true);

    expect(cidrContainsAddress('2001:db8:1:2::/64', '2001:db8:1:3::9')).toBe(false);

    return;
  });

  it('compares IPv4 addresses written in IPv6 form', () => {
    expect(cidrContainsAddress('203.0.113.7/32', '::ffff:203.0.113.7')).toBe(true);

    return;
  });

  it('never matches across address families or broken input', () => {
    expect(cidrContainsAddress('10.0.0.0/8', '::1')).toBe(false);

    expect(cidrContainsAddress('::/32', '10.0.0.1')).toBe(false);

    expect(cidrContainsAddress('10.0.0.0/8', 'not an address')).toBe(false);

    expect(cidrContainsAddress('broken', '10.0.0.1')).toBe(false);

    return;
  });

  return;
});

/**
 * Tests - Lib - Network - To Office Network Cidr.
 *
 * Checks what "Save as office network" stores: the exact IPv4 address, or
 * the /64 range of an IPv6 address, because phones change the rest.
 *
 * @since 1.0.0
 */
describe('toOfficeNetworkCidr', () => {
  it('saves the exact IPv4 address and the IPv6 /64 range', () => {
    expect(toOfficeNetworkCidr('203.0.113.7')).toBe('203.0.113.7/32');

    expect(toOfficeNetworkCidr('2001:db8:1:2:3:4:5:6')).toBe('2001:db8:1:2::/64');

    expect(toOfficeNetworkCidr('::ffff:198.51.100.4')).toBe('198.51.100.4/32');

    expect(toOfficeNetworkCidr('nothing')).toBe(undefined);

    return;
  });

  return;
});

/**
 * Tests - Lib - Network - Address Kinds.
 *
 * Checks the loopback and private address tests behind the bind address
 * warning and the Network check's shared-address warning.
 *
 * @since 1.0.0
 */
describe('address kinds', () => {
  it('recognizes loopback addresses', () => {
    expect(isLoopbackAddress('127.0.0.1')).toBe(true);

    expect(isLoopbackAddress('127.8.9.10')).toBe(true);

    expect(isLoopbackAddress('::1')).toBe(true);

    expect(isLoopbackAddress('::ffff:127.0.0.1')).toBe(true);

    expect(isLoopbackAddress('10.0.0.1')).toBe(false);

    expect(isLoopbackAddress('junk')).toBe(false);

    return;
  });

  it('recognizes private addresses', () => {
    for (const address of [
      '10.1.2.3',
      '172.16.0.1',
      '172.31.255.254',
      '192.168.0.10',
      '169.254.1.1',
      '100.64.0.1',
      'fd12:3456::1',
      'fe80::1',
    ]) {
      expect(isPrivateAddress(address)).toBe(true);
    }

    for (const address of [
      '172.32.0.1',
      '203.0.113.7',
      '8.8.8.8',
      '127.0.0.1',
      '2001:db8::1',
      'junk',
    ]) {
      expect(isPrivateAddress(address)).toBe(false);
    }

    return;
  });

  return;
});
