import {gameVerseWorlds,normalizeGamepad} from './gameVerseImmersiveBridge.mjs';
const rows=[
['select-pass','spin','dive','catch'],['pass','bounce-pass','shoot','rebound-block'],['swing','bunt','throw','field'],['pass','check','shoot','switch-player'],['short-pass','cross','shoot','through-pass'],['jab','hook','cross','uppercut'],['interact','exit','equipment','character'],['jump','crouch','reload','equipment'],['confirm','cancel','card-details','deck'],['boost','handbrake','reset-vehicle','camera'],['place','cancel','build-menu','inventory']];
export const gameVerseControllerProfiles=Object.freeze(Object.fromEntries(gameVerseWorlds.map((name,i)=>[name,Object.freeze(Object.fromEntries(['A','B','X','Y'].map((key,j)=>[key,rows[i][j]])))])));
export function routeGameVerseInput(game,pad,previous=null,{oneHand=false,deadzone=.15}={}){
 const profile=gameVerseControllerProfiles[game];
 if(!Object.hasOwn(gameVerseControllerProfiles,game))throw Error('Unknown GameVerse title');
 const analog=normalizeGamepad(pad,{oneHand,deadzone});
 if(!analog.connected)return {analog,actions:[],state:null};
 const pressed=Array.from({length:4},(_,i)=>pad.buttons?.[i]?.pressed===true);
 const same=previous?.game===game&&previous?.index===pad.index&&Array.isArray(previous.pressed);
 const actions=same?['A','B','X','Y'].filter((_,i)=>pressed[i]&&!previous.pressed[i]).map(key=>profile[key]):[];
 return {analog,actions,state:{game,index:pad.index,pressed}};
}
