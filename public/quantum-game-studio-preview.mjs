import {planGame} from './quantum-universal-game-director.mjs';
const form=document.getElementById('game-plan');
form.addEventListener('submit',event=>{
 event.preventDefault();
 const output=document.getElementById('plan-output');
 try{
 const plan=planGame({gameId:document.getElementById('game-id').value,genre:document.getElementById('genre').value,targets:[{id:'world',kind:'district'}]});
 output.textContent=JSON.stringify({...plan,previewOnly:true},null,2);
 }catch{output.textContent='Invalid project or game category.';}
});
