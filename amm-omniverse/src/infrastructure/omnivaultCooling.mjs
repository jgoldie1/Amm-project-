// Adapted from OmniVault-Cooling-Trial.html, library artifact dated 2026-11-24.
// Approximation for liquid water near room temperature; not equipment certification.
export function heatWatts(flow,inlet,outlet) {
 if (![flow,inlet,outlet].every(Number.isFinite)||flow<=0) throw Error('Enter finite readings and a flow greater than zero.');
 const watts=flow/60*4180*(outlet-inlet);
 if(!Number.isFinite(watts)) throw Error('Check the size of the readings.');
 return watts;
}
