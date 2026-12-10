const form=document.getElementById('game-plan');
form.addEventListener('submit',event=>{
 event.preventDefault();
 const id=document.getElementById('game-id').value;
 const genre=document.getElementById('genre').value;
 if(!/^[A-Za-z0-9_-]{1,80}$/.test(id))return;
 document.getElementById('plan-output').textContent=JSON.stringify({project:id,genre,stages:['PLAN','MANUFACTURE','CHECKPOINT','VALIDATE','REPAIR_IF_NEEDED','HUMAN_REVIEW'],previewOnly:true,executionApproved:false,publishApproved:false},null,2);
});
