// Advisory scenario only. No inventory reservation, orders, payments or supplier awards.
const integer=(v,min,max,name)=>{if(!Number.isSafeInteger(v)||v<min||v>max)throw Error('Invalid '+name);return v}
export function marginScenario(input){
 const units=integer(input.units,1,100000,'units')
 const sellable=integer(input.sellableUnits,1,units,'sellable units')
 const price=integer(input.salePriceCents,1,100000000,'sale price')
 const cost=integer(input.landedCostCents,0,1000000000000,'landed cost')
 const perUnit=integer(input.fulfillmentCents,0,100000000,'fulfillment')
 const fee=integer(input.feeBps,0,9999,'fee')
 const floor=integer(input.marginBps,0,9999,'margin')
 if(fee+floor>=10000)throw Error('Fee plus margin must be below 100%')
 const revenue=price*sellable
 const processing=Math.ceil(revenue*fee/10000)
 const total=cost+perUnit*sellable+processing
 const contribution=revenue-total
 // Integer cents. Conservative one-cent allowance for rounding fees.
 const minimumPrice=Math.ceil((cost+perUnit*sellable+1)*10000/((10000-fee-floor)*sellable))
 return {units,sellableUnits:sellable,revenueCents:revenue,totalCostCents:total,contributionCents:contribution,marginPercent:contribution/revenue*100,minimumPriceCents:minimumPrice,marginTargetMet:contribution>=revenue*floor/10000,advisoryOnly:true,orderPlaced:false}
}
