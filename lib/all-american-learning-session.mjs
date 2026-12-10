import {planLearning} from './all-american-free-education.mjs';
import {academyLessons,assessLesson} from './qph-academy.mjs';
// Stateless adult introductory pilot; no identity or credential verification.
export function learningSession({age,level,lessonId,source}={}){
 const policy=planLearning({age,level,subject:'qph'});
 if(age<18)throw new Error('Youth curriculum and consent not verified');
 if(!['trade-school','undergraduate','graduate','doctoral','adult-learning'].includes(level))throw new Error('Level not supported by pilot');
 const lessons=academyLessons();
 if(lessonId===undefined)return {policy,lessons,progressPersisted:false};
 const assessment=assessLesson(lessonId,source);
 return {policy,assessment,progressPersisted:false,credentialApproved:false};
}
