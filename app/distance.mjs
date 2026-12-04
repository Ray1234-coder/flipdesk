import fs from 'node:fs';
const cities=JSON.parse(fs.readFileSync(new URL('./city-coordinates.json',import.meta.url),'utf8'));
function miles(a,b){const rad=x=>x*Math.PI/180,dlat=rad(b[0]-a[0]),dlon=rad(b[1]-a[1]);const h=Math.sin(dlat/2)**2+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dlon/2)**2;return 3958.7613*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));}
export function listingDistance(l){
 const location=String(l.location||'').trim().toLowerCase().replace(/\s+/g,' ');
 const point=cities[location];if(!point)return null;
 const origins=[['Ann Arbor',cities['ann arbor, mi']],['Jericho',cities['jericho, ny']]];
 const candidates=origins.map(([origin,coords])=>({origin,miles:Math.round(miles(coords,point)),approximate:true}));
 return candidates.sort((a,b)=>a.miles-b.miles)[0];
}
