// Voice command preview: no arbitrary shell, tokens, provider calls or production actions.
(()=>{'use strict';
const host=document.getElementById('voice-command');if(!host)return;
const routes=[
 {id:'build-status',pattern:/^(show|watch|open) (the )?(streetverse )?(build|build status|development)$/i,url:'https://github.com/jgoldie1/Amm-project-/actions/workflows/streetverse-independent-cycle.yml',label:'Open authorized build status'},
 {id:'build-request',pattern:/^(build streetverse|run (the )?(build|regression|super vquantum))$/i,url:'https://github.com/jgoldie1/Amm-project-/actions/workflows/streetverse-independent-cycle.yml',label:'Open workflow controls; choose development branch and Run workflow if authorized'},
 {id:'release-review',pattern:/^(prepare deployment|deploy|review release)$/i,url:'https://github.com/jgoldie1/Amm-project-/pull/827/checks',label:'Open release review only; no deployment executed'},
 {id:'asset-editor',pattern:/^(open (the )?(glb|asset|material) editor)$/i,url:'/quantum-asset-studio.html',label:'Open local asset editor'}
];
const input=document.createElement('input');input.type='text';input.maxLength=160;input.setAttribute('aria-label','Development command');input.placeholder='Show build status';
const listen=document.createElement('button');listen.textContent='Talk to HoloGPT JARVIS';
const inspect=document.createElement('button');inspect.textContent='Review command';
const approve=document.createElement('button');approve.textContent='Confirm and open';approve.disabled=true;
const status=document.createElement('p');status.setAttribute('role','status');
let pending=null,recognizer=null;
function clear(){pending=null;approve.disabled=true}
input.addEventListener('input',clear);
inspect.onclick=()=>{clear();const cmd=input.value.trim().replace(/^jarvis[, ]+/i,'');pending=routes.find(r=>r.pattern.test(cmd))||null;approve.disabled=!pending;status.textContent=pending?pending.label:'Unsupported command. Use a listed command or type a new request.'};
approve.onclick=()=>{if(!pending)return;const url=pending.url;clear();window.open(url,'_blank','noopener,noreferrer');status.textContent='Requested opening the review page. No build or deployment was authorized by this page.'};
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
listen.disabled=!Recognition;
listen.onclick=()=>{if(recognizer)return;clear();try{const r=new Recognition();recognizer=r;r.lang='en-US';r.continuous=false;r.interimResults=false;r.onresult=e=>{input.value=String(e.results[0][0].transcript).slice(0,160);status.textContent='Transcript ready. Review before confirming.'};r.onerror=()=>{status.textContent='Voice unavailable. Type your command.'};r.onend=()=>{recognizer=null;listen.disabled=false};listen.disabled=true;r.start()}catch{recognizer=null;listen.disabled=false;status.textContent='Voice unavailable. Type your command.'}};
window.addEventListener('pagehide',()=>{try{recognizer?.abort()}catch{}});
const help=document.createElement('p');help.textContent='Optional browser speech recognition may use your browser provider. No always-on listening. Commands: show build status; run regression; open GLB editor; prepare deployment. This is a deterministic command router, not a connected AI model.';
host.append(help,input,listen,inspect,approve,status);
})();