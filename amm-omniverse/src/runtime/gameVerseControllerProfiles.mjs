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

const shoulderRows=[['switch-player','sprint'],['switch-player','sprint'],['previous-base','next-base'],['defend','sprint'],['switch-player','sprint'],['block','dodge'],['previous-equipment','next-equipment'],['previous-equipment','next-equipment'],['previous-target','next-target'],['shift-down','shift-up'],['previous-piece','next-piece']];
export const expandedControllerProfiles=Object.freeze(Object.fromEntries(gameVerseWorlds.map((game,i)=>[game,Object.freeze({...gameVerseControllerProfiles[game],LB:shoulderRows[i][0],RB:shoulderRows[i][1],START:'pause',BACK:'scoreboard'})])));
const physicalButtons=Object.freeze({A:0,B:1,X:2,Y:3,LB:4,RB:5,BACK:8,START:9});
export function routeExpandedGameVerseInput(game,pad,previous=null,{oneHand=false,deadzone=.15,remap={},menuOpen=false}={}){
 if(!Object.hasOwn(expandedControllerProfiles,game))throw Error('Unknown GameVerse title');
 const analog=normalizeGamepad(pad,{oneHand,deadzone});
 if(!analog.connected)return {analog,actions:[],state:null};
 const keys=Object.keys(physicalButtons);
 const pressed=Object.fromEntries(keys.map(key=>[key,pad.buttons?.[physicalButtons[key]]?.pressed===true]));
 const same=previous?.game===game&&previous?.index===pad.index&&previous?.menuOpen===menuOpen&&previous?.pressed;
 const actions=same?keys.filter(key=>pressed[key]&&!previous.pressed[key]).flatMap(key=>{
  const target=Object.hasOwn(remap,key)?remap[key]:key;
  if(!Object.hasOwn(physicalButtons,target))return [];
  if(menuOpen)return target==='START'||target==='B'?['resume']:[];
  return [expandedControllerProfiles[game][target]];
 }):[];
 return {analog:menuOpen?{...analog,moveX:0,moveY:0,cameraX:0,cameraY:0,accelerate:0,brake:0,interact:false,cancel:false}:analog,actions:[...new Set(actions)],state:{game,index:pad.index,menuOpen,pressed}};
}
