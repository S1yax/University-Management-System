// Unit tests for the campus network check (no database and no express needed):
//   node --test test/network.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeIp, parseSubnets, isCampusIp } from '../src/network.js';

test('N1 IPv4 inside IPv6 is normalized', () => {
  assert.equal(normalizeIp('::ffff:10.20.1.5'), '10.20.1.5');
  assert.equal(normalizeIp(' 10.20.1.5 '), '10.20.1.5');
  assert.equal(normalizeIp(undefined), '');
});

test('N2 no networks configured: the check is off (null)', () => {
  assert.equal(isCampusIp('10.20.1.5', parseSubnets('')), null);
  assert.equal(isCampusIp('10.20.1.5', parseSubnets(undefined)), null);
});

test('N3 address inside a /16 network is campus', () => {
  const nets = parseSubnets('10.20.0.0/16');
  assert.equal(isCampusIp('10.20.255.254', nets), true);
  assert.equal(isCampusIp('::ffff:10.20.1.5', nets), true);
});

test('N4 address outside the network is not campus', () => {
  const nets = parseSubnets('10.20.0.0/16');
  assert.equal(isCampusIp('10.21.0.1', nets), false);
  assert.equal(isCampusIp('8.8.8.8', nets), false);
});

test('N5 /24 boundary: last address in, next address out', () => {
  const nets = parseSubnets('192.168.50.0/24');
  assert.equal(isCampusIp('192.168.50.255', nets), true);
  assert.equal(isCampusIp('192.168.51.0', nets), false);
});

test('N6 several networks and single addresses (IPv4 and IPv6)', () => {
  const nets = parseSubnets('10.20.0.0/16, 203.0.113.7, ::1');
  assert.equal(isCampusIp('203.0.113.7', nets), true);
  assert.equal(isCampusIp('203.0.113.8', nets), false);
  assert.equal(isCampusIp('::1', nets), true);
  assert.equal(isCampusIp('10.20.9.9', nets), true);
});

test('N7 invalid entries are skipped, valid ones still work', () => {
  const nets = parseSubnets('not-an-ip/8, 10.0.0.0/99, 300.1.1.1/8, 172.16.0.0/12');
  assert.equal(nets.length, 1);
  assert.equal(isCampusIp('172.20.1.1', nets), true);
  assert.equal(isCampusIp('10.0.0.1', nets), false);
});

test('N8 a non-IPv4 address never matches an IPv4 network', () => {
  const nets = parseSubnets('10.20.0.0/16');
  assert.equal(isCampusIp('fe80::1', nets), false);
  assert.equal(isCampusIp('', nets), false);
});

test('N9 /0 matches every IPv4 address', () => {
  assert.equal(isCampusIp('8.8.8.8', parseSubnets('0.0.0.0/0')), true);
});
