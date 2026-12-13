import { createShotGenerationContext, type ProductionBible } from '../foundation/productionBibleFoundation'

export const proverbsProduction = {
  id: 'proverbs31-interactive', format: 'interactive', targetSeconds: 1800,
  cast: ['James L. Stubbs', 'LaTeasia Monroe'],
  femaleCharacterAge: 24,
  stages: ['canon','cast','storyboard','environment','audio','assembly','testing','export'],
  acts: [
    {id:'beginning',seconds:240},{id:'character',seconds:300},
    {id:'promise',seconds:300},{id:'the-key',seconds:300},
    {id:'decision',seconds:360},{id:'covenant',seconds:300}
  ],
  sourcePolicy: 'Preserve originals; proposed expansions are not canon.',
  sourceStatus: 'unverified',
  assetCandidates: ['BJ V15 GLB','LaTeasia original-photo-textured seven-motion GLB']
} as const

export type Choice = 'A'|'B'|'C'|'D'
export type StoryState = { choices: Choice[] }
export function choose(state: StoryState, choice: Choice): StoryState {
  if (!['A','B','C','D'].includes(choice)) throw new Error('Invalid choice')
  if (state.choices.length >= proverbsProduction.acts.length) throw new Error('Story complete')
  return {choices:[...state.choices,choice]}
}
export function storyProgress(state: StoryState) {
  return {elapsedSeconds:proverbsProduction.acts.slice(0,state.choices.length).reduce((n,a)=>n+a.seconds,0),
    complete:state.choices.length===proverbsProduction.acts.length,
    trust:state.choices.reduce((n,c)=>n+({A:2,B:1,C:1,D:0}[c]),0)}
}
export function shotContext(bible: ProductionBible, sceneId: string, shotId: string) {
  if (bible.format !== 'feature-30') throw new Error('Expected 30-minute production bible')
  return createShotGenerationContext(bible,sceneId,shotId)
}
export const releaseRequirements = ['originalScripts','likenessConsent','voiceConsent','rigAcceptance','renderedTimeline','captions','browserAcceptance','archivalMaster'] as const
export function releaseReady(evidence: Partial<Record<typeof releaseRequirements[number],boolean>>) {
  return releaseRequirements.every(key=>evidence[key]===true)
}
