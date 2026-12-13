// Advisory 2D print planning; no spooler, document access or physical printer control.
export function planPrint({jobId,ownerId,pages,copies=1,duplex=false,color=false,paper='A4'}={}){
 for(const id of [jobId,ownerId])if(typeof id!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(id))throw new RangeError('Invalid identifier');
 if(!Number.isInteger(pages)||pages<1||pages>1000||!Number.isInteger(copies)||copies<1||copies>100||typeof duplex!=='boolean'||typeof color!=='boolean'||!['A4','Letter','Legal','A3'].includes(paper))throw new RangeError('Invalid print request');
 const impressions=pages*copies,sheets=(duplex?Math.ceil(pages/2):pages)*copies;
 if(impressions>10000)throw new RangeError('Job exceeds planning limit');
 return Object.freeze({jobId,ownerId,pages,copies,duplex,color,paper,impressions,sheets,dispatchApproved:false,ownerVerified:false,printerVerified:false});
}
