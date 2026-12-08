// Public preview manifest compiler. No full manuscripts, text-provider credentials,
 // paid entitlement, publishing authority, or private author data are stored here.
export const IMMERSIVE_BOOK_FORMATS=['print','ebook','audio','holobook','metaverse-book','chrono-book','vr','ar','mixed-reality'] as const
export const IMMERSIVE_BOOK_GATES=['author-rights-review','source-text-verification','adaptation-rights','chapter-scene-artifacts','narration-rights','captions-and-transcripts','accessible-reading','interaction-playtest','device-performance','editorial-review','store-policy','verified-checkout'] as const
export type BookKind='original-fiction'|'nonfiction'|'scripture-study'
export type BookSceneInput={title:string;chapter:string;kind:BookKind;sceneBrief:string;sourceReference?:string}
export function compileBookScene(input:BookSceneInput){
 const title=input.title.trim(),chapter=input.chapter.trim(),brief=input.sceneBrief.trim(),ref=(input.sourceReference||'').trim()
 if(!title||title.length>180||!chapter||chapter.length>80||!brief||brief.length>1000)throw Error('Enter a title, chapter and scene brief within the preview limits.')
 if(!['original-fiction','nonfiction','scripture-study'].includes(input.kind))throw Error('Invalid book category')
 if(input.kind!=='original-fiction'&&!ref)throw Error('A source reference is required for non-fiction and Scripture study.')
 if(ref.length>250)throw Error('Source reference is too long.')
 const mode=input.kind==='original-fiction'?'ADVENTURE':'RECONSTRUCTION'
 return {
  schema:'tryamm.immersive-book.scene-preview.v1',title,chapter,kind:input.kind,sourceReference:ref,
  truthLabel:input.kind==='original-fiction'?'ORIGINAL FICTION — GENERATED SCENE':input.kind==='scripture-study'?'SCRIPTURE STUDY — RECONSTRUCTION, NOT SCRIPTURE TEXT':'NONFICTION — RECONSTRUCTION, SOURCE REVIEW REQUIRED',
  formats:IMMERSIVE_BOOK_FORMATS,releaseGates:IMMERSIVE_BOOK_GATES,
  rightsVerified:false,sourceVerified:false,previewOnly:true,canCharge:false,publishAuthority:false,
  request:{title:title+' — '+chapter,era:'author-selected scene',mode,evidenceLevel:'source-and-rights-review-required',description:brief,objective:brief+(ref?' | Unverified source reference: '+ref:''),source:'kingdoms-press-book-preview',featuredBook:title,autoPreview:true}
 } as const
}
export function assessBookRelease(passed:readonly string[]){
 const missing=IMMERSIVE_BOOK_GATES.filter(g=>!passed.includes(g))
 return {missing,evidenceCoverageComplete:missing.length===0,sourceVerified:false,rightsVerified:false,publishAuthority:false,canCharge:false}
}
