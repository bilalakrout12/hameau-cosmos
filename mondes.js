'use strict';
/* ---------- MONDES À CHAPITRES (à partir du deuxième), RÉSERVE ----------
   Chaque monde a sa loi économique et cinq chapitres. e.mon : chapitres finis ; e.but : avancement des deux buts en cours */
const CHW=()=>S.ere>=1,loi=i=>CHW()&&mecaId()==i,vir=v=>v.toFixed(1).replace('.',',');
const nE=()=>10+min(S.ere,20); // chefs-d'œuvre à livrer au dernier chapitre
// but : [clé, nombre, nom court, phrase]
const F=['E',nE,'Au projet','Livre au grand projet le chef-d’œuvre de ce monde.'],C=(n)=>['cmd',n,'Commandes',n>1?`Livre ${n} commandes.`:'Livre une commande.'];
const CHAP={
 2:[['Premiers départs',[['charge',2,'Trains chargés','Charge deux trains depuis le quai, devant la porte.']]],
    ['Plein wagon',[['train',3,'Trains pleins','Fais partir trois trains avec le quai plein.']]],
    ['Les pilleurs du rail',[['ecrase',8,'Écrasés','Des pilleurs attaquent à chaque arrivée du train. Laisse la locomotive en écraser huit.']]],
    ['Cadence infernale',[['train',4,'Trains pleins','Fais partir quatre trains pleins, avec un quai plus grand.'],C(1)]],
    ['La Grande Gare',[['railE',15,'Chefs-d’œuvre','Expédie quinze chefs-d’œuvre par le rail.'],F]]],
 3:[['Premiers profits',[['haut',50,'Au-dessus de ×2','Vends 50 produits quand le cours dépasse ×2.']]],
    ['Le sens des affaires',[['haut',180,'Au-dessus de ×2','Vends 180 produits au-dessus de ×2.'],C(1)]],
    ['Krach !',[['krach',2,'Krachs évités','Le marché va s’effondrer. Ferme tes ventes avant que le compte à rebours finisse, et tiens jusqu’à la reprise. Deux fois.']]],
    ['Le coup du siècle',[['haut',450,'Au-dessus de ×2','Vends 450 produits au-dessus de ×2.'],C(1)]],
    ['La Tour géante',[['haut',400,'Au-dessus de ×2','Vends encore 400 produits au-dessus de ×2.'],F]]],
 4:[['Premier satellite',[['sat',2,'Satellites','Réussis deux lancements de satellite.']]],
    ['Vers l’inconnu',[['sonde',2,'Sondes','Réussis deux lancements de sonde lointaine.']]],
    ['Sans une erreur',[['serie',4,'D’affilée','Enchaîne quatre missions réussies sans un seul échec.']]],
    ['Un homme là-haut',[['habite',1,'Vol habité','Réussis un vol habité.'],C(1)]],
    ['Le grand départ',[['habite',3,'Vols habités','Réussis trois vols habités.'],F]]],
 5:[['Pluie d’or',[['coeur',6,'Cœurs','Ramasse six cœurs de météorite après les averses.']]],
    ['Bouclier levé',[['abri',2,'Bouclier levé','Traverse deux averses avec le bouclier chargé.']]],
    ['Danse sous la pluie',[['sauf',3,'Sans une touche','Traverse trois averses sans être touché.'],C(1)]],
    ['Chercheur d’étoiles',[['coeur',18,'Cœurs','Ramasse dix-huit cœurs de météorite.']]],
    ['La Station',[['coeur',15,'Cœurs','Ramasse encore quinze cœurs.'],F]]],
 6:[['Premières fuites',[['fuite',3,'Fuites','Bouche trois fuites d’air : reste dessus une seconde.']]],
    ['Respirer enfin',[['oxy',100,'Bon air','Réservoir d’oxygène : garde-le plus qu’à moitié plein pendant 100 secondes en tout.']]],
    ['La base craque',[['fuite',7,'Fuites','Bouche sept fuites.'],C(1)]],
    ['La nuit des Sélénites',[['vag',2,'Vagues','Repousse deux vagues.'],['oxy',150,'Bon air','Réservoir d’oxygène : garde-le plus qu’à moitié plein pendant 150 secondes en tout.']]],
    ['L’ascenseur lunaire',[['fuite',7,'Fuites','Bouche encore sept fuites.'],F]]],
 7:[['Première pousse',[['plante',4,'Arbres','Plante quatre arbres devant la porte.']]],
    ['Un bosquet sur Mars',[['plante',7,'Arbres','Plante sept arbres de plus.']]],
    ['Après la tempête',[['coeur',8,'Pépites','Ramasse huit pépites découvertes par les tempêtes de sable.'],C(1)]],
    ['La vallée verte',[['plante',10,'Arbres','Plante dix arbres.']]],
    ['Le Terraformeur',[['plante',12,'Arbres','Plante les douze derniers arbres.'],F]]],
 8:[['Premières prises',[['peche',4,'Astéroïdes','Attrape quatre astéroïdes au harpon.']]],
    ['Œil de lynx',[['centre',4,'En plein centre','Réussis quatre tirs en plein centre.']]],
    ['Le capitaine pirate',[['boss',1,'Chef vaincu','La prochaine vague est menée par un chef. Repousse-la.'],C(1)]],
    ['Tireur d’élite',[['combo',3,'D’affilée','Réussis trois tirs parfaits d’affilée.']]],
    ['La Sphère de Dyson',[['peche',12,'Astéroïdes','Attrape douze astéroïdes.'],F]]],
 9:[['Retourner le temps',[['sabl',1,'Sablier','Remplis et retourne le sablier.']]],
    ['Le marché fou',[['rush',150,'Ventes accélérées','Vends 150 produits pendant que le temps est accéléré.']]],
    ['Le gardien du Vide',[['boss',1,'Chef vaincu','La prochaine vague est menée par un chef. Repousse-la.'],['sabl',2,'Sablier','Retourne deux fois le sablier.']]],
    ['Hors du temps',[['rush',500,'Ventes accélérées','Vends 500 produits en temps accéléré.'],C(1)]],
    ['La Porte des univers',[['sabl',3,'Sablier','Retourne trois fois le sablier.'],F]]],
 1:[['En campagne',[['exp',2,'Expéditions','Réussis deux expéditions.']]],
    ['La renommée',[['exp',3,'Expéditions','Réussis trois expéditions.'],C(1)]],
    ['Le chef ennemi',[['boss',1,'Chef vaincu','La prochaine vague est menée par un chef. Repousse-la.']]],
    ['Chasse au dragon',[['dragon',1,'Dragon','Réussis l’expédition de l’antre du dragon.']]],
    ['La légende',[['exp',4,'Expéditions','Réussis quatre expéditions.'],F]]]};
const chap=()=>CHAP[mecaId()][min(4,E().mon)],nB=b=>typeof b[1]=='function'?b[1]():b[1],bute=j=>{const b=chap()[1][j];return b&&(E().but[j]||0)<nB(b)?b:null};
const cherche=k=>CHW()&&E().mon<5&&[0,1].some(j=>bute(j)?.[0]==k);
function compteur(k,n=1,abs0){if(!CHW()||E().mon>=5)return;const e=E();[0,1].forEach(j=>{const b=bute(j);if(b?.[0]==k)e.but[j]=min(nB(b),abs0?max(e.but[j],n):(e.but[j]||0)+n)})}
const veut=t=>{const e=E();if(e.mon>=5)return 0;if(!CHW())return t==4?bes(0)-e.mc:t==7?bes(1)-e.me:0;if(t!=7)return 0;const j=[0,1].find(j=>bute(j)?.[0]=='E');return j==null?0:nE()-e.but[j]};
const butCourt=()=>{const j=bute(0)?0:1,b=chap()[1][j]||chap()[1][0];return{l:b[2],f:floor(E().but[j]||0),n:nB(b)}};
// un défi qui passe par la station : on dit quoi prendre, où, puis où le poser
function etapeSta(k){const M=monde,m=STA(),c=meca(),o=ere(S.ere).o,ox=k=='oxy';if(!ouverte(3)||!c.acc||m.t>0||m.p||M.me.dec)return null;
  const but=ox?31:c.cap;if(ox&&M.me.f?.length&&J.sac.length<capSac())return{t:'Bouche la fuite d’air : reste dessus une seconde',f:floor(m.s),n:c.cap,p:M.me.f[0]};
  if(m.s>=but&&!(ox&&m.s<45&&J.sac.some(t=>c.acc().includes(t))))return null;
  const A=c.acc(),a=J.sac.filter(t=>A.includes(t)),f=floor(m.s),n=ox?31:c.cap,q={f:min(f,n),n};
  let p=null,ty=-1,bd=1e9;for(const w of M.mach)if(w.ouv&&w.s>=1&&A.includes(MACH[w.i].s)){const d=hypot(w.sor.x-J.x,w.sor.z-J.z);if(d<bd){bd=d;p=w.sor;ty=MACH[w.i].s}}
  if(!p)for(const w of M.noeuds){const t=[0,2,5][w.r];if(w.v>0&&A.includes(t)){const d=hypot(w.x-J.x,w.z-J.z)-(ox&&t==5?25:0);if(d<bd){bd=d;p=w;ty=t}}}
  const encore=a.length<Math.ceil((c.cap-m.s)/(c.poids?c.poids(a[0]):1))&&J.sac.length<capSac()&&p&&bd<4+(ox&&p.r==2?-25:0);
  if(a.length&&!encore)return{...q,t:ox?`Pose ton chargement dans le réservoir d’oxygène`:`Pose ton chargement ici : ${c.n}`,p:M.sta};
  if(J.sac.length>=capSac())return{...q,t:'Ton sac est plein d’autre chose : vide-le, puis suis la flèche',p:null};
  return p?{...q,p,t:ox?`Récolte toi-même : ${o[ty][0]}, pour remplir le réservoir d’oxygène`:`Prends : ${o[ty][0]}, pour ${c.n.toLowerCase()}`}:null}
function butChap(){const M=monde,e=E();for(const j of[0,1]){const b=bute(j);if(!b||b[0]=='E'&&!M.projet)continue;const k=b[0],pr=(L)=>L?.length?L.reduce((a,q)=>hypot(q.x-J.x,q.z-J.z)<hypot(a.x-J.x,a.z-J.z)?q:a):null;
    const p=k=='E'?J.sac.includes(7)?M.projet:M.mach[4].sor:k=='cmd'?M.aire:k=='fuite'?pr(M.me.f):k=='plante'?pr(M.plV):k=='coeur'?pr(M.pep)||M.sta:/^(boss|vag|haut|krach|rush|ecrase)$/.test(k)?null:M.sta;
    if(p===M.sta&&!/^(coeur|sauf)$/.test(k)){const q=etapeSta(k);if(q)return q}
    return{t:b[3],f:floor(e.but[j]||0),n:nB(b),p}}return null}
const primeChap=()=>rente()*60*(loi(4)&&E().riv<DUEL?2:1),DUEL=300;
function annoncer(){const e=E(),[t,B]=chap();dialogue(`Chapitre ${e.mon+1} : ${t}`,nb(B.map((b,j)=>b[3]+(e.but[j]?` (${floor(e.but[j])}/${nB(b)})`:'')).join(' ')+` Récompense : ${fmt(primeChap())} pièces et un décret.`),'Compris')}
function finChap(){const e=E(),M=monde,g=primeChap(),dbl=loi(4)&&e.riv<DUEL;e.mon++;e.but=[0,0];e.riv=0;e.da++;recolter(g,4);confettis(J.x,J.z,60);son('ere');toast(e.mon>=5?ere(S.ere).zones[8]+' : terminé !':`Chapitre ${e.mon} terminé${dbl?' avant l’autre nation : prime doublée':''} !`);if(e.mon>=5)e.fini=1;else M.ann=1;refaire('mon');sauver(true);hud(true)}
/* ---------- LOIS ---------- */
// Bourg : la dîme remplit le coffre, une expédition réussie le rend doublé
const DIME=.25;function dime(v){if(!loi(1))return v;E().cof=(E().cof||0)+v*DIME;return v*(1-DIME)}
function rendreCoffre(){const e=E();if(!loi(1)||!(e.cof>0))return;const g=e.cof*2;e.cof=0;monde.rev+=g*.5;recolter(g,0);toast(`Le seigneur rend la dîme, doublée : +${fmt(g)} pièces`)}
const loiVente=()=>loi(2)?.5:loi(3)?cours():1,bloque=()=>loi(3)&&STA().a==1||loi(1)&&monde.cara?.st!=1,enStock=()=>monde.marches.reduce((s,k)=>s+(k.ouv?somme(k.s):0),0);
function venteLoi(){const k=monde.me;if(loi(3)){if(cours()>=2)compteur('haut');if(k.kr>0&&k.kr<20)k.vd=1}else if(loi(9)&&STA().t>0)compteur('rush')}
/* Bourg : pas de clients à pied. Une caravane passe, vide l'étal, et paie double la marchandise qu'elle cherche */
const veutCara=t=>loi(1)&&monde.cara?.ty==t?2:1;
function majCara(dt){const M=monde,mk=M.marches[0];if(!loi(1)||!mk.ouv)return;let c=M.cara;
  if(!c){const L=M.mach.filter(m=>m.ouv).map(m=>MACH[m.i].s);c=M.cara={st:0,at:M.temps<5?9:20+random()*6,ty:L[floor(random()*L.length)],x:0,z:-29,ry:0,ph:0,s:0,n:0,g:0}}
  const cote=mk.x+1*M.mir,bas=mk.z+2.3;
  if(M.etat=='vague'){if(c.st<2&&c.z<NORD+1){c.s=max(0,c.s-dt*3);c.x=0;c.z=-29;c.at=max(c.at,6)}else if(c.st==0&&c.at<=0)c.st=1;if(c.st==0)return}
  if(c.st==0){c.at-=dt;if(c.at>0)return;c.s=min(1,c.s+dt*2);if(aller(c,cote,bas,3.6,dt,.5)){c.st=1;c.t=15;c.n=0;c.g=0;son('porte')}}
  else if(c.st==1){c.t-=dt;tourne(c,-PI/2*M.mir,dt*5);if(c.t<=0||c.t<12&&somme(mk.s)<1){c.st=2;if(c.n>0)toast(nb(`La caravane repart avec ${c.n} marchandises : +${fmt(c.g)}`))}}
  else{c.s=c.z<-24?c.s-dt*3:1;if(aller(c,.6,-29,3.8,dt,.8)||c.s<=0||M.etat=='vague'&&c.z<-6)M.cara=null}}
function dessinerCara(){const M=monde,c=M.cara,mk=M.marches[0];if(!loi(1)||!c||!mk.ouv){if(bulles.cara)bulles.cara.visible=false;return}
  if(c.s>0&&c.z>-28.9){const n=sin(c.ry),k=cos(c.ry);I.cara.push(c.x,c.m?abs(sin(c.ph))*.05:0,c.z,c.ry,c.s);gens({x:c.x+k*1.05+n*.9,z:c.z-n*1.05+k*.9,ry:c.ry,ph:c.ph,m:c.st!=1},'marc','b_c',.95*c.s);c.m=0}
  const v=c.st<2,s=c.st==1?'×2':c.at>0?Math.ceil(c.at)+' s':'Arrive';if(v)bulleTexte('cara',c.ty+s,{img:c.ty,s,...(c.st==1?{c:'#ffe08a',b:'#6b4310'}:{})},mk.x,4.3,mk.z,1.1);else bulles.cara&&(bulles.cara.visible=false)}
// krach : seulement pendant son chapitre, annoncé dix secondes avant
function krach(dt,m){const k=monde.me;if(k.kr>0){k.kr-=dt;if(k.kr<=0){k.kt=55;if(!k.vd){compteur('krach');toast('Krach évité ! Le cours remonte.')}else toast('Tu as vendu pendant le krach. Ferme tes ventes à temps.',1)}return}
  if(!cherche('krach'))return;const a=k.kt=k.kt??35;k.kt-=dt;if(a>10&&k.kt<=10){toast('Krach dans 10 secondes : ferme tes ventes !',1);son('alerte')}if(k.kt<=0){k.kr=22;k.vd=0;son('perte')}}
// fuites d'air sur la Lune
function fuites(dt,m){const M=monde,k=M.me,L=k.f=k.f||[];if(!CHW()){m.s=max(0,m.s-dt*.13);return}
  const ox=cherche('oxy');if(ox&&L.length>1)L.length=1;m.s=max(0,m.s-dt*(ox?.1:.13)*(1+(ox?1:2)*L.length));if(m.s>30)compteur('oxy',dt);k.ft=(k.ft??18)-dt;
  if(k.ft<=0&&L.length<(ox?1:3)){k.ft=(cherche('fuite')?20:42)+random()*12;const o=[0,1,2,3,4,5,6,7,8].filter(ouverte),[x,z]=abordable(...loc(o[floor(random()*o.length)],(random()-.5)*17,(random()-.5)*13+1)),i=idx(x,z),q=i>=0&&!NAV.b[i]?[x,z]:caseProche(x,z);if(q&&L.every(f=>hypot(f.x-q[0],f.z-q[1])>4)){L.push({x:q[0],z:q[1],r:0});toast('Une fuite d’air s’est ouverte',2);son('alerte')}}
  for(let i=L.length;i--;){const f=L[i];if(random()<dt*14)fumee(f.x,.2,f.z,1.1);if(hypot(f.x-J.x,f.z-J.z)<1.5&&J.ko<=0){f.r+=dt;if(f.r>1){L.splice(i,1);recolter(rente()*8,0);compteur('fuite');for(let j=0;j<8;j++)poussiere(f.x,f.z)}}else f.r=max(0,f.r-dt)}}
// décollage : trois allumages au bon moment
const ALL=22;function allumage(m){const k=monde.me,d=k.dec;return{n:`Allumage ${d.k+1} sur 3`,ok:monde.temps-d.t>.35,f(){const p=abs(sin(monde.temps*(2.3+d.k*.5)));d.c+=p<.17?ALL/100:p<.5?.08:-.05;d.t=monde.temps;texte(p<.17?'Parfait !':p<.5?'Correct':'Raté',monde.sta.x,4.5,monde.sta.z,p<.17?'vert':p<.5?'or':'rouge');son(p<.5?'gagne':'perte');if(++d.k<3)return;
  const q=d.q,ok=random()<borne(d.c,.02,.98),n=m.s;k.dec=null;k.vol=4;k.ok=ok;m.s=0;son('engin');
  if(ok){recolter(rente()*(10+n*.7)*q.g*(1+min(m.a,6)*.15),q.g);m.a++;compteur(['sat','sonde','habite'][MISS.indexOf(q)]);compteur('serie',m.a,1);toast(q.n+' : mission réussie !')}else{m.a=0;if(cherche('serie'))[0,1].forEach(j=>{if(bute(j)?.[0]=='serie')E().but[j]=0});toast('La fusée a explosé. La série repart de zéro.',1)}}}}
/* ---------- MARS : ce qu'on plante reste ---------- */
function initChap(){const M=monde,e=E(),D=ere(S.ere),R=(k,L,n,o)=>I[k]=new Inst(scene,fusion(L),n,o);M.plV=[];M.plP=null;M.resT=0;M.ann=0;
  if(loi(3)){const m=STA();if(m.v>0){S.or+=m.v*ech();m.v=m.s=0}}
  if(!loi(7))return;R('herbe',[P(cy(2.5,2.5,.02,26),0x6fae4a),P(cy(1.7,1.7,.03,22),0x86c457)],PLN+4,false);R('trou',[lum(P(tor(1.05,.07,26),0x8dff9a,0,.06,0,PI/2)),P(cy(.8,.8,.04,18),0x5b2f1e,0,.04,0)],4,false);
  R('arbM',[P(cy(.11,.16,.9,8),0x7a4c2a,0,.45,0),P(ico(.62),0x3f9e4c,0,1.3,0),P(ico(.46),0x58b85c,.38,1.05,.1),P(ico(.42),0x4cab54,-.34,1.12,-.12)],PLN+4);
  const L=[];for(let i=0;i<14;i++)for(let j=0;j<5;j++){const x=(i<7?-1:1)*(4+(i%7)*3.6),z=-13.2-j*3.3;if(!M.obsDehors.some(q=>hypot(q.x-x,q.z-z)<q.r+1.1))L.push({x:x+sin(i*7+j)*.35,z:z+cos(i*3+j*5)*.35,n:0,s:1,o:abs(x)*.8+j*1.7})}
  M.pl=L.sort((a,b)=>a.o-b.o).slice(0,PLN)}
function planter(dt){const M=monde,e=E(),L=M.pl;M.plV=e.mon<5?L.slice(e.pl,e.pl+3):[];M.plP=null;M.plT=(M.plT||0)-dt;for(let i=0;i<e.pl&&i<L.length;i++)L[i].s=min(1,L[i].s+dt*1.3);
  for(const q of M.plV){if(hypot(q.x-J.x,q.z-J.z)>1.5||J.ko>0)continue;M.plP=q;if(J.immo<.08||M.plT>0)break;const i=J.sac.findIndex(t=>!brut(t));if(i<0)break;const ty=J.sac.splice(i,1)[0];M.plT=.13;voler('o'+ty,J.x,1.3,J.z,{x:q.x,z:q.z,y:.1});son('pose');if(++q.n>=4){const a=L.indexOf(q);L.splice(a,1);q.s=.05;L.splice(e.pl,0,q);e.pl++;recolter(rente()*4,0);confettis(q.x,q.z,14);compteur('plante')}break}}
/* ---------- RÉSERVE : vider son sac, reprendre, nourrir les machines ---------- */
function modeleReserve(D,Y){const b=0x8a5a33,L=[P(rb(2.8,.16,1.7,.04),Y.socle,0,.08,0),P(rb(2.6,1.5,.12,.04),b,0,.9,-.72),...[-1.25,1.25].flatMap(x=>[P(rb(.12,1.5,1.4,.03),b,x,.9,-.05),P(cy(.07,.07,1.9,8),teinte(b,-.25),x,1,.68)]),P(rb(3.1,.14,1.95,.05),D.m1,0,1.98,-.02,.12),P(rb(3.1,.1,.2,.04),teinte(D.m1,-.2),0,1.86,.95)];
  [[-.75,.45,0xc98f55],[.05,.5,0xb67c44],[.8,.42,0xd6a067],[-.4,1.1,0xb67c44],[.5,1.15,0xc98f55]].forEach(([x,y,c],i)=>L.push(P(rb(.68,.58,.62,.05),c,x,y,-.25+(i%2)*.1,0,i*.3-.5),P(rb(.7,.09,.64,.02),teinte(c,-.25),x,y,-.25+(i%2)*.1,0,i*.3-.5)));return L}
const parType=L=>{const c=[0,0,0,0,0,0,0,0];for(const t of L)c[t]++;return c};
function envoyer(f){const M=monde,e=E();let n=0;for(let i=J.sac.length;i--;){const t=J.sac[i];if(!f(t))continue;J.sac.splice(i,1);e.res[t]=min(999,e.res[t]+1);if(n++<12&&M.res)voler('o'+t,J.x,1.4+n*.08,J.z,{x:M.res.x,z:M.res.z,y:1})}son('pose');if(n)toast(`${n} objet${n>1?'s':''} à la réserve`)}
function viderSac(){if(!J.sac.length){toast(somme(E().res)?'Ton sac est vide. Ta réserve est près de la porte.':'Ton sac est vide.',2);return}
  const c=parType(J.sac),L=c.map((n,t)=>[t,n]).filter(q=>q[1]).sort((a,b)=>b[1]-a[1]),O=[{i:'caisse',n:'Tout envoyer à la réserve',d:'Rien n’est perdu : tu reprends ce que tu veux à la réserve, près de la porte.',f:()=>envoyer(()=>1)}];
  if(L.length>1)for(const[t,n]of L.slice(0,4))O.push({i:'sac',n:`Seulement : ${nomO(t)}`,d:`${n} dans ton sac.`,f:()=>envoyer(q=>q==t)});O.push({i:'main',n:'Tout garder',d:'Continuer comme ça.',f(){}});choisir('Vider ton sac',`${J.sac.length} objets sur ${capSac()}.`,O)}
function reprendre(){const e=E(),L=e.res.map((n,t)=>[t,n]).filter(q=>q[1]);choisir('Reprendre de la réserve',`Ton sac peut encore prendre ${max(0,capSac()-J.sac.length)} objets.`,[...L.map(([t,n])=>({i:'caisse',n:maj(nomO(t)),d:`${n} en réserve.`,f(){let k=min(n,capSac()-J.sac.length);if(k<=0){toast('Ton sac est déjà plein.',1);return}if(monde.res)monde.res.pause=1;e.res[t]-=k;while(k--)J.sac.push(t);son('prend')}})),{i:'main',n:'Rien',d:'Laisser la réserve comme elle est.',f(){if(monde.res)monde.res.pause=1}}])}
function actionIci(z){if(z&&z.k=='res')return somme(E().res)?{n:'Reprendre',ok:true,f:reprendre}:null;if(loi(3)&&!(J.sac.length>=capSac()&&J.immo>1&&brut(J.sac[0]))){const m=STA(),c=vir(cours());return{n:m.a?`Ouvrir les ventes ×${c}`:`Fermer les ventes ×${c}`,ok:true,c:m.a?cours()>=2:0,f(){m.a=m.a?0:1;son('porte')}}}const A=z&&z.k=='sta'?meca().act?.(STA())||null:null;return A||(J.sac.length&&J.sac.length>=capSac()?{n:'Vider le sac',ok:true,f:viderSac}:null)}
/* ---------- MISE À JOUR ET DESSIN ---------- */
function majChap(dt){const M=monde,e=E();
  M.resT-=dt;if(M.resT<=0){M.resT=.35;for(const m of M.mach)if(m.ouv)for(const s of m.ent){const c=s.j?'n2':'n';if(m[c]<capStock()*.35&&e.res[s.ty]>0){e.res[s.ty]--;m[c]++;if(M.res)voler('o'+s.ty,M.res.x,1,M.res.z,{x:s.x,z:s.z,y:.5})}}}
  if(!CHW()||e.mon>=5){if(M.pl)planter(dt);return}
  if(loi(7))planter(dt);if(loi(4))e.riv+=dt;
  if(!bute(0)&&!bute(1)&&J.ko<=0){M.fcT=(M.fcT||0)+dt;if(M.fcT>.8){M.fcT=0;finChap()}}}
function dessinerChap(dt){const M=monde,t=M.temps,e=E();
  if(M.pl){for(let i=0;i<e.pl&&i<M.pl.length;i++){const q=M.pl[i],s=lisse(0,1,q.s);I.herbe.push(q.x,.012+(i%9)*.003,q.z,0,s,1,s);I.arbM.push(q.x,0,q.z,i*2.1+sin(t+i)*.03,s*(.95+(i*7%5)*.09))}for(const q of M.plV)I.trou.push(q.x,0,q.z,0,1+.07*sin(t*4))}
  if(M.me.f&&loi(6))for(const f of M.me.f)I.cib.push(f.x,0,f.z,0,.8*(1-f.r*.6)+.05*sin(t*9))}
