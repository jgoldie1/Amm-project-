import {runQPH} from './qph-interpreter.mjs';
const NAME='[A-Za-z_][A-Za-z0-9_]{0,31}';
const OPERAND='(?:-?\\d{1,15}|'+NAME+')';
const setPattern=new RegExp('^set ('+NAME+') to ('+OPERAND+')$','i');
const addPattern=new RegExp('^add ('+OPERAND+') and ('+OPERAND+') into ('+NAME+')$','i');
const printPattern=new RegExp('^show ('+OPERAND+')$','i');
export function compileQphIntent(source:string){
 if(typeof source!=='string'||source.length>4096)throw Error('Instruction limit exceeded');
 const lines=source.split(/\r?\n/);if(lines.length>32)throw Error('Use up to 32 instructions');
 const steps:{line:number;instruction:string;paleo:string;english:string}[]=[];
 for(let i=0;i<lines.length;i++){
  const instruction=lines[i].trim();if(!instruction)continue;
  const normalized=instruction.replace(/[ \t]+/g,' ');
  let m=normalized.match(setPattern);
  if(m){steps.push({line:i+1,instruction,paleo:'𐤀 '+m[1]+' '+m[2],english:'LET '+m[1]+' '+m[2]});continue}
  m=normalized.match(addPattern);
  if(m){steps.push({line:i+1,instruction,paleo:'𐤁 '+m[3]+' '+m[1]+' '+m[2],english:'ADD '+m[3]+' '+m[1]+' '+m[2]});continue}
  m=normalized.match(printPattern);
  if(m){steps.push({line:i+1,instruction,paleo:'𐤂 '+m[1],english:'PRINT '+m[1]});continue}
  throw Error('Unsupported instruction on line '+(i+1));
 }
 if(!steps.length)throw Error('Enter at least one instruction');
 const paleo=steps.map(s=>s.paleo).join('\n'),english=steps.map(s=>s.english).join('\n');
 const trace=steps.map((s,i)=>{
  // Execute each bounded prefix with the original interpreter, not a second semantics implementation.
  try{const result=runQPH(steps.slice(0,i+1).map(x=>x.paleo).join('\n'));return {...s,variables:Object.entries(result.variables),output:result.output}}
  catch{throw Error('Cannot execute instruction on line '+s.line+'. Check variable names and number limits.')}
 });
 const result=runQPH(paleo);
 return {schema:'tryamm.qph-intent.v1' as const,paleo,english,steps:trace,output:result.output,localOnly:true,aiGenerated:false,externalExecutionAuthorized:false,published:false};
}
