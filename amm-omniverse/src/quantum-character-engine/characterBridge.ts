export const originalPlayableCharacters = [
 {id:'bj',name:'BJ Stubbs',route:'/streetverse?core=1&graphics=character&bj=v15&character=bj'},
 {id:'jacobie',name:'Jacobie',route:'/streetverse?core=1&graphics=character&character=jacobie&world=greenville'},
 {id:'lateasia',name:'LaTeasia',route:'/streetverse?core=1&graphics=character&character=lateasia'}
] as const
export type OriginalPlayableId=typeof originalPlayableCharacters[number]['id']
export function originalPlayableRoute(id:OriginalPlayableId){return originalPlayableCharacters.find(c=>c.id===id)!.route}
export function studioCharacterRoute(person:'ARIA'|'NOVA'){return '/streetverse?core=1&graphics=character&holoHuman='+person.toLowerCase()}
