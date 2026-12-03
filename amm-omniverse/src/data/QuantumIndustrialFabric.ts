// Public, sanitized orchestration catalog. No confidential process data or machine commands.
export const INDUSTRIAL_MODULES = [
 ['material-passport','Quantum Material Passport','material provenance and inspection'],
 ['product-dna','Quantum Product DNA','versioned product identity'],
 ['nano-factory','Quantum Nano Factory','research only'],
 ['chip-foundry','Quantum Chip Foundry','research only'],
 ['recycling','Quantum Recycling','material recovery records'],
 ['robotic-assembly','Quantum Robotic Assembly','qualified assembly planning'],
 ['weather-filtration','Quantum Weather Filtration','environmental monitoring research'],
 ['energy','Quantum Energy Management','energy monitoring'],
 ['maintenance','Quantum Maintenance','maintenance planning'],
 ['immune-system','Quantum Factory Immune System','anomaly review and quarantine'],
 ['regression','Quantum Manufacturing Regression','software verification'],
 ['supply-chain','Quantum Supply Chain','procurement and logistics'],
 ['factory-marketplace','Quantum Factory Marketplace','qualified provider discovery'],
 ['ip-vault','Quantum IP Vault','private research reference'],
 ['construction','Quantum Construction','digital twin planning'],
] as const
export type IndustrialModuleId = typeof INDUSTRIAL_MODULES[number][0]
export type IndustrialEvidence = {
  moduleId:IndustrialModuleId
  designDigest:string
  materialDigest:string
  inspectionDigest:string
  reviewDigest:string
}
export function prepareIndustrialEvidence(input:IndustrialEvidence){
 if(!INDUSTRIAL_MODULES.some(([id])=>id===input.moduleId))throw Error('Unknown industrial module')
 for(const digest of [input.designDigest,input.materialDigest,input.inspectionDigest,input.reviewDigest]){
  if(typeof digest!=='string'||!(/^[a-f0-9]{64}$/.test(digest)))throw Error('Invalid evidence digest')
 }
 // Digests are references, not proof of qualified inspection or authorization.
 return Object.freeze({schema:'tryamm.industrial.evidence.v1',moduleId:input.moduleId,designDigest:input.designDigest,materialDigest:input.materialDigest,inspectionDigest:input.inspectionDigest,reviewDigest:input.reviewDigest,mode:'review-only',physicalExecutionAllowed:false,publicationAllowed:false,settlementAllowed:false,chainAnchoringAllowed:false} as const)
}
