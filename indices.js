// Repères généraux par pays (pas tirés de la photo affichée).
const T=`FR|droite|Français ; panneaux d'agglomération blancs bordés de rouge
GB|gauche|Anglais ; plaque arrière jaune ; distances en miles
IE|gauche|Panneaux bilingues irlandais et anglais
ES|droite|Espagnol (ou catalan, basque) ; ñ
PT|droite|Portugais ; ã, ç ; façades en azulejos
IT|droite|Italien ; panneaux STOP, mots en « -zione »
DE|droite|Allemand ; ß ; panneaux d'agglomération jaunes
NL|droite|Néerlandais (« ij ») ; nombreuses pistes cyclables ; plaques jaunes
SE|droite|Suédois ; å, ä, ö
FI|droite|Finnois : voyelles doublées ; souvent bilingue suédois
CZ|droite|Tchèque ; ř, ě, ů
PL|droite|Polonais ; ł, ż, ś
HU|droite|Hongrois ; ő, ű
GR|droite|Alphabet grec
RO|droite|Roumain ; ș, ț, ă
SI|droite|Slovène ; č, š, ž
IS|droite|Islandais ; þ, ð
CH|droite|Croix suisse ; allemand, français ou italien
LV|droite|Letton ; ā, ē, ņ
HR|droite|Croate ; č, ć, đ
ZA|gauche|Anglais et afrikaans
KE|gauche|Anglais et swahili ; terre souvent rouge
EG|droite|Écriture arabe ; climat désertique
MA|droite|Arabe, tifinagh et français
SN|droite|Français ; taxis jaune et noir à Dakar
GH|droite|Anglais ; végétation tropicale
MG|droite|Malgache et français
TZ|gauche|Swahili très présent
TN|droite|Arabe et français
NA|gauche|Anglais, parfois allemand ; paysages arides
JP|gauche|Kana et kanji ; petites voitures carrées
KR|droite|Alphabet hangul (cercles et traits)
TH|gauche|Écriture thaïe arrondie
SG|gauche|Anglais, chinois, malais, tamoul ; très urbain
ID|gauche|Indonésien en alphabet latin ; « Jalan » ; scooters
PH|droite|Anglais et filipino ; jeepneys
IN|gauche|Plusieurs écritures indiennes et anglais ; rickshaws
TR|droite|Turc ; ğ, ş, ı
AE|droite|Arabe et anglais ; désert et tours
KZ|droite|Cyrillique (kazakh et russe)
MN|droite|Cyrillique mongol (ө, ү) ; steppe
TW|droite|Chinois traditionnel ; nombreux scooters
IL|droite|Hébreu, arabe et anglais
PS|droite|Écriture arabe ; relief sec
VN|droite|Alphabet latin très accentué ; scooters
MY|gauche|Malais ; « Jalan »
US|droite|Anglais ; lignes centrales jaunes ; miles
CA|droite|Anglais ou français ; km/h ; lignes jaunes
MX|droite|Espagnol ; panneaux STOP marqués « ALTO »
CR|droite|Espagnol ; végétation tropicale
BR|droite|Portugais ; ã, ç ; panneaux « PARE »
AR|droite|Espagnol ; taxis noir et jaune à Buenos Aires
CL|droite|Espagnol ; cordillère des Andes
PE|droite|Espagnol ; côte désertique ou Andes
CO|droite|Espagnol ; taxis jaunes ; relief vert
EC|droite|Espagnol ; villes andines ; dollar américain
BO|droite|Espagnol ; haute altitude
UY|droite|Espagnol ; relief plat
AU|gauche|Anglais ; eucalyptus ; km/h
NZ|gauche|Anglais et māori ; collines vertes`;
const F=Object.fromEntries(T.split('\n').map(l=>{const[c,...r]=l.split('|');return[c,r]}));
let carte;
export const charger=()=>carte??=fetch('https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_50m_admin_0_countries.geojson').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{carte=undefined;throw e});
const dans=(x,y,a)=>a.reduce((d,[xi,yi],i)=>{const[xj,yj]=a.at(i-1);return (yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi?!d:d},false);
export async function indices(lat,lng){
 const pays=(await charger()).features;
 const contient=(x,y)=>pays.find(({geometry:g})=>(g.type==='Polygon'?[g.coordinates]:g.coordinates).some(([ext,...trous])=>dans(x,y,ext)&&!trous.some(t=>dans(x,y,t))));
 // Sur les côtes, le tracé simplifié peut placer le point en mer : on cherche juste à côté.
 let f=contient(lng,lat);
 for(const d of[.03,.08,.2])for(let k=0;!f&&k<8;k++)f=contient(lng+d*Math.cos(k*Math.PI/4),lat+d*Math.sin(k*Math.PI/4));
 if(!f)return null;
 const i=F[f.properties.ISO_A2_EH];
 return{pays:f.properties.NAME_FR,liste:i?[`On roule à ${i[0]}`,...i[1].split(' ; ')]:[]};
}
charger().catch(()=>{});
