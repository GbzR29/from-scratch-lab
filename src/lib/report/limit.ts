// ── How many reports one address may send ─────────────────────────────────────
// Counts live in the memory of one server instance: enough to stop a stuck
// button or a simple script. They are never written anywhere.

export function makeLimiter({ perAddress, overall, windowMs }: { perAddress: number; overall: number; windowMs: number }) {
  let sent: { address: string; at: number }[] = [];
  /** True when this one may go, and counts it. */
  return (address: string, now = Date.now()): boolean => {
    sent = sent.filter((s) => now - s.at < windowMs);
    if (sent.length >= overall || sent.filter((s) => s.address === address).length >= perAddress) return false;
    sent.push({ address, at: now });
    return true;
  };
}
