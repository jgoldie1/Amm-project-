// Standard 22-letter alphabetical mapping. Phoenician Unicode represents Paleo-Hebrew-compatible text.
const names=['Aleph','Beth','Gimel','Daleth','He','Waw','Zayin','Heth','Teth','Yod','Kaph','Lamed','Mem','Nun','Samekh','Ayin','Pe','Tsade','Qoph','Resh','Shin','Taw'];
const modern=Array.from('אבגדהוזחטיכלמנסעפצקרשת');
export const HEBREW_KEYS=Object.freeze(names.map((name,i)=>Object.freeze({name,paleo:String.fromCodePoint(0x10900+i),modern:modern[i]})));
export const HEBREW_FINAL_KEYS=Object.freeze(['ך','ם','ן','ף','ץ']);
export const QPH_COMMAND_KEYS=Object.freeze([{symbol:'𐤀',command:'LET'},{symbol:'𐤁',command:'ADD'},{symbol:'𐤂',command:'PRINT'}]);
export function editKeyboardText(value:string,key:string){
 if(typeof value!=='string'||value.length>4096)throw Error('Text limit exceeded');
 if(key==='Backspace')return Array.from(value).slice(0,-1).join('');
 if(key==='Clear')return '';
 const allowed=[...HEBREW_KEYS.flatMap(k=>[k.paleo,k.modern]),...HEBREW_FINAL_KEYS,...Array.from('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 _-+#'), '\n'];
 if(!allowed.includes(key))throw Error('Unsupported key');
 if(value.length+key.length>4096)throw Error('Text limit exceeded');
 return value+key;
}
