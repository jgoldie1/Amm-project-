export const JUSTICE_ARTIST_MISSIONS = [
{id:'justice-suge-knight',title:'Suge Knight — Label History and Accountability',fact:'Death Row Records co-founder; sentenced to 28 years in 2018 after a no-contest plea to voluntary manslaughter.',source:'https://www.cbsnews.com/losangeles/news/suge-knight-sentenced-to-28-years-in-prison-for-manslaughter/'},
{id:'justice-sean-combs',title:'Puffy / Sean Combs — Industry Accountability',fact:'Sentenced to 50 months in 2025 on two prostitution-related transportation counts; acquitted of racketeering and sex trafficking.',source:'https://www.reuters.com/legal/government/sean-diddy-combs-be-sentenced-prostitution-related-charges-freak-offs-2025-10-03/'}
] as const
export const ARTIST_PREFERENCE_KEY='tryamm.artist.hidden.v1'
export const ARTIST_PREFERENCE_EVENT='tryamm:artist-preference-change'
export function readHiddenArtists():string[]{try{const x=JSON.parse(localStorage.getItem(ARTIST_PREFERENCE_KEY)||'[]');return Array.isArray(x)?x.filter((v:unknown)=>typeof v==='string'):[]}catch{return []}}
export function writeHiddenArtists(ids:string[]){try{localStorage.setItem(ARTIST_PREFERENCE_KEY,JSON.stringify(ids))}catch{};window.dispatchEvent(new CustomEvent(ARTIST_PREFERENCE_EVENT,{detail:ids}))}
export const isArtistMission=(id:string)=>id.startsWith('chicago-music-legacy-')||id.startsWith('justice-')
export const isArtistMissionHidden=(id:string)=>isArtistMission(id)&&readHiddenArtists().includes(id)
