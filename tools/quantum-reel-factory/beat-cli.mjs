import {buildBeatCueSheet,beatCueCsv} from './beat-sync.mjs';
const [bpm,duration='300',beats='16',offset='0',format='csv']=process.argv.slice(2);
if(!bpm||!['csv','json'].includes(format))throw Error('Usage: node beat-cli.mjs BPM [seconds] [beats-per-cut] [first-beat-seconds] [csv|json]');
const p=buildBeatCueSheet({bpm:Number(bpm),duration:Number(duration),beatsPerCut:Number(beats),firstBeatSeconds:Number(offset)});
process.stdout.write(format==='csv'?beatCueCsv(p):JSON.stringify(p,null,2)+'\n');
