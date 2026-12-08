// Checks provider identity/shape and requested coordinates. Does not establish
// independent textual authenticity, rights, or completeness of a Bible edition.
export type ConnectedVerse={book_name:string;chapter:number;verse:number;text:string}
export type ConnectedChapter={reference:string;translation_id:'kjv';translation_name:string;verses:ConnectedVerse[];text?:string}
export function validateConnectedKJV(payload:unknown,book:string,chapter:number):ConnectedChapter{
 if(!Number.isSafeInteger(chapter)||chapter<1||chapter>150||!payload||typeof payload!=='object')throw Error('Invalid Scripture coordinates')
 const p=payload as Record<string,unknown>
 if(p.translation_id!=='kjv'||!Array.isArray(p.verses)||p.verses.length===0||p.verses.length>176)throw Error('Unexpected Scripture edition or missing verses')
 const canonical=(s:string)=>s.toLowerCase().trim().replace(/\s+/g,' ')
 const expected=canonical(book)
 const verses=p.verses.map((v,i)=>{
  if(!v||typeof v!=='object'||typeof v.book_name!=='string'||canonical(v.book_name)!==expected||v.chapter!==chapter||v.verse!==i+1||typeof v.text!=='string'||!v.text.trim()||v.text.length>10000)throw Error('Scripture response does not match the requested chapter')
  return {book_name:v.book_name,chapter:v.chapter,verse:v.verse,text:v.text} as ConnectedVerse
 })
 return {reference:book+' '+chapter,translation_id:'kjv',translation_name:'King James Version',verses}
}
