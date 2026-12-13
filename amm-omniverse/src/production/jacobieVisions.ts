export const jacobieVisions = {
 id:'jacobie-visions', characterId:'jacobie-stubbs', world:'greenville',
 originalAssets:['Jacobie_Visions_Flyer_Website_Ready.html','jacobie-visions-rpg-coming-soon-preview.html'],
 sections:['home','youth-ministry','teen-ministry','academy','campus-rp','creative-studio','fashion','contact'],
 missions:['campus-orientation','residence-hall','athletics','service-project','defensive-cybersecurity','creative-production'],
 ministry:{activities:['scripture-study','mentorship','service','music','prayer'],privateAdultMinorMessaging:false,publicMinorProfiles:false,moderationRequired:true},
 releaseRequirements:['originalWebsitePreserved','originalCharacterVerified','movementVerified','ministrySafeguardsVerified','routesVerified','accessibleControlsVerified']
} as const
export function jacobieReleaseReady(evidence:Partial<Record<typeof jacobieVisions.releaseRequirements[number],boolean>>) {
 return jacobieVisions.releaseRequirements.every(key=>evidence[key]===true)
}
