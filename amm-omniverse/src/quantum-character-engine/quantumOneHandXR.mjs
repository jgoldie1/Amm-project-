// Original TRYAMM single-controller virtual hand interaction state machine.
// All actions are virtual; never controls physical assistive devices.
export function createOneHandState(hand='right'){
 if(!['left','right'].includes(hand))throw new Error('Invalid hand')
 return {physicalHand:hand,activeHand:hand,left:null,right:null,pending:null}
}
const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id)
export function oneHandAction(state,action){
 if(!state||!['left','right'].includes(state.physicalHand)||!['left','right'].includes(state.activeHand))throw new Error('Invalid state')
 if(!action||typeof action.type!=='string')throw new Error('Invalid action')
 const s={...state}
 switch(action.type){
 case 'switch': return {...s,activeHand:s.activeHand==='left'?'right':'left',pending:null}
 case 'grab':
 if(!validId(action.objectId)||s[s.activeHand]!==null||s.left===action.objectId||s.right===action.objectId)return s
 return {...s,[s.activeHand]:action.objectId,pending:null}
 case 'release':return {...s,[s.activeHand]:null,pending:null}
 case 'request-assist':
 if(!validId(action.objectId)||s.left===action.objectId||s.right===action.objectId||s[s.physicalHand==='left'?'right':'left']!==null)return s
 return {...s,pending:action.objectId}
 case 'confirm-assist':
 if(!validId(s.pending)||s.pending!==action.objectId||s.left===s.pending||s.right===s.pending||s[s.physicalHand==='left'?'right':'left']!==null)return s
 return {...s,[s.physicalHand==='left'?'right':'left']:s.pending,pending:null}
 case 'cancel':return {...s,pending:null}
 case 'reset':return createOneHandState(s.physicalHand)
 default:throw new Error('Unknown action')
 }
}
