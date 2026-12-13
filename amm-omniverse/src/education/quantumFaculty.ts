import {ALL_AMERICAN_UNIVERSITY_COURSES} from './allAmericanUniversity.ts'
export const QUANTUM_FACULTY=[
 {id:'nova',name:'NOVA',specialty:'Paleo-Hebrew and beginner learning',color:'#246e83',skin:'#c68e6c',hair:'#28263b',courses:['prek-foundations','k12-core','ged-prep','qph-foundations']},
 {id:'miriam',name:'MIRIAM',specialty:'Modern Hebrew and languages',color:'#754a8b',skin:'#9d674b',hair:'#392539',courses:['qph-foundations','k12-core']},
 {id:'ezra',name:'EZRA',specialty:'QPH programming and artificial intelligence',color:'#275bb0',skin:'#a87458',hair:'#202837',courses:['qph-foundations','ai-foundations','ai-builder']},
 {id:'aria',name:'ARIA',specialty:'Entrepreneurship and business',color:'#6852a4',skin:'#be8a6e',hair:'#29304c',courses:['entrepreneurship','realestate-ops']},
 {id:'atlas',name:'ATLAS',specialty:'Skilled trades and safety theory',color:'#805f34',skin:'#80563f',hair:'#242633',courses:['electrical','hvac','plumbing','carpentry','welding','automotive']},
 {id:'sentinel',name:'SENTINEL',specialty:'Defensive cybersecurity',color:'#37594f',skin:'#b88c71',hair:'#322723',courses:['cyber-defense']},
 {id:'lyra',name:'LYRA',specialty:'Music and creative media',color:'#ae527c',skin:'#d2a180',hair:'#3a2733',courses:['media-creator']},
 {id:'orion',name:'ORION',specialty:'Research and lifelong learning',color:'#466c99',skin:'#a67a54',hair:'#343a41',courses:['bachelors-pathway','masters-pathway','doctoral-pathway','continuing-ed']},
] as const
export type FacultyId=typeof QUANTUM_FACULTY[number]['id']
export function facultyMember(id:unknown){const member=QUANTUM_FACULTY.find(p=>p.id===id);if(!member)throw Error('Unknown instructor');return member}
export const CAMPUS_FACULTY={GV01:'nova',GV05:'miriam',GV06:'ezra'} as const
export function facultyCourseReview(courseId:string){
 const course=ALL_AMERICAN_UNIVERSITY_COURSES.find(c=>c.id===courseId)
 if(!course)throw Error('Unknown course')
 return {courseId,faculty:QUANTUM_FACULTY.filter(p=>(p.courses as readonly string[]).includes(courseId)).map(p=>p.id),humanInstructorRequired:course.requiresHumanInstructor||course.requiresHandsOnSupervision||course.regulatedField,handsOnSupervisionRequired:course.requiresHandsOnSupervision,regulatedField:course.regulatedField,digitalTutorOnly:true,enrollmentAuthorized:false,gradingAuthorized:false,credentialIssued:false}
}
