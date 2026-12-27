import {charger,indices} from './indices.js';
import {chercher,monde} from './lieux.js';
import {distanceKm} from './score.js';
let villes;
const chargerVilles=()=>villes??=fetch('https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_10m_populated_places_simple.geojson').then(r=>r.json()).then(g=>g.features.map(f=>({c:f.properties.iso_a2,p:[f.geometry.coordinates[1],f.geometry.coordinates[0]]}))).catch(e=>{villes=undefined;throw e});
export async function listePays(){
 const [g,v]=await Promise.all([charger(),chargerVilles()]),codes=new Set(v.map(x=>x.c));
 return g.features.map(f=>[f.properties.ISO_A2_EH,f.properties.NAME_FR]).filter(([c])=>codes.has(c)).sort((a,b)=>a[1].localeCompare(b[1],'fr'));
}
export async function tirerCinq(code,nom,token){
 let tirer=monde,echelle=1492,valide;
 if(code!=='monde'){
  const v=(await chargerVilles()).filter(x=>x.c===code).map(x=>x.p),lat=v.map(p=>p[0]),lng=v.map(p=>p[1]);
  echelle=Math.max(20,distanceKm({lat:Math.min(...lat),lng:Math.min(...lng)},{lat:Math.max(...lat),lng:Math.max(...lng)})/10);
  tirer=()=>v[Math.random()*v.length|0];
  valide=async i=>(await indices(i.lat,i.lng))?.pays===nom;
 }
 const lieux=[];for(let i=0;i<5;i++){const {id,lat,lng}=await chercher(tirer,token,valide);lieux.push({id,lat,lng})}
 return{lieux,echelle};
}
