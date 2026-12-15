// Holo Credit production access: pure quote only; not a wallet or payment system.
export function quoteHoloProduction({action,earnedBalance,policy,requestId}={}){
  if(typeof requestId!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(requestId))throw Error('Invalid request ID');
  if(!Number.isSafeInteger(earnedBalance)||earnedBalance<0)throw Error('Invalid earned balance');
  const allowed=['offline-project','creator-template','studio-session'];
  if(!allowed.includes(action))throw Error('Unsupported reward action');
  if(!policy||!Object.hasOwn(policy,action)||!Number.isSafeInteger(policy[action])||policy[action]<0)throw Error('Missing or invalid policy');
  const required=policy[action];
  if(action==='offline-project'&&required!==0)throw Error('Offline project must remain free');
  return {requestId,action,unit:'earned-holo-credit',required,eligible:earnedBalance>=required,shortfall:Math.max(0,required-earnedBalance),walletMutation:false,providerCalls:0,cashValue:null,requiresServerAuthorization:required>0,mode:'quote-only'};
}
