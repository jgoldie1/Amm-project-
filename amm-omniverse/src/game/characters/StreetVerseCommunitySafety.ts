export type SafetyChoice='A'|'B'|'C'|'D'
export type SafetyScenario={id:string;title:string;dialogue:string;choices:Record<SafetyChoice,{label:string;feedback:string;learningPoints:number}>}
const choices=(a:string,b:string,c:string,d:string):SafetyScenario['choices']=>({
 A:{label:a,feedback:'Respect personal space, listen and explain your intentions. Reassess safety and individual needs.',learningPoints:10},
 B:{label:b,feedback:'Appropriate professional support can help. Coordinate according to local protocols and the situation.',learningPoints:10},
 C:{label:c,feedback:'Unnecessary pressure may increase distress. Consider a less intrusive response when safe.',learningPoints:0},
 D:{label:d,feedback:'Do not infer danger or incapacity from a disability or diagnosis. Assess observed behavior and immediate needs.',learningPoints:0}
})
export const COMMUNITY_SAFETY_SCENARIOS:SafetyScenario[]=[
 {id:'sensory-overload',title:'Overwhelmed at the transit station',dialogue:'Resident: The noise is too much. I need some space.',choices:choices('Offer space and ask what would help','Request appropriate accessibility support','Demand immediate answers','Assume the resident is dangerous')},
 {id:'housing-outreach',title:'Community housing outreach',dialogue:'Resident: I have nowhere safe to sleep tonight.',choices:choices('Listen and ask what support is wanted','Offer a voluntary social services referral','Pressure the resident to leave without assessing needs','Assume homelessness implies criminal behavior')},
 {id:'emotional-distress',title:'A resident in distress',dialogue:'Resident: I feel overwhelmed and need help.',choices:choices('Listen calmly and assess immediate safety','Request qualified crisis or medical support as appropriate','Crowd the resident and raise your voice','Assume mental illness means violence')}
]
export function evaluateSafetyChoice(id:string,choice:SafetyChoice){
 const scenario=COMMUNITY_SAFETY_SCENARIOS.find(s=>s.id===id)
 if(!scenario||!Object.prototype.hasOwnProperty.call(scenario.choices,choice))throw new Error('Unknown training choice')
 return {...scenario.choices[choice],scenarioId:id,choice,simulationOnly:true,professionalCertification:false}
}
