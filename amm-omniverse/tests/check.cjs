const assert=require('node:assert/strict'),inputs=[],nodes={}
global.document={getElementById:id=>nodes[id]??={append(){},querySelectorAll:()=>inputs,checkValidity:()=>true},createElement(tag){const x={append(){},get valueAsNumber(){return this.defaultValue}};if(tag==='input')inputs.push(x);return x}}
eval(require('fs').readFileSync('public/mining.html','utf8').split('<script>')[1].split('</script>')[0])
assert.match(nodes.mine.innerHTML,/-\$425.44/)
inputs[0].defaultValue=100;nodes.calc.oninput()
assert.match(nodes.business.innerHTML,/2,811.04/)
module.exports=(async()=>{global.location={protocol:'file:'};await nodes.check.onclick();assert.match(nodes.status.textContent,/Offline/)
location.protocol='https:'
for(const [code,data,msg] of [[404,'Cannot GET',/Unexpected/],[200,'{"ok":true,"service":"TryAMM Creator Live + Music"}',/Health check passed/],[200,'<html>',/Unexpected/]]){
global.fetch=async()=>new Response(data,{status:code});await nodes.check.onclick();assert.match(nodes.status.textContent,msg)}
console.log('6 checks passed')})()
assert.match(nodes.scenarios.innerHTML,/-\$457.16/)
assert.match(nodes.scenarios.innerHTML,/-\$425.44/)
assert.match(nodes.scenarios.innerHTML,/-\$393.72/)
