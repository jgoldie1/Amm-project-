export function requestFor(question:string, previous?:{question:string,answer:string}){
 const q=question.trim()
 if(!q || q.length>600) throw Error('Enter a question of up to 600 characters.')
 return {question:'You are Benny, the TRYAMM guide. Give a brief accessible answer. Never claim to take actions.\n'+q,
 providerPreference:'openai',role:'hologpt',history:previous?[{role:'user',content:previous.question},{role:'assistant',content:previous.answer}]:[]}
}
export function readAnswer(data:unknown){
 const d=data as {answer?:unknown,degraded?:unknown}
 if(d?.degraded || typeof d?.answer!=='string'||!d.answer.trim()||d.answer.length>6000) throw Error('Answer unavailable')
 return d.answer.trim()
}

export function directAnswer(data:unknown){
 const d=data as Record<string,unknown>
 if(d?.ok!==true||d.provider!=='openai'||d.authenticated!==true||d.degraded!==false)
   throw Error('Direct response unavailable')
 return readAnswer(data)
}
