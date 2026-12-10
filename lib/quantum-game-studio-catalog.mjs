const tiers=Object.freeze([['creator',4900,1],['pro',14900,3],['holographic',29900,5],['enterprise',99900,20],['white-label',249900,50]].map(([id,monthlyCents,projectLimit])=>Object.freeze({id,monthlyCents,projectLimit,currency:'USD',interval:'month'})));
export function gameStudioCatalog(){return tiers.map(t=>({...t,purchaseEnabled:false}));}
export function quoteGameStudio(id){const tier=tiers.find(t=>t.id===id);if(!tier)throw new Error('Unknown studio tier');return {...tier,checkoutApproved:false,entitlementGranted:false,taxIncluded:false};}
