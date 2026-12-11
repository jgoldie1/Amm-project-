// TRYAMM world candidate admission policy. No publishing authority.
export const WORLD_PROOF_GATES=Object.freeze(['asset-rights','geometry','collision','navigation','missions','character-animation','device-performance','accessibility','privacy-security','super-vquantum','visual-evidence','human-review'])
const digest=/^[a-f0-9]{64}$/
export function reviewWorldCandidate(candidate,evidence){
 if(!candidate||typeof candidate.id!=='string'||!/^[a-z0-9][a-z0-9-]{0,63}$/.test(candidate.id)||!digest.test(candidate.sha256)||!Number.isSafeInteger(candidate.meshCount)||candidate.meshCount<1||!Number.isSafeInteger(candidate.bytes)||candidate.bytes<1)throw Error('Invalid world candidate')
 const missing=WORLD_PROOF_GATES.filter(g=>!Array.isArray(evidence)||!evidence.some(e=>e&&e.gate===g&&e.status==='pass'&&e.sha256===candidate.sha256&&typeof e.artifact==='string'&&e.artifact.trim().length>0))
 return {id:candidate.id,sha256:candidate.sha256,missing,reviewStatus:missing.length?'blocked':'eligible-for-manual-review',publishAuthority:false,productionCertified:false}
}
