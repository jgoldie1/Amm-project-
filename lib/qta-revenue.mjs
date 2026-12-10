// Pure allocation calculator. No custody, billing, persistence or payment execution.
export function allocateRevenue({grossMinor, platformBps}) {
  if (!Number.isSafeInteger(grossMinor) || grossMinor < 0 || !Number.isInteger(platformBps) || platformBps < 0 || platformBps > 10000) throw new RangeError('Invalid allocation inputs');
  const platformMinor = Number(BigInt(grossMinor) * BigInt(platformBps) / 10000n);
  return Object.freeze({grossMinor, platformMinor, partnerMinor: grossMinor - platformMinor});
}
