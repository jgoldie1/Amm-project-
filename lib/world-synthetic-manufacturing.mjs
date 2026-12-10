// Original synthetic fixture, not a reconstruction of a real neighborhood.
export function manufactureDistrict({districtId,blocks=2}={}){
 if(typeof districtId!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(districtId)||!Number.isInteger(blocks)||blocks<1||blocks>8)throw new RangeError('Invalid district');
 const buildings=[],roads=[];
 for(let i=0;i<=blocks;i++){roads.push({x:i*40,z:blocks*20,width:8,depth:blocks*40+8},{x:blocks*20,z:i*40,width:blocks*40+8,depth:8});}
 for(let x=0;x<blocks;x++)for(let z=0;z<blocks;z++)buildings.push({id:`b-${x}-${z}`,x:x*40+20,z:z*40+20,width:20,depth:20,height:8+((x*7+z*3)%5)*3});
 return {districtId,source:'TRYAMM_SYNTHETIC',roads,buildings,spawn:{x:0,y:1.7,z:0},runtimeVerified:false,publishApproved:false};
}
