// Launch planning registry; no credentials or automatic provider authorization.
export const PROVIDERS=Object.freeze([
 ['amazon','https://developer.amazon.com/apps-and-games','distribution'],
 ['microsoft','https://storedeveloper.microsoft.com/','distribution'],
 ['samsung','https://seller.samsungapps.com/','distribution'],
 ['huawei','https://developer.huawei.com/consumer/en/','distribution'],
 ['xiaomi','https://global.developer.mi.com/','distribution'],
 ['oppo','https://developers.oppomobile.com/','distribution'],
 ['vivo','https://dev.vivo.com.cn/','distribution'],
 ['one-store','https://dev.onestore.co.kr/','distribution'],
 ['aptoide','https://connect.aptoide.com/','distribution'],
 ['google-play','https://play.google.com/console','distribution'],
 ['apple','https://developer.apple.com/programs/enroll/','distribution'],
 ['roku','https://developer.roku.com/','distribution'],
 ['itch','https://itch.io/register','distribution'],
 ['steam','https://partner.steamgames.com/','distribution'],
 ['epic','https://store.epicgames.com/distribution','distribution'],
 ['meta','https://developers.meta.com/','distribution'],
 ['pico','https://developer.picoxr.com/','distribution'],
 ['github','https://github.com/','engineering'],
 ['vercel','https://vercel.com/','hosting'],
 ['supabase','https://supabase.com/dashboard','database'],
 ['render','https://dashboard.render.com/','hosting'],
 ['cloudflare','https://dash.cloudflare.com/','security'],
 ['stripe','https://dashboard.stripe.com/','payments'],
 ['livekit','https://cloud.livekit.io/','media'],
 ['metricool','https://metricool.com/','marketing'],
 ['gmail','https://accounts.google.com/','communication'],
 ['discord','https://discord.com/developers/applications','community'],
 ['printful','https://www.printful.com/','fulfillment'],
 ['bookvault','https://bookvault.app/','fulfillment'],
 ['lulu','https://www.lulu.com/','fulfillment']
].map(([id,url,category])=>Object.freeze({id,url,category})))
export const REQUIRED_EVIDENCE=Object.freeze(['ownerAuthorization','accountVerified','leastPrivilegeReviewed','configurationVerified','functionalTestPassed','securityReviewed','budgetApproved'])
export function reviewProvider(id,evidence={}){
 const known=PROVIDERS.some(p=>p.id===id)
 const missing=REQUIRED_EVIDENCE.filter(key=>evidence?.[key]!==true)
 return {id,known,missing,status:known&&!missing.length?'owner-review-required':'blocked',activationAuthorized:false,spendAuthorized:false}
}
export function reviewRelease({revision,testedRevision,physicalAcceptance,securityApproved,storeApproved,ownerApproved}={}){
 const exact=typeof revision==='string'&&/^[a-f0-9]{40}$/.test(revision)&&revision===testedRevision
 return {exactRevision:exact,status:exact&&[physicalAcceptance,securityApproved,storeApproved,ownerApproved].every(v=>v===true)?'release-review-required':'blocked',publicationAuthorized:false}
}
