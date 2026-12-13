import {runQPH} from './qph-interpreter.mjs';
export type QuantumIDEFile={name:string;source:string};
export type QuantumIDEProject={schema:'tryamm.qph-workspace.v1';title:string;files:QuantumIDEFile[];entry:string};
const validName=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,39}\.qph$/.test(v);
const maxBytes=65536;
export function validateWorkspace(value:unknown):QuantumIDEProject{
 if(!value||typeof value!=='object')throw Error('Invalid project');
 const p=value as Record<string,unknown>;
 if(p.schema!=='tryamm.qph-workspace.v1'||typeof p.title!=='string'||!p.title.trim()||p.title.length>80||!Array.isArray(p.files)||p.files.length<1||p.files.length>8||!validName(p.entry))throw Error('Invalid project metadata');
 const seen=new Set<string>();
 const files=p.files.map(f=>{
  if(!f||!validName(f.name)||seen.has(f.name.toLowerCase())||typeof f.source!=='string'||f.source.length>8192||f.source.split(/\r?\n/).length>128)throw Error('Invalid or duplicate source file');
  seen.add(f.name.toLowerCase());return {name:f.name as string,source:f.source as string};
 });
 if(!files.some(f=>f.name===p.entry))throw Error('Missing entry file');
 const out:QuantumIDEProject={schema:'tryamm.qph-workspace.v1',title:p.title.trim(),files,entry:p.entry};
 if(new TextEncoder().encode(JSON.stringify(out)).length>maxBytes)throw Error('Workspace exceeds export limit');
 return out;
}
export function importWorkspace(raw:string){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>maxBytes)throw Error('Workspace exceeds import limit');
 return validateWorkspace(JSON.parse(raw));
}
export function exportWorkspace(project:QuantumIDEProject){return JSON.stringify(validateWorkspace(project));}
export function createWorkspace():QuantumIDEProject{
 return {schema:'tryamm.qph-workspace.v1',title:'My first QPH project',entry:'main.qph',files:[{name:'main.qph',source:'𐤀 a 20\n𐤁 b a 22\n𐤂 b'}]};
}
export function updateWorkspaceFile(project:QuantumIDEProject,name:string,source:string){
 const p=validateWorkspace(project);
 if(!p.files.some(f=>f.name===name))throw Error('Unknown source file');
 return validateWorkspace({...p,files:p.files.map(f=>f.name===name?{name,source}:f)});
}
export function addWorkspaceFile(project:QuantumIDEProject,name:string){
 const p=validateWorkspace(project);
 return validateWorkspace({...p,files:[...p.files,{name,source:'# New QPH program'}],entry:name});
}
export function runWorkspaceFile(project:QuantumIDEProject,name:string){
 const p=validateWorkspace(project),file=p.files.find(f=>f.name===name);
 if(!file)throw Error('Unknown source file');
 return {...runQPH(file.source),executionMode:'bounded-local-qph' as const,cloudExecution:false,networkAccess:false,hostFileAccess:false,productionAccessAuthorized:false};
}
