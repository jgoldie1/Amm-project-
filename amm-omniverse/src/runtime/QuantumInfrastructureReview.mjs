import {rankTowerRelays} from './QuantumTowerRelayReview.mjs';
import {planTelecomVerification} from './QuantumTelecomWorkstreams.mjs';
// Read-only coordination. Inputs are supplied scenarios, never authenticated live telemetry.
export function reviewInfrastructure({relays,energy,limits}={}){
 if(!energy||!Number.isFinite(energy.availableKw)||energy.availableKw<0||!Number.isFinite(energy.demandKw)||energy.demandKw<0)throw Error('Invalid energy scenario');
 const network=rankTowerRelays(relays);
 const telecom=planTelecomVerification(limits);
 const issues=[];
 if(!network.preferred)issues.push('no-reviewed-relay');
 if(!network.fallback)issues.push('no-reviewed-fallback');
 if(energy.demandKw>energy.availableKw)issues.push('energy-capacity-review');
 if(telecom.deferred.length)issues.push('verification-work-deferred');
 return Object.freeze({network,telecom,issues:Object.freeze(issues),energyTelemetryVerified:false,repairAuthorized:false,networkChangeAuthorized:false,deploymentAuthorized:false});
}
