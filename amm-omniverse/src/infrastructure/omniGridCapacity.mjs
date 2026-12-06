// Planning model only; no battery chemistry or equipment certification.
export function estimateStorage({loadKw,hours,efficiency,usableFraction}={}) {
 if (![loadKw,hours,efficiency,usableFraction].every(Number.isFinite)||loadKw<0||hours<0||hours>8760||efficiency<=0||efficiency>1||usableFraction<=0||usableFraction>1) throw new RangeError('Invalid storage assumptions');
 const deliveredKwh=loadKw*hours;
 const nominalKwh=deliveredKwh/efficiency/usableFraction;
 if(!Number.isFinite(nominalKwh)) throw new RangeError('Capacity overflow');
 return {deliveredKwh,nominalKwh,allowanceKwh:nominalKwh-deliveredKwh,simulationOnly:true,hardwareValidated:false};
}
