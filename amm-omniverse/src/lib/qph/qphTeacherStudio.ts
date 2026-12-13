import {HEBREW_KEYS} from './quantumKeyboard.ts';
import {runQPH} from './qph-interpreter.mjs';
export type TeacherLesson={schema:'tryamm.qph-teacher-lesson.v1';title:string;letterIndex:number;first:number;second:number};
export function validateTeacherLesson(value:unknown):TeacherLesson{
 if(!value||typeof value!=='object')throw Error('Invalid lesson');
 const v=value as Record<string,unknown>;
 const integer=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max;
 if(v.schema!=='tryamm.qph-teacher-lesson.v1'||typeof v.title!=='string'||!v.title.trim()||v.title.length>80||!integer(v.letterIndex,0,21)||!integer(v.first,-999,999)||!integer(v.second,-999,999))throw Error('Invalid lesson fields');
 return {schema:'tryamm.qph-teacher-lesson.v1',title:v.title.trim(),letterIndex:v.letterIndex,first:v.first,second:v.second};
}
export function describeTeacherLesson(value:unknown){
 const lesson=validateTeacherLesson(value),letter=HEBREW_KEYS[lesson.letterIndex];
 return {lesson,letter,options:[letter.modern,HEBREW_KEYS[(lesson.letterIndex+5)%22].modern,HEBREW_KEYS[(lesson.letterIndex+11)%22].modern].sort(),prompt:'Store '+lesson.first+' in a variable using Aleph. Use Beth to add '+lesson.second+' to that variable, then use Gimel to print the total.'};
}
export function exportTeacherLesson(value:unknown){return JSON.stringify(validateTeacherLesson(value))}
export function importTeacherLesson(raw:string){if(typeof raw!=='string'||raw.length>4096)throw Error('Lesson limit exceeded');return validateTeacherLesson(JSON.parse(raw))}
export function assessTeacherLesson(value:unknown,letterAnswer:string,source:string){
 const {lesson,letter}=describeTeacherLesson(value);
 let codePassed=false;
 try{
  if(typeof source!=='string'||source.length>8192)throw Error('Invalid source');
  const lines=source.split(/\r?\n/).map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')).map(l=>l.split(/\s+/u));
  if(lines.length===3){
   const [a,b,c]=lines;
   const validName=(s:string)=>/^[A-Za-z_][A-Za-z0-9_]{0,31}$/.test(s);
   const correct=a.length===3&&a[0]==='𐤀'&&validName(a[1])&&a[2]===String(lesson.first)&&b.length===4&&b[0]==='𐤁'&&validName(b[1])&&b[2]===a[1]&&b[3]===String(lesson.second)&&c.length===2&&c[0]==='𐤂'&&c[1]===b[1];
   if(correct){const r=runQPH(source);codePassed=r.output.length===1&&r.output[0]===lesson.first+lesson.second;}
  }
 }catch{}
 const letterPassed=letterAnswer===letter.modern;
 return {letterPassed,codePassed,completed:letterPassed&&codePassed,coreXpAwarded:0,credentialIssued:false,teacherVerified:false,published:false};
}
