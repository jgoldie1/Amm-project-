// Recovery catalog and policy; not a game engine or payment service.
export const adultGames=Object.freeze(['blackjack','roulette','poker','slots','baccarat','craps','bingo','keno','video-poker','crown-wheel']);
export const familyGames=Object.freeze(['spades','pinball','arcade','bowling','billiards','trivia','music-challenge','sports-prediction']);
export const districts=Object.freeze(['circle-park','taylor-street','uic-medical','residential','casino-resort','holoverse','shopping','media-studios','greenville','las-vegas']);
export const mapRequirements=Object.freeze(['minimap','collapse','maximize','restore','gps','fast-travel','expressway','subway','interiors','mission-markers','npc-navigation','business-directory','voice-navigation','historical-map','world-builder','pocket-portals','holofon']);
export function canEnter(game,verifiedAdult){return familyGames.includes(game)||(verifiedAdult===true&&adultGames.includes(game));}
export function validateSocialRound({game,verifiedAdult,stake=0,currency='CROWN_FREE',cashPrize=0,redeemable=false}={}){
 return canEnter(game,verifiedAdult)&&currency==='CROWN_FREE'&&Number.isSafeInteger(stake)&&stake>=0&&cashPrize===0&&redeemable===false;
}
