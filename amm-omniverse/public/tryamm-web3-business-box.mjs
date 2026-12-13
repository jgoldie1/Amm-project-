// TRYAMM Web3 service estimates only, no checkout or key custody.
export const packages=Object.freeze([
  {
    "id": "starter",
    "name": "Web3 Starter",
    "setupCents": 19900,
    "monthlyCents": 2900,
    "description": "Consultation, wallet safety education and readiness review."
  },
  {
    "id": "business",
    "name": "Web3 Business",
    "setupCents": 49900,
    "monthlyCents": 4900,
    "description": "Eligible provider-hosted checkout integration, subject to approval and testing."
  },
  {
    "id": "professional",
    "name": "Web3 Professional",
    "setupCents": 125000,
    "monthlyCents": 9900,
    "description": "Website and approved payment integration proposal."
  },
  {
    "id": "digital-twin",
    "name": "Web3 Digital Twin",
    "setupCents": 250000,
    "monthlyCents": 14900,
    "description": "Immersive storefront and digital ownership design proposal."
  },
  {
    "id": "enterprise",
    "name": "Web3 Enterprise",
    "setupCents": null,
    "monthlyCents": 29900,
    "description": "Custom scope; setup starts at $5,000 subject to quotation."
  },
  {
    "id": "white-label",
    "name": "White-label Web3 platform",
    "setupCents": null,
    "monthlyCents": 49900,
    "description": "Custom scope; setup starts at $10,000 subject to quotation."
  }
].map(Object.freeze));
export const services=Object.freeze([
  {
    "id": "wallet-education",
    "name": "Wallet education and configuration",
    "cents": 9900,
    "description": "Customer controls their own keys."
  },
  {
    "id": "gateway",
    "name": "Crypto gateway setup",
    "cents": 29900,
    "description": "Approved provider account and eligibility required."
  },
  {
    "id": "integration",
    "name": "Web3 website integration",
    "cents": 49900,
    "description": "Tested scope and third-party fees excluded."
  },
  {
    "id": "consultation",
    "name": "Blockchain business consultation",
    "cents": 14900,
    "description": "Technical education; not legal or investment advice."
  },
  {
    "id": "nft-store",
    "name": "Digital collectible storefront",
    "cents": 75000,
    "description": "Rights and utility review; no investment promises."
  },
  {
    "id": "authenticity",
    "name": "Product authenticity design",
    "cents": 99900,
    "description": "Evidence design, not a guarantee of authenticity."
  },
  {
    "id": "membership",
    "name": "Web3 membership platform",
    "cents": 125000,
    "description": "Account and entitlement scope subject to review."
  },
  {
    "id": "contract",
    "name": "Smart contract development",
    "cents": null,
    "description": "Starts at $1,500; separate scope and independent security audit."
  },
  {
    "id": "training",
    "name": "Web3 business training",
    "cents": 4900,
    "description": "Supplementary education; no accredited qualification."
  },
  {
    "id": "security",
    "name": "Blockchain security assessment",
    "cents": null,
    "description": "Starts at $499; authorized scope and quotation required."
  }
].map(Object.freeze));
export const requirements=Object.freeze(["Business goals and authorized owner","Customer-owned provider account","Jurisdiction and provider eligibility review","Privacy, rights and refund terms","Test-mode checkout and reconciliation","Independent security review where required","Written delivery scope and approval"]);
export function buildEstimate(packageId,includeSupport,serviceIds){
 if(typeof includeSupport!=="boolean"||!Array.isArray(serviceIds)||new Set(serviceIds).size!==serviceIds.length||serviceIds.length>services.length)throw Error("Invalid estimate selection");
 const p=packages.find(x=>x.id===packageId);
 if(!p)throw Error("Unknown package");
 const chosen=serviceIds.map(id=>{const s=services.find(x=>x.id===id);if(!s)throw Error("Unknown service");return s});
 return {packageId:p.id,serviceIds:[...serviceIds],setupSubtotalCents:(p.setupCents??0)+chosen.reduce((n,s)=>n+(s.cents??0),0),monthlySubtotalCents:includeSupport?p.monthlyCents:0,quoteRequired:[...(p.setupCents===null?[p.id]:[]),...chosen.filter(s=>s.cents===null).map(s=>s.id)],estimateOnly:true,accountCreated:false,paymentEnabled:false,orderCreated:false,contractDeploymentEnabled:false};
}
export function onboarding(evidence={}){
 const missing=requirements.filter((_,i)=>!Object.hasOwn(evidence??{},String(i))||evidence[i]!==true);
 return {missing,checklistComplete:missing.length===0,verified:false,accountCreated:false,serviceActivated:false,paymentEnabled:false};
}
