// Metadata-only revision history. Audio blobs require separate durable storage.
export function createSessionHistory(initial,{limit=50}={}){
 if(!Number.isInteger(limit)||limit<2||limit>200)throw new Error('Invalid history limit');
 const copy=value=>structuredClone(value);
 let entries=[copy(initial)],cursor=0;
 return Object.freeze({
 current:()=>copy(entries[cursor]),
 commit(value){const next=copy(value);entries=entries.slice(0,cursor+1);entries.push(next);if(entries.length>limit)entries.shift();cursor=entries.length-1;return copy(entries[cursor]);},
 undo(){if(cursor>0)cursor--;return copy(entries[cursor]);},
 redo(){if(cursor+1<entries.length)cursor++;return copy(entries[cursor]);},
 status:()=>({canUndo:cursor>0,canRedo:cursor+1<entries.length,revisions:entries.length})
 });
}
