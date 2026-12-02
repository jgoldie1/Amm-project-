// Historical project reference only; no third-party franchise assets or commercial rights implied.
export const mechaProject=Object.freeze({historicalTitle:'Robotech: Protoculture Overlay',workingTitle:'Quantum Mecha',seasons:4,plannedWorldCount:7,canonPending:[3,4],rightsStatus:'unverified',commercialRelease:false,parent:'living-world',separateFrom:'robotec-engineering'})
export const mechaSystems=Object.freeze(['story-bible','transforming-vehicles','monochrome-anime','ar-scanning','vr-simulspace','culture-morale','love-and-war','mini-dramas','feature-film','game-engine-generator'])
export const mechaIntegrations=Object.freeze(['GameVerse','HoloTech City','HoloForge','World Builder','Quantum Speed Engine','StoryWeb','HoloBox','DramaBox','OmniBox','Volcano GAMMING'])
export const visualLaw=Object.freeze({base:'monochrome',ar:'green',historicalFactionAccent:'purple',culture:'gold'})
export function releaseGate({originalAssets=false,rightsVerified=false,canonApproved=false,gameplayVerified=false}={}){return originalAssets===true&&rightsVerified===true&&canonApproved===true&&gameplayVerified===true}
export function createMechaPreview(){return {form:'vehicle',morale:50,relationship:0,simulationOnly:true}}
export function transformPreview(s,form){return ['vehicle','hybrid','mecha'].includes(form)?{...s,form}:s}
