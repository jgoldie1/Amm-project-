import {lessons,scoreLesson,courseProgress,secretaryDraft} from './holohuman-academy-core.mjs';
const el=id=>document.getElementById(id);
let index=0,passed=new Set();
function render(){const l=lessons[index];const p=courseProgress([...passed]);el('progress').textContent=p.count+' of '+p.total+' lessons passed'+(p.complete?' — practice course complete (not accredited)':'');el('lesson').textContent=l.title;el('scenario').textContent=l.scenario;el('feedback').textContent='';el('choices').replaceChildren();l.choices.forEach((choice,i)=>{const b=document.createElement('button');b.textContent=choice;b.onclick=()=>{const r=scoreLesson(l.id,i);if(r.correct)passed.add(l.id);el('feedback').textContent=(r.correct?'Correct. ':'Try again. ')+r.feedback;const p=courseProgress([...passed]);el('progress').textContent=p.count+' of '+p.total+' lessons passed'+(p.complete?' — practice course complete (not accredited)':'');};el('choices').append(b)})}
el('next').onclick=()=>{index=(index+1)%lessons.length;render()};
el('restart').onclick=()=>{index=0;passed.clear();render()};
el('draft').onclick=()=>{try{el('reply').textContent=secretaryDraft({name:el('name').value,kind:el('kind').value,request:el('request').value}).draft}catch{el('reply').textContent='Enter a practice request first.'}};
el('export').onclick=()=>{const blob=new Blob([JSON.stringify({course:'Virtual Secretary Foundations',practiceOnly:true,passed:[...passed],...courseProgress([...passed])},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='holohuman-academy-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
render();
