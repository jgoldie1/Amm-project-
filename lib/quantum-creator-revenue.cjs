'use strict';
// Allocation only; not a payment, payout or accounting ledger.
function allocateCreatorRevenue(netCents) {
  if (!Number.isSafeInteger(netCents) || netCents < 0) throw new RangeError('Invalid eligible net cents');
  const creator = Number(BigInt(netCents) * 70n / 100n);
  return {creatorCents:creator,platformCents:netCents-creator};
}
module.exports = { allocateCreatorRevenue };
