import { proverbsProduction } from './proverbs31Production'
export const proverbsCities = {
  productionId: proverbsProduction.id,
  fictional: true,
  locations: [
    {id:'chicago',city:'Chicago',state:'IL',district:'Gold Coast',business:'LaTeasia Monroe Beauty House',role:'second-location'},
    {id:'tampa',city:'Tampa',state:'FL',district:'Hyde Park',business:'LaTeasia Monroe Beauty House',role:'flagship'}
  ],
  scenes:[
    {act:'beginning',city:'chicago',beat:'James and LaTeasia discuss their aspirations'},
    {act:'character',city:'tampa',beat:'Tour fictional upscale salon and review business plan'},
    {act:'promise',city:'tampa',beat:'Discuss independent ownership and funding terms'},
    {act:'the-key',city:'tampa',beat:'Proposed salon key handover; preserve original episode separately'},
    {act:'decision',city:'chicago',beat:'Evaluate second salon and expansion readiness'},
    {act:'covenant',city:'chicago',beat:'Celebrate voluntary partnership and business independence'}
  ],
  choices:['Accept after independent review','Request different terms','Delay for due diligence','Decline without relationship penalty'],
  realTransactionsEnabled:false
} as const
