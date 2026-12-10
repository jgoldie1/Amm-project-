import world from './world-certification.js';
import {districtReleaseGate} from './district-release-gate.mjs';
// Advisory only: callers must independently authenticate evidence and approve publication.
export function reviewDistrictPromotion({fromStatus,toStatus,legacyEvidence,flags,revision,districtEvidence}) {
 const policy=world.evaluatePromotion({fromStatus,toStatus,evidence:legacyEvidence,flags});
 const regression=districtReleaseGate({revision,evidence:districtEvidence});
 return {readyForHumanReview:policy.allowed===true&&regression.readyForHumanReview===true,policy,regression,publish:false};
}
