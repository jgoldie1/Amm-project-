// Review-only policy. Catalog, rights and creator identity must come from trusted server records.
export const ASSET_CATEGORIES=Object.freeze(['clothing','animation','environment','voice','character-license']);
export function reviewDigitalAssetSale({asset,quantity=1}={}){
 const valid=asset&&ASSET_CATEGORIES.includes(asset.category)&&typeof asset.id==='string'&&asset.id.length>0&&typeof asset.creatorId==='string'&&asset.creatorId.length>0&&asset.currency==='USD'&&Number.isSafeInteger(asset.priceCents)&&asset.priceCents>0&&asset.priceCents<=100000000&&Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=100&&asset.rightsVerified===true&&asset.deliveryVerified===true&&asset.licenseVerified===true&&(!['voice','character-license'].includes(asset.category)||asset.subjectConsentVerified===true);
 if(!valid)return Object.freeze({eligibleForReview:false,paymentAuthorized:false,payoutAuthorized:false});
 const grossCents=asset.priceCents*quantity;
 const creatorCents=Math.floor(grossCents*70/100);
 return Object.freeze({eligibleForReview:true,grossCents,creatorCents,platformCents:grossCents-creatorCents,currency:'USD',reviewOnly:true,paymentAuthorized:false,payoutAuthorized:false});
}
