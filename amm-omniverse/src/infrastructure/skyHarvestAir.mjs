// Idealized single-pass particulate mass accounting; not a health or equipment certification.
export function estimateParticulateRemoval({airflowM3PerHour,hours,inletMicrogramsPerM3,efficiency}={}) {
 const values=[airflowM3PerHour,hours,inletMicrogramsPerM3,efficiency];
 if(!values.every(v=>Number.isFinite(v)&&v>=0)||efficiency>1||hours>8760) throw new RangeError('Invalid filtration inputs');
 const airVolumeM3=airflowM3PerHour*hours;
 const inletMassMg=airVolumeM3*inletMicrogramsPerM3/1000;
 const capturedMassMg=inletMassMg*efficiency;
 const outletMassMg=inletMassMg-capturedMassMg;
 if(![airVolumeM3,inletMassMg,capturedMassMg,outletMassMg].every(Number.isFinite)) throw new RangeError('Filtration overflow');
 return {airVolumeM3,inletMassMg,capturedMassMg,outletMassMg,simulationOnly:true,healthSafetyVerified:false};
}
