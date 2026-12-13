// Synthetic commercial visualization layout. Not surveyed geometry or construction plans.
export function buildPropertyCutaway(){
 const parts=[];
 const add=(id,kind,x,y,z,w,h,d,color,label,level)=>parts.push({id,kind,x,y,z,w,h,d,color,label,level});
 add('foundation','slab',0,-5.5,0,60,1,40,0x394358,'Foundation','transit');
 add('platform','platform',0,-4,6,54,.7,8,0x8192a8,'Station platform','transit');
 for(const x of [-2,2])add('rail-'+x,'rail',x,-4.85,-5,0.24,.12,30,0xaab8cc,'Rail','transit');
 add('booth','booth',-19,-2.9,6,4,1.5,3,0x2d8193,'Tickets','transit');
 for(let i=0;i<6;i++)add('gate-'+i,'gate',-10+i*2,-3,8,.6,1.2,1.5,0x74b2bd,'Ticket gate','transit');
 for(let i=0;i<10;i++)add('step-'+i,'stairs',20,-4+i*.4,10-i*.65,3,.4,.65,0x9babbc,'Station stairs','transit');
 add('street','slab',0,-.25,0,60,.5,40,0x465366,'Street level','street');
 add('road','road',0,.02,10,58,.04,8,0x242d3b,'Road','street');
 for(let i=0;i<7;i++)add('crosswalk-'+i,'marking',4+i*.7,.055,10,.35,.02,7,0xe7e7dc,'Crosswalk','street');
 add('bus-stop','shelter',-18,1,15,5,2,1.3,0x2c8498,'BUS STOP','street');
 for(const x of [-25,-5,15,25]){
 add('lamp-'+x,'lamp',x,2,5,.18,4,.18,0xe8b86d,'Street light','street');
 add('tree-'+x,'tree',x,1.4,17,1.7,2.8,1.7,0x397d63,'Tree','street');
 }
 for(const [building,x,floors] of [['west',-16,4],['east',12,5]]){
 for(let f=0;f<floors;f++){
 const y=f*3.4;
 add(building+'-floor-'+f,'slab',x,y+.12,-9,22,.24,16,0x748096,'Floor '+(f+1),'building');
 add(building+'-back-'+f,'wall',x,y+1.7,-16.8,22,3.2,.3,0x506480,'Back wall','building');
 add(building+'-left-'+f,'wall',x-10.8,y+1.7,-9,.3,3.2,16,0x40536b,'Side wall','building');
 for(let j=0;j<3;j++){
 const cx=x-7+j*7;
 add(building+'-room-'+f+'-'+j,'room',cx,y+.32,-9,6.4,.16,14, f===0?0x356d78:0x9b7353,f===0?['CAFE','MARKET','LOBBY'][j]:'Apartment '+(f+1)+'0'+(j+1),'building');
 add(building+'-furniture-'+f+'-'+j,'furniture',cx,y+.85,-12,2.8,.9,2.2,0xd9b78b,'Furnishing','building');
 add(building+'-light-'+f+'-'+j,'light',cx,y+2.65,-15.9,3,.55,.1,0xffd184,'Warm window','building');
 if(j<2)add(building+'-partition-'+f+'-'+j,'wall',cx+3.4,y+1.65,-12,.18,2.8,7,0x72859c,'Partition','building');
 }
 }
 }
 return {schemaVersion:1,site:{width:60,depth:40},source:'TRYAMM_SYNTHETIC',parts,runtimeVerified:false,publishApproved:false};
}
