// Shared Circle Park practice simulation. Local results are never reward authority.
export const MOVES=Object.freeze({jumper:Object.freeze({points:2,baseMake:.46,staminaCost:4}),layup:Object.freeze({points:2,baseMake:.64,staminaCost:5}),dunk:Object.freeze({points:2,baseMake:.78,staminaCost:8}),three:Object.freeze({points:3,baseMake:.35,staminaCost:5}),freeThrow:Object.freeze({points:1,baseMake:.72,staminaCost:1})})
export const RULES=Object.freeze({winScore:21,winBy:2,contactChance:.24})
export function newBasketball(){return {score:0,opponent:0,stamina:100,freeThrow:false,turn:0,done:false,last:null,rewardAuthorized:false}}
export function basketballAct(s,move,random=Math.random){
 if(s.done)return s
 if(move==='rest'&&!s.freeThrow)return {...s,stamina:Math.min(100,s.stamina+10),last:{move}}
 if(!Object.hasOwn(MOVES,move)||s.freeThrow!==(move==='freeThrow'))return s
 const cfg=MOVES[move]
 if(s.stamina<cfg.staminaCost)return s
 const roll=()=>{const n=random();if(!Number.isFinite(n)||n<0||n>=1)throw Error('Invalid random sample');return n}
 const made=roll()<cfg.baseMake,foul=made&&move!=='freeThrow'&&roll()<RULES.contactChance
 const score=s.score+(made?cfg.points:0),opponent=s.opponent+(move!=='freeThrow'&&!foul&&roll()<.4?2:0)
 const done=!foul&&Math.max(score,opponent)>=RULES.winScore&&Math.abs(score-opponent)>=RULES.winBy
 return {...s,score,opponent,stamina:s.stamina-cfg.staminaCost,freeThrow:foul,turn:s.turn+1,done,last:{move,made,foul,points:made?cfg.points:0},rewardAuthorized:false}
}
