'use strict';
/* ---------- OUTILS ---------- */
const $=i=>document.getElementById(i),{sin,cos,abs,min,max,floor,random,PI,hypot,sqrt,atan2,pow,round}=Math;
const SUF=['','k','M','Md','Bn','Bd','Tn','Td'];
function fmt(n){if(!isFinite(n))return'∞';if(n<1000)return String(floor(n+1e-6));let e=min(floor(Math.log10(n)/3+1e-9),400),v=n/pow(1000,e);const s=e<SUF.length?SUF[e]:String.fromCharCode(97+floor((e-SUF.length)/26)%26)+String.fromCharCode(97+(e-SUF.length)%26);return(v<10?(floor(v*100)/100).toFixed(2):v<100?(floor(v*10)/10).toFixed(1):floor(v)).toString().replace('.',',')+'\u00a0'+s}
const lisse=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const graine=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const maj=s=>s[0].toUpperCase()+s.slice(1),borne=(v,a,b)=>max(a,min(b,v));
const ICO={
 ouvrier:'M12 3a5 5 0 0 1 5 5H7a5 5 0 0 1 5-5zM6 8.500h12v1.600H6zM8.200 11h7.600a3.800 3.800 0 0 1-7.600 0zM4 21c0-4 3.500-5.500 8-5.500s8 1.500 8 5.500z',
 haut:'M12 3l8 8h-5v4H9v-4H4zM9 17h6v3H9z',
 agrandir:'M3 3h7L7.500 5.500 11 9 9 11 5.500 7.500 3 10zM21 3v7l-2.500-2.500L15 11l-2-2 3.500-3.500L14 3zM3 21v-7l2.500 2.500L9 13l2 2-3.500 3.500L10 21zM21 21h-7l2.500-2.500L13 15l2-2 3.500 3.500L21 14z',
 tour:'M6 3h2.500v2h2V3h3v2h2V3H18v6l-2 2v10H8V11L6 9z',maison:'M12 3l10 9h-3v9h-5v-6h-4v6H5v-9H2z',
 mur:'M2 5h9v4H2zM13 5h9v4h-9zM2 11h4v4H2zM8 11h8v4H8zM18 11h4v4h-4zM2 17h9v4H2zM13 17h9v4h-9z',
 billet:'M2 6h20v12H2zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM4.500 8.500v2h2v-2zM17.500 13.500v2h2v-2z',
 piece:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.500 5h3.500v10h-2.500V9.500H9z',
 eclair:'M13 2L4 14h6l-1 8 10-13h-7z',epee:'M21 3l-1 5-9 9-3-3 9-9zM6 13l5 5-1.500 1.500-1.800-1.800L4.500 21 3 19.500l3.300-3.200L4.500 14.500z',
 etoile:'M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z',
 fusee:'M12 2c4 3 5 7 5 11l3 3v4l-5-2H9l-5 2v-4l3-3c0-4 1-8 5-11zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
 main:'M7 11V6a1.500 1.500 0 0 1 3 0v4h1V4.500a1.500 1.500 0 0 1 3 0V10h1V6a1.500 1.500 0 0 1 3 0v8c0 4.500-2.500 7-6.500 7-3.500 0-5-1.500-7-5l-2-3.500c-.6-1.200 1-2.300 2-1.300z',
 sac:'M8 7V6a4 4 0 0 1 8 0v1h2.500l1.500 14H4L5.500 7zm2 0h4V6a2 2 0 0 0-4 0z',
 livre:'M4 3h13a3 3 0 0 1 3 3v15H7a3 3 0 0 1-3-3zm3 13a2 2 0 0 0 0 3h11v-3zM8 7v2h8V7z',
 horloge:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.200 4.500h2.400v5l3.500 2-1.200 2-4.700-2.700z',
 coeur:'M12 21C5 15.500 2 12 2 8.200A5.200 5.200 0 0 1 12 6a5.200 5.200 0 0 1 10 2.200C22 12 19 15.500 12 21z',
 caisse:'M3 7l9-4 9 4v10l-9 4-9-4zM11 11L5 8.500v7.300l6 2.600zm2 0v7.400l6-2.600V8.500z',
 charrette:'M3 5h3l1 2h14l-2.500 8H8L5.500 7H3zM10 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z'};
const S2={};function svg(n){return S2[n]||(S2[n]=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${ICO[n]}"/></svg>`)}
document.querySelectorAll('[data-i]').forEach(e=>{e.insertAdjacentHTML('afterbegin',svg(e.dataset.i))});
let enJeu=false;const Q={n:0,s:0,k:0,av:0,fige:0,chauffe:0}; // partie lancée ; niveau de qualité courant
const V3=THREE.Vector3;

/* iOS, jeu lancé depuis l'icône : la page démarre sous la barre d'état mais sa hauteur annoncée l'oublie, d'où une bande vide en bas.
   On prend alors la hauteur réelle de l'écran, et tout l'affichage se cale dessus. */
function hauteur(){const e=screen.height,m=e-innerHeight;return navigator.standalone&&innerWidth==screen.width&&m>0&&m<110?e:innerHeight}
// la page dépasse exprès l'écran (sinon iOS coupe le bas) ; on l'empêche de défiler
if(navigator.standalone){document.documentElement.classList.add('app');addEventListener('scroll',()=>{if(scrollY&&document.activeElement?.tagName!='TEXTAREA')scrollTo(0,0)})}
const calerHauteur=()=>document.documentElement.style.setProperty('--H',hauteur()+'px');calerHauteur();
