const levels=Object.freeze(['pre-k','elementary','middle-school','high-school','trade-school','undergraduate','graduate','doctoral','adult-learning']);
const subjects=Object.freeze(['literacy','mathematics','science','history','languages','qph','software','ai','cybersecurity','smart-home','business','manufacturing','robotics','energy','logistics','health-education','music','skilled-trades']);
export function educationCatalog(){return {levels:[...levels],subjects:[...subjects],coreTuitionCents:0,currency:'USD',degreeAuthorityVerified:false};}
export function planLearning({level,subject,age}={}){
 if(!levels.includes(level)||!subjects.includes(subject)||!Number.isInteger(age)||age<3||age>120)throw new Error('Invalid learning request');
 const youth=age<18;
 return {level,subject,coreTuitionCents:0,instructor:subject==='qph'?'NOVA':'ARIA',guardianReviewRequired:youth,publicProfileAllowed:false,externalMessagingAllowed:false,physicalEquipmentApproved:false,credentialApproved:false,ageAppropriatenessVerified:false};
}
