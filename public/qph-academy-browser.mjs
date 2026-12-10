import {academyLessons,assessLesson} from './qph-academy-runtime.mjs';
const lessons=academyLessons(),get=id=>document.getElementById(id);
const current=()=>lessons[Number(get('lesson').value)];
function show(){get('prompt').textContent=current().prompt;get('source').value=current().example;get('feedback').textContent='Ready.';}
get('lesson').addEventListener('change',show);get('example').addEventListener('click',show);
get('run').addEventListener('click',()=>{const result=assessLesson(current().id,get('source').value);get('feedback').textContent='NOVA: '+result.feedback;});show();
