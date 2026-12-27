// Comptes élèves : Firebase Authentication gère les mots de passe ; seul un jeton de session reste sur l'appareil.
import cle from './cle.js';
import base from './base.js';
const $=id=>document.getElementById(id);
let session;
async function appel(url,corps){
 const r=await fetch(url+'?key='+cle,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corps)}),d=await r.json();
 if(!r.ok)throw new Error(d.error?.message||'ERREUR');return d;
}
const garder=(uid,pseudo,refresh)=>{session={uid,pseudo,refresh};try{localStorage.session=JSON.stringify(session)}catch{}};
const oublier=()=>{session=null;try{delete localStorage.session}catch{}};
async function acces(){
 const d=await appel('https://securetoken.googleapis.com/v1/token',{grant_type:'refresh_token',refresh_token:session.refresh});
 garder(session.uid,session.pseudo,d.refresh_token);return d.id_token;
}
async function stats(corps){
 const url=`${base.replace(/\/$/,'')}/comptes/${session.uid}.json?auth=${await acces()}`;
 const r=await fetch(url,corps?{method:'PUT',body:JSON.stringify(corps)}:{});
 if(!r.ok)throw new Error('BASE');return r.json();
}
export async function enregistrer(score){
 if(!session)return;
 const s=await stats()||{parties:0,meilleur:0,total:0};
 await stats({parties:s.parties+1,meilleur:Math.max(s.meilleur,score),total:s.total+score});
 await montrer();
}
const zone=document.createElement('fieldset');zone.id='compte';
zone.innerHTML=`<legend>Mon compte</legend>
<div id="deconnecte"><input id="cPseudo" placeholder="Pseudo" maxlength="16" autocomplete="username" aria-label="Pseudo"><input id="cMdp" type="password" placeholder="Mot de passe (6 caractères min.)" autocomplete="current-password" aria-label="Mot de passe"><button id="cEntrer">Se connecter</button><button id="cCreer">Créer mon compte</button></div>
<div id="connecte" hidden><span id="cStats"></span><button id="cSortir">Se déconnecter</button></div><small id="cMsg" role="alert"></small>`;
if(cle&&base){$('erreur').before(zone);
 $('cEntrer').onclick=()=>entrer('signInWithPassword');$('cCreer').onclick=()=>entrer('signUp');
 $('cSortir').onclick=()=>{oublier();$('pseudo').value='';montrer()};
 try{session=JSON.parse(localStorage.session)}catch{}
 montrer();
}
async function entrer(action){
 const pseudo=$('cPseudo').value.trim().toLowerCase(),password=$('cMdp').value;
 if(!/^[a-z0-9_]{3,16}$/.test(pseudo))return $('cMsg').textContent='Pseudo : 3 à 16 lettres sans accent, chiffres ou _.';
 $('cMsg').textContent='Connexion…';
 try{
  const d=await appel('https://identitytoolkit.googleapis.com/v1/accounts:'+action,{email:pseudo+'@geopiste.example',password,returnSecureToken:true});
  garder(d.localId,pseudo,d.refreshToken);$('cMdp').value='';await montrer();
 }catch(e){const m=e.message;$('cMsg').textContent=m.startsWith('EMAIL_EXISTS')?'Ce pseudo est déjà pris.':m.startsWith('WEAK_PASSWORD')?'Mot de passe trop court (6 minimum).':m.startsWith('INVALID')?'Pseudo ou mot de passe incorrect.':'Connexion impossible.'}
}
async function montrer(){
 if(!cle||!base)return;
 $('deconnecte').hidden=!!session;$('connecte').hidden=!session;$('cMsg').textContent='';
 if(!session)return;
 $('pseudo').value=session.pseudo;$('cStats').textContent=session.pseudo;
 try{const s=await stats();if(s)$('cStats').textContent=`${session.pseudo} · ${s.parties} partie(s) · record ${s.meilleur} · total ${s.total}`}
 catch(e){if(/TOKEN|USER/.test(e.message)){oublier();montrer()}else $('cMsg').textContent='Statistiques indisponibles.'}
}
