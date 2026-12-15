'use strict';

const AD_PRODUCTS = Object.freeze({
  holo_banner: { id:'holo_banner', name:'Holo Banner', priceCents:25000, placement:'feed / marketplace / creator surface' },
  holo_popup: { id:'holo_popup', name:'Holo Spatial Pop-Up', priceCents:50000, placement:'interactive world / LIVE surface' },
  holo_interactive: { id:'holo_interactive', name:'Interactive Holo Experience', priceCents:100000, placement:'clickable / playable branded experience' },
  world_takeover: { id:'world_takeover', name:'World Takeover', priceCents:250000, placement:'featured world sponsorship window' },
  sponsored_mission: { id:'sponsored_mission', name:'Sponsored Mission', priceCents:500000, placement:'server-verified branded mission' },
  tournament_sponsor: { id:'tournament_sponsor', name:'Skill Tournament Sponsor', priceCents:1000000, placement:'eligible skill tournament sponsorship' }
});

const {allocate}=require('./enterprise-treasury-guardian.cjs');
function policy(){
  const read=(name,fallback)=>{const raw=process.env[name];if(raw===undefined)return fallback;if(!/^\d{1,5}$/.test(raw))throw Error('Invalid Holo Ads allocation');return Number(raw)};
  const p={rewardReserveBps:read('HOLO_AD_REWARD_RESERVE_BPS',2500),operationsBps:read('HOLO_AD_OPERATIONS_BPS',5000),growthBps:read('HOLO_AD_GROWTH_BPS',1500),contingencyBps:read('HOLO_AD_CONTINGENCY_BPS',1000)};
  allocate(0,p);return p;
}
function splitNetRevenue(netCents){return allocate(netCents,policy())}
function quote(productId, providerFeesCents = 0, taxesCents = 0) {
  const key=String(productId || '');
  const product = Object.hasOwn(AD_PRODUCTS,key)?AD_PRODUCTS[key]:null;
  if (!product) return null;
  const grossCents = product.priceCents;
  if(![providerFeesCents,taxesCents].every(v=>Number.isSafeInteger(v)&&v>=0))throw Error('Invalid quoted deductions');
  const externalCostsCents = providerFeesCents+taxesCents;
  if(externalCostsCents>grossCents)throw Error('Quoted deductions exceed gross');
  const netCents = Math.max(0, grossCents - externalCostsCents);
  return { product, grossCents, externalCostsCents, ...splitNetRevenue(netCents) };
}

module.exports = function registerHoloAdFundingRoutes({ app, auth }) {
  app.get('/api/holo-ads/catalog', (_req, res) => {try{return res.json({
    products:Object.values(AD_PRODUCTS),
    allocation:policy(),
    rule:'Reward reserve is allocated from verified net advertising revenue after provider fees/taxes. User Holo Credit balances are not treated as payout cash.',
    tournamentRule:'Cash skill-tournament prizes require separately funded eligible programs; chance-based games such as poker are excluded.'
  })}catch{return res.status(503).json({error:'Holo Ads allocation unavailable'})}});

  app.post('/api/holo-ads/quote', auth, (req, res) => {
    let result;try{result=quote(req.body?.productId)}catch{return res.status(503).json({error:'Holo Ads allocation unavailable'})}
    if (!result) return res.status(404).json({ error:'Holo advertising product not found' });
    res.json({ ok:true, ...result, checkoutStatus:'quote-only', notice:'Final reserve allocation uses verified settlement net after payment-provider fees, taxes, refunds and disputes.' });
  });
};

module.exports.AD_PRODUCTS = AD_PRODUCTS;
module.exports.splitNetRevenue = splitNetRevenue;
module.exports.quote = quote;
