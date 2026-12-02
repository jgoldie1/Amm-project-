import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=p=>fs.readFileSync(new URL('../src/'+p,import.meta.url),'utf8')
test('Middleverse opens existing commerce destinations',()=>{const hub=read('components/MiddleverseAIHub.tsx'),app=read('App.tsx');for(const name of ['__showHoloServices','__showBusinessIncome']){assert.ok(hub.includes("openGlobal('"+name+"')"));assert.ok(app.includes(name+' ='))}assert.ok(hub.includes('opened===false'))})
test('existing scan and income boundaries remain intact',()=>{assert.ok(read('commerce/businessPassport.ts').includes('authoritativePricingRequiredBeforeCheckout: true'));assert.ok(read('runtime/BusinessDiscoveryLensRuntime.ts').includes('ownerConsentRequired:true'));assert.ok(read('runtime/GameAppIncomeBridge.ts').includes('clientMayCreatePayableBalance:false'))})

test('camera QR gateway retains consent, cleanup and approved destination boundaries',()=>{const hub=read('components/MiddleverseAIHub.tsx');for(const token of ['BarcodeDetector','getUserMedia','audio:false','getTracks().forEach(t=>t.stop())','return stop','if(stopped)return','lens?.openQr(safe)','url.protocol!==\'https:\'','__showCreatorMoney'])assert.ok(hub.includes(token),token);assert.ok(read('App.tsx').includes('__showCreatorMoney ='))})
