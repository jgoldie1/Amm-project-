// Explicit, allowlisted skill selection. Guidance only; never grants tool permissions.
const SKILLS=Object.freeze({
 'vquantum-engineering':{category:'engineering',path:'skills/vquantum-engineering/SKILL.md'},
 'quantum-challenge':{category:'review',path:'skills/quantum-challenge/SKILL.md'},
 'quantum-interface':{category:'design',path:'skills/quantum-interface/SKILL.md'},
 'holo-communication':{category:'writing',path:'skills/holo-communication/SKILL.md'},
 'quantum-precision':{category:'writing',path:'skills/quantum-precision/SKILL.md'},
 'quantum-documentation':{category:'documentation',path:'skills/quantum-documentation/SKILL.md'},
 'quantum-skill-factory':{category:'skills',path:'skills/quantum-skill-factory/SKILL.md'}
})
export function listQuantumSkills(){return Object.entries(SKILLS).map(([id,s])=>({id,...s,authority:'guidance-only'}))}
export function selectQuantumSkills(ids){
 if(!Array.isArray(ids)||ids.length>3||new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'||!Object.hasOwn(SKILLS,id)))throw Error('Invalid skill selection')
 return ids.map(id=>({id,...SKILLS[id],authority:'guidance-only'}))
}
