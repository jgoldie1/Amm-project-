import { routePaymentRails, type PaymentMethod, type PaymentRailId } from './paymentRails'

export type AniyahProvider = PaymentRailId
export type TransferStatus = 'draft' | 'quoted' | 'ready' | 'blocked' | 'submitted' | 'processing' | 'settled' | 'failed'

export type AniyahQuote = {
  id: string
  provider: AniyahProvider | null
  fallbackProviders: AniyahProvider[]
  sourceCurrency: string
  destinationCurrency: string
  sendAmount: number
  platformFee: number
  providerFeeEstimate: number
  fxRate: number
  recipientAmount: number
  status: TransferStatus
  mode: 'sandbox' | 'live-gated'
  reasons: string[]
}

const corridorMap: Record<string, AniyahProvider[]> = {
  'USD:USD': ['stripe','flutterwave','paystack'],
  'USD:NGN': ['flutterwave','paystack','fincra','kora','monnify','squad'],
  'USD:GHS': ['flutterwave','paystack','fincra','kora','tingg'],
  'USD:KES': ['mpesa','flutterwave','paystack','fincra','kora','tingg'],
  'USD:ZAR': ['paystack','flutterwave','fincra','kora','seerbit'],
  'USD:UGX': ['flutterwave','tingg'],
  'USD:TZS': ['mpesa','flutterwave','tingg'],
  'USD:RWF': ['flutterwave'],
  'USD:ZMW': ['tingg'],
  'EUR:NGN': ['fincra'],
  'GBP:NGN': ['fincra'],
  'EUR:GHS': ['fincra'],
  'GBP:GHS': ['fincra'],
  'EUR:KES': ['fincra'],
  'GBP:KES': ['fincra'],
  'UGX:UGX': ['flutterwave','tingg'],
  'TZS:TZS': ['mpesa','flutterwave','tingg'],
  'RWF:RWF': ['flutterwave'],
  'ZMW:ZMW': ['tingg'],
  'NGN:NGN': ['paystack','monnify','squad','flutterwave','moniepoint','opay','paga','remita','fincra','kora','seerbit'],
  'GHS:GHS': ['paystack','flutterwave','tingg','fincra','kora','seerbit'],
  'KES:KES': ['mpesa','paystack','flutterwave','tingg','fincra','kora','seerbit'],
  'ZAR:ZAR': ['paystack','flutterwave','fincra','kora','seerbit'],
}

export function aniyahPlatformFee(amount:number){
  if(!Number.isFinite(amount) || amount <= 0) return 0
  return Math.min(5, Math.max(.5, Number((amount * .01).toFixed(2))))
}

export function getAniyahProviderCandidates(sourceCurrency:string,destinationCurrency:string,method?:PaymentMethod):AniyahProvider[]{
  const source = sourceCurrency.toUpperCase()
  const destination = destinationCurrency.toUpperCase()
  const key = `${source}:${destination}`
  const mapped = corridorMap[key]
  if(mapped){
    if(!method) return [...mapped]
    const compatible = new Set(routePaymentRails({currency:destination,method}).map(rail=>rail.id))
    return mapped.filter(id=>compatible.has(id))
  }
  return []
}

export function chooseAniyahProvider(sourceCurrency:string,destinationCurrency:string,method?:PaymentMethod):AniyahProvider{
  return getAniyahProviderCandidates(sourceCurrency,destinationCurrency,method)[0] ?? 'stripe'
}

export function buildAniyahQuote(input:{amount:number;sourceCurrency:string;destinationCurrency:string;fxRate?:number;providerFeeEstimate?:number;method?:PaymentMethod}):AniyahQuote{
  const amount = Number(input.amount)
  const sourceCurrency = input.sourceCurrency.toUpperCase()
  const destinationCurrency = input.destinationCurrency.toUpperCase()
  const candidates = getAniyahProviderCandidates(sourceCurrency,destinationCurrency,input.method)
  const provider = candidates[0] ?? null
  const fxRate = sourceCurrency===destinationCurrency ? 1 : Number.isFinite(input.fxRate) && Number(input.fxRate)>0 ? Number(input.fxRate) : 0
  const platformFee = aniyahPlatformFee(amount)
  const providerFeeEstimate = Number(input.providerFeeEstimate ?? 0)
  const net = Math.max(0, amount - platformFee - providerFeeEstimate)
  const recipientAmount = Number((net * fxRate).toFixed(2))
  const reasons:string[] = []
  if(!Number.isFinite(amount) || amount <= 0 || amount > 10000 || Math.abs(amount*100-Math.round(amount*100))>0.000001) reasons.push('Enter a valid sandbox amount between 0.01 and 10,000 with at most two decimal places.')
  if(!Number.isFinite(providerFeeEstimate) || providerFeeEstimate<0 || platformFee+providerFeeEstimate>=amount) reasons.push('Fees must be finite and less than the transfer amount.')
  if(sourceCurrency!==destinationCurrency && !(Number.isFinite(input.fxRate) && Number(input.fxRate)>0)) reasons.push('Cross-border preview requires an explicit illustrative FX rate; no live quote is available.')
  if(!Number.isFinite(recipientAmount)) reasons.push('Recipient estimate is invalid.')
  if(!corridorMap[`${sourceCurrency}:${destinationCurrency}`]) reasons.push('Corridor needs provider verification before live transfer.')
  if(!candidates.length) reasons.push('No adapter-ready provider supports the selected payment method and destination currency.')
  return {
    id: crypto.randomUUID(), provider, fallbackProviders:candidates.slice(1), sourceCurrency, destinationCurrency, sendAmount: amount,
    platformFee, providerFeeEstimate, fxRate, recipientAmount,
    status: reasons.length ? 'blocked' : 'quoted', mode:'sandbox', reasons,
  }
}

export function canReviewAniyahSandbox(quote:AniyahQuote|null,recipient:string,amount:number,sourceCurrency:string,destinationCurrency:string,confirmed:boolean){
  return Boolean(!confirmed && quote && quote.mode==='sandbox' && quote.status==='quoted' && quote.provider!==null && quote.sendAmount===amount && quote.sourceCurrency===sourceCurrency && quote.destinationCurrency===destinationCurrency && /^[a-zA-Z0-9_-]{1,64}$/.test(recipient.trim()))
}

export function transferFingerprint(quote:AniyahQuote,recipient:string){
  return `${quote.id}:${quote.provider}:${quote.sourceCurrency}:${quote.destinationCurrency}:${quote.sendAmount.toFixed(2)}:${recipient.trim().toLowerCase()}`
}

export const ANIYAH_PRODUCTION_BOUNDARY = 'Real-money submission is disabled in the game client. A server-side provider adapter, verified KYC/KYB/AML/sanctions gates, provider credentials, signed webhook verification, idempotency, authoritative ledger settlement, reconciliation and explicit user confirmation are required before live transfer.'

// Founder-stated succession intent, not a legal ownership record or settlement authority.
export const ANIYAH_LEGACY_POLICY = Object.freeze({
  enterprise:'Aniyah Global Pay', intendedBeneficiary:'Aniyah',
  temporaryFeeShareUntilAge:18, temporaryFounderShareBasisPoints:5000,
  temporaryBeneficiaryShareBasisPoints:5000,
  intendedBeneficiaryShareAfterTransitionBasisPoints:10000,
  allocationBase:'distributable-app-fee-revenue-only',
  customerPrincipalExcluded:true, recordingStudioRevenueSeparate:true,
  automaticFamilyPooling:false, guardianApprovalRequiredWhereApplicable:true,
  signedAgreementRequired:true, verifiedTransitionReviewRequired:true,
  ownershipVerified:false, payoutAuthorized:false, status:'planning-only'
} as const)

// Planning-only allocation; all amounts are integer minor units in one currency.
export const ANIYAH_CROSS_BORDER_POLICY=Object.freeze({founderBasisPoints:5000,aniyahGrossBasisPoints:5000,familyResponsibilityFromAniyahBasisPoints:1000,permanentSplit:true,customerPrincipalExcluded:true,taxAndObligationsFirst:true,payoutAuthorized:false} as const)
export function previewCrossBorderAllocation(input:{earnedFeesCents:number;providerCostsCents:number;refundsCents:number;operatingCostsCents:number;taxesAndReservesCents:number}){
 const values=[input.earnedFeesCents,input.providerCostsCents,input.refundsCents,input.operatingCostsCents,input.taxesAndReservesCents]
 if(values.some(v=>!Number.isSafeInteger(v)||v<0||v>1000000000000))throw Error('Invalid minor-unit amount')
 const obligations=values.slice(1).reduce((a,b)=>a+b,0)
 const distributable=Math.max(0,values[0]-obligations)
 const founder=Math.floor(distributable/2),aniyahGross=distributable-founder
 const family=Math.floor(aniyahGross/10),aniyah=aniyahGross-family
 return {distributableCents:distributable,founderCents:founder,aniyahCents:aniyah,familyResponsibilityCents:family,uncoveredObligationsCents:Math.max(0,obligations-values[0]),status:'planning-only',taxesVerified:false,taxesPaid:false,payoutAuthorized:false,customerPrincipalExcluded:true}
}
