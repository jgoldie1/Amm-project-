export type ProductPreview={id:string;name:string;priceCents:number|null;interval:'once'|'month'|null;scope:string;priceProposed:true;purchaseEnabled:false;liveTradingEnabled:false}
export function listProductPreviews():ProductPreview[]
export function reviewProductReadiness(id:string,evidence:Record<string,unknown>,revision:string):{id:string;revision:string;missing:string[];readyForOwnerReview:boolean;purchaseEnabled:false;liveTradingEnabled:false}
