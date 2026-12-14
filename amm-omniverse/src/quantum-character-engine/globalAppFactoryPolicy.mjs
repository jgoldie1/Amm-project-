// TRYAMM-owned release review policy; never signs, uploads or publishes.
export const PACKAGE_IDENTITIES=Object.freeze({tryamm:'online.tryamm.app',streetverse:'online.tryamm.streetverse'})
export const RELEASE_TARGETS=Object.freeze(['android','ios','web','windows','tv','xr'])
const sha256=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const revision=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
export function reviewPackage(input={}){
 const {product,target,packageId,sourceRevision,testedRevision,artifactSha256,artifactIntegrityVerified,deviceAccepted,securityReviewed,providerApproved,ownerApproved,signingVerified,expectedSignerSha256,actualSignerSha256}=input||{}
 const missing=[]
 if(!Object.hasOwn(PACKAGE_IDENTITIES,product)||packageId!==PACKAGE_IDENTITIES[product])missing.push('canonical-identity')
 if(!RELEASE_TARGETS.includes(target))missing.push('supported-target')
 if(!revision(sourceRevision)||sourceRevision!==testedRevision)missing.push('exact-revision')
 if(!sha256(artifactSha256)||artifactIntegrityVerified!==true)missing.push('artifact-integrity')
 for(const [key,value] of Object.entries({deviceAccepted,securityReviewed,providerApproved,ownerApproved}))if(value!==true)missing.push(key)
 if(target!=='web'&&(signingVerified!==true||!sha256(expectedSignerSha256)||expectedSignerSha256!==actualSignerSha256))missing.push('signer-identity')
 return {status:missing.length?'blocked':'independent-release-review-required',missing,signingAuthorized:false,publicationAuthorized:false}
}
