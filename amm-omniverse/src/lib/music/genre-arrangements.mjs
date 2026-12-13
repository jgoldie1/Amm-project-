// Original procedural sketches. Profiles are starting points, not faithful reproductions of a genre or artist.
const define=(tempo,chords,quality,groove,bass,lead,timbre,swing,drums)=>Object.freeze({
 tempo,chords:Object.freeze(chords),quality:Object.freeze(quality),groove,bass,lead:Object.freeze(lead),timbre,swing,drums
});
const profiles=Object.freeze({
 'gospel':define(100,[0,5,9,7],['maj7','maj7','min7','dom7'],'10101010','10101010',[12,7,9,4,7,9,12,14],'keys',.05,'backbeat'),
 'rnb-soul':define(84,[0,9,2,7],['maj7','min7','min7','dom7'],'10010100','10011010',[7,9,12,9,7,4,2,4],'soft',.13,'backbeat'),
 'hip-hop-trap':define(140,[0,8,3,10],['min','maj','maj','maj'],'10001000','10010010',[12,15,7,10,12,7,3,7],'pluck',0,'trap'),
 'pop':define(112,[0,7,9,5],['maj','maj','min','maj'],'10101010','10101010',[12,7,4,7,9,7,4,2],'keys',0,'backbeat'),
 'rock':define(126,[0,5,7,0],['power','power','power','power'],'11111111','11111111',[12,12,7,7,10,7,5,7],'bright',0,'rock'),
 'jazz':define(128,[2,7,0,9],['min7','dom7','maj7','dom7'],'10010010','10101010',[14,12,9,7,4,6,7,9],'soft',.28,'brush'),
 'blues':define(92,[0,5,0,7],['dom7','dom7','dom7','dom7'],'10101010','11111111',[0,3,5,6,7,10,7,5],'bright',.25,'backbeat'),
 'house-techno-edm':define(124,[0,3,8,10],['min','maj','maj','maj'],'01010101','01010101',[12,7,12,7,15,10,15,10],'synth',0,'four'),
 'afrobeats':define(104,[0,9,5,7],['maj','min','maj','maj'],'10010101','10100101',[12,9,7,4,7,9,4,2],'pluck',.04,'syncopated'),
 'amapiano':define(112,[0,5,3,7],['min7','min7','maj7','min7'],'10010100','10010011',[12,7,10,7,3,7,10,12],'soft',.08,'syncopated'),
 'reggae-dancehall':define(88,[0,5,7,5],['maj','maj','maj','maj'],'01010101','10001011',[7,7,9,7,4,2,4,7],'pluck',.06,'one-drop'),
 'funk':define(108,[0,5,0,7],['dom7','dom7','dom7','dom7'],'10110101','11011011',[7,10,12,10,7,3,5,7],'bright',.08,'syncopated'),
 'country':define(104,[0,5,0,7],['maj','maj','maj','maj'],'01010101','10101010',[4,7,12,7,4,2,7,4],'pluck',.03,'backbeat'),
 'latin':define(108,[0,5,7,0],['min7','min7','dom7','min7'],'10010010','10100101',[12,7,10,7,5,3,7,10],'keys',0,'clave'),
 'cinematic-orchestral':define(76,[0,8,3,10],['min','maj','maj','maj'],'10000000','10001000',[0,7,12,15,12,7,10,7],'pad',0,'cinematic'),
 'musical-theatre':define(116,[0,9,2,7],['maj','min','min7','dom7'],'10100101','10101010',[4,7,12,14,12,9,7,4],'keys',.06,'backbeat'),
 'lofi-ambient':define(70,[0,3,5,8],['min7','maj7','min7','maj7'],'10001000','10000010',[7,10,12,15,12,10,7,3],'pad',.14,'brush')
});
export const ARRANGEMENT_GENRES=Object.freeze(Object.keys(profiles));
export function getGenreArrangement(genre){
 if(typeof genre!=='string'||!Object.hasOwn(profiles,genre))throw Error('Unknown genre profile');
 return profiles[genre];
}
