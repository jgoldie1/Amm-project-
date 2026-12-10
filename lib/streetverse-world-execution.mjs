import {newCheckpoint,advanceCheckpoint} from './world-construction-memory.mjs';
import {manufactureDistrict} from './world-synthetic-manufacturing.mjs';
export function executeChicagoPreview(vault){
 const id='chicago-circle-park';
 if(!vault||typeof vault.load!=='function'||typeof vault.save!=='function')throw new Error('Checkpoint vault required');
 let current=vault.load(id);
 if(!current){current=newCheckpoint(id);vault.save(id,current,-1);}
 if(current.id!==id)throw new Error('Checkpoint identity mismatch');
 if(current.state!=='QUEUED')return current;
 const started=advanceCheckpoint(current,'START');vault.save(id,started,current.revision);
 const district=manufactureDistrict({districtId:id,blocks:2});
 const finished={...advanceCheckpoint(started,'FINISH'),district};
 vault.save(id,finished,started.revision);
 return finished;
}
