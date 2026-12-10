import {planVolcano} from './quantum-volcano-workstation.mjs';
import {planPrint} from './quantum-print-planner.mjs';
import {negotiateDevice} from './quantum-device-capabilities.mjs';
// Advisory orchestration, never an authenticated device command.
export function planControlCenter({capacity,sessions,printer,printJob}={}){
 const workstation=planVolcano({capacity,sessions});
 const device=negotiateDevice({deviceId:printer?.deviceId,type:'printer2d',advertised:printer?.advertised,requested:['print','status']});
 const job=planPrint(printJob);
 const ownerPresent=sessions.some(s=>s.id===job.ownerId);
 return {workstation,device,job,ownerPresent,planningReady:workstation.fits&&device.compatible&&ownerPresent,executionApproved:false,identityVerified:false,runtimeVerified:false};
}
