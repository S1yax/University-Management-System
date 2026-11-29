// Campus network check: was the request sent from the KBTU campus network?
// It is a second signal next to GPS. A student who fakes GPS but is not on the campus network
// gets a flag. The list of campus networks comes from the CAMPUS_SUBNETS environment variable:
//   CAMPUS_SUBNETS=10.20.0.0/16,192.168.50.0/24,203.0.113.7
// Empty or missing = the check is switched off (nobody is flagged).
// Only IPv4 networks (CIDR) and single addresses (IPv4 or IPv6, for example ::1) are supported.

// "::ffff:10.0.0.5" (IPv4 inside IPv6) -> "10.0.0.5"
export function normalizeIp(ip) {
  if (typeof ip !== 'string') return '';
  const value = ip.trim().toLowerCase();
  return value.startsWith('::ffff:') && value.includes('.') ? value.slice(7) : value;
}

// "10.0.0.5" -> number, or null when it is not a valid IPv4 address
function ipv4ToInt(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let n = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part) || Number(part) > 255) return null;
    n = n * 256 + Number(part);
  }
  return n;
}

// "10.20.0.0/16,::1" -> [{ base, mask } or { exact }]. Invalid entries are skipped.
export function parseSubnets(text) {
  const result = [];
  for (const item of String(text ?? '').split(',')) {
    const entry = normalizeIp(item);
    if (!entry) continue;
    const [addr, bits] = entry.split('/');
    if (bits === undefined) {
      result.push({ exact: addr });
      continue;
    }
    const base = ipv4ToInt(addr);
    const prefix = Number(bits);
    if (base === null || !/^\d{1,2}$/.test(bits) || prefix > 32) continue;
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    result.push({ base: (base & mask) >>> 0, mask });
  }
  return result;
}

// true / false, or null when the check is off (no networks configured)
export function isCampusIp(ip, subnets) {
  if (!subnets || subnets.length === 0) return null;
  const addr = normalizeIp(ip);
  const n = ipv4ToInt(addr);
  return subnets.some((s) => (s.exact !== undefined ? s.exact === addr
    : n !== null && ((n & s.mask) >>> 0) === s.base));
}
