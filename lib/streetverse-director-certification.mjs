import {districtReleaseGate} from './district-release-gate.mjs';
export function assessChicagoExpansion({districtId,revision,evidence}={}){
 if(districtId!=='chicago-circle-park')throw new Error('Unexpected prerequisite district');
 const gate=districtReleaseGate({revision,evidence});
 return {districtId,revision,missing:gate.missing,readyForHumanReview:gate.readyForHumanReview,nextTarget:'greenville-university',evidenceAuthenticated:false,executionApproved:false,publishApproved:false};
}
