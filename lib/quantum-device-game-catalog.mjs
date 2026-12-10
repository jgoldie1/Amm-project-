const games=Object.freeze([['streetverse','StreetVerse Global','open-world'],['volcano-racing','Quantum Volcano Racing','racing'],['holocube-arena','HoloCube Battle Arena','fighting'],['championship','Quantum Championship','sports'],['holodance','HoloDance Revolution','music'],['space-odyssey','Quantum Space Odyssey','adventure'],['time-machine','Quantum Time Machine','adventure'],['holocity','HoloCity Architect','simulation'],['flight-academy','Quantum Flight Academy','simulation'],['holoquest','HoloQuest Adventures','adventure'],['mecha','Quantum Mecha Universe','fighting'],['hololearning','HoloLearning Worlds','education']].map(([id,title,genre])=>Object.freeze({id,title,genre})));
export function deviceGameCatalog(){return games.map(g=>({...g,devices:['volcano','holocube'],status:'CONCEPT',purchaseEnabled:false}));}
export function planDeviceGame({gameId,device,capabilities}={}){
 const game=games.find(g=>g.id===gameId);
 if(!game||!['volcano','holocube'].includes(device)||!Array.isArray(capabilities)||capabilities.length>5||new Set(capabilities).size!==capabilities.length||capabilities.some(c=>!['display','input','xr','haptics','spatial-audio'].includes(c)))throw new Error('Invalid device game request');
 const missing=['display','input'].filter(c=>!capabilities.includes(c));
 return {gameId,device,missing,screenPreviewCompatible:missing.length===0,hardwareVerified:false,playableVerified:false,executionApproved:false,publishApproved:false};
}
