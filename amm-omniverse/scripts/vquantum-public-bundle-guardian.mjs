// Scans build artifacts without printing credential values. Not a complete secret scanner.
import {readdir,readFile,stat} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
export function inspectPublicText(text){
 const findings=new Set()
 if(/\bsb_secret_[A-Za-z0-9_-]{12,}\b/.test(text))findings.add('supabase-secret-key')
 if(/-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/.test(text))findings.add('private-key')
 for(const match of text.matchAll(/\b(eyJ[A-Za-z0-9_-]+)\.(eyJ[A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{10,})\b/g)){
  try{const claims=JSON.parse(Buffer.from(match[2],'base64url').toString('utf8'));if(claims?.role==='service_role')findings.add('supabase-service-role-jwt')}catch{}
 }
 if(/\b(?:sk_live|rk_live)_[A-Za-z0-9]{12,}\b/.test(text))findings.add('stripe-live-secret')
 return [...findings].sort()
}
export async function scanPublicBuild(root){
 const files=[],findings=[];let bytes=0
 async function walk(dir){
  for(const e of await readdir(dir,{withFileTypes:true})){
   const full=path.join(dir,e.name)
   if(e.isSymbolicLink())throw Error('Unexpected symlink in public build')
   if(e.isDirectory()){await walk(full);continue}
   if(!e.isFile())continue
   if(!/\.(?:html|js|mjs|cjs|json|map|css|txt|svg|webmanifest)$/i.test(e.name))continue
   const size=(await stat(full)).size;bytes+=size
   if(size>32*1024*1024||bytes>512*1024*1024||files.length>=20000)throw Error('Public scan budget exceeded; review needed')
   files.push(full)
   const kinds=inspectPublicText(await readFile(full,'utf8'))
   if(kinds.length)findings.push({file:path.relative(root,full),kinds})
  }
 }
 await walk(root)
 if(!files.length)throw Error('No public text artifacts found')
 return {filesScanned:files.length,bytesScanned:bytes,findings,passed:findings.length===0}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const report=await scanPublicBuild(process.argv[2]||'dist');console.log(JSON.stringify(report));if(!report.passed)process.exitCode=1}catch(e){console.error('Public artifact scan incomplete:',e.message);process.exitCode=1}
}
