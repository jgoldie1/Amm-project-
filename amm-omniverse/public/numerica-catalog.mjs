/* NuMerica estimate engine. Public planning data, not server price authority. */
export const catalog = Object.freeze([
  {
    "id": "website-preview",
    "name": "Website Preview",
    "category": "Business",
    "cents": 49900,
    "period": "once",
    "description": "Website package proposal; scope and delivery require approval.",
    "status": "proposed"
  },
  {
    "id": "website-experience",
    "name": "Website Experience",
    "category": "Business",
    "cents": 125000,
    "period": "once",
    "description": "Expanded business website package.",
    "status": "proposed"
  },
  {
    "id": "website-twin",
    "name": "Digital Twin",
    "category": "Business",
    "cents": 250000,
    "period": "once",
    "description": "Digital twin project proposal; scope subject to review.",
    "status": "proposed"
  },
  {
    "id": "business-pass",
    "name": "Business Pass",
    "category": "Business",
    "cents": 14900,
    "period": "month",
    "description": "Business services membership proposal.",
    "status": "proposed"
  },
  {
    "id": "appcare-basic",
    "name": "AppCare Basic",
    "category": "Protection",
    "cents": 4900,
    "period": "month",
    "description": "Technology support and protection proposal.",
    "status": "proposed"
  },
  {
    "id": "appcare-pro",
    "name": "AppCare Pro",
    "category": "Protection",
    "cents": 9900,
    "period": "month",
    "description": "Expanded technology support proposal.",
    "status": "proposed"
  },
  {
    "id": "studio-creator",
    "name": "HoloStudios Creator",
    "category": "Creative",
    "cents": 4900,
    "period": "month",
    "description": "Creator tools membership proposal.",
    "status": "proposed"
  },
  {
    "id": "studio-pro",
    "name": "HoloStudios Professional",
    "category": "Creative",
    "cents": 9900,
    "period": "month",
    "description": "Professional creator membership proposal.",
    "status": "proposed"
  },
  {
    "id": "commercial",
    "name": "Business commercial",
    "category": "Creative",
    "cents": 14900,
    "period": "once",
    "description": "30-second promotional video proposal.",
    "status": "proposed"
  },
  {
    "id": "reel",
    "name": "Promotional reel",
    "category": "Creative",
    "cents": 4900,
    "period": "once",
    "description": "Basic promotional reel proposal.",
    "status": "proposed"
  },
  {
    "id": "academy",
    "name": "University student membership",
    "category": "Education",
    "cents": 1900,
    "period": "month",
    "description": "Supplementary educational membership; not accredited.",
    "status": "proposed"
  },
  {
    "id": "trade",
    "name": "Trade school learning",
    "category": "Education",
    "cents": 4900,
    "period": "month",
    "description": "Supplementary trade learning; not a vocational license.",
    "status": "proposed"
  },
  {
    "id": "network-assessment",
    "name": "Quantum Boost assessment",
    "category": "Connectivity",
    "cents": 9900,
    "period": "once",
    "description": "Remote network assessment proposal; no performance guarantee.",
    "status": "proposed"
  },
  {
    "id": "mobile",
    "name": "HoloFon mobile & eSIM",
    "category": "Connectivity",
    "cents": null,
    "period": "quote",
    "description": "Requires authorized carrier agreements and eligibility.",
    "status": "proposed"
  },
  {
    "id": "internet",
    "name": "Quantum Internet",
    "category": "Connectivity",
    "cents": null,
    "period": "quote",
    "description": "Requires coverage and authorized provider agreement.",
    "status": "proposed"
  },
  {
    "id": "devices",
    "name": "Computers, phones & accessories",
    "category": "Hardware",
    "cents": null,
    "period": "quote",
    "description": "Requires supplier stock, approved terms and warranty.",
    "status": "proposed"
  },
  {
    "id": "cloud",
    "name": "Quantum Cloud / GPU",
    "category": "Infrastructure",
    "cents": null,
    "period": "quote",
    "description": "Requires capacity, cost and service agreement.",
    "status": "proposed"
  },
  {
    "id": "xr",
    "name": "HoloDevices AR/VR",
    "category": "Hardware",
    "cents": null,
    "period": "quote",
    "description": "Requires supplier availability and device compatibility.",
    "status": "proposed"
  },
  {
    "id": "payments",
    "name": "Merchant payment integration",
    "category": "Business",
    "cents": null,
    "period": "quote",
    "description": "Requires provider onboarding and compliance; no banking service.",
    "status": "proposed"
  },
  {
    "id": "energy",
    "name": "Quantum Energy & networking",
    "category": "Infrastructure",
    "cents": null,
    "period": "quote",
    "description": "Requires engineering scope and qualified partners.",
    "status": "proposed"
  }
].map(Object.freeze));
export function validateCatalog(items){
 if(!Array.isArray(items)||!items.length)throw Error("Empty catalog");
 const ids=new Set();
 for(const p of items){
 if(!/^[a-z0-9-]+$/.test(p.id)||ids.has(p.id)||typeof p.name!=="string"||!p.name.trim()||p.status!=="proposed")throw Error("Invalid product");
 ids.add(p.id);
 if(p.period==="quote"){if(p.cents!==null)throw Error("Unverified quote price");}
 else if(!["once","month"].includes(p.period)||!Number.isSafeInteger(p.cents)||p.cents<=0||p.cents>100000000)throw Error("Invalid price");
 }
 return true;
}
export function estimate(items,selection){
 validateCatalog(items);
 if(!Array.isArray(selection)||selection.length>items.length||new Set(selection).size!==selection.length)throw Error("Invalid selection");
 const selected=selection.map(id=>{const p=items.find(x=>x.id===id);if(!p)throw Error("Unknown product");return p});
 return {onceCents:selected.filter(p=>p.period==="once").reduce((n,p)=>n+p.cents,0),monthlyCents:selected.filter(p=>p.period==="month").reduce((n,p)=>n+p.cents,0),quoteRequired:selected.filter(p=>p.period==="quote").map(p=>p.id),items:selected.map(p=>({id:p.id,name:p.name,cents:p.cents,period:p.period})),status:"draft-estimate",paymentEnabled:false,orderCreated:false};
}
