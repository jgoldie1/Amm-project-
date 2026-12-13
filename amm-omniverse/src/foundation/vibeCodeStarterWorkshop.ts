// Structured local website generation. No arbitrary script execution, remote requests or production access.
export const VIBE_MEMBERSHIPS=[
 {id:'recruit',title:'Recruit',monthlyCents:0},
 {id:'builder',title:'Builder',monthlyCents:1900},
 {id:'professional',title:'Professional',monthlyCents:4900},
 {id:'studio',title:'Studio',monthlyCents:9900},
 {id:'enterprise',title:'Enterprise',monthlyCents:29900}
] as const;
const themes={
 ocean:{background:'#eef6ff',foreground:'#142b48',accent:'#174e82'},
 garden:{background:'#eff8ef',foreground:'#173b28',accent:'#225f36'},
 slate:{background:'#f5f5f5',foreground:'#252525',accent:'#414141'}
} as const;
export type WorkshopTheme=keyof typeof themes;
export type WorkshopProject={title:string;headline:string;description:string;services:string[];theme:WorkshopTheme};
const bounded=(v:unknown,max:number):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const escape=(v:string)=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]??c));
export function buildWorkshopWebsite(input:WorkshopProject){
 if(!input||!bounded(input.title,80)||!bounded(input.headline,120)||!bounded(input.description,600)||!Array.isArray(input.services)||input.services.length<1||input.services.length>6||input.services.some(s=>!bounded(s,120))||!Object.prototype.hasOwnProperty.call(themes,input.theme))throw Error('Invalid workshop project');
 const t=themes[input.theme];
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+escape(input.title)+'</title><style>body{margin:0;font:1rem/1.65 system-ui,sans-serif;background:'+t.background+';color:'+t.foreground+'}main{max-width:52rem;margin:auto;padding:1.5rem}header{padding:2rem 0}h1{font-size:clamp(1.8rem,5vw,3rem);line-height:1.2;overflow-wrap:anywhere}section{border-top:2px solid '+t.accent+';padding:1rem 0}p,li{overflow-wrap:anywhere}footer{font-size:.9rem}</style></head><body><main><header><p>'+escape(input.title)+'</p><h1>'+escape(input.headline)+'</h1><p>'+escape(input.description)+'</p></header><section aria-labelledby="services"><h2 id="services">Services</h2><ul>'+input.services.map(s=>'<li>'+escape(s)+'</li>').join('')+'</ul></section><footer>Training demonstration — not a commissioned or published website.</footer></main></body></html>';
 return {html,mediaType:'text/html',filename:'vibe-code-starter.html',projectType:'static-training-site',externalExecutionAuthorized:false,published:false,accessibilityCertified:false};
}
export const CONTRIBUTOR_REVIEW_CONTROLS=['identity-and-age-review','contributor-agreement','ip-and-license-review','customer-data-boundary','isolated-workspace-review','compute-budget-review','independent-security-review','mentor-approval','payment-and-tax-review'] as const;
export function reviewContributorReadiness(reported:string[]){
 if(!Array.isArray(reported)||reported.length>CONTRIBUTOR_REVIEW_CONTROLS.length||new Set(reported).size!==reported.length||reported.some(x=>!(CONTRIBUTOR_REVIEW_CONTROLS as readonly string[]).includes(x)))throw Error('Invalid contributor readiness input');
 const missing=CONTRIBUTOR_REVIEW_CONTROLS.filter(c=>!reported.includes(c));
 return {reportedComplete:reported.length,required:CONTRIBUTOR_REVIEW_CONTROLS.length,missing,disposition:missing.length?'REVIEW_INCOMPLETE':'INDEPENDENT_REVIEW_REQUIRED',identityVerified:false,productionAccessAuthorized:false,paidWorkAuthorized:false,billingEnabled:false,payoutAuthorized:false};
}
