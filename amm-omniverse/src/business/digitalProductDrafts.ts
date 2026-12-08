import type {TemplateListing} from '../../api/_lib/template-listing.js'
import {DIGITAL_PRODUCT_OFFERS} from './templatePricing2027'
import {businessPlanningDraft} from './digitalPlanningDraft'
type ProductId=typeof DIGITAL_PRODUCT_OFFERS[number]['id']
export function digitalProductDraft(t:TemplateListing,id:string):string {
 const product=DIGITAL_PRODUCT_OFFERS.find(p=>p.id===id)
 if(!product)throw new Error('Unknown product')
 const offers=t.demo.items.map(([name])=>name).join('; ')
 const sections:Record<ProductId,string>={
 'startup-guide': 'Choose a customer segment: '+t.audience+'\nValidate demand with interviews. Obtain supplier quotes. Check local registration, permits and insurance.\nInitial service ideas: '+offers+'\nRecord startup capital, delivery capacity, and launch date: ______',
 'business-plan':businessPlanningDraft(t),
 'ai-workflows':'Draft workflow: receive inquiry → confirm scope → prepare response → human review → send with consent.\nExample services: '+offers+'\nPrompt: summarize a fictional customer request without inventing prices or commitments.\nNever include private customer data or grant autonomous financial authority.',
 'startup-bundle':businessPlanningDraft(t)+'\nLaunch checklist: validate domain ownership, collect supplier estimates, test sample delivery and confirm support scope.',
 'qr-marketing':'QR campaign brief — no QR image generated.\nVerified HTTPS destination: ______\nPrint placement: ______\nScan test on two devices: ______\nCampaign attribution and consent: ______',
 'social-content':'Draft post: Explore '+t.name+' services. Ask us about '+offers+'.\nReview actual claims, pricing and availability before publication.\nPlan three posts: introduction, service explanation, customer FAQ.\nDo not invent testimonials.',
 'funding-prep':'Funding readiness worksheet.\nRequested amount: ______\nUse of funds: ______\nSupplier quotes and cash-flow forecast: ______\nBusiness registration and financial records: ______\nNo approval or eligibility is implied.',
 'branding-kit':'Brand brief — no finished logo or artwork.\nAudience: '+t.audience+'\nPositioning: '+t.headline+'\nColor suggestion: '+t.demo.tone+'\nLogo ownership, typography, accessible contrast and trademark review: ______',
 'training-course':'Introductory course outline — not a completed course or credential.\nLesson 1: customer needs. Lesson 2: service scope and costs. Lesson 3: compliant operations. Lesson 4: customer support.\nExercise: prepare a sample offer for '+offers+' and review it with a qualified person.',
 'promo-reel':'30-second storyboard — no video rendered.\n0–5s: introduce '+t.name+'.\n5–15s: show an authorized example service.\n15–25s: explain a verified benefit.\n25–30s: invite inquiries.\nVerify media rights, claims and accessible captions.',
 'digital-toolkit':'Toolkit planning index — not a finished bundle.\n'+businessPlanningDraft(t)+'\nAdditional deliverables to prepare: QR artwork, branding, AI workflows, course materials and promotional video.'
 }
 return ['TRYAMM 2027 · '+product.name,'Template '+t.id+' · '+t.name,'Free editable planning preview; not a completed paid product.','Proposed list price: $'+(product.priceCents/100).toFixed(2),'',sections[product.id],'','No purchase, subscription, submission or external service is activated.'].join('\n')
}
