// Advisory only: not a scheduler, resource reservation or isolation boundary.
export function assessCapacity({available,requested}) {
 const resources=['memoryMiB','diskMiB','cpuSlots'];
 for(const r of resources)for(const v of [available?.[r],requested?.[r]])if(!Number.isSafeInteger(v)||v<0)throw new RangeError('Invalid capacity');
 const shortages=resources.filter(r=>requested[r]>available[r]);
 return Object.freeze({fits:shortages.length===0,shortages:Object.freeze(shortages),executionApproved:false});
}
