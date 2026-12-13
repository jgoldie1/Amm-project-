import {runQPH} from './qph-interpreter.mjs';
const lessons=Object.freeze([
 Object.freeze({id:'qph-101',title:'Aleph: variables',prompt:'Assign 7 to a variable and print it.',example:'𐤀 a 7\n𐤂 a',expected:7}),
 Object.freeze({id:'qph-102',title:'Beth: addition',prompt:'Add 20 and 22 and print the result.',example:'𐤀 a 20\n𐤁 b a 22\n𐤂 b',expected:42}),
 Object.freeze({id:'qph-103',title:'Gimel: output',prompt:'Print 100.',example:'𐤂 100',expected:100})
]);
export function academyLessons(){return lessons.map(({expected,...lesson})=>({...lesson}));}
export function assessLesson(id,source){
 const lesson=lessons.find(l=>l.id===id);if(!lesson)throw new Error('Unknown lesson');
 try{const {output}=runQPH(source);const passed=output.length===1&&output[0]===lesson.expected;return {id,passed,feedback:passed?'Correct output. Explain your approach to your instructor.':'Review the example and try again.',instructor:'NOVA',credentialApproved:false};}
 catch{return {id,passed:false,feedback:'Check instruction syntax and variable names.',instructor:'NOVA',credentialApproved:false};}
}
