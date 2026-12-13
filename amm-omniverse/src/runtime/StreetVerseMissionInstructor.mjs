import {LIFE_LESSONS} from './StreetVerseLifeAcademy.mjs'
const roles=Object.freeze({
 NOVA:Object.freeze({name:'NOVA',profession:'Academy professor',preview:'NOVA'}),
 ARIA:Object.freeze({name:'ARIA',profession:'Career and community mentor',preview:'ARIA'}),
 JARVIS:Object.freeze({name:'JARVIS',profession:'Technology and operations instructor',preview:null}),
 'Kevon Forex':Object.freeze({name:'Kevon Forex',profession:'Currency education guide',preview:null})
})
export function prepareMissionInstructor(missionId,phase){
 if(typeof missionId!=='string'||!missionId.startsWith('streetverse-life-')||!['briefing','assessment'].includes(phase))throw Error('Unknown instructor mission or phase')
 const lesson=LIFE_LESSONS.find(l=>'streetverse-life-'+l.id===missionId)
 if(!lesson||!Object.prototype.hasOwnProperty.call(roles,lesson.instructor))throw Error('Unknown instructor')
 return {missionId,phase,role:roles[lesson.instructor],text:phase==='briefing'?lesson.lesson:lesson.question,source:'scripted-lesson',microphoneAllowed:false,externalExecutionAllowed:false,liveDialogue:false}
}
