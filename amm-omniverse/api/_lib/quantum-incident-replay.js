import {verifyBlackBox} from './quantum-black-box.js'
import {simulateDigitalTwinFailure} from './quantum-digital-twin.js'
import {createHash} from 'node:crypto'

// Trusted anchors and topology must come from authorized server-side storage.
// Replays reconstruct a recorded timeline and simulate topology, not executable production behavior.
export function replayApplicationIncident({records,anchor,twin,trustedSnapshotFingerprint,hypotheticallyRestore=false}={}){
 if(!anchor||!Array.isArray(records)||!records.length||typeof trustedSnapshotFingerprint!=='string'||! /^[a-f0-9]{64}$/.test(trustedSnapshotFingerprint))throw new TypeError('Trusted incident and topology required')
 const verified=verifyBlackBox(records,anchor)
 if(!verified.valid||!verified.anchored)throw new TypeError('Unverified incident evidence')
 const first=records[0]
 if(first.kind!=='incident-detected'||!twin||twin.tenantId!==anchor.tenantId||twin.revision!==first.revision||twin.fingerprint!==trustedSnapshotFingerprint)throw new TypeError('Incident topology mismatch')
 const scenario=simulateDigitalTwinFailure(twin,{failedServices:[first.serviceId],hypotheticallyRestored:hypotheticallyRestore?[first.serviceId]:[]})
 const timeline=records.map(r=>({sequence:r.sequence,kind:r.kind,revision:r.revision,elapsedMs:r.observedAt-first.observedAt,evidenceDigest:r.evidenceDigest}))
 const regressionCandidateId=createHash('sha256').update(JSON.stringify(['tryamm-incident-replay-v1',anchor.tenantId,anchor.incidentFingerprint,first.revision,twin.fingerprint,verified.head])).digest('hex')
 return {regressionCandidateId,tenantId:anchor.tenantId,incidentFingerprint:anchor.incidentFingerprint,evidenceHead:verified.head,timeline,scenario,
  evidenceIntegrityVerified:true,simulationOnly:true,actualFailureReproduced:false,actualRecoveryVerified:false,
  regressionTestRequired:true,humanReviewRequired:true,productionMutations:0}
}
