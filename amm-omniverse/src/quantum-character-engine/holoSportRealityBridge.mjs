// Original TRYAMM bridge to existing football simulation and accessible XR controls.
import {newFieldSport,fieldSportAct} from '../runtime/sportVerseFieldPractice.mjs'
import {newBasketball,basketballAct} from '../runtime/circleParkBasketballCore.mjs'
import {newSeason,act} from '../runtime/holoFootballPlayable.mjs'
import {chooseNuMericaMode} from './numericaXR.mjs'
import {createOneHandState,oneHandAction} from './quantumOneHandXR.mjs'
export function createHoloSportSession({sport='football',mode='screen',capabilities={},hand='right'}={}){
 if(!['football','basketball','soccer','baseball'].includes(sport))throw new Error('Sport adapter not implemented')
 return {sport,display:chooseNuMericaMode(mode,capabilities),hands:createOneHandState(hand),game:sport==='football'?newSeason('holographic'):sport==='basketball'?newBasketball():newFieldSport(sport),sequence:0}
}
export function advanceHoloSport(session,command){
 if(!session||!['football','basketball','soccer','baseball'].includes(session.sport)||!Number.isSafeInteger(session.sequence)||session.sequence<0||session.sequence>=10000)throw new Error('Invalid session')
 if(command?.sequence!==session.sequence)throw new Error('Stale command')
 const next={...session,sequence:session.sequence+1}
 if(command.type==='play')return {...next,game:session.sport==='football'?act(session.game,command.action):session.sport==='basketball'?basketballAct(session.game,command.action):fieldSportAct(session.sport,session.game,command.action)}
 if(command.type==='hand')return {...next,hands:oneHandAction(session.hands,command.action)}
 if(command.type==='display')return {...next,display:chooseNuMericaMode(command.mode,command.capabilities)}
 throw new Error('Unknown command')
}
export const SPORT_ADAPTER_STATUS=Object.freeze({football:'simulation-connected',basketball:'practice-simulation-connected',soccer:'practice-simulation-connected',baseball:'practice-simulation-connected'})
