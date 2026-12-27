export function distanceKm(a,b){const r=Math.PI/180,h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lng-a.lng)*r/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(h)))}
export const points=(km,echelle)=>km<0.025?5000:Math.round(5000*Math.exp(-km/echelle));
