export const checks = ['assets','animation','world','ministry','business','media','persistence','accessibility','security','deployment'];
export function assess(project,evidence={}) {
 if(!['jacobie','proverbs'].includes(project)) throw new Error('Unknown project');
 const results=checks.map(id=>{const e=Object.hasOwn(evidence,id)?evidence[id]:null;return {id,status:e?.passed===true&&typeof e.reference==='string'&&e.reference.trim()? 'pass':e?.passed===false?'fail':'pending'};});
 return {project,results,ready:results.every(x=>x.status==='pass')};
}
