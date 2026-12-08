// First-party virtual-world catalog, derived from StreetVerseGlobalRegistry.ts.
// These are internal project designations, not verified real-world reports.
const cities=[
  {
    "id": "chicago",
    "name": "Chicago",
    "country": "United States",
    "region": "Illinois",
    "status": "live-alpha"
  },
  {
    "id": "lagos",
    "name": "Lagos",
    "country": "Nigeria",
    "region": "Lagos",
    "status": "building"
  },
  {
    "id": "abuja",
    "name": "Abuja",
    "country": "Nigeria",
    "region": "FCT",
    "status": "building"
  },
  {
    "id": "new-york",
    "name": "New York City",
    "country": "United States",
    "region": "New York",
    "status": "planned"
  },
  {
    "id": "los-angeles",
    "name": "Los Angeles",
    "country": "United States",
    "region": "California",
    "status": "planned"
  },
  {
    "id": "accra",
    "name": "Accra",
    "country": "Ghana",
    "region": "Greater Accra",
    "status": "building"
  },
  {
    "id": "nairobi",
    "name": "Nairobi",
    "country": "Kenya",
    "region": "Nairobi County",
    "status": "building"
  },
  {
    "id": "johannesburg",
    "name": "Johannesburg",
    "country": "South Africa",
    "region": "Gauteng",
    "status": "building"
  },
  {
    "id": "cape-town",
    "name": "Cape Town",
    "country": "South Africa",
    "region": "Western Cape",
    "status": "planned"
  },
  {
    "id": "addis-ababa",
    "name": "Addis Ababa",
    "country": "Ethiopia",
    "region": "Addis Ababa",
    "status": "building"
  },
  {
    "id": "toronto",
    "name": "Toronto",
    "country": "Canada",
    "region": "Ontario",
    "status": "planned"
  },
  {
    "id": "kingston",
    "name": "Kingston",
    "country": "Jamaica",
    "region": "Kingston",
    "status": "planned"
  },
  {
    "id": "mexico-city",
    "name": "Mexico City",
    "country": "Mexico",
    "region": "Mexico City",
    "status": "planned"
  },
  {
    "id": "sao-paulo",
    "name": "São Paulo",
    "country": "Brazil",
    "region": "São Paulo",
    "status": "planned"
  },
  {
    "id": "london",
    "name": "London",
    "country": "United Kingdom",
    "region": "England",
    "status": "planned"
  },
  {
    "id": "paris",
    "name": "Paris",
    "country": "France",
    "region": "Île-de-France",
    "status": "planned"
  },
  {
    "id": "dubai",
    "name": "Dubai",
    "country": "United Arab Emirates",
    "region": "Dubai",
    "status": "planned"
  },
  {
    "id": "mumbai",
    "name": "Mumbai",
    "country": "India",
    "region": "Maharashtra",
    "status": "planned"
  },
  {
    "id": "tokyo",
    "name": "Tokyo",
    "country": "Japan",
    "region": "Tokyo",
    "status": "planned"
  },
  {
    "id": "seoul",
    "name": "Seoul",
    "country": "South Korea",
    "region": "Seoul",
    "status": "planned"
  },
  {
    "id": "singapore",
    "name": "Singapore",
    "country": "Singapore",
    "region": "Singapore",
    "status": "planned"
  },
  {
    "id": "sydney",
    "name": "Sydney",
    "country": "Australia",
    "region": "New South Wales",
    "status": "planned"
  },
  {
    "id": "tampa",
    "name": "Tampa",
    "country": "United States",
    "region": "Florida",
    "status": "planned"
  },
  {
    "id": "detroit",
    "name": "Detroit",
    "country": "United States",
    "region": "Michigan",
    "status": "planned"
  },
  {
    "id": "sacramento",
    "name": "Sacramento",
    "country": "United States",
    "region": "California",
    "status": "planned"
  },
  {
    "id": "hollywood",
    "name": "Hollywood",
    "country": "United States",
    "region": "California",
    "status": "planned"
  },
  {
    "id": "san-diego",
    "name": "San Diego",
    "country": "United States",
    "region": "California",
    "status": "planned"
  },
  {
    "id": "philadelphia",
    "name": "Philadelphia",
    "country": "United States",
    "region": "Pennsylvania",
    "status": "planned"
  },
  {
    "id": "memphis",
    "name": "Memphis",
    "country": "United States",
    "region": "Tennessee",
    "status": "planned"
  },
  {
    "id": "atlanta",
    "name": "Atlanta",
    "country": "United States",
    "region": "Georgia",
    "status": "planned"
  },
  {
    "id": "greenville",
    "name": "Greenville",
    "country": "United States",
    "region": "Illinois",
    "status": "planned"
  }
]
export function searchLocalWorldCatalog(words){
 if(!Array.isArray(words)||!words.length)return []
 return cities.map(city=>{
  const hay=[city.name,city.country,city.region,city.id].join(' ').toLowerCase()
  const score=words.reduce((n,w)=>n+Number(hay.includes(w)),0)
  return {id:'tryamm-world:'+city.id,headline:city.name+' — StreetVerse virtual-world catalog',summary:'Internal project designation: '+city.status+'. This does not certify a playable or completed city, or describe current real-world conditions.',region:city.region+', '+city.country,sourceName:'TRYAMM first-party virtual-world catalog',sourceUrl:null,publishedAt:null,verification:'internal-catalog',live:false,score,sourceKind:'first-party-project-catalog'}
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,12)
}
