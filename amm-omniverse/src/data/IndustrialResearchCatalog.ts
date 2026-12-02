// Sanitized planning catalog. Confidential designs belong in the private R&D vault.
export const INDUSTRIAL_RESEARCH_POLICY = {
  mode: 'planning-and-simulation',
  physicalMachineCommands: false,
  verifiedPhysicalCapability: false,
  confidentialDesignsInPublicCatalog: false,
  privateVaultApi: '/api/rnd/12d-vault',
  humanApprovalRequired: true,
  externalQualificationRequiredForRegulatedProducts: true,
} as const

export const INDUSTRIAL_RESEARCH_DOMAINS = [
  {id:'materials', label:'Materials and metal recovery', evidence:'Material characterization, qualified casting/refining process and inspection'},
  {id:'semiconductor', label:'Semiconductor research', evidence:'Verified RTL, FPGA results, foundry design rules and packaging qualification'},
  {id:'compute', label:'Hybrid computing architecture', evidence:'Independent functional, power and thermal measurements'},
  {id:'sandbox', label:'Industrial simulation sandbox', evidence:'Validated physics models, reference cases and uncertainty bounds'},
  {id:'fabrication', label:'Multi-process fabrication', evidence:'Machine qualification, material compatibility, interlocks and sample inspection'},
  {id:'energy', label:'Energy and storage', evidence:'Metered input/output, energy balance and electrical safety review'},
  {id:'water', label:'Circular water and thermal systems', evidence:'Water quality, isolated coolant circuits and treatment approval'},
  {id:'housing', label:'Building systems', evidence:'Structural review, permits and inspection'},
  {id:'vehicles', label:'Vehicle research', evidence:'Qualified engineering, subsystem tests and regulatory approval'},
  {id:'aviation', label:'Aircraft research', evidence:'Airworthiness, independent engineering and approved test plan'},
  {id:'compute-infrastructure', label:'Compute infrastructure', evidence:'Cooling, power, security and recovery qualification'},
  {id:'recycling', label:'Circular manufacturing', evidence:'Waste characterization, recovery quality and environmental review'},
] as const

export const INDUSTRIAL_RESEARCH_STAGES = ['documented','simulated','bench-tested','independently-reviewed','qualified'] as const
