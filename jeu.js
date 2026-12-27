import {distanceKm,points} from './score.js';
import {indices} from './indices.js';
import {listePays,tirerCinq} from './pays.js';
import {active,db,classement} from './salle.js';
import {enregistrer} from './compte.js';
import boite from './jeton.js';
import {dechiffrer} from './secret.js';
const $=id=>document.getElementById(id),el=(tag,texte)=>Object.assign(document.createElement(tag),{textContent:texte});
const COULEURS={Turquoise:'#2ee6c5',Orange:'#ff9f43',Violet:'#b28dff',Jaune:'#ffd93d'},uid=Math.random().toString(36).slice(2,10);
let viewer,token,partie,salle,manche,total,lieu,choix,phase='',minuteur,sondage,partage=false;
try{$('jeton').value=localStorage.jeton||''}catch{}
const champ=$('jeton').closest('label'),note=document.querySelector('#accueil small');
if(boite){let secret=location.hash.slice(1);try{secret=secret||localStorage.secret}catch{}
 if(secret)try{$('jeton').value=await dechiffrer(boite,secret);partage=true;localStorage.secret=secret}catch{}}
champ.hidden=note.hidden=!!$('jeton').value;
const carte=L.map('carte',{worldCopyJump:true}).setView([20,0],1),calque=L.layerGroup().addTo(carte);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(carte);
new ResizeObserver(()=>carte.invalidateSize()).observe($('carte'));
const barre=el('div'),fiche=el('div'),equipes=el('p');barre.id='barre';fiche.id='indices';barre.hidden=fiche.hidden=true;$('resultat').before(barre);$('resultat').after(equipes,fiche);
const point=(p,c,nom)=>{const m=L.circleMarker(p,{radius:8,color:'#0b1730',weight:3,fillColor:c,fillOpacity:1}).addTo(calque);if(nom)m.bindTooltip(el('span',nom),{permanent:true})};
carte.on('click',e=>{if(phase!=='jeu')return;choix=e.latlng.wrap();calque.clearLayers();point(choix,'#2ee6c5');$('action').disabled=false});
$('groupe').onchange=()=>{const g=$('groupe').value;$('champs').hidden=!g;$('ligneCode').hidden=g!=='rejoindre';recherche.disabled=$('mode').disabled=$('temps').disabled=g==='rejoindre'};
const recherche=Object.assign(el('input'),{type:'search',placeholder:'Rechercher un pays…',ariaLabel:'Rechercher un pays'});$('mode').closest('label').before(recherche);
const simple=t=>t.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();let pays=[];
recherche.oninput=()=>{const q=simple(recherche.value.trim()),t=pays.filter(([,n])=>simple(n).includes(q)).sort((a,b)=>simple(b[1]).startsWith(q)-simple(a[1]).startsWith(q));
 $('mode').replaceChildren(new Option('Monde','monde'),...t.map(([c,n])=>new Option(n,c)));if(q&&t.length)$('mode').selectedIndex=1};
listePays().then(l=>{pays=l;recherche.oninput()}).catch(()=>$('erreur').textContent='Liste des pays indisponible.');
function accueil(msg=''){clearInterval(minuteur);clearInterval(sondage);phase='';$('charge').hidden=true;$('erreur').textContent=msg;if(msg.startsWith('Jeton'))champ.hidden=note.hidden=false;if(!$('accueil').open)$('accueil').showModal()}
$('accueil').oncancel=e=>e.preventDefault();
const message=e=>({JETON:'Jeton refusé par Mapillary.',QUOTA:'Quota atteint, réessayez plus tard.',VIDE:'Pas assez d’images 360° pour cette carte. Essayez un autre pays.',BASE:'La base des rooms refuse la connexion.'}[e.message]||'Chargement impossible. Vérifiez la connexion.');
$('jouer').onclick=async()=>{
 token=$('jeton').value.trim();const g=$('groupe').value,pseudo=$('pseudo').value.trim();
 if(!token.startsWith('MLY|'))return $('erreur').textContent='Collez un jeton qui commence par MLY|';
 if(g&&!active)return $('erreur').textContent='Les rooms ne sont pas encore activées (base.js).';
 if(g&&!pseudo)return $('erreur').textContent='Choisissez un pseudo.';
 if(!partage)try{localStorage.jeton=token}catch{}
 $('jouer').disabled=true;$('erreur').textContent='Préparation…';
 try{
  salle=g?{hote:g==='creer',pseudo,equipe:$('equipe').value,code:g==='creer'?Math.random().toString(36).slice(2,7).toUpperCase():$('code').value.trim().toUpperCase()}:null;
  if(g==='rejoindre'){const d=/^[A-Z0-9]{5}$/.test(salle.code)&&await db(salle.code);if(!d?.partie)return $('erreur').textContent='Aucune room avec ce code.';partie=d.partie;manche=d.manche-1}
  else{const s=$('mode');partie={...await tirerCinq(s.value,s.selectedOptions[0].text,token),temps:+$('temps').value};manche=0;if(salle)await db(salle.code,{partie,manche:1})}
  total=0;$('accueil').close();if(salle)sondage=setInterval(suivre,2500);suivante();
 }catch(e){$('erreur').textContent=message(e)}finally{$('jouer').disabled=false}
};
const entete=()=>$('etat').textContent=`${salle?`Room ${salle.code} · `:''}Manche ${manche}/5 · ${total} pts`;
async function suivante(){
 phase='charge';manche++;choix=null;calque.clearLayers();carte.setView([20,0],1);barre.hidden=fiche.hidden=true;equipes.textContent='';
 $('charge').hidden=false;$('action').disabled=true;$('action').textContent='Valider';$('chrono').textContent='';
 $('resultat').textContent='Cliquez sur la carte pour placer votre repère.';entete();lieu=partie.lieux[manche-1];
 try{viewer?.remove();viewer=new mapillary.Viewer({accessToken:token,container:'mly',component:{cover:false,zoom:true}});await viewer.moveTo(lieu.id)}
 catch(e){return accueil(message(e))}
 $('charge').hidden=true;phase='jeu';
 if(partie.temps){const fin=Date.now()+partie.temps*1000,t=()=>{const r=Math.max(0,Math.ceil((fin-Date.now())/1000));$('chrono').textContent=r+' s';if(!r&&phase==='jeu')valider()};minuteur=setInterval(t,500);t()}
}
async function valider(){
 clearInterval(minuteur);phase='fin';calque.clearLayers();const n=manche,l=lieu,vrai=L.latLng(l.lat,l.lng);point(vrai,'#ffffff','Le vrai lieu');
 let pts=0,texte='Temps écoulé sans repère : 0 point.';
 if(choix){const km=distanceKm(choix,vrai);pts=points(km,partie.echelle);point(choix,salle?COULEURS[salle.equipe]:'#2ee6c5',salle?salle.pseudo:'Vous');
  L.polyline([choix,vrai],{color:'#0b1730',dashArray:'6 6'}).addTo(calque);carte.fitBounds([choix,vrai],{padding:[40,40],maxZoom:14});texte=`${pts} pts, à ${km<10?km.toFixed(2):Math.round(km)} km.`}
 else carte.setView(vrai,5);
 total+=pts;entete();if(n===5)enregistrer(total).catch(()=>equipes.textContent='Score non enregistré sur le compte.');barre.hidden=false;barre.style.setProperty('--gain',pts/50+'%');
 $('resultat').textContent=texte+(n===5?` Score final : ${total} / 25000.`:'');
 bouton();
 if(salle)db(`${salle.code}/rep/${n}/${uid}`,{nom:salle.pseudo,equipe:salle.equipe,pts,...(choix&&{lat:choix.lat,lng:choix.lng})}).catch(()=>equipes.textContent='Réponse non envoyée.');
 fiche.hidden=false;fiche.textContent='Recherche des indices…';let r;try{r=await indices(l.lat,l.lng)}catch{}
 if(n!==manche||phase!=='fin')return;
 if(!r)return fiche.textContent='Indices indisponibles.';
 const ul=el('ul');ul.append(...r.liste.map(t=>el('li',t)));fiche.replaceChildren(el('h2',r.pays),ul,el('small',r.liste.length?'Repères généraux du pays, pas forcément visibles ici.':'Pas encore d’indices pour ce pays.'));
}
function bouton(){const attend=salle&&!salle.hote&&manche<5;$('action').disabled=attend;$('action').textContent=manche===5?'Rejouer':attend?'En attente de l’hôte…':'Manche suivante'}
async function suivre(){
 let d;try{d=await db(salle.code)}catch{return}
 if(!d||phase==='charge')return;
 if(!salle.hote&&d.manche>manche){clearInterval(minuteur);manche=d.manche-1;return suivante()}
 if(phase!=='fin')return;
 const rep=Object.entries(d.rep?.[manche]||{});
 for(const[id,r]of rep)if(id!==uid&&r.lat!=null&&!vus.has(manche+id)){vus.add(manche+id);point([r.lat,r.lng],COULEURS[r.equipe],r.nom)}
 equipes.textContent=`${rep.length} réponse(s). Équipes : ${classement(d.rep)}`;
}
const vus=new Set();
$('action').onclick=async()=>{
 if(phase==='jeu')return valider();
 if(manche===5){vus.clear();return accueil()}
 if(salle){$('action').disabled=true;try{await db(salle.code+'/manche',manche+1)}catch{return bouton()}}
 suivante();
};
$('retour').onclick=()=>lieu&&viewer.moveTo(lieu.id).catch(()=>{});
addEventListener('resize',()=>viewer?.resize());addEventListener('hashchange',()=>location.reload());
accueil(boite&&!$('jeton').value?'Lien incomplet : demandez le lien à votre professeur.':'');
