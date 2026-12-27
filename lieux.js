import {VectorTile} from 'https://cdn.jsdelivr.net/npm/@mapbox/vector-tile@2.0.3/+esm';
import Pbf from 'https://cdn.jsdelivr.net/npm/pbf@4.0.1/+esm';
// Zones de recherche (lat,lng) : l'image est ensuite tirée au hasard autour.
const Z={
france:'48.85,2.35 45.76,4.84 43.3,5.37 43.6,1.44 44.84,-.58 47.22,-1.55 48.11,-1.68 48.57,7.75 50.63,3.06 45.78,3.08 48.39,-4.49 47.32,5.04 45.19,5.72 43.7,7.27',
europe:'51.5,-.12 40.42,-3.7 38.72,-9.14 41.9,12.5 52.52,13.4 52.37,4.9 59.33,18.07 60.17,24.94 50.08,14.44 52.23,21.01 47.5,19.04 37.98,23.73 44.43,26.1 46.05,14.5 64.15,-21.94 53.35,-6.26 55.95,-3.19 46.95,7.45 56.95,24.1 45.81,15.98',
afrique:'-33.92,18.42 -26.2,28.04 -1.29,36.82 30.04,31.24 33.57,-7.59 14.72,-17.47 5.6,-.19 -18.88,47.51 -6.79,39.21 36.8,10.18 -22.56,17.08',
asie:'35.68,139.69 37.57,126.98 13.75,100.5 1.35,103.82 -6.2,106.85 14.6,120.98 28.61,77.21 12.97,77.59 41.01,28.98 25.2,55.27 43.24,76.89 47.92,106.92 25.03,121.56 31.77,35.21 21.03,105.85 3.14,101.69',
amerique_nord:'40.71,-74 34.05,-118.24 41.88,-87.63 29.76,-95.37 47.6,-122.33 43.65,-79.38 45.5,-73.57 49.28,-123.12 19.43,-99.13 9.93,-84.08 39.74,-104.99 61.22,-149.9',
amerique_sud:'-23.55,-46.63 -34.6,-58.38 -33.45,-70.67 -12.05,-77.04 4.71,-74.07 -.18,-78.47 -16.5,-68.15 -34.9,-56.16 -8.05,-34.9 -25.43,-49.27',
oceanie:'-33.87,151.21 -37.81,144.96 -27.47,153.03 -31.95,115.86 -34.93,138.6 -36.85,174.76 -43.53,172.64 -41.29,174.78'};
const hasard=t=>t[Math.floor(Math.random()*t.length)];
let vus=[];try{vus=JSON.parse(localStorage.vus||'[]')}catch{}
async function tuile(lat,lng,token){
 const n=2**14,x=Math.floor((lng+180)/360*n),y=Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n);
 const r=await fetch(`https://tiles.mapillary.com/maps/vtp/mly1_public/2/14/${x}/${y}?access_token=${encodeURIComponent(token)}`,{signal:AbortSignal.timeout(12000)});
 if(r.status===401||r.status===403)throw new Error('JETON');
 if(r.status===429)throw new Error('QUOTA');
 if(!r.ok)return[];
 const c=new VectorTile(new Pbf(await r.arrayBuffer())).layers.image;if(!c)return[];
 const out=[];
 for(let i=0;i<c.length;i++){const f=c.feature(i),p=f.properties;
  if(!p.is_pano||!Number.isSafeInteger(p.id)||vus.includes(p.sequence_id))continue;
  const [lo,la]=f.toGeoJSON(x,y,14).geometry.coordinates;out.push({id:String(p.id),seq:p.sequence_id,lat:la,lng:lo});}
 return out;
}
export async function chercher(tirer,token,valide){
 for(let essai=0;essai<60;essai++){
  if(essai===30)vus=[];
  const [lat,lng]=tirer();
  let l=[];try{l=await tuile(lat+(Math.random()-.5)*.08,lng+(Math.random()-.5)*.1,token)}catch(e){if(e.message==='JETON'||e.message==='QUOTA')throw e}
  if(!l.length)continue;
  const s=hasard([...new Set(l.map(i=>i.seq))]),img=hasard(l.filter(i=>i.seq===s));
  if(valide&&!await valide(img))continue;
  vus=[...vus,s].slice(-300);try{localStorage.vus=JSON.stringify(vus)}catch{}return img;
 }
 throw new Error('VIDE');
}
const point=s=>s.split(',').map(Number);
export const monde=()=>point(hasard(Z[hasard(['europe','afrique','asie','amerique_nord','amerique_sud','oceanie'])].split(' ')));
