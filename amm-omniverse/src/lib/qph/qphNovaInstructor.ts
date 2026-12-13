export const NOVA_LESSONS={
 alphabet:{title:'Alphabet recognition',explanation:'Match the Paleo-Hebrew-compatible letter to the corresponding modern Hebrew letter. Read the letter name, then choose its modern form.',hint:'Compare the letter names, not just the shapes.'},
 vocabulary:{title:'Modern Hebrew vocabulary',explanation:'Read the modern Hebrew word and its transliteration. Match it to its English meaning. The Paleo script exercise is a consonantal mapping, not a verified ancient spelling.',hint:'Read the word again and compare the available meanings.'},
 coding:{title:'QPH coding',explanation:'Aleph stores a number. Beth adds two values and stores the result. Gimel prints a value. Use one instruction per line.',hint:'Store the first number, add the second number into a variable, then print that variable.'},
 complete:{title:'Learning milestone',explanation:'You completed these local practice challenges. Keep practicing and prepare your work for a mentor review.',hint:'Explain how your program works in your own words.'}
} as const;
export type NovaTopic=keyof typeof NOVA_LESSONS;
export function novaLesson(topic:unknown){
 if(typeof topic!=='string'||!Object.prototype.hasOwnProperty.call(NOVA_LESSONS,topic))throw Error('Unknown NOVA lesson');
 return NOVA_LESSONS[topic as NovaTopic];
}
