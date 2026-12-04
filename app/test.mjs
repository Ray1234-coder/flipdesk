import {test} from 'node:test';import assert from 'node:assert/strict';import {defaults,analyze,economics} from './engine.mjs';
test('profit includes fees and all costs',()=>assert.deepEqual(economics(200,350,{transport:10,repairs:20,other:5,feePercent:10}),{fees:35,invested:235,profit:80,roi:34.04}));
const comp=(id)=>({model:'Xbox Series X 1TB disc',condition:'used-good',currency:'USD',price:350,shipping:0,soldDate:new Date().toISOString().slice(0,10),sourceUrl:'https://www.ebay.com/itm/'+(120000000000+id),kind:'completed',modelKey:'xbox-series-x-disc-1000',controllers:1,priceStatus:'confirmed',shippingStatus:'charged'});const listing={title:'Xbox Series X',price:200,model:'Xbox Series X 1TB disc',condition:'used-good',resaleProfile:{modelKey:'xbox-series-x-disc-1000',condition:'used-good',controllers:1},localPickup:true,workingConfirmed:true,driveMinutes:20,comps:[comp(1),comp(2),comp(3)]};
test('sourced sample fixtures exercise eligibility gate',()=>assert.equal(analyze(listing,defaults).eligible,true));
test('Xbox budget remains 400',()=>assert.equal(defaults.categories[0].maxPrice,400));
test('asking prices never count',()=>assert.equal(analyze({...listing,comps:listing.comps.map(c=>({...c,kind:'asking'}))},defaults).eligible,false));
test('duplicates do not inflate confidence',()=>assert.equal(analyze({...listing,comps:[comp(1),comp(1),comp(1)]},defaults).compCount,1));
test('unknown drive, nonworking, samples and stale comps never alert',()=>{for(const change of [{driveMinutes:null},{workingConfirmed:false},{sample:true},{comps:listing.comps.map(c=>({...c,soldDate:'2020-01-01'}))}])assert.equal(analyze({...listing,...change},defaults).eligible,false)});
test('wrong model comps are excluded',()=>assert.equal(analyze({...listing,model:'Xbox Series S',resaleProfile:null},defaults).compCount,0));
test('risk language blocks eligibility',()=>assert.equal(analyze({...listing,description:'deposit with gift card'},defaults).eligible,false));
test('Jericho PS5 budget is separate from Ann Arbor and still strictly below 400',()=>{
 const cfg=structuredClone(defaults);cfg.categories[1].maxPrice=300;cfg.categories[1].searchBudgets={ps5_jericho:399};
 const l={...listing,title:'PS5 Slim',model:'PS5 Slim disc',price:350,comps:listing.comps.map(c=>({...c,model:'PS5 Slim disc',price:600}))};
 assert.equal(analyze({...l,searchKey:'ps5_jericho'},cfg).eligible,true);
 assert.equal(analyze({...l,searchKey:'ps5'},cfg).eligible,false);
 assert.equal(analyze({...l,searchKey:'ps5_jericho',price:400},cfg).eligible,false);
});
