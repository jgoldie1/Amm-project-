// Shared game creation contract. Plans are not executable games or publication approvals.
export const QUANTUM_GAME_MODULES={
 geography:[],glb:['geography'],world:['glb'],characters:[],animation:['characters'],physics:['world'],navigation:['world','physics'],decision:[],mycelium:['decision'],missions:['characters','decision'],dialogue:['characters'],audio:[],cinema:['animation','audio'],xr:['world','navigation'],holographic:['characters','animation'],multiplayer:['world'],commerce:['decision'],accessibility:[],assurance:[]
} as const
export type QuantumGameModule=keyof typeof QUANTUM_GAME_MODULES
export const QUANTUM_GAME_PROFILES={
 'streetverse':['world','navigation','missions','mycelium','dialogue','audio','cinema','xr','holographic','multiplayer','commerce'],
 'campus':['world','navigation','missions','dialogue','mycelium','xr','holographic'],
 'sports':['world','physics','animation','missions','audio','multiplayer'],
 'racing':['world','physics','navigation','audio','multiplayer'],
 'film':['world','cinema','dialogue','holographic','xr'],
 'music':['world','cinema','missions','audio','holographic'],
 'training':['world','navigation','missions','dialogue','mycelium','xr'],
 'faith':['world','dialogue','missions','holographic','xr'],
 'strategy':['world','decision','mycelium','missions'],
 'sandbox':['world','navigation','physics','characters','animation','xr']
} as const satisfies Record<string,readonly QuantumGameModule[]>
export type QuantumGameProfile=keyof typeof QUANTUM_GAME_PROFILES
export function createQuantumGamePlan(input:{id:string;profile:QuantumGameProfile;modules?:readonly QuantumGameModule[];worldKind:'fictional'|'geographic'}){
 if(!/^[a-z0-9][a-z0-9-]{0,63}$/.test(input.id))throw Error('Invalid game ID')
 if(!Object.prototype.hasOwnProperty.call(QUANTUM_GAME_PROFILES,input.profile))throw Error('Unknown game profile')
 if(input.worldKind!=='fictional'&&input.worldKind!=='geographic')throw Error('Unknown world kind')
 const ordered:QuantumGameModule[]=[],visited=new Set<QuantumGameModule>()
 function visit(m:QuantumGameModule){
  if(!Object.prototype.hasOwnProperty.call(QUANTUM_GAME_MODULES,m))throw Error('Unknown game module')
  if(visited.has(m))return
  visited.add(m)
  for(const dependency of QUANTUM_GAME_MODULES[m])visit(dependency)
  ordered.push(m)
 }
 for(const m of [...QUANTUM_GAME_PROFILES[input.profile],...(input.modules??[]),'accessibility','assurance'] as QuantumGameModule[])visit(m)
 return {schema:'tryamm.quantum-game-plan.v1',id:input.id,profile:input.profile,worldKind:input.worldKind,modules:ordered.map(id=>({id,dependencies:[...QUANTUM_GAME_MODULES[id]],status:'integration-required' as const})),assetPolicy:input.worldKind==='geographic'?'source-and-license-review-required':'original-or-cleared-assets-only',releaseGates:['module-integration','asset-rights','playable-missions','device-performance','accessibility','privacy-security','super-vquantum','human-release-approval'],productionCertified:false,publishAuthority:false,canCharge:false}
}
