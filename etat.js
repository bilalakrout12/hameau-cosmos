'use strict';
/* ---------- ÉTAT, SAUVEGARDE, FORMULES ---------- */
const CLE='hameau-cosmos',PLN=42;
// échelle des prix d'une ère à l'autre, bornée pour rester sous la limite des nombres
const ech=(i=S.ere)=>pow(10,i<=32?7.6*i:min(278,243.2+(i-32)));
const echV1=i=>pow(10,i<=10?5.6*i+.24*i*i:i<=26?80+10.4*(i-10):min(275,246.4+(i-26))); // échelle de la première version, pour convertir les anciennes parties
const dur=()=>S.ere<1?2.2:DUR*pow(1.18,min(S.ere-2,8));const DUR=6; // les grands paliers s'allongent d'ère en ère
const neuf=(gen=0)=>({v:2,gen,t:Date.now(),joue:0,ere:0,or:0,bi:0,rech:{},eres:{},stats:{rec:0,dep:0,pris:0,vend:0,ram:0,tue:0,am:0,vag:0,cmd:0,heros:0},ct:null,nc:0,ncmd:0,son:1,ombre:1,eff:1,evt:0,dif:0});
const neuveEre=()=>({z:[1,0,0,0,0,0,0,0,0],p:{},st:{},mk:{},vague:0,mon:0,mc:0,me:0,fini:0,inc:0,dec:{},da:0,cmd:null,sp:{},sta:null,req:null,hab:0,aide:0,vu:0,but:[0,0],pl:0,riv:0,glo:0,cof:0,res:[0,0,0,0,0,0,0,0]});
// à partir du deuxième monde, on n'arrive plus les mains vides : trois zones ouvertes et une première équipe
const DEPART={bu0:2,po0:1,m0:2,bu1:1,po1:1,m1:1,m2:1,po2:1,caisse:1,marche:1,to0:1,to1:1,mur:1};
function installer(e,n){e.z[1]=e.z[3]=1;for(const k in DEPART)e.p[k]=max(e.p[k]||0,DEPART[k]);return relier(e,n)}
const num=(v,d=0)=>typeof v=='number'&&isFinite(v)&&v>=0?v:d;
// niveau max de chaque amélioration du village : 10 partout, sauf effectifs et bâtiments simples
const MAXP={bu:5,po:4,so:6,ma:5,caisse:1,lo:5,en:5},maxDe=id=>MAXP[id]??MAXP[id.slice(0,2)]??10;
const maxEre=s=>max(0,...Object.keys(s.eres).map(Number)),maxR=(r,s=S)=>min(r.f,r.m+r.p*maxEre(s));
const coutR=(r,l=re(r.id))=>Math.ceil(r.b*pow(r.g,l));
function propre(o){ // relit une sauvegarde sans jamais faire confiance à son contenu
  if(!o||typeof o!='object'||!o.eres)return null;const s=neuf(num(o.gen)),vieux=num(o.v,1)<2;
  for(const k of['t','joue','ere','or','bi','nc','ncmd'])s[k]=num(o[k],s[k]);s.ere=floor(s.ere);s.son=o.son?1:0;s.ombre=vieux||o.ombre?1:0;s.eff=o.eff===0?0:1;s.evt=min(2,floor(num(o.evt)));s.dif=min(2,floor(num(o.dif)));
  for(const k in s.stats)s.stats[k]=num(o.stats?.[k]);
  for(const k of Object.keys(o.eres).slice(0,2000)){if(!/^\d+$/.test(k))continue;const a=o.eres[k],e=neuveEre();e.z=e.z.map((v,i)=>i?+!!a.z?.[i]:1);
    for(const q of Object.keys(a.p||{}).slice(0,80))if(/^[a-z]+\d?$/.test(q))e.p[q]=min(maxDe(q),floor(num(a.p[q])));
    for(const q of Object.keys(a.st||{}).slice(0,10))if(/^\d$/.test(q)&&Array.isArray(a.st[q]))e.st[q]=a.st[q].slice(0,3).map(v=>num(v));
    for(const q of['0','1'])if(a.mk?.[q])e.mk[q]={s:Array.from({length:8},(_,i)=>num(a.mk[q].s?.[i])),c:num(a.mk[q].c)};
    for(const q of['vague','mon','mc','me','fini','inc','da'])e[q]=num(a[q]);e.mon=min(5,floor(e.mon));e.da=min(9,floor(e.da));
    for(const q in DECRETS){const v=floor(num(a.dec?.[q]));if(v)e.dec[q]=min(v,99)}
    if(Array.isArray(a.cmd?.l)&&a.cmd.l.length){const l=a.cmd.l.slice(0,3).map(q=>({t:floor(num(q?.t)),n:max(1,floor(num(q?.n,1))),f:floor(num(q?.f))})).filter(q=>[1,3,4,6,7].includes(q.t));if(l.length)e.cmd={l}}
    for(const q of['m0','m1','m2','m3','m4','marche']){const v=floor(num(a.sp?.[q]));if(v==1||v==2)e.sp[q]=v}
    if(a.sta&&typeof a.sta=='object'){e.sta={};for(const q of['s','v','a','t','b','p'])e.sta[q]=num(a.sta[q])}
    if(+k>=1&&!e.fini&&e.mon<5)installer(e,+k);relier(e,+k);e.cof=num(a.cof);e.but=[0,1].map(q=>floor(num(a.but?.[q])));e.pl=min(PLN,floor(num(a.pl)));e.riv=num(a.riv);e.glo=min(10,floor(num(a.glo)));e.res=e.res.map((_,q)=>min(999,floor(num(a.res?.[q]))));
    e.hab=min(20,floor(num(a.hab)));e.aide=min(8,floor(num(a.aide)));e.vu=a.vu?1:0;
    if(a.req&&['apporte','bat','rec'].includes(a.req.k)&&[1,3,4,6,7].includes(a.req.t))e.req={k:a.req.k,t:a.req.t,n:max(1,floor(num(a.req.n,1))),f:floor(num(a.req.f)),i:floor(num(a.req.i))%10};
    if(vieux)e.inc*=ech(+k)/echV1(+k);s.eres[k]=e}
  if(vieux)s.or*=ech(s.ere)/echV1(s.ere);
  for(const r of RECH){const v=floor(num(o.rech?.[r.id])),m=maxR(r,s);if(v)s.rech[r.id]=min(v,m);if(vieux)for(let l=m;l<min(v,200);l++)s.bi+=coutR(r,l)} // niveaux au-delà du nouveau plafond : remboursés
  if(vieux)for(let l=0;l<min(6,num(o.rech?.aimant));l++)s.bi+=Math.ceil(4*pow(1.6,l));
  if(o.ct&&typeof o.ct.k=='string'&&CT[o.ct.k])s.ct={k:o.ct.k,n:num(o.ct.n,10),f:num(o.ct.f),r:num(o.ct.r,3)};
  return s}
const CT={rec:['Récoltes',30],vend:['Ventes',40],tue:['Ennemis battus',12],am:['Améliorations',4],vag:['Vagues gagnées',2],cmd:['Commandes',2],heros:['Battus par toi',6]};
let S;try{const brut0=localStorage.getItem(CLE);if(brut0){try{S=propre(JSON.parse(brut0));if(S&&num(JSON.parse(brut0).v,1)<2)localStorage.setItem(CLE+'-v1',brut0)}catch(e){localStorage.setItem(CLE+'-secours',brut0)}}}catch(e){} // copie de secours avant conversion
S=S||neuf();
let cloud=null,cloudPret=false,cloudT=0,cloudOcc=false;
const mieux=(a,b)=>a.gen!=b.gen?a.gen>b.gen:a.joue>b.joue;
function sauver(force){noterStocks();S.t=Date.now();try{localStorage.setItem(CLE,JSON.stringify(S))}catch(e){}
  if(cloudPret&&!cloudOcc&&(force||Date.now()-cloudT>45e3)){cloudT=Date.now();cloudOcc=true;cloud.set({j:JSON.stringify(S)}).catch(()=>{}).finally(()=>cloudOcc=false)}}
const E=()=>S.eres[S.ere]||(S.eres[S.ere]=S.ere>=1?installer(neuveEre(),S.ere):neuveEre());
const lv=id=>E().p[id]||0,re=id=>S.rech[id]||0,dec=id=>E().dec[id]||0;
const BASE=[1,5,1.5,13,0,2,30,0];
const mod=k=>ere(S.ere).mod[k]||1;
const nbMaisons=()=>[0,1,2,3,4,5].reduce((s,i)=>s+lv('ma'+i),0);
const etoiles=l=>(l>=5)+(l>=10); // paliers : les niveaux 5 et 10 doublent le prix du produit
const multM=(i,l=lv('m'+i))=>pow(i==2||i==4?1.17:1.22,l)*pow(2,etoiles(l))*spP('m'+i);
function valeurBase(t){switch(t){case 1:return BASE[1]*multM(0);case 3:return BASE[3]*multM(1);case 6:return BASE[6]*multM(3);
  case 4:return(valeurBase(1)+valeurBase(3))*2.1*multM(2);case 7:return(valeurBase(4)+valeurBase(6))*2.1*multM(4);default:return BASE[t]}}
const multPrix=()=>mod('prix')*(1+.1*re('negoce'))*(1+.08*nbMaisons())*(1+.08*lv('marche'))*(1+.2*dec('label'))*(1+.03*(E().hab||0))*(1+.03*(E().glo||0))*spP('marche');
const demande=t=>monde&&monde.mode&&monde.mode.t==t?2+dec('mode')+(E().sp?.marche==2?1:0):1;
const valeur=t=>valeurBase(t)*multPrix()*ech()*demande(t)*(monde?.fete>0?2:1)*loiVente();
const capSac=()=>floor((10+3*re('sac')+8*dec('poches'))*mod('sac'));
const vitesse=()=>6.2*(1+.06*re('vit'))*mod('vitesse');
const vitOuv=()=>3.7*(1+.08*re('chef'))*(1+.08*lv('lo'))*mod('ouvrier')*(1+.2*dec('equipe'))*bOuv();
const capOuv=()=>4+re('chariot')+lv('lo');
const rendement=()=>1+floor(re('chariot')/4); // objets par coup d'outil d'un récolteur
const capStock=()=>24+16*lv('en');
const MACH=[{z:0,e:[0],s:1,t:1.4},{z:1,e:[2],s:3,t:1.5},{z:3,e:[1,3],s:4,t:2},{z:5,e:[5],s:6,t:1.6},{z:6,e:[4,6],s:7,t:2.5}];
const cadence=(i,l=lv('m'+i))=>(1+.5*l)*(1+.12*lv('ce'))*(1+.06*re('ingen'))*mod('machine')*(1+.2*dec('cadence'))*spV('m'+i)*bMach()*kMach()/MACH[i].t; // produits par seconde
const debitMarche=(l=lv('marche'))=>2.4*mod('vente')*(1+.4*l)*(1+.03*nbMaisons())*(1+.4*dec('soldes'))*spV('marche')*bVente()*(loi(3)?2.2:1);
const capMk=()=>(50+15*lv('marche')+20*lv('en'))*(loi(3)||loi(1)?4:1);
const pvMur=(l=lv('mur'))=>150*pow(1.34,l)*(1+.2*re('macon'));
const bonusTir=()=>(1+.15*re('artil'))*(1+.08*lv('ex'))*(1+.3*dec('tours'));
const degTour=n=>8*pow(1.4,n-1)*bonusTir();
const degHeros=(l=lv('ar'))=>12*(1+.25*re('arme'))*pow(1.28,l);
const pvHeros=()=>100+25*re('vie');
const dureV=w=>pow(1.115,min(w,20))*pow(1.035,max(0,w-20)),dureE=()=>pow(1.35,min(S.ere,8))*pow(1.09,max(0,min(S.ere,30)-8));
const bes=k=>{const m=E().mon,f=1+.12*min(S.ere,40);return round((k?12+18*m:20+25*m)*f)}; // livraisons pour l'étape du projet
const colonies=()=>{let s=0;for(const k in S.eres)if(+k!=S.ere&&S.eres[k].fini)s+=S.eres[k].inc;return s*.12*(1+.25*re('herit'))};
const somme=a=>a.reduce((x,y)=>x+y,0),pmin=v=>v<10?v.toFixed(1).replace('.',','):fmt(v);
// valeur d'une formule si l'amélioration était un niveau plus haut
const avec=(id,f)=>{const p=E().p,v=p[id];p[id]=(v||0)+1;const r=f();if(v==null)delete p[id];else p[id]=v;return r};

/* ---------- MÉTIERS : une tenue par poste, reprise sur la dalle d'embauche ---------- */
const METIER={
 bu0:{c:0xd8433a,h:0x8e2a26,o:{barbe:0x6b3f22,ceint:0x3a2a20}},bu1:{c:0xf0b429,h:0xffd23f,o:{gilet:0x5b6472,pant:0x4a4f5a}},bu3:{c:0x57a845,h:0xe8c874,o:{salopette:0x3f6fae,pant:0x3f6fae}},
 po0:{c:0x3f8ae0,h:0x2b62b0,o:{}},po1:{c:0x1fb5a8,h:0x14857b,o:{}},po2:{c:0x8e5fd6,h:0x6a3fb0,o:{}},po3:{c:0xe8699f,h:0xb8447a,o:{}},po4:{c:0xf5f1e6,h:0xe0a92f,o:{gilet:0xe0a92f}},
 so:{c:0x6d2f3a,h:0x9aa5b1,o:{pant:0x33363f}}};
const nomMetier=id=>{const D=ere(S.ere),i=+id[2];return id[0]=='b'?D.metiers[[0,1,,2][i]]:transp()[0]};

/* ---------- DALLES D'ACHAT ---------- */
function conseil(i,q){const m=monde.mach[i],o=ere(S.ere).o,M=ere(S.ere).machines[i];if(!m||!m.ouv||monde.temps<12)return'';const e=MACH[i].e;
  if(q=='m')return m.vide>.4?(e.length==1&&lv('bu'+i)>=5?`Il lui manque ${o[e[0]][0]}, et tes ${nomMetier('bu'+i).toLowerCase()}s sont au complet : monte Contremaître et Brouettes en Recherche.`:`Elle attend souvent : il lui manque ${e.map(t=>o[t][0]).join(' et ')}.`):m.plein>.45?`Sa sortie est pleine : il manque un ${transp()[0].toLowerCase()}.`:m.occ>.75?'Elle tourne à fond : l’améliorer accélère tout.':'';
  if(q=='bu')return m.n>capStock()*.8?`${M} déjà saturée : améliore-la d’abord.`:m.vide>.3?`${M} manque de ${o[e[0]][0]} : bon choix.`:'';
  return m.s>capStock()*.6?'La production s’entasse : bon choix.':m.s<3&&m.occ<.6?'Les porteurs attendent déjà la machine.':''}
function listeDalles(tout){ // toutes les dalles d'achat de l'ère courante (tout : emplacements réservés, zones fermées comprises)
  const L=[],e=E(),D=ere(S.ere),k=ech(),lourd=1+.09*min(S.ere,12),geo=pow(.85,dec('geo')),V=[];
  const a=(id,z,x,y,ico,n,d,c0,g,cat,o={})=>{const[px,pz]=loc(z,x,y);if(tout){V.push([px,pz]);return}if(!ouverte(z))return;const l=lv(id),mx=maxDe(id);if(l>=mx)return;L.push({id,x:px,z:pz,ico,n,d,cout:Math.ceil(c0*pow(1+(g-1)*lourd,l)*k*(o.k||1)),l,mx,cat,...o})};
  ZONES.forEach((q,i)=>{if(!i)return;const[x,z]=loc(q.de,q.x,q.z);if(tout){V.push([x,z]);return}if(e.z[i]||!q.besoin.every(b=>e.z[+b[1]]))return;L.push({id:'zone'+i,x,z,ico:'agrandir',n:D.zones[i],d:q.d,cout:q.cout*k*(i>3?dur():1)*geo,l:0,mx:1,zone:i,t:2.5,cat:0x1f6fd0})});
  const o=i=>D.o[i][0],sub=pow(.85,dec('subv')),OR=0xe8862a,DEF=0x55627a,COM=0xc98a12,TEC=0x5c52c9;
  const mach=(i,z,x,y,c0)=>a('m'+i,z,x,y,'haut',D.machines[i],()=>`${pmin(cadence(i)*60)} → ${pmin(avec('m'+i,()=>cadence(i))*60)} par minute · prix ${fmt(valeur(MACH[i].s))} → ${fmt(avec('m'+i,()=>valeur(MACH[i].s)))}`,c0,2.75,OR,{k:sub,cs:()=>conseil(i,'m')});
  const ouv=(id,z,x,y,c0,g=2.4)=>{const i=+id[2],b=id[0]=='b',m=MACH[i];a(id,z,x,y,b?'ouvrier':'charrette',nomMetier(id),b?`Récolte ${o(m.e[0])} et livre la machine.`:`Transporte ${o(m.s)}.`,c0,g,METIER[id].c,{cs:()=>conseil(i,b?'bu':'po')})};
  const dt=l=>fmt(l?degTour(l):0),tr=(id,z,x,y,n,c0)=>a(id,z,x,y,'tour',arme().n,()=>`${arme().d} Dégâts ${dt(lv(id))} → ${dt(lv(id)+1)}`,c0,1.95,DEF);
  ouv('bu0',0,-4.4,-.4,25);ouv('po0',0,4.6,-1,45);mach(0,0,.5,-1,55);
  tr('to0',0,-5.6,-6.7,'Tour ouest',90);tr('to1',0,5.6,-6.7,'Tour est',160);
  a('mur',0,-2.9,-7.1,'mur','Rempart',()=>`Solidité ${fmt(pvMur())} → ${fmt(pvMur(lv('mur')+1))}`,110,1.95,DEF);
  a('marche',0,10.1,4.4,'piece','Marché',()=>`Vend ${pmin(debitMarche()*60)} → ${pmin(debitMarche(lv('marche')+1)*60)} par minute, prix +8 %`,320,2.1,COM);
  a('caisse',0,6.4,8.5,'ouvrier','Caissière','Encaisse à ta place : tu n’as plus à ramasser les pièces.',380,1,0xd6457a);
  ouv('bu1',1,3.6,-.8,150);ouv('po1',1,-4.8,-1,210);mach(1,1,-1,-1,230);
  tr('to2',1,-8.4,-6.9,'Tour de flanc',700);
  for(let i=0;i<6;i++)a('ma'+i,2,-7.5+7.5*(i%3),i<3?-2.9:5.2,'maison','Maison',()=>`+8 % sur tous tes prix (déjà +${nbMaisons()*8} %)`,380*pow(1.45,i),2.5,0x3a9a4a);
  tr('to3',2,3.75,-7,'Tour de flanc',900);
  mach(2,3,-4,.2,2200);ouv('po2',3,4,.2,1700);
  a('so',4,-4.4,.8,'epee','Soldat',()=>`Monte la garde. ${fmt(degTour(4))} de dégâts par tir.`,5e3,1.9,DEF);
  a('ar',4,0,1.4,'epee','Ton arme',()=>`Tes dégâts ${fmt(degHeros())} → ${fmt(degHeros(lv('ar')+1))}`,4e3,1.9,DEF);
  a('ex',4,4.4,.8,'haut','Entraînement','+8 % de dégâts pour tours et soldats.',6e3,2.1,DEF);
  ouv('bu3',5,3.6,-.8,6e3);ouv('po3',5,-4.8,-1,7e3);mach(3,5,-1,-1,9e3);
  mach(4,6,-4,.2,4e4);ouv('po4',6,4,.2,3e4);
  a('ce',7,-5,.8,'eclair',D.zones[7],'+12 % de vitesse pour toutes les machines.',1.1e5,2.2,TEC);
  a('lo',7,0,.8,'charrette','Logistique','Ouvriers +8 % plus rapides, 1 objet de plus chacun.',9e4,2.6,TEC);
  a('en',7,5,.8,'caisse','Entrepôt',()=>`Stock par machine ${capStock()} → ${capStock()+16}`,7e4,2.4,TEC);
  {const[x,z]=loc(8,-4,5.2),[x2,z2]=loc(8,0,6.6);if(tout)V.push([x,z],[x2,z2],loc(0,-3.2,4.9),loc(8,4,5.2),loc(0,3.2,3.6),loc(0,3.2,7),loc(6,3.5,4),loc(6,3.5,7.4),loc(2,3.75,3),loc(3,4.8,6.2),loc(3,3.4,6.6),loc(0,8.4,-5.4),loc(3,6.4,6.2));else if(ouverte(8)){if(e.mon<5){if(!CHW()&&e.mc>=bes(0)&&e.me>=bes(1))L.push({id:'mon',x,z,ico:'etoile',n:D.zones[8],d:`Étape ${e.mon+1} sur 5 du grand projet.`,cout:6e7*pow(3.2,e.mon)*k*dur()*geo*pow(.9,e.aide||0),l:e.mon,mx:5,t:2.6,cat:0x1f6fd0})}
    else L.push({id:'depart',x:x2,z:z2,ico:'fusee',n:'Partir',d:'Vers : '+ere(S.ere+1).nom+'. Cette colonie continuera à te rapporter.',cout:0,l:0,mx:1,t:2.8,cat:0x1f6fd0})}}
  if(tout)return V;
  // au tout début, les dalles apparaissent petit à petit
  if(S.ere==0&&!e.z[1]){const vu=!lv('bu0')?['bu0']:!lv('po0')?['bu0','po0','m0']:lv('m0')<2?['bu0','po0','m0']:!lv('to0')?['bu0','po0','m0','marche','to0','mur']:null;if(vu)return L.filter(q=>vu.includes(q.id)||lv(q.id))}
  return L}
