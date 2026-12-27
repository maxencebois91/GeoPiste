const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const oct=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const cle=(k,u)=>crypto.subtle.importKey('raw',k,'AES-GCM',false,[u]);
export async function chiffrer(jeton){
 const k=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await cle(k,'encrypt'),new TextEncoder().encode(jeton)));
 return{secret:b64(k),boite:b64(new Uint8Array([...iv,...c]))};
}
export async function dechiffrer(boite,secret){
 const d=oct(boite);
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},await cle(oct(secret),'decrypt'),d.slice(12)));
}
