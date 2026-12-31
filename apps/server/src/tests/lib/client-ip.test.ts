import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  resolveClientAddress,
  Runner as SharedAddressTracker,
  toRateLimitKey,
} from '../../lib/client-ip.js';

import type {
  Tests_Lib_ClientIp_Runner_FlagsWhenManyRecentRequestsShareOnePrivateAddress_Tracker,
  Tests_Lib_ClientIp_Runner_IgnoresPublicAndLoopbackAddresses_Tracker,
  Tests_Lib_ClientIp_Runner_StaysQuietWhenSeveralPrivateAddressesAppear_Tracker,
} from '../../types/tests/lib/client-ip.test.d.ts';

/**
 * Tests - Lib - Client IP - Resolve Client Address.
 *
 * Checks direct connections, trusted reverse proxies reading X-Forwarded-For
 * from right to left, tunnel headers, and fail-closed spoofing defenses.
 *
 * @since 1.0.0
 */
describe('resolveClientAddress', () => {
  it('ignores forwarded headers when no trusted proxies are configured', () => {
    expect(resolveClientAddress('203.0.113.10', {
      'cf-connecting-ip': '192.168.1.5',
      'x-forwarded-for': '192.168.1.5',
    }, [], 'x-forwarded-for')).toEqual({
      address: '203.0.113.10',
      mode: 'direct',
      peerAddress: '203.0.113.10',
      proxyTrusted: false,
    });

    return;
  });

  it('ignores forwarded headers when the peer is not a trusted proxy', () => {
    expect(resolveClientAddress('198.51.100.20', {
      'x-forwarded-for': '192.168.1.5',
    }, ['127.0.0.1/32'], 'x-forwarded-for')).toEqual({
      address: '198.51.100.20',
      mode: 'direct',
      peerAddress: '198.51.100.20',
      proxyTrusted: false,
    });

    return;
  });

  it('reads X-Forwarded-For from right to left and takes the first untrusted entry', () => {
    expect(resolveClientAddress('::ffff:127.0.0.1', {
      'x-forwarded-for': '192.168.1.99, 203.0.113.42, 10.0.0.2',
    }, [
      '127.0.0.1/32',
      '10.0.0.0/8',
    ], 'x-forwarded-for')).toEqual({
      address: '203.0.113.42',
      mode: 'trusted_proxy',
      peerAddress: '127.0.0.1',
      proxyTrusted: true,
    });

    return;
  });

  it('fails closed when a trusted proxy sends a malformed X-Forwarded-For entry', () => {
    expect(resolveClientAddress('127.0.0.1', {
      'x-forwarded-for': '192.168.1.99, not-an-ip',
    }, ['127.0.0.1/32'], 'x-forwarded-for')).toEqual({
      address: undefined,
      mode: 'trusted_proxy',
      peerAddress: '127.0.0.1',
      proxyTrusted: true,
    });

    return;
  });

  it('reads CF-Connecting-IP as a single address from a trusted tunnel connector', () => {
    expect(resolveClientAddress('10.0.0.2', {
      'cf-connecting-ip': '203.0.113.7',
      'x-forwarded-for': '192.168.1.99',
    }, ['10.0.0.2/32'], 'cf-connecting-ip')).toEqual({
      address: '203.0.113.7',
      mode: 'tunnel',
      peerAddress: '10.0.0.2',
      proxyTrusted: true,
    });

    return;
  });

  it('fails closed when CF-Connecting-IP carries multiple or invalid values', () => {
    expect(resolveClientAddress('10.0.0.2', {
      'cf-connecting-ip': '203.0.113.7, 198.51.100.1',
    }, ['10.0.0.2/32'], 'cf-connecting-ip')).toEqual({
      address: undefined,
      mode: 'tunnel',
      peerAddress: '10.0.0.2',
      proxyTrusted: true,
    });

    return;
  });

  it('falls back to direct peer address when a trusted peer sends no forwarded header', () => {
    expect(resolveClientAddress('127.0.0.1', {}, ['127.0.0.1/32'], 'x-forwarded-for')).toEqual({
      address: '127.0.0.1',
      mode: 'direct',
      peerAddress: '127.0.0.1',
      proxyTrusted: true,
    });

    return;
  });

  return;
});

/**
 * Tests - Lib - Client IP - To Rate Limit Key.
 *
 * Groups IPv6 addresses into their /64 network so rotating privacy suffixes do
 * not bypass sign-in or punch rate limits.
 *
 * @since 1.0.0
 */
describe('toRateLimitKey', () => {
  it('keeps IPv4 addresses exact and groups IPv6 by /64', () => {
    expect(toRateLimitKey('203.0.113.7')).toBe('203.0.113.7');

    expect(toRateLimitKey('2001:db8:1:2:aaaa:bbbb:cccc:dddd')).toBe('2001:db8:1:2::/64');

    expect(toRateLimitKey(undefined)).toBe('unknown');

    return;
  });

  return;
});

/**
 * Tests - Lib - Client IP - Runner.
 *
 * Detects when many recent requests arrive from one private Docker-style
 * address, which warns Admins on Network check that real addresses are hidden.
 *
 * @since 1.0.0
 */
describe('Runner', () => {
  it('flags when many recent requests share one private address', () => {
    const tracker: Tests_Lib_ClientIp_Runner_FlagsWhenManyRecentRequestsShareOnePrivateAddress_Tracker = new SharedAddressTracker();

    for (let index = 0; index < 10; index += 1) {
      tracker.record('172.17.0.1', `agent-${String(index % 3)}`);
    }

    expect(tracker.getSharedPrivateWarning()).toEqual({
      address: '172.17.0.1',
      distinctClients: 3,
      requestCount: 10,
      shared: true,
    });

    return;
  });

  it('ignores public and loopback addresses', () => {
    const tracker: Tests_Lib_ClientIp_Runner_IgnoresPublicAndLoopbackAddresses_Tracker = new SharedAddressTracker();

    for (let index = 0; index < 10; index += 1) {
      tracker.record('203.0.113.7', `agent-${String(index % 3)}`);
      tracker.record('127.0.0.1', `agent-${String(index % 3)}`);
    }

    expect(tracker.getSharedPrivateWarning()).toBe(undefined);

    return;
  });

  it('stays quiet when several private addresses appear', () => {
    const tracker: Tests_Lib_ClientIp_Runner_StaysQuietWhenSeveralPrivateAddressesAppear_Tracker = new SharedAddressTracker();

    for (let index = 0; index < 10; index += 1) {
      tracker.record(`192.168.1.${String(index + 10)}`, `agent-${String(index)}`);
    }

    expect(tracker.getSharedPrivateWarning()).toBe(undefined);

    return;
  });

  return;
});
