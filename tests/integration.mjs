import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'flipdesk-clean-test-'));
const port=20000+Math.floor(Math.random()*20000),base='http://127.0.0.1:'+port;
const child=spawn(process.execPath,[path.join(root,'app','server.mjs')],{cwd:root,windowsHide:true,env:{...process.env,FLIP_DATA:path.join(temp,'data'),FLIP_STATE:path.join(temp,'state'),FLIP_PORT:String(port)}});
let errors='';child.stderr.on('data',d=>errors+=d);
try{
 let ready=false;
 for(let n=0;n<80;n++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}
 assert.ok(ready,'Clean server failed: '+errors);
 const html=await(await fetch(base)).text(),token=html.match(/const token='([^']+)'/)[1];
 assert.ok(html.includes('Connect')||html.includes('Notifications'));
 const initial=await(await fetch(base+'/api/state')).json();assert.equal(initial.listings.length,0);
 const phone=await(await fetch(base+'/api/phone')).json();assert.equal(phone.provider,'telegram');assert.equal(phone.telegram.connected,false);assert.equal(phone.enabled,false);assert.equal(phone.totals.dealsPublished,0);
 const post=(url,body,auth=true)=>fetch(base+url,{method:'POST',headers:{'Content-Type':'application/json',...(auth?{'x-flipdesk-token':token}:{})},body:JSON.stringify(body)});
 assert.equal((await post('/api/listing',{title:'PS5 fixture',price:250},false)).status,403);
 assert.equal((await post('/api/listing',[{title:'PS5 fixture',price:250}])).status,400);
 assert.equal((await post('/api/listing',{id:'fixture',title:'PS5 fixture',price:250})).status,200);
 const after=await(await fetch(base+'/api/state')).json();assert.equal(after.listings.length,1);assert.equal(Object.hasOwn(after.listings[0].analysis,'score'),false);
 assert.equal((await post('/api/outreach',{enabled:true})).status,404);
 assert.equal((await post('/api/phone/test',{})).status,400,'Unconnected Telegram must not send');
 const profile={modelKey:'ps5-slim-disc-1000',condition:'used-good',controllers:1};
 assert.equal((await post('/api/listing',{id:'fixture',title:'PS5 Slim',price:250,model:'PS5 Slim Disc 1TB',condition:'used-good',resaleProfile:profile})).status,200);
 for(let n=0;n<3;n++){
  const evidence={...profile,sourceUrl:'https://www.ebay.com/itm/'+(140000000000+n),soldDate:new Date().toISOString().slice(0,10),price:400+n*10,shipping:20,priceStatus:'confirmed',shippingStatus:'charged'};
  assert.equal((await post('/api/sold-comps',evidence)).status,200);
 }
 const valued=await(await fetch(base+'/api/state')).json();
 assert.equal(valued.soldComps.length,3);assert.ok(valued.compModels.length>=7);
 assert.equal(valued.listings[0].analysis.market.deliveredMedian,430);
 assert.equal(valued.listings[0].analysis.resale,387);
 assert.equal((await post('/api/sold-comps',{sourceUrl:'https://example.com/itm/123456789'})).status,400);
 console.log('PASS: clean installation startup, empty database, authentication, single-listing capture, removed seller endpoint, and Telegram connection gate.');
}finally{
 child.kill();await new Promise(resolve=>{if(child.exitCode!==null)return resolve();child.once('exit',resolve);});
 // Only the isolated temporary test directory is removed.
 fs.rmSync(temp,{recursive:true,force:true});
}
