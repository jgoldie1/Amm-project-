'use strict';
// Experimental evidence commitments, not consensus or payment authorization.
const {createHash,timingSafeEqual}=require('node:crypto');
const MAX_LEAVES=65536;
const digest=(tag,...parts)=>createHash('sha256').update(tag).update(Buffer.concat(parts)).digest();
function leaf(value){if(!Buffer.isBuffer(value)||value.length!==32)throw new Error('Expected 32-byte evidence digest');return digest(Buffer.from([0]),value)}
function parent(a,b){return digest(Buffer.from([1]),a,b)}
function commitment(root,count){const n=Buffer.alloc(4);n.writeUInt32BE(count);return digest(Buffer.from([2]),n,root)}
function levels(values){
 if(!Array.isArray(values)||values.length<1||values.length>MAX_LEAVES)throw new Error('Invalid evidence count');
 const rows=[values.map(leaf)];
 while(rows.at(-1).length>1){const prev=rows.at(-1),next=[];for(let i=0;i<prev.length;i+=2)next.push(i+1<prev.length?parent(prev[i],prev[i+1]):prev[i]);rows.push(next)}
 return rows;
}
function buildEvidenceProof(values,index){
 const rows=levels(values);
 if(!Number.isSafeInteger(index)||index<0||index>=values.length)throw new Error('Invalid proof index');
 let pos=index;const siblings=[];
 for(const row of rows.slice(0,-1)){const other=pos^1;siblings.push(other<row.length?row[other].toString('hex'):null);pos=Math.floor(pos/2)}
 return {count:values.length,index,siblings,root:commitment(rows.at(-1)[0],values.length).toString('hex')};
}
function verifyEvidenceProof(value,proof,expectedRoot){
 try{
  if(!/^[a-f0-9]{64}$/.test(expectedRoot)||proof.root!==expectedRoot||!Number.isSafeInteger(proof.count)||proof.count<1||proof.count>MAX_LEAVES||!Number.isSafeInteger(proof.index)||proof.index<0||proof.index>=proof.count||!Array.isArray(proof.siblings))return false;
  let node=leaf(value),pos=proof.index,width=proof.count,step=0;
  while(width>1){const sibling=proof.siblings[step++];if((pos^1)>=width){if(sibling!==null)return false;}else{if(typeof sibling!=='string'||!(/^[a-f0-9]{64}$/.test(sibling)))return false;const b=Buffer.from(sibling,'hex');node=pos%2?parent(b,node):parent(node,b)}pos=Math.floor(pos/2);width=Math.ceil(width/2)}
  return step===proof.siblings.length&&timingSafeEqual(commitment(node,proof.count),Buffer.from(expectedRoot,'hex'));
 }catch{return false}
}
module.exports={buildEvidenceProof,verifyEvidenceProof};
