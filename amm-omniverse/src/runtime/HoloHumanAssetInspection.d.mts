export interface HoloHumanInspectionReport {
 meshCount:number;skinBindings:number;jointCount:number;clipCount:number;clipNames:string[];morphTargetCount:number;
 bodyRigCandidate:boolean;facialMorphCandidate:boolean;fullValidationPassed:false;lipSyncVerified:false;identityVerified:false;physicalHologramVerified:false;publishAuthority:false;
}
export function inspectHumanGlb(buffer:ArrayBuffer):HoloHumanInspectionReport;
