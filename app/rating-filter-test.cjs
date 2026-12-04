const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync(require('path').join(__dirname,'app.js'),'utf8');
new vm.Script(html);
const source=html.match(/function matchesAIRating\(l,value\)\{[^\n]+/)[0];
const ctx={aiRating:l=>l.aiReview?.score??null};vm.createContext(ctx);vm.runInContext(source,ctx);
const listings=[2,3,4,5].map(score=>({aiReview:{score}}));
for(const [filter,expected] of [['exact3',[3]],['exact4',[4]],['3',[3,4,5]],['4',[4,5]],['0',[2,3,4,5]]]){
 assert.deepEqual(listings.filter(l=>ctx.matchesAIRating(l,filter)).map(l=>l.aiReview.score),expected);
}
assert.equal(ctx.matchesAIRating({},'exact3'),false);
console.log('PASS: exact and minimum AI rating filters, unrated listings, inline script syntax.');
