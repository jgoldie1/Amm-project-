export interface ComplianceControl {
 readonly id: string
 readonly label: string
 readonly reviewerRole: string
}
export const QUALITY_DIMENSIONS: readonly ComplianceControl[]
export const COMPLIANCE_PROFILES: readonly string[]
export function complianceControls(profile: string): ComplianceControl[]
export interface ComplianceEvidenceRecord {
 controlId:string
 reviewerId:string
 reviewerRole:string
 artifactSha256:string
 revision:string
 systemId:string
 reviewedAtMs:number
 expiresAtMs:number
 disposition:'PASS'|'FAIL'|'PENDING'
}
export function reviewComplianceEvidence(input:{
 profile:string;revision:string;systemId:string;ownerId:string;nowMs:number;evidence?:ComplianceEvidenceRecord[]
}):{
 schema:string;profile:string;systemId:string;revision:string
 results:Array<ComplianceControl & {status:'NEEDS_REVIEW'|'EVIDENCE_METADATA_COMPLETE';reasons:string[]}>
 complete:number;total:number;metadataComplete:boolean;authenticatedEvidenceVerified:false;legalComplianceCertified:false;productionReleaseAuthorized:false;regulatedOperationAuthorized:false;requiresIndependentHumanReview:true
}
