type Balance = {holoCredits:number;playCredits:number;refundDebtUnits:number;status:string}
export function previewCredits(wallet:Balance, cost:number) {
  if (!wallet || wallet.status !== 'active' || wallet.refundDebtUnits !== 0 ||
      ![wallet.holoCredits,wallet.playCredits,cost].every(n=>Number.isSafeInteger(n)&&n>=0) || !cost)
    throw Error('Check wallet status before estimating.')
  const earned = Math.min(cost,wallet.holoCredits)
  const purchased = Math.min(cost-earned,wallet.playCredits)
  return {earned,purchased,shortfall:cost-earned-purchased}
}
