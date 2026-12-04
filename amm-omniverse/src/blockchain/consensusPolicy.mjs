// Configuration validation only; not a consensus implementation.
export const researchRoles = Object.freeze({
  pos:'validator-selection',pow:'isolated-benchmark',dpos:'delegated-governance',
  poa:'permissioned-membership',space:'storage-research',time:'ordering-research',
  ownership:'application-proof',contribution:'application-proof',delivery:'application-proof',
  authenticity:'application-proof',integrity:'application-proof',zk:'privacy-proof',
  pq:'cryptographic-security'
});
export function privateTestnetPolicy(count) {
  if (!Number.isSafeInteger(count) || count < 4 || count > 100) throw new RangeError('Invalid validator count');
  return Object.freeze({mode:'simulation-only',candidate:'cometbft',equalVotingPower:true,
    validators:count,quorum:Math.floor(2*count/3)+1,faultBound:Math.floor((count-1)/3),
    automaticConsensusSwitch:false,realValueEnabled:false});
}
