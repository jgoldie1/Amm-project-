// QPH v0.1: modern experimental syntax using Unicode Phoenician script
// as a Paleo-Hebrew-compatible visual representation. No eval or host access.
export function runQPH(source){
 if(typeof source!=='string'||source.length>8192)throw new Error('Invalid source');
 const vars=new Map(),output=[];
 const lines=source.split(/\r?\n/);
 if(lines.length>128)throw new Error('Too many lines');
 const operand=t=>{if(/^-?\d{1,15}$/.test(t)){const n=Number(t);if(Number.isSafeInteger(n))return n;}if(vars.has(t))return vars.get(t);throw new Error('Unknown operand');};
 for(const raw of lines){const line=raw.trim();if(!line||line.startsWith('#'))continue;
 const [op,...args]=line.split(/\s+/u);
 if((op==='𐤀'||op==='LET')&&args.length===2&&/^[A-Za-z_][A-Za-z0-9_]{0,31}$/.test(args[0]))vars.set(args[0],operand(args[1]));
 else if((op==='𐤁'||op==='ADD')&&args.length===3&&/^[A-Za-z_][A-Za-z0-9_]{0,31}$/.test(args[0])){const n=operand(args[1])+operand(args[2]);if(!Number.isSafeInteger(n))throw new Error('Overflow');vars.set(args[0],n);}
 else if((op==='𐤂'||op==='PRINT')&&args.length===1)output.push(operand(args[0]));
 else throw new Error('Invalid instruction');
 }
 return {output,variables:Object.fromEntries(vars)};
}
