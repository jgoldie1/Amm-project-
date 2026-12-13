// Policy evaluator only: no funds movement or identity verification.
export function evaluatePayout({availableMinor, reservedMinor=0, minimumMinor=2500, verified=false, riskCleared=false, currency='USD'}) {
  for(const n of [availableMinor,reservedMinor,minimumMinor]) if(!Number.isSafeInteger(n)||n<0) throw new RangeError('Invalid monetary amount');
  if(reservedMinor>availableMinor||minimumMinor===0||currency!=='USD') throw new RangeError('Invalid payout policy');
  const eligibleMinor=availableMinor-reservedMinor;
  const reason=verified!==true?'verification_required':riskCleared!==true?'risk_review':eligibleMinor<minimumMinor?'below_minimum':null;
  return Object.freeze({currency,eligibleMinor,approvedMinor:reason?0:eligibleMinor,reason});
}
