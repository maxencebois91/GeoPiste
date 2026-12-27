import base from './base.js';
export const active=!!base;
export async function db(chemin,corps){
 const r=await fetch(`${base.replace(/\/$/,'')}/rooms/${chemin}.json`,corps===undefined?{}:{method:'PUT',body:JSON.stringify(corps)});
 if(!r.ok)throw new Error('BASE');return r.json();
}
// Score d'équipe : le meilleur repère de l'équipe à chaque manche.
export function classement(rep={}){
 const t={};for(const m of Object.values(rep)){const best={};for(const r of Object.values(m))best[r.equipe]=Math.max(best[r.equipe]||0,r.pts);for(const[e,p]of Object.entries(best))t[e]=(t[e]||0)+p}
 return Object.entries(t).sort((a,b)=>b[1]-a[1]).map(([e,p])=>`${e} : ${p}`).join(' · ');
}
