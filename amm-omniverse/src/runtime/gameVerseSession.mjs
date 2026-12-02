import {gameVerseWorlds} from './gameVerseImmersiveBridge.mjs'
import {routeExpandedGameVerseInput} from './gameVerseControllerProfiles.mjs'
export function createGameVerseSession({initialGame='StreetVerse',options={}}={}){
 let game=initialGame,previous=null,paused=false
 if(!gameVerseWorlds.includes(game))throw Error('Unknown GameVerse title')
 return Object.freeze({
  selectGame(next){if(!gameVerseWorlds.includes(next))throw Error('Unknown GameVerse title');game=next;previous=null;paused=false;return game},
  setPaused(value){paused=value===true;previous=null},
  snapshot(){return {game,paused}},
  poll(pad){const result=routeExpandedGameVerseInput(game,pad,previous,{...options,menuOpen:paused});previous=result.state;return {...result,game}},
  reset(){previous=null;paused=false}
 })
}
