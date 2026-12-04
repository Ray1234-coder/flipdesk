export const models=[
 ['ps5-original-disc-825','PS5 original Disc 825GB'],['ps5-original-digital-825','PS5 original Digital 825GB'],
 ['ps5-slim-disc-1000','PS5 Slim Disc 1TB'],['ps5-slim-digital-1000','PS5 Slim Digital 1TB'],
 ['ps5-slim-digital-825','PS5 Slim Digital 825GB'],['ps5-pro-2000','PS5 Pro 2TB'],
 ['xbox-series-x-disc-1000','Xbox Series X Disc 1TB'],['xbox-series-x-digital-1000','Xbox Series X Digital 1TB'],
 ['xbox-series-x-disc-2000','Xbox Series X Disc 2TB']
].map(([key,name])=>({key,name}));
export function conditionKey(value){const s=String(value||'').toLowerCase();if(/like[ -]?new|excellent/.test(s))return 'used-like-new';if(s==='new')return 'new';if(s==='used-good'||/used\s*[-–]\s*good/.test(s))return 'used-good';return null;}
export function profileFor(listing){
 const manual=listing.resaleProfile;
 if(manual)return {modelKey:models.some(x=>x.key===manual.modelKey)?manual.modelKey:null,condition:conditionKey(manual.condition),controllers:Number.isInteger(manual.controllers)?manual.controllers:null};
 const text=String(listing.model||listing.aiReview?.model||'').toLowerCase();
 let modelKey=null;
 // No guessing from ambiguous model/storage text, seller questions or risk descriptions.
 if(!/unverified|unidentified|unconfirmed|uncertain|may be|rather than|not (?:confirmed|established)|cannot confirm|storage.{0,25}unknown/.test(text)){
  const tb=/\b1\s*tb\b|\b1000\s*gb\b/.test(text),gb825=/\b825\s*gb\b/.test(text),tb2=/\b2\s*tb\b/.test(text);
  if(/ps5|playstation\s*5/.test(text)){
   const disc=/disc edition|disc model|with.{0,20}disc drive|disc drive.{0,25}included|disc-drive add-on included/.test(text),digital=/digital/.test(text);
   if(/slim/.test(text)&&disc&&tb)modelKey='ps5-slim-disc-1000';
   else if(/slim/.test(text)&&digital&&!disc&&(tb||gb825))modelKey='ps5-slim-digital-'+(tb?'1000':'825');
   else if(/original|cfi-1[012]/.test(text)&&gb825&&disc)modelKey='ps5-original-disc-825';
   else if(/original|cfi-1[012]/.test(text)&&gb825&&digital&&!disc)modelKey='ps5-original-digital-825';
   else if(/\bpro\b/.test(text)&&tb2)modelKey='ps5-pro-2000';
  }else if(/xbox\s+series\s+x/.test(text)&&(tb||tb2))modelKey='xbox-series-x-'+(/digital/.test(text)?'digital':'disc')+'-'+(tb2?'2000':'1000');
 }
 const description=String(listing.description||'').toLowerCase();
 const controllers=/no controller|without.{0,12}controller/.test(description)?0:/two controllers|2 controllers/.test(description)?2:/controller (?:included|is included)|comes with (?:a |one )?controller|includes (?:a |one )?controller/.test(description)?1:null;
 return {modelKey,condition:conditionKey(listing.condition),controllers};
}
export function ebayItemId(url){try{const u=new URL(url);if(!/^(www\.)?ebay\.com$/.test(u.hostname))return null;return u.pathname.match(/^\/itm\/(?:[^/]+\/)?(\d{9,15})\/?$/)?.[1]||null;}catch{return null;}}
export function validateSale(input){
 const id=ebayItemId(input.sourceUrl);if(!id)throw Error('Use an eBay.com item link, not a search page.');
 if(!models.some(x=>x.key===input.modelKey))throw Error('Choose the exact comparable model and capacity.');
 if(!conditionKey(input.condition))throw Error('Choose the comparable condition.');
 if(!Number.isInteger(input.controllers)||input.controllers<0||input.controllers>4)throw Error('Enter the included controller count (0–4).');
 if(typeof input.price!=='number'||!Number.isFinite(input.price)||input.price<=0)throw Error('Enter a positive item sale price.');
 if(!['confirmed','unknown-offer','asking'].includes(input.priceStatus))throw Error('Choose the price evidence.');
 if(!['charged','free','quote','unknown'].includes(input.shippingStatus))throw Error('Choose the shipping evidence.');
 if(input.shippingStatus==='free'&&input.shipping!==0)throw Error('Free shipping must be recorded as $0.');
 if(input.shipping!=null&&(typeof input.shipping!=='number'||!Number.isFinite(input.shipping)||input.shipping<0))throw Error('Shipping must be a nonnegative dollar amount or unknown.');
 const date=Date.parse(input.soldDate);if(!/^\d{4}-\d{2}-\d{2}$/.test(input.soldDate||'')||!Number.isFinite(date)||new Date(date).toISOString().slice(0,10)!==input.soldDate)throw Error('Enter a valid sold date.');
 if(input.soldDate>new Date().toISOString().slice(0,10))throw Error('Sold date cannot be in the future.');
 return {id,sourceUrl:'https://www.ebay.com/itm/'+id,title:String(input.title||'').slice(0,250),modelKey:input.modelKey,condition:conditionKey(input.condition),controllers:input.controllers,currency:'USD',kind:'completed',price:input.price,shipping:input.shipping??null,priceStatus:input.priceStatus,shippingStatus:input.shippingStatus,soldDate:input.soldDate,excluded:input.excluded===true,provenance:'User-recorded eBay sale; not independently verified'};
}
export function comparableSales(listing,records,{now=Date.now()}={}){
 const profile=profileFor(listing),rejected=[],matched=[],seen=new Set();
 for(const raw of records){
  const id=ebayItemId(raw.sourceUrl);let reason='';
  const age=(now-Date.parse(raw.soldDate))/86400000;
  if(!id)reason='Missing eBay item source';
  else if(seen.has(id))reason='Duplicate eBay item';
  else if(raw.excluded||raw.sample)reason='Excluded record';
  else if(raw.kind!=='completed'||raw.priceStatus!=='confirmed')reason='Sale price unconfirmed, asking price, or hidden Best Offer';
  else if(!['charged','free'].includes(raw.shippingStatus)||typeof raw.shipping!=='number'||!Number.isFinite(raw.shipping)||raw.shipping<0||raw.shippingStatus==='free'&&raw.shipping!==0)reason='Historical shipping unknown or only a current quote';
  else if(raw.currency!=='USD'||!Number.isFinite(raw.price)||raw.price<=0)reason='Invalid USD price';
  else if(!Number.isFinite(age)||age<0||age>90)reason='Outside the last 90 days';
  else if(!profile.modelKey||raw.modelKey!==profile.modelKey)reason='Different or unconfirmed console model/capacity';
  else if(!profile.condition||conditionKey(raw.condition)!==profile.condition)reason='Different or unconfirmed condition';
  else if(profile.controllers===null||raw.controllers!==profile.controllers)reason='Different or unconfirmed controller bundle';
  if(reason){rejected.push({id:id||null,title:raw.title||'',reason});continue;}
  seen.add(id);matched.push({...raw,id,sourceUrl:'https://www.ebay.com/itm/'+id,total:Math.round((raw.price+raw.shipping)*100)/100});
 }
 const totals=matched.map(x=>x.total).sort((a,b)=>a-b),median=totals.length?(totals[Math.floor((totals.length-1)/2)]+totals[Math.floor(totals.length/2)])/2:null;
 return {profile,comps:matched,rejected,count:matched.length,deliveredMedian:matched.length>=3?Math.round(median*100)/100:null,minimumRequired:3,source:'User-recorded sold evidence; not independently verified',soldSearchUrl:'https://www.ebay.com/sch/i.html?_nkw='+encodeURIComponent((models.find(x=>x.key===profile.modelKey)?.name||listing.title||'console')+' console')+'&LH_Sold=1&LH_Complete=1'};
}
export function createSoldStore(db){
 db.exec('CREATE TABLE IF NOT EXISTS sold_comps(id TEXT PRIMARY KEY,body TEXT)');let cached=null;
 return {list(){return cached??=db.prepare('SELECT body FROM sold_comps').all().map(r=>JSON.parse(r.body));},save(input){const sale=validateSale(input);db.prepare('INSERT OR REPLACE INTO sold_comps VALUES(?,?)').run(sale.id,JSON.stringify(sale));cached=null;return sale;}};
}
