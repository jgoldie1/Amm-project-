import fs from 'node:fs'

function verify(ci,bridge){
  function require(ok,message){if(!ok)throw Error(message);}
  function section(source,heading,indent){
    const lines=source.split(/\r?\n/);
    const prefix=" ".repeat(indent)+heading+":";
    const found=lines.map((l,i)=>l.startsWith(prefix)&&l.slice(prefix.length).trim()===""?i:-1).filter(i=>i>=0);
    require(found.length===1,"Missing or duplicate section: "+heading);
    const start=found[0]+1;
    let end=start;
    while(end<lines.length&&(!lines[end].trim()||lines[end].trimStart().startsWith("#")||lines[end].search(/\S/)>indent))end++;
    return lines.slice(start,end).join("\n");
  }
  function branches(source,event,expected){
    const trigger=section(section(source,"on",0),event,2);
    const list=trigger.match(/^    branches: \[([^\]\n]+)\]\s*$/m);
    require(list,"Missing explicit branches: "+event);
    const names=list[1].split(",").map(x=>x.trim());
    for(const name of expected)require(names.includes(name),"Missing "+event+" branch: "+name);
  }
  function safeWorkflow(source){
    require(!/^\s*pull_request_target\s*:/m.test(source),"Privileged PR trigger prohibited");
    require(/^permissions:\n  contents: read\s*$/m.test(source),"Read-only workflow permissions required");
    require(!/^\s*[\w-]+:\s*write\s*$/m.test(source),"Write permissions prohibited in diagnostic CI");
    require(!/^\s*continue-on-error:\s*(?!false\s*$).+/m.test(source),"Validation errors must not be ignored");
    const steps=source.split(/(?=^      - name:)/m).filter(s=>/^        uses: actions\/checkout@/m.test(s));
    require(steps.length>0,"Checkout missing");
    for(const step of steps)require(/^          persist-credentials: false\s*$/m.test(step),"Every checkout must disable credential persistence");
    return steps.length;
  }
  const foundation="foundation/aaa-golden-order-world-rollout";
  branches(ci,"push",["main",foundation]);
  branches(ci,"pull_request",["main",foundation]);
  branches(bridge,"push",[foundation]);
  branches(bridge,"pull_request",["main",foundation]);
  require(safeWorkflow(ci)===2,"Expected two CI checkout steps");
  require(safeWorkflow(bridge)===1,"Expected one diagnostic checkout");
  const jobs=section(ci,"jobs",0);
  const gate=section(jobs,"release-gate",2);
  require(/^    needs: \[root-platform, omniverse-app\]\s*$/m.test(gate),"Release gate must require both validation lanes");
  require(gate.includes('test "$ROOT_RESULT" = "success"')&&gate.includes('test "$OMNIVERSE_RESULT" = "success"'),"Release gate must require both successful results");
  const deploy=section(jobs,"production-deploy",2);
  require(/^    if: \$\{\{ github\.event_name == 'push' && github\.ref == 'refs\/heads\/main' \}\}\s*$/m.test(deploy),"Production requires direct main push");
  require(/^    needs: \[release-gate\]\s*$/m.test(deploy),"Production must depend on release gate");
  require(/^    uses: \.\/\.github\/workflows\/deploy-tryamm-production\.yml\s*$/m.test(deploy),"Production must use approved deployment workflow");
  require(!/^\s*secrets:\s*inherit\s*$/m.test(bridge),"Bridge must not inherit secrets");
  require(!/^\s*uses: .*deploy.*\.ya?ml\s*$/m.test(bridge),"Bridge must not deploy");
  const call=/^\s*(?:run: )?node test\/ci-release-boundary-contract\.mjs\s*$/m;
  require(call.test(ci)&&call.test(bridge),"Both workflows must execute the shared regression");
  require(bridge.includes("'test/ci-release-boundary-contract.mjs'"),"Regression changes must trigger bridge PR checks");
}

function runRegressions(ci,bridge){
  verify(ci,bridge);
  const mutations=[
    ["missing foundation push",ci.replace("branches: [main, developer-vic, foundation/aaa-golden-order-world-rollout]","branches: [main, developer-vic]"),bridge],
    ["privileged PR trigger",ci.replace("  pull_request:","  pull_request_target:"),bridge],
    ["missing main PR coverage",ci.replace("  pull_request:\n    branches: [main, developer-vic, foundation/aaa-golden-order-world-rollout]","  pull_request:\n    branches: [developer-vic, foundation/aaa-golden-order-world-rollout]"),bridge],
    ["persisted checkout credential",ci.replace("persist-credentials: false","persist-credentials: true"),bridge],
    ["write permission",ci.replace("contents: read","contents: write"),bridge],
    ["ignored validation",ci.replace("    timeout-minutes: 20","    continue-on-error: true\n    timeout-minutes: 20"),bridge],
    ["missing validation lane",ci.replace("needs: [root-platform, omniverse-app]","needs: [root-platform]"),bridge],
    ["missing successful result check",ci.replace('test "$ROOT_RESULT" = "success"','echo "$ROOT_RESULT"'),bridge],
    ["unrestricted production",ci.replace("github.event_name == 'push' && github.ref == 'refs/heads/main'","always()"),bridge],
    ["bypassed release gate",ci.replace("needs: [release-gate]","needs: [root-platform]"),bridge],
    ["bridge loses regression",ci,bridge.replace("node test/ci-release-boundary-contract.mjs","echo skipped")],
    ["bridge stores credentials",ci,bridge.replace("persist-credentials: false","persist-credentials: true")],
    ["bridge privileged event",ci,bridge.replace("  pull_request:","  pull_request_target:")],
    ["bridge loses PR coverage",ci,bridge.replace("  pull_request:\n    branches: [main, foundation/aaa-golden-order-world-rollout]","  pull_request:\n    branches: [main]")],
    ["bridge inherits secrets",ci,bridge+"\n    secrets: inherit\n"]
  ];
  const result=[];
  for(const [name,a,b] of mutations){
    if(a===ci&&b===bridge)throw Error("Mutation did not change input: "+name);
    let rejected=false;try{verify(a,b);}catch{rejected=true;}
    if(!rejected)throw Error("Unsafe configuration accepted: "+name);
    result.push(name);
  }
  return result;
}

const ci = fs.readFileSync('.github/workflows/ci.yml', 'utf8')
const bridge = fs.readFileSync('.github/workflows/foundation-throughput-bridge.yml', 'utf8')
const passed = runRegressions(ci, bridge)
for (const name of passed) console.log('PASS rejected: ' + name)
console.log('CI release boundary contract: GREEN (' + (passed.length + 1) + ' checks)')
