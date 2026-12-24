'use strict';
/* ---------- MÉCANIQUE PROPRE À CHAQUE ÈRE, SPÉCIALISATIONS, ÉVÉNEMENTS, HABITANTS ----------
   Chaque ère a une station (zone 3) avec ses propres règles. e.sta garde son état :
   s stock, v valeur stockée, a choix ou série, t temps restant, b bonus, p récompense à prendre */
const mecaId=(i=S.ere)=>i<10?i:[9,5,8,3,1,4,6,7][(i-10)%8];
const STA=()=>{const e=E();return e.sta||(e.sta={s:mecaId()==6?30:0,v:0,a:0,t:0,b:0,p:0})};
const rente=()=>max(E().inc,valeur0(1)*.6); // une seconde de revenus, base de toutes les récompenses
const phaseNuit=()=>pays(S.ere).nuit==null&&monde.jour>.66&&monde.jour<.95;
const accP=()=>[1,3,4,6,7],nomO=t=>ere(S.ere).o[t][0];
const MECA=[
 {n:'Feu de veillée',cap:40,acc:()=>[0],d:'La nuit, tes ouvriers ralentissent dans le noir. Garde ce feu allumé avec des rondins : ils iront alors plus vite que le jour.',
  txt:m=>phaseNuit()?m.s>0?'Le feu brûle : ouvriers +30 %':'Éteint : ouvriers −35 %':'Il servira cette nuit',maj(dt,m){if(phaseNuit()&&m.s>0)m.s=max(0,m.s-dt*.2)}},
 {n:'Écurie des chevaliers',cap:12,acc:()=>[1,3,4],d:'Ici règne un seigneur : un quart de tes ventes part dans son coffre. Équipe des chevaliers avec tes produits et envoie-les en expédition. À chaque réussite, il te rend tout son coffre, doublé. Chaque épée fournie augmente leurs chances.',
  txt:m=>m.p?'Butin rapporté : viens le chercher':m.t>0?'En expédition : '+Math.ceil(m.t)+' s':`${m.s}/12 équipements, dont ${m.b} épées. Coffre du seigneur : ${fmt(E().cof||0)}`,
  maj(dt,m){if(m.t>0){m.t=max(0,m.t-dt);if(!m.t){const D=EXPE[m.a]||EXPE[0],ok=random()<D.c+m.b*.02;m.p=ok?D.g:.4;if(ok){compteur('exp');rendreCoffre();if(m.a==2)compteur('dragon')}m.b=0;toast(ok?'Expédition réussie !':'Les chevaliers rentrent bredouilles, ou presque.',ok?0:1);son(ok?'gagne':'perte')}}
    if(m.p&&J.zone?.k=='sta'){recolter(rente()*30*m.p,m.p>=2?2:0);m.p=0}},
  act:m=>m.t>0||m.p?null:{n:'Envoyer',ok:m.s>=12,f(){choisir('Où les envoyer ?',`Avec ${m.b} épées, chances +${m.b*2} %.`,EXPE.map((q,i)=>({i:q.i,n:q.n,d:`${round(min(1,q.c+m.b*.02)*100)} % de réussite, butin ×${String(q.g).replace('.',',')}, ${q.t} secondes.`,f(){m.s=0;m.a=i;m.t=q.t;son('porte');monde.chev=[0,1,2].map(k=>({x:monde.sta.x+k*.8-.8,z:monde.sta.z+2,ry:0,ph:k,s:1}))}})))}}},
 {n:'Gare de marchandises',get cap(){return 40+30*min(4,E().mon)},acc:accP,d:'Ici, tout part par le rail. Le marché ne paie que la moitié du prix, mais le train paie 2,5 fois, et 3,5 fois si le quai est plein. Il passe toutes les minutes, dehors, devant la porte. Tes porteurs chargent le quai avec toi. Attention : il écrase tout ce qui est sur la voie, toi compris.',
  txt:m=>{const k=monde.me;return`Quai ${m.s}/${meca().cap}, `+(k.e=='gare'?'chargement en cours':k.e=='loin'?`train dans ${Math.ceil(k.t)} s`:'train en mouvement')},
  maj(dt,m){const k=monde.me,q=monde.sta;if(!k.e){k.e='loin';k.t=35;k.x=-200}k.t-=dt;const but=q.x+7;
    if(k.e=='loin'){k.x=-200;if(k.t<=0){k.e='arrive';k.t=5;son('engin');if(m.s)toast('Le train arrive !',2)}}
    else if(k.e=='arrive'){k.x=but-110*pow(max(0,k.t)/5,2);if(k.t<=0){k.e='gare';k.t=9;if(cherche('ecrase')&&monde.etat=='paix')lancerVague();const n=m.s,pl=n>=meca().cap;if(n){const g=m.v*ech()*(pl?3.5:2.5);monde.rev+=g;recolter(g,pl?1:0,q);toast(`Train chargé : ${n} produits${pl?', quai plein !':''}`,2);if(m.b)compteur('railE',m.b);m.s=m.v=m.b=0;k.ch=n;compteur('charge');if(pl)compteur('train')}}}
    else if(k.e=='gare'){k.x=but;if(k.t<=0){k.e='part';k.t=k.d=cherche('ecrase')?8:5;son('engin')}}
    else{k.x=but+120*pow(1-max(0,k.t)/(k.d||5),2);if(k.t<=0){k.e='loin';k.t=48}}
    if(k.e!='loin'){const a=k.x-19,b=k.x+1.6,mv=k.e!='gare';if(mv&&random()<dt*9)fumee(k.x+.8,2.4,-17,1.2);
      if(J.x>a&&J.x<b&&abs(J.z+17)<1.5){J.z=J.z>-17?-15.5:-18.6;if(mv&&J.touche>1){J.pv-=30;J.touche=0;son('touche');if(J.pv<=0){J.pv=0;J.ko=2.6}}}
      if(mv)for(const n of monde.enn)if(n.x>a&&n.x<b&&abs(n.z+17)<(cherche('ecrase')?2.4:1.4)){if(n.pv>0&&!n.bo)compteur('ecrase');n.pv=n.bo?n.pv-n.mx*dt*.5:0;n.her=1}}}},
 {n:'Bourse',cap:0,acc:()=>[],d:'Ici, tous tes prix suivent le cours de la bourse, de ×0,4 à ×3. Le bouton en bas de l’écran ouvre ou ferme tes ventes, où que tu sois : stocke quand le cours est bas, vends quand il est haut. Tes étals gardent quatre fois plus de stock, et se vident deux fois plus vite.',
  txt:m=>`Cours ×${vir(cours())}. Ventes ${m.a?'fermées':'ouvertes'}, ${fmt(enStock())} produits sur tes étals.`,maj:krach,
  act:m=>({n:`Vendre ×${cours().toFixed(1).replace('.',',')}`,ok:m.s>0,f(){const c=cours();recolter(m.v*ech()*c,c>2.4&&m.s>30?1:0);toast(`${m.s} produits vendus au cours ×${c.toFixed(1).replace('.',',')}`);m.s=0;m.v=0}})},
 {n:'Pas de tir d’essai',cap:20,acc:()=>[1,3],d:'C’est la course à l’espace. Remplis la fusée d’alliage et de kérosène, choisis la mission, puis réussis les trois allumages : appuie quand le curseur est au centre. Une autre nation te talonne : boucle un chapitre avant elle et sa récompense double.',
  txt:m=>`${m.s}/20 chargés, série de ${m.a} réussite${m.a>1?'s':''}`,maj(dt,m){const k=monde.me;if(k.vol>0){k.vol-=dt;if(k.ok===false&&k.vol<1.7){k.vol=0;confettis(monde.sta.x,monde.sta.z,50);son('perte');for(let i=0;i<20;i++)fumee(monde.sta.x+(random()-.5)*3,5+random()*4,monde.sta.z,2)}}},
  act:m=>monde.me.vol>0?null:monde.me.dec?allumage(m):{n:'Lancer',ok:m.s>=5,f(){choisir('Quelle mission ?',`Fusée remplie à ${m.s*5} %, série de ${m.a}.`,MISS.map(q=>{const c=borne(.12+m.s*.02+q.c,.02,.6);return{i:q.i,n:q.n,d:`${round(c*100)} % de base, +${ALL} % par allumage réussi. Prime ×${String(q.g).replace('.',',')}.`,f(){monde.me.dec={q,c,k:0,t:monde.temps}}}}))}}},
 {n:'Bouclier orbital',cap:30,acc:()=>[1],d:'Des météorites tombent sur la station : évite les cercles rouges, puis ramasse leur cœur précieux. Si l’une touche une machine, reste à côté pour la réparer, sinon tes ouvriers mettront 45 secondes. Charge ce bouclier en métal pur pour protéger tes machines.',
  txt:m=>`Charge ${floor(m.s)}/30, 6 par averse. ${m.s>=6?'Machines protégées':'Machines exposées'}`,maj:averse},
 {n:'Réservoir d’oxygène',cap:60,acc:()=>[0,5],d:'Tout le monde respire grâce à ce réservoir. Récolte toi-même du régolithe ou de la glace et pose-les dedans (la glace vaut triple). Des fuites s’ouvrent dans la base et le vident trois fois plus vite : cours les boucher en restant dessus. Au-dessus de la moitié, tes équipes accélèrent ; à zéro, tout ralentit.',
  txt:m=>`Oxygène ${floor(m.s)}/60. `+(m.s>30?'Ouvriers +30 %':m.s>0?'Ouvriers normaux':'Vide : ouvriers −40 %'),maj:fuites,poids:t=>t==5?6:2},
 {n:'Paravent',cap:30,acc:()=>[1],d:'Mars est à reverdir : devant la porte, plante des arbres sur les emplacements marqués, contre quatre produits chacun. Les tempêtes de sable ralentissent tout et ensablent tes machines : reste à côté pour les nettoyer. Elles découvrent aussi des pépites. Charge ce paravent en acier rouge pour protéger tes machines.',
  txt:m=>`Charge ${floor(m.s)}/30, 8 par tempête. ${m.s>=8?'Machines protégées':'Machines exposées'}`,maj:tempete},
 {n:'Harpon à astéroïdes',cap:24,acc:()=>[1],d:'Charge du platine, puis tire quand le curseur passe au centre. Plus tu es précis, plus l’astéroïde est riche.',
  txt:m=>`${m.s}/24 charges, 4 par tir`,maj(dt){const k=monde.me;k.att=max(0,(k.att||0)-dt);k.tir=max(0,(k.tir||0)-dt)},
  act:m=>({n:monde.me.att>0?'Recharge…':'Tirer !',ok:m.s>=4&&!(monde.me.att>0),f(){const k=monde.me,p=abs(sin(monde.temps*2.6));m.s-=4;k.att=CHW()?2.5:4;k.tir=1.6;if(p<.17){k.sui=(k.sui||0)+1;compteur('centre');compteur('combo',k.sui,1)}else k.sui=0;if(p<.5){compteur('peche');if(loiM(8)){monde.filon=40;for(const n of monde.noeuds)if(n.v<=0)n.t=.01}}const g=p<.17?3:p<.5?1.2:0;if(g){recolter(rente()*16*g,g>2?1:0);toast(g>2?'En plein centre !':'Astéroïde attrapé.')}else{toast('Raté.',1);son('perte')}}})},
 {n:'Sablier du temps',cap:40,acc:()=>[0,2,5,6],d:'Remplis le sablier de poussière d’étoile, de matière noire ou d’instants (les éternités valent triple). Une fois plein, retourne-le : tout ton village vit trois fois plus vite pendant 25 secondes.',
  txt:m=>m.t>0?`Temps ×3 : ${Math.ceil(m.t)} s`:`${floor(m.s)}/40 grains`,poids:t=>t==6?3:1,maj(dt,m){m.t=max(0,m.t-dt)},act:m=>m.t>0?null:{n:'Retourner',ok:m.s>=40,f(){m.s=0;m.t=25;compteur('sabl');son('ere');toast('Le temps s’emballe !')}}}];
const EXPE=[{n:'La forêt voisine',i:'maison',c:.85,g:1.5,t:40},{n:'Les ruines',i:'tour',c:.55,g:3.2,t:65},{n:'L’antre du dragon',i:'epee',c:.25,g:8,t:90}];
const MISS=[{n:'Satellite météo',i:'etoile',c:.12,g:1},{n:'Sonde lointaine',i:'fusee',c:0,g:1.7},{n:'Vol habité',i:'ouvrier',c:-.25,g:3.2}];
const cours=(t=S.joue)=>monde?.me?.kr>0&&t>=S.joue-.1?.2:borne(1.15+.72*sin(t*.105)+.5*sin(t*.047+2)+.45*sin(t*.23+1),.4,3);
const meca=()=>MECA[mecaId()];
// au-delà de la dixième ère, les produits changent : la règle s'écrit sans les nommer
const DG={9:'Remplis le sablier avec tes ressources. Une fois plein, retourne-le : tout ton village vit trois fois plus vite pendant 25 secondes.',5:'Des météorites tombent ici : évite les cercles rouges, puis ramasse leur cœur précieux. Reste à côté d’une machine touchée pour la réparer. Charge ce bouclier pour protéger tes machines.',8:'Charge le harpon, puis tire quand le curseur passe au centre. Plus tu es précis, plus l’astéroïde est riche.',1:'Équipe tes chevaliers avec tes produits, puis choisis où les envoyer. Les meilleures pièces augmentent leurs chances.',4:'Remplis la fusée, puis choisis la mission. Plus elle est remplie, plus elle a de chances. Chaque succès d’affilée augmente la prime.',6:'Tes équipes respirent grâce à cette réserve, qui baisse en continu. Au-dessus de la moitié, tout le monde accélère ; à zéro, tout ralentit.'};
const descMeca=()=>S.ere>9&&DG[mecaId()]||meca().d;
function recolter(g,b,p=J){gagne(g);texte('+'+fmt(g),p.x,2.8,p.z,'or');versCompte(p.x,1.6,p.z,8);son('gagne');if(b)S.bi+=Math.ceil(b*2*pow(1.35,S.ere))}
// effets de la station, des événements et des choix en cours
function bOuv(){const M=monde;if(!M)return 1;let k=(M.bO>0?1.3:M.bO<0?.8:1)*(M.fouet>0?1.4:1);if(!ouverte(3))return k;const m=STA(),i=mecaId();
  if(i==0&&phaseNuit())k*=m.s>0?1.3:.65;if(i==6)k*=m.s>30?1.3:m.s>0?1:.6;if(i==7&&M.me?.e=='tempete')k*=.6;if(i==9&&m.t>0)k*=3;return k}
const bMach=()=>(monde?.fouet>0?1.4:1)*(monde&&ouverte(3)&&mecaId()==9&&STA().t>0?3:1),bVente=()=>(monde?.fete>0?1.5:1)*(monde&&ouverte(3)&&mecaId()==9&&STA().t>0?3:1);
/* chutes de météorites */
function averse(dt,m){const M=monde,k=M.me;k.t=(k.t??60)-dt;k.p=k.p||[];
  if(k.t<=0&&libreDe(25)){k.t=(CHW()?72:120)+random()*30;crise();k.en=1;k.tou=0;k.abri=m.s>=6;if(k.abri)m.s-=6;toast(k.abri?'Averse de météorites : bouclier levé !':'Averse de météorites !',k.abri?0:1);son('alerte');const O=M.mach.filter(q=>q.ouv);
    for(let i=0;i<6;i++){let x,z;if(i==0){const q=O[floor(random()*O.length)];x=q.x;z=q.z+2.1}else if(i<3){x=J.x+(random()-.5)*7;z=J.z+(random()-.5)*7}else{const o=[0,1,2,3,4,5,6,7,8].filter(ouverte);[x,z]=loc(o[floor(random()*o.length)],(random()-.5)*18,(random()-.5)*14)}k.p.push({x,z,t:2.6+i*.45})}}
  for(let i=k.p.length;i--;){const p=k.p[i];p.t-=dt;if(p.t>0)continue;k.p.splice(i,1);eclats(p.x,.4,p.z,8);for(let j=0;j<8;j++)poussiere(p.x+cos(j)*.8,p.z+sin(j)*.8);son('coup');
    if(hypot(p.x-J.x,p.z-J.z)<1.5&&J.ko<=0){k.tou=1;J.pv-=35;J.touche=0;son('touche');if(J.pv<=0){J.pv=0;J.ko=2.6}}
    if(!k.abri)for(const q of M.mach)if(q.ouv&&hypot(q.x-p.x,q.z-p.z)<2.7)casser(q);pepite(p.x,p.z)}
  if(k.en&&!k.p.length){k.en=0;if(k.abri)compteur('abri');if(!k.tou)compteur('sauf')}}
function casser(q,k='casse'){if(!q.casse&&!q.feu){q[k]=1;q.rep=0;q.seul=45}}
// pas dans le recoin entre une machine et ses palettes, où l'on ne peut pas aller
function abordable(x,z){for(const m of monde.mach)if(m.ouv&&abs(x-m.x)<2.7&&abs(z-m.z)<3.3)return[m.x+(x<m.x?-2.7:2.7),m.z+3.4];return[x,z]}
function pepite(x,z){[x,z]=abordable(x,z);const c=idx(x,z),q=c>=0&&!NAV.b[c]?[x,z]:caseProche(x,z);if(q)monde.pep.push({x:q[0],z:q[1],t:70})}
function tempete(dt,m){const M=monde,k=M.me;if(!k.e){k.e='calme';k.t=70}k.t-=dt;if(k.t>0)return;
  if(k.e=='calme'){if(!libreDe(cherche('coeur')?22:40))return;crise();k.e='alerte';k.t=8;toast('Une tempête de sable approche',1);son('alerte')}
  else if(k.e=='alerte'){k.e='tempete';k.t=18;k.abri=m.s>=8;if(k.abri)m.s-=8}
  else{k.e='calme';k.t=(cherche('coeur')?50:CHW()?95:130)+random()*30;crise();if(!k.abri){const O=M.mach.filter(q=>q.ouv&&!q.casse);for(let i=0;i<2&&O.length;i++){const q=O.splice(floor(random()*O.length),1)[0];q.sable=1;q.rep=0;q.seul=45}0}const o=[0,1,2,3,4,5,6,7,8].filter(ouverte);for(let i=0;i<6;i++){const[x,z]=loc(o[floor(random()*o.length)],(random()-.5)*18,(random()-.5)*14);pepite(x,z)}}}

/* ---------- SPÉCIALISATIONS : au niveau 5, un choix qui exclut l'autre ---------- */
const SP_B=[{n:'Grande série',i:'eclair',d:'Vitesse +70 %, prix −10 %. Demande beaucoup de bras.',v:1.7,p:.9},{n:'Qualité',i:'etoile',d:'Prix +70 %, vitesse −15 %. Tout ce qu’on fabrique avec vaut plus cher aussi.',v:.85,p:1.7}];
const SPEC={m0:SP_B,m1:SP_B,m3:SP_B,m2:[{n:'Double sortie',i:'caisse',d:'Un assemblage sur deux sort en double.',v:1,p:1,x:.5},{n:'Prestige',i:'etoile',d:'Prix +75 %, vitesse −10 %.',v:.9,p:1.75}],
 m4:[{n:'À la chaîne',i:'eclair',d:'Vitesse +60 %. Avale beaucoup de composants.',v:1.6,p:1},{n:'Pièce unique',i:'etoile',d:'Prix ×2,7, vitesse −40 %. Économe en composants.',v:.6,p:2.7}],
 marche:[{n:'Marché de gros',i:'charrette',d:'Vend 60 % plus vite.',v:1.6,p:1},{n:'Boutique de luxe',i:'piece',d:'Prix +15 %, et le produit demandé se vend encore une fois plus cher.',v:1,p:1.15}]};
const spec=id=>{const k=E().sp?.[id];return k?SPEC[id][k-1]:null},spV=id=>spec(id)?.v||1,spP=id=>spec(id)?.p||1;
const nomSpec=id=>id=='marche'?'Marché':ere(S.ere).machines[+id[1]];
const specAFaire=()=>Object.keys(SPEC).find(id=>lv(id)>=5&&!E().sp?.[id]);
function choisirSpec(id,autre){choisir(nomSpec(id)+' : quelle spécialité ?','C’est l’une ou l’autre. Tu pourras changer depuis « Ton économie », contre des billets.',SPEC[id].map((q,i)=>({...q,f(){const e=E();e.sp=e.sp||{};if(autre){if(e.sp[id]==i+1)return;if(S.bi<prixSpec())return;S.bi-=prixSpec()}e.sp[id]=i+1;toast(nomSpec(id)+' : '+q.n);son('gagne');refaire(id)}})))}
const prixSpec=()=>Math.ceil(12*pow(1.35,S.ere));

/* ---------- HABITANTS : une demande à la fois, et le village y gagne pour toujours ---------- */
const GENS=['Margot','Anselme','Ysaure','Barnabé','Colette','Firmin','Apolline','Gaspard','Odile','Théodore'];
function nouvelleDemande(){const M=monde,T=M.mach.filter(m=>m.ouv).map(m=>MACH[m.i].s),k=['apporte','apporte','bat','rec'][floor(random()*4)],t=T[floor(random()*T.length)];
  E().req={k,t,n:k=='apporte'?round((8+random()*8)*sqrt(capSac()/10)/(t==7?2:1)):k=='bat'?8+floor(random()*8):25+floor(random()*20),f:0,i:floor(random()*GENS.length)}}
const txtReq=q=>q.f>=q.n?'Merci ! Viens chercher ta récompense.':q.k=='apporte'?`Apporte-moi ${q.n} × ${nomO(q.t)} (${q.f}/${q.n}).`:q.k=='bat'?`Débarrasse-nous de ${q.n} ennemis (${q.f}/${q.n}).`:`Récolte toi-même ${q.n} ressources (${q.f}/${q.n}).`;
function avanceReq(k,n){const q=E().req;if(q&&(q.k=='bat'&&k=='tue'||q.k=='rec'&&k=='rec'))q.f=min(q.n,q.f+n)}
function finReq(){const e=E(),q=e.req;recolter(rente()*45,2);e.hab=min(20,(e.hab||0)+1);toast(`${GENS[q.i]} est ravi·e : prix +3 % dans toute l’ère`.replace('ravi·e',[0,2,4,6,8].includes(q.i)?'ravie':'ravi'));confettis(J.x,J.z,18);e.req=null;compteur('hab');monde.reqT=80+random()*40;aiderProjet()}
// demandes et événements font baisser le prix de l'étape en cours du grand projet
function aiderProjet(){const e=E();if(CHW()||!e.z[8]||e.mon>=5||(e.aide||0)>=8)return;e.aide=(e.aide||0)+1;majDalles();texte('Projet −10 %',J.x,3.6,J.z,'vert')}

/* ---------- RYTHME : une seule perturbation à la fois, puis un temps calme ----------
   S.evt règle la fréquence : 0 normale, 1 rare, 2 aucun événement */
const PAUSE=60,MAUVAIS={feu:1,voleur:1,greve:1};
const libreDe=(apres=30)=>{const M=monde;return M.etat=='paix'&&!M.evt&&!(M.calme>0)&&(M.vagueT>apres||!E().z[1]&&!E().vague&&!S.ere)};
const crise=()=>{monde.calme=PAUSE};
const delaiEvt=()=>(ouverte(8)?170:260)*(S.evt==1?2.2:1)*(.85+random()*.3);
/* ---------- ÉVÉNEMENTS ---------- */
const EVT={
 feu:{t:60,ok:()=>monde.mach.some(m=>m.ouv&&m.act&&!m.casse),deb(v){const L=monde.mach.filter(m=>m.ouv&&m.act&&!m.casse);v.m=L[floor(random()*L.length)];casser(v.m,'feu');v.p={x:v.m.x,z:v.m.z+2.2};v.txt='Au feu ! Cours à la machine';son('alerte')},maj(dt,v){if(!v.m.feu)finEvt(1)},fin(v){v.m.feu=0}},
 voleur:{t:40,ok:()=>S.or>0,deb(v){const p=monde.marches[0].pie;v.o={x:p.x+1.3*monde.mir,z:p.z+1.6,ry:0,ph:0};v.p=v.o;v.v=min(S.or*.04,rente()*25);S.or-=v.v;v.w=2;v.txt=`Au voleur ! Il file avec ${fmt(v.v)} pièces`;son('alerte')},
  maj(dt,v){const o=v.o;o.m=0;v.w-=dt;if(v.w<=0){if(o.z>NORD+1)aller(o,0,NORD+.4,4.1,dt,.6);else allerE(o,0,-46,4.1,dt)}if(hypot(o.x-J.x,o.z-J.z)<1.35){S.or+=v.v;recolter(rente()*30,2);toast('Voleur attrapé, argent récupéré !');finEvt(1)}else if(o.z<-32){toast('Le voleur s’est enfui.',1);finEvt(0)}}},
 greve:{t:75,ok:()=>monde.ouv.length>3,deb(v){const L=[...new Set(monde.ouv.filter(o=>o.r=='bu'||!transp()[1]).map(o=>o.k))];v.qui=L[floor(random()*L.length)];const o=monde.ouv.find(o=>o.k==v.qui);v.p=o;v.txt='Grève ! Va parler aux '+nomMetier(v.qui).toLowerCase()+'s'},
  maj(dt,v){if(hypot(v.p.x-J.x,v.p.z-J.z)>2.2||v.dit)return;v.dit=1;const c=rente()*18;choisir('Tes '+nomMetier(v.qui).toLowerCase()+'s sont en grève','Ils réclament une prime.',[{i:'piece',n:'Payer la prime',d:`${fmt(c)} pièces. Tous tes ouvriers accélèrent de 30 % pendant 3 minutes.`,f(){if(S.or<c){toast('Pas assez de pièces : ils reprennent en râlant.',1);monde.bO=-60}else{S.or-=c;monde.bO=180;toast('Les équipes sont motivées !')}finEvt(1)}},{i:'main',n:'Refuser',d:'Ils reprennent, mais tout le monde traîne des pieds pendant 1 minute.',f(){monde.bO=-60;finEvt(0)}}])}},
 fete:{t:50,ok:()=>1,deb(v){const[x,z]=loc(2,3.75,1.6);v.p={x,z};v.txt='Le village veut faire la fête : va à la fontaine'},maj(dt,v){if(hypot(v.p.x-J.x,v.p.z-J.z)<2.2){monde.fete=60;toast('C’est la fête ! Ventes +50 % et prix doublés pendant 1 minute');confettis(v.p.x,v.p.z,60);son('ere');finEvt(1)}}},
 marchand:{t:80,ok:()=>1,deb(v){const[x,z]=loc(0,2.9,-6.4);v.p={x,z};v.txt='Un marchand attend près de la porte'},maj(dt,v){if(v.dit||hypot(v.p.x-J.x,v.p.z-J.z)>2.2)return;v.dit=1;const r=rente(),b=Math.ceil(9*pow(1.35,S.ere)),ach=(c,f)=>()=>{if(S.or<c){toast('Pas assez de pièces.',1);finEvt(0);return}S.or-=c;f();son('achat');finEvt(1)};
   choisir('Le marchand ambulant','Un seul article, et il repart.',[{i:'livre',n:'Un décret de plus',d:fmt(r*100)+' pièces.',f:ach(r*100,()=>E().da++)},{i:'billet',n:fmt(b)+' billets',d:fmt(r*45)+' pièces.',f:ach(r*45,()=>gagneB(b))},{i:'eclair',n:'Potion du village',d:fmt(r*35)+' pièces. Machines et ouvriers +40 % pendant 2 minutes.',f:ach(r*35,()=>monde.fouet=120)},{i:'main',n:'Non merci',d:'Il repart sans rien vendre.',f:()=>finEvt(0)}])}}};
function finEvt(ok){const M=monde,v=M.evt;if(!v)return;EVT[v.k].fin?.(v);M.evt=null;M.evtT=delaiEvt();crise();if(ok)aiderProjet()}

/* ---------- MISE À JOUR ---------- */
function majMeca(dt){const M=monde,e=E();
  if(ouverte(3))meca().maj(dt,STA());majChap(dt);
  M.calme=max(0,(M.calme||0)-dt);M.fete=max(0,(M.fete||0)-dt);M.fouet=max(0,(M.fouet||0)-dt);M.bO=M.bO>0?max(0,M.bO-dt):min(0,(M.bO||0)+dt);
  // réparer, éteindre, nettoyer : il suffit de rester à côté
  for(const m of M.mach){if(!m.casse&&!m.feu&&!m.sable)continue;if(hypot(m.x-J.x,m.z-J.z)<3.3&&J.ko<=0){m.rep=(m.rep||0)+dt;if(random()<dt*8)eclats(m.x,1.2,m.z+1,1);if(m.rep>(m.feu?2.2:1.5)){const f=m.feu;m.casse=m.feu=m.sable=0;m.rep=0;recolter(rente()*(f?28:8),f?1:0);if(f)toast('Incendie éteint !');for(let i=0;i<8;i++)fumee(m.x+(random()-.5)*2,1+random(),m.z)}}else{m.rep=max(0,(m.rep||0)-dt);if(!m.feu&&(m.seul-=dt)<=0)m.casse=m.sable=0}}// sans toi, les ouvriers finissent par s'en charger
  for(let i=M.pep.length;i--;){const p=M.pep[i];p.t-=dt;if(hypot(p.x-J.x,p.z-J.z)<1.4){recolter(rente()*(CHW()?7:14),0);compteur('coeur');M.pep.splice(i,1)}else if(p.t<=0)M.pep.splice(i,1)}
  if(M.chev){for(const o of M.chev){o.m=0;if(o.z>NORD+1)aller(o,0,NORD+.4,4,dt,.6);else allerE(o,0,-46,4.5,dt)}M.chev=M.chev.filter(o=>o.z>-40);if(!M.chev.length)M.chev=null}
  if(e.z[2]){if(!e.req){M.reqT-=dt;if(M.reqT<=0)nouvelleDemande()}else if(J.zone?.k=='hab'&&e.req.f>=e.req.n)finReq()}
  if(M.evt){const v=M.evt;v.t-=dt;EVT[v.k].maj(dt,v);if(M.evt==v&&v.t<=0)finEvt(0)}
  else if(e.z[2]&&S.evt!=2&&(M.evtT-=dt)<=0&&libreDe(45)){const L=Object.keys(EVT).filter(k=>k!=M.evtD&&EVT[k].ok()&&!(MAUVAIS[k]&&MAUVAIS[M.evtD])); // jamais deux ennuis de suite
    const k=L[floor(random()*L.length)];M.evtD=k;const v=M.evt={k,t:EVT[k].t};EVT[k].deb(v);toast(v.txt,k=='fete'||k=='marchand'?0:1)}}
// dépôt d'un objet à la station ou chez l'habitant ; renvoie vrai si pris
function deposer(s){const m=s.k=='sta'?STA():null,q=E().req,k=meca();
  if(m){if(mecaId()==1&&(m.t>0||m.p)||mecaId()==9&&m.t>0||m.s>=k.cap)return-1;const A=k.acc(),i=J.sac.findIndex(t=>A.includes(t));if(i<0)return-1;const t=J.sac.splice(i,1)[0];m.s=min(k.cap,m.s+(k.poids?k.poids(t):1));m.v+=valeur0(t)/ech();if(mecaId()==1&&t==4||loi(2)&&t==7)m.b++;S.stats.vend++;return t}
  if(!q||q.k!='apporte'||q.f>=q.n)return-1;const i=J.sac.indexOf(q.t);if(i<0)return-1;J.sac.splice(i,1);q.f++;return q.t}

/* ---------- MODÈLES ET DESSIN ---------- */
function modeleStation(i,D,S0,st){const A=D.acc,a=D.m1,b=D.m2,sc=P(cy(1.7,1.85,.24,22),S0.socle,0,.12,0),an=st>=5?[lum(P(tor(1.72,.05,30),A,0,.26,0,PI/2))]:[];switch(i){
  case 0:return[...Array.from({length:10},(_,k)=>P(ico(.26),k%2?0x9a958a:0xb3ada0,cos(k*.628)*1,.1,sin(k*.628)*1)),...[0,1,2,3].map(k=>P(cy(.11,.13,1.5,7),0x7a4c2a,cos(k*.785)*.1,.32,sin(k*.785)*.1,PI/2-.35,k*1.57)),P(cy(.95,1,.05,16),0x3a2f28,0,.03,0),...[[1.9,0],[-1.9,.2]].map(q=>P(cy(.2,.2,1.5,9),0x8a5a33,q[0],.2,q[1],PI/2,.1))];
  case 1:return[sc,P(co(1.45,1.9,8),a,-.2,1.2,-.2),P(co(1.5,.5,8),0xfff1d8,-.2,.5,-.2),P(rb(.7,1,.1,.04),0x3a2a22,-.2,.72,1),P(cy(.05,.05,2.9,6),0x5b3a24,1.2,1.4,.4),P(rb(.9,.6,.05,.02),A,1.65,2.5,.4),...[0,.35,.7].map(x=>met(P(rb(.08,1.1,.16,.02),0xdfe7ef,.9+x*.6,.75,1.1,0,0,.12)))];
  case 2:return[P(rb(7,.5,3,.06),0x9a917f,0,.25,0),P(rb(7.1,.1,.25,.02),0xf4c23a,0,.51,-1.35),...[-2.9,2.9].map(x=>P(cy(.09,.12,2.6,8),0x4a4f57,x,1.7,1)),P(rb(6.8,.16,1.9,.05),b,0,3.05,.7),P(rb(2.4,.5,.12,.04),a,0,3.35,1.5)];
  case 3:return[sc,P(rb(2.9,2.6,.9,.1),b,0,1.5,-.4),P(rb(3.1,.2,1.1,.05),a,0,2.85,-.4),P(rb(2.5,1.4,.08,.03),0x10161f,0,1.75,.08),...[-1,-.35,.3,.95].map(x=>P(rb(.3,.3,.3,.04),A,x,.35,.9))];
  case 4:return[sc,P(cy(1.1,1.3,.4,16),0x5b6673,0,.4,0),P(rb(.3,4.2,.3,.03),0xe8453c,-1.35,2.3,-.3),...[1.2,2.4,3.6].map(y=>P(rb(.9,.1,.14,.02),0xe8453c,-.95,y,-.3)),met(P(cy(.35,.35,1,14),0xf3f5f7,1.35,.7,.4))];
  case 5:case 7:return[sc,...an,met(P(cy(.5,.95,1.3,14),0xdfe6f0,0,.9,0)),lum(P(sp(.48,16),A,0,1.9,0)),...[0,1,2].map(k=>met(P(rb(.14,1.9,.3,.05),a,sin(k*2.09)*1.15,1.05,cos(k*2.09)*1.15,cos(k*2.09)*-.25,0,sin(k*2.09)*.25)))];
  case 6:return[sc,...an,met(P(caps(.75,1.2,16),0xf3f6fb,-.45,1.5,0)),met(P(caps(.5,.9,14),0xc4e8ff,.85,1.1,.2)),P(tor(.77,.06,20),A,-.45,1.5,0,PI/2),lum(P(bx(.12,1,.05),0x6fe3ff,-.45,1.5,.76)),met(P(cy(.07,.07,1.1,8),0x7886a6,.2,.6,.5,0,0,PI/2))];
  case 8:return[sc,...an,met(P(cy(.6,.85,.9,14),0x55648c,0,.7,0)),met(P(rb(1,.8,1.3,.14),a,0,1.45,0)),met(P(cy(.18,.24,2.3,12),0xdfe6f0,0,1.75,-1.2,PI/2-.25)),lum(P(co(.24,.6,8),A,0,2.12,-2.5,-PI/2-.25)),P(tor(.4,.12,16),b,.62,1.3,.2,0,PI/2)];
  default:return[sc,...an,P(cy(1,1,.2,18),a,0,.5,0),P(cy(1,1,.2,18),a,0,3.3,0),met(P(co(.8,1.25,16),0xcff6ff,0,2.55,0,PI)),met(P(co(.8,1.25,16),0xcff6ff,0,1.25,0)),...[0,1,2].map(k=>P(cy(.07,.07,2.8,7),b,cos(k*2.09)*.88,1.9,sin(k*2.09)*.88)),lum(P(sp(.16,8),A,0,1.9,0))]}}
const cvCours=document.createElement('canvas');cvCours.width=256;cvCours.height=144;const matCours=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cvCours),fog:false});matCours.map.colorSpace=THREE.SRGBColorSpace;
function initMeca(){const M=monde,D=ere(S.ere),i=mecaId(),R=(k,L,n,o)=>I[k]=new Inst(scene,fusion(L),n,o);M.me={};M.pep=[];M.reqT=20;M.evtT=150;M.calme=30;
  R('flam',[feu(lum(P(co(.34,1.1,7),0xff7a1f,0,.5,0))),lum(P(co(.2,.7,6),0xffd84a,.05,.4,.08))],24,false);R('pepi',[met(P(oct(.34),0xffc93c,0,.5,0)),lum(P(oct(.14),0xfff3b0,0,.98,0))],24);
  I.vol=new Inst(scene,geoCorps(0x2b2b33,0x1c1c22,{pant:0x2b2b33,barbe:0x3a2a20}),2);I.marc=new Inst(scene,geoCorps(0x6a3fb0,0xe0a92f,{pant:0x4a3a6a,barbe:0xd8d2c5,gilet:0x8e2f5a}),2);
  if(i==5||i==6){R('cib',[lum(P(tor(1.3,.09,28),0xff3a2a,0,.1,0,PI/2)),lum(P(tor(.6,.07,20),0xff3a2a,0,.1,0,PI/2))],10,false);R('met',[P(ico(.6),0x6b5a52),lum(P(ico(.45),0xff8a2a,0,.35,0))],10)}
  if(i==2){I.wag.jeter();R('wag',[P(rb(2.2,.85,1.15,.06),0x7a4a35,0,.85,0),P(rb(1.9,.4,.95,.14),0x2a2c32,0,1.3,0),...[-.7,.7].flatMap(x=>[-.55,.55].map(z=>met(P(cy(.26,.26,.1,12),0x4a4f57,x,.3,z,PI/2))))],14);const r=mesh([P(rb(190,.1,2,.03),0x7a7068,0,.03,0),...[-.5,.5].map(z=>met(P(bx(190,.12,.1),0xa8aeb6,0,.13,z))),...Array.from({length:110},(_,i)=>P(bx(.28,.08,1.7),0x5b4030,-95+i*1.75,.1,0))]);r.position.z=-17;r.castShadow=false;r.userData.zone=0;scene.add(r);M.decorsM.push(r)}
  if(i==4){const f=mesh(dep(geoFusee(D),0,.6,0,0,1));f.userData.zone=0;f.visible=false;scene.add(f);M.decorsM.push(f);M.me.f=f}}
const geoFusee=D=>[met(P(cy(.55,.62,2.2,16),0xf3f5f7,0,1.3,0)),P(co(.55,1,16),D.m1,0,2.9,0),vit(P(sp(.2,10),0x7fd8ff,0,1.9,.48)),...[0,2.1,4.2].map(a=>P(rb(.1,.9,.6,.04),D.m1,sin(a)*.7,.55,cos(a)*.7,0,a))];
function bulleTexte(id,cle,L,x,y,z,ec=1){const s=bulle(id),k='bt'+id;if(s.userData.c!=cle||!texD[k]){if(texD[k]){texD[k].map.dispose();texD[k].dispose();delete texD[k]}const W=L.img!=null?212:128;s.material=matBulle(k,W,L.sub?150:120,(g,w,H)=>{fondBulle(g,w,H,L.c||'#f1e3c6',L.b||'#2a1c12');g.textAlign='center';g.fillStyle=L.t||'#2a1c12';if(L.img!=null){g.drawImage(vignettes[L.img],12,8,74,74);let f=37;do g.font=(--f)+'px "Lilita One"';while(g.measureText(L.s).width>w-98);g.fillText(L.s,86+(w-98)/2,58)}else{let f=52;do g.font=(f-=2)+'px "Lilita One"';while(g.measureText(L.s).width>w-34);g.fillText(L.s,w/2,62)}});s.scale.set(W/120*1.5*ec,1.5*ec,1);s.userData.c=cle}s.visible=true;s.position.set(x,y,z)}
function dessinerMeca(dt){const M=monde,t=M.temps,e=E(),i=mecaId(),flamme=(x,z,k,n=3,y=0)=>{for(let j=0;j<n;j++)I.flam.push(x+cos(j*2.1+t)*.2*k,y,z+sin(j*2.1+t)*.2*k,j+t*2,k*(.8+.25*sin(t*11+j*2)),k*(.85+.3*sin(t*9+j*3)))};
  const cache=id=>{if(bulles[id])bulles[id].visible=false};
  if(ouverte(3)&&M.sta){const m=STA(),q=M.sta,k=meca();bulleTexte('sta',(i==3?vir(cours()):floor(m.s))+'|'+Math.ceil(m.t)+'|'+m.p,{s:i==3?'×'+vir(cours()):m.p?'Butin !':m.t>0?Math.ceil(m.t)+' s':floor(m.s)+'/'+k.cap,img:i==3||m.p||m.t>0?null:k.acc()[0]},q.x,i==4?5.6:i==9?5.5:i==2?4.6:3.9,q.z);
    if(i==0&&m.s>0)flamme(q.x,q.z,1+min(1,m.s/20)*.5,4,.1);
    if(i==2){const T=M.me;if(T.e&&T.e!='loin'){I.loco.push(T.x,.05,-17,0,1.1);for(let j=0;j<7;j++){I.wag.push(T.x-3-j*2.6,.05,-17,0);if(T.e!='arrive'&&T.ch>j*8)for(let n=0;n<4;n++)I['o'+[1,3,4,6][j%4]].push(T.x-3.4-j*2.6+(n%2)*.8,1.5,-17.2+floor(n/2)*.5,0,.9)}}const n=min(48,floor(m.s/meca().cap*48));for(let j=0;j<n;j++)I.o1.push(q.x-2.4+(j%8)*.68,.52+floor(j/16)*.3,q.z-.5+(floor(j/8)%2)*.6,0,.8);}
    if(i==3){M.crT=(M.crT||0)-dt;if(M.crT<=0){M.crT=.4;const g=cvCours.getContext('2d');g.fillStyle='#10161f';g.fillRect(0,0,256,144);g.strokeStyle='#33414f';g.lineWidth=2;for(const y of[36,72,108]){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}const c=cours(),up=c>=cours(S.joue-3);g.strokeStyle=up?'#4fe07a':'#ff6a5a';g.lineWidth=6;g.beginPath();for(let x=0;x<=180;x+=6)g.lineTo(x,138-cours(S.joue-(180-x)/180*70)/3*126);g.stroke();g.fillStyle=g.strokeStyle;g.font='40px "Lilita One"';g.textAlign='right';g.fillText('×'+c.toFixed(1).replace('.',','),250,140-c/3*100>40?140-c/3*100:46);matCours.map.needsUpdate=true}}
    if(i==4){const f=M.me.f;if(f){const v=M.me.vol>0?4-M.me.vol:0;f.visible=true;f.position.set(q.x,v*v*2.4,q.z);if(v)flamme(q.x,q.z,1.5,4,v*v*2.4-.5);if(v&&random()<dt*30)fumee(q.x,max(.4,v*v*2.4-1),q.z,1.6)}}
    if(i==8&&M.me.tir>0){const k=1-M.me.tir/1.6;I.pepi.push(q.x+(1-k)*3,2+(1-k)*7,q.z-(1-k)*20-2,t*4,2)}
  }else cache('sta');
  if(M.me.p)for(const p of M.me.p){I.cib.push(p.x,0,p.z,0,1+.08*sin(t*14));if(p.t<1.1)I.met.push(p.x+p.t*5,p.t*20,p.z-p.t*6,t*5,1.2)}
  for(const p of M.pep)I.pepi.push(p.x,abs(sin(t*3+p.x))*.2,p.z,t*2);
  for(const m of M.mach)if(m.ouv&&(m.feu||m.casse||m.sable)){if(m.feu){flamme(m.x-.5,m.z+.3,1.5,3,1);flamme(m.x+.6,m.z+.1,1.3,3,1);if(random()<dt*12)fumee(m.x,2.6,m.z,1.7)}else if(random()<dt*5)(m.sable?poussiere:fumee)(m.x+(random()-.5)*2,m.sable?m.z+1:2,m.z,1);const s=m.feu?'Feu !':m.casse?'Panne':'Sable';bulleTexte('p'+m.i,s+(m.rep>0),{s:m.rep>0?'...':s,c:'#e2452f',b:'#5a140c',t:'#fff'},m.x,4,m.z);const o=bulles['m'+m.i];if(o)o.visible=false}else cache('p'+m.i);
  if(M.chev)for(const o of M.chev)gens(o,'so','b_so',1);
  if(e.z[2]&&e.req&&M.hab){const q=e.req,h=M.hab;gens({x:h.x,z:h.z,ry:.2,ph:0,m:0},'c'+q.i%4,'b_c',1,q.f>=q.n?-2.6+sin(t*9)*.4:null,null);bulleTexte('hab',q.k+q.f+'/'+q.n,q.f>=q.n?{s:'Merci !',c:'#4fb04a',b:'#1d5a1a',t:'#fff'}:q.k=='apporte'?{img:q.t,s:q.f+'/'+q.n}:{s:q.f+'/'+q.n},h.x,3.1,h.z)}else cache('hab');
  const v=M.evt;if(v?.o)gens(v.o,'vol','b_so',1);if(v?.k=='marchand')gens({x:v.p.x,z:v.p.z,ry:.1,ph:0,m:0},'marc','b_c',1.08,-.6+sin(t*3)*.3,null);
  if(v?.k=='greve')for(const o of M.ouv)if(o.k==v.qui){bulleTexte('gr','x',{s:'Grève',c:'#e2452f',b:'#5a140c',t:'#fff'},v.p.x,3,v.p.z);break}if(v?.k!='greve')cache('gr');
  if(M.fete>0&&random()<dt*5){const[x,z]=loc(2,3.75,1);confettis(x+(random()-.5)*8,z+(random()-.5)*6,2);confettis(J.x+(random()-.5)*8,J.z+(random()-.5)*8,1)}
  const s=i==7&&M.me.e=='tempete'?1:0;M.ven=(M.ven||0)+(s-(M.ven||0))*min(1,dt*1.5);if($('meteo').style.opacity!=M.ven.toFixed(2)){$('meteo').style.opacity=M.ven.toFixed(2);$('meteo').hidden=M.ven<.02}
  const h=(i==8||M.me.dec)&&J.zone?.k=='sta';$('visee').hidden=!h;if(h)$('viseur').style.left=50+sin(t*(M.me.dec?2.3+M.me.dec.k*.5:2.6))*48+'%';dessinerChap(dt)}

/* ---------- CHOIX À L'ÉCRAN ---------- */
let choixF=null,choixT0=0;
function choisir(t,s,L){$('choixT').textContent=t;$('choixP').textContent=nb(s);choixF=L;$('choixL').innerHTML=L.map((q,i)=>`<button data-k="${i}"><i class="ic">${svg(q.i)}</i><span><b>${q.n}</b>${nb(q.d)}</span></button>`).join('');choixT0=performance.now();$('choix').classList.add('on')}
function ouvrirChoixEnAttente(){const e=E(),id=specAFaire();if(ouverte(3)&&!e.vu){e.vu=1;monde.ann=0;const m=meca();dialogue(m.n,nb(descMeca()),'Suivant',()=>{if(CHW())dialogue('Production et défense',nb(descProd()),'Suivant',()=>{if(e.mon<5)annoncer()})});return}if(monde.ann){monde.ann=0;annoncer();return}if(id){choisirSpec(id);return}if(e.da>0)ouvrirDecret()}
