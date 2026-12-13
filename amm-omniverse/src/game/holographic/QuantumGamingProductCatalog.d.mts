export type GamingProduct={id:string;name:string;category:string;route:string;description:string;status:'concept';availableForSale:false;priceCents:null;verifiedSupplier:false}
export const QUANTUM_GAMING_PRODUCTS:readonly GamingProduct[]
export const GAMING_RELEASE_GATES:readonly string[]
export function gamingProductReadiness(id:string,evidence?:string[]):{id:string;missing:string[];reviewReady:boolean;canCharge:false;canOrder:false;serverApprovalRequired:true}
