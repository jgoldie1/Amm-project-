// Offline capacity estimator only; no provisioning, equipment control or measured hardware claims.
export function estimateCapacity({itWatts,pue,hours,waterLitersPerKwh=0}={}) {
  if (![itWatts,pue,hours,waterLitersPerKwh].every(Number.isFinite) || itWatts<0 || pue<1 || hours<0 || hours>8760 || waterLitersPerKwh<0) throw new RangeError('Invalid planning inputs');
  const itKwh=itWatts*hours/1000;
  const facilityKwh=itKwh*pue;
  const overheadKwh=facilityKwh-itKwh;
  const waterLiters=itKwh*waterLitersPerKwh;
  if (![itKwh,facilityKwh,overheadKwh,waterLiters].every(Number.isFinite)) throw new RangeError('Capacity overflow');
  return {itKwh,facilityKwh,overheadKwh,waterLiters,simulationOnly:true};
}
