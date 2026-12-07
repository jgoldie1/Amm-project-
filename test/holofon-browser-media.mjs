import assert from 'node:assert/strict';
import express from 'express';
import {createServer} from 'node:http';
import {Server} from 'socket.io';
import {chromium} from 'playwright';
import {registerHoloConnect} from '../lib/holoconnect-signaling.js';
const app=express(), server=createServer(app), io=new Server(server);
app.use(express.static('public'));
registerHoloConnect(io,{authenticate:s=>['test-a','test-b','test-c'].includes(s.handshake.auth?.token)?{id:s.handshake.auth.token}:null});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']});
 const origin='http://127.0.0.1:'+server.address().port;
 const pages=[];
 for(const token of ['test-a','test-b','test-c']){
  const context=await browser.newContext({permissions:['camera','microphone']});
  await context.addInitScript(t=>localStorage.setItem('tryamm_token',t),token);
  const page=await context.newPage();
  await page.goto(origin+'/holofon-pilot.html');
  await page.locator('#consent').check();
  pages.push(page);
 }
 await pages[0].locator('#start').click();
 await pages[0].waitForFunction(()=>/^[a-f0-9]{48}$/.test(document.querySelector('#invite').value));
 const invite=await pages[0].locator('#invite').inputValue();
 for(const page of pages.slice(1)){
  await page.locator('#invite').fill(invite);
  await page.locator('#join').click();
  await page.waitForFunction(()=>!document.querySelector('#mic').disabled);
 }
 for(const page of pages){
  await page.waitForFunction(()=>{const videos=[...document.querySelectorAll('#videos video')];return videos.length===2&&videos.every(v=>v.videoWidth>0&&v.currentTime>0&&v.srcObject?.getAudioTracks().some(t=>t.readyState==='live'));},null,{timeout:45000});
  assert.equal(await page.locator('#videos video').count(),2);
 }
 await pages[2].locator('#end').click();
 for(const page of pages.slice(0,2))await page.waitForFunction(()=>document.querySelectorAll('#videos video').length===1);
 assert.equal(await pages[2].locator('#local').evaluate(v=>v.srcObject===null),true);
 console.log('PASS: three Chromium contexts received two remote video streams and live audio tracks each; departure cleanup verified.');
}finally{
 await browser?.close();
 await new Promise(resolve=>io.close(resolve));
}
