import type {TemplateListing} from '../../api/_lib/template-listing.js'
export function businessPlanningDraft(t:TemplateListing):string {
 const lines=[
 'TRYAMM Business-in-a-Box 2027 — Planning draft',
 'Template '+t.id+' · '+t.name,
 'Not a completed business plan, legal opinion, funding approval or paid product.',
 '',
 '1. Business concept',t.description,'Target customers: '+t.audience,'Value proposition: '+t.benefit,
 '2. Initial offers',...t.demo.items.map(([name])=>'- '+name+' — validate demand and set actual price: ______'),
 '3. Market validation','Interview 10 prospective customers; identify 3 competitors; record actual prices and unmet needs.',
 'Customer interviews: ______','Competitor findings: ______',
 '4. Startup budget','Equipment: ______','Licenses and insurance: ______','Website and hosting: ______','Inventory and suppliers: ______','Working capital: ______','Total startup cash required: ______',
 '5. Monthly economics','Customers × average collected price = gross revenue. Deduct refunds, labor, supplies, rent, utilities, fees, marketing and taxes.','Monthly fixed cost: ______','Contribution per sale: ______','Break-even sales = fixed cost / positive contribution per sale.',
 '6. Operating readiness','Verify local registration, permits, professional qualifications, insurance and supplier terms. Do not advertise regulated services before authorization.',
 '7. Marketing plan','Choose one target customer group, one offer, one local channel and one follow-up method. Track inquiries, conversions and actual acquisition costs.',
 '8. Launch gates','Confirm domain ownership and website scope. Test accessibility, forms and actual service delivery. Obtain written consent before optional billing. Do not use real customer records in demos.',
 '9. Next 30 days','Week 1: customer research and compliance. Week 2: supplier quotes and pricing. Week 3: sample delivery and website testing. Week 4: review results and decide whether to launch.',
 'Owner review: ______','Review date: ______',
 'This editable worksheet is a free planning preview. Paid ordering and fulfillment are not activated.'
 ]
 return lines.join('\n')
}
