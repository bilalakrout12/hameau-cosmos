'use strict';
/* ---------- MOUVEMENTS DU JOUEUR ET RÉCOLTE ---------- */
const entrees={x:0,z:0};
const tourne=(o,a,k)=>{a-=o.ry;o.ry+=atan2(sin(a),cos(a))*min(1,k)};
const dehors=()=>J.z<NORD-.3;
function etape(dt){
  const M=monde,e=E();M.temps+=dt;S.joue+=dt;NAV.budget=2;M.jour=(M.jour+dt/540)%1; // un jour dure 9 minutes
  const ix=entrees.x,iz=entrees.z,f=hypot(ix,iz);J.bouge=J.ko>0?0:f;
  if(J.ko>0){J.ko-=dt;if(J.ko<=0){J.x=0;J.z=1.5;J.pv=pvHeros();J.touche=9;poussiere(J.x,J.z)}}
  else if(f>.08){const v=vitesse()*min(1,f)*dt,n=Math.ceil(v/.25);for(let i=0;i<n;i++){const x=J.x+ix/f*v/n,z=J.z+iz/f*v/n;if(libre(x,J.z))J.x=x;if(libre(J.x,z))J.z=z;const ox=J.x,oz=J.z;degager(J,.34,M.obs);degager(J,.34,M.obsDyn);if(!libre(J.x,J.z)){J.x=ox;J.z=oz}}
    // on glisse vers l'ouverture au lieu de buter contre un poteau de la porte
    if(abs(iz)>.35&&abs(J.x)>1.3&&abs(J.x)<3.4&&(iz>0?J.z<NORD-.5&&J.z>NORD-2:J.z>NORD&&J.z<NORD+1.6)){const x=J.x-Math.sign(J.x)*vitesse()*.7*dt;if(libre(x,J.z))J.x=x}
    tourne(J,atan2(ix,iz),dt*14);J.ph+=dt*vitesse()*2.1;J.immo=0;if(random()<dt*7)poussiere(J.x,J.z,.5)}else{J.immo=(J.immo||0)+dt;degager(J,.34,M.obsDyn)}
  // la porte s'ouvre quand on s'en approche, et pour les clients en temps de paix
  const pres=abs(J.x)<2.6&&abs(J.z-NORD)<3.1&&J.ko<=0,cl=M.etat=='paix'&&M.clients.some(c=>abs(c.z-NORD)<2.6&&abs(c.x)<2.5);M.porteV=pres||cl||M.mur<=0?1:0;if(M.porteV&&!M.porteA)son('porte');M.porteA=M.porteV;M.porteO+=(M.porteV-M.porteO)*min(1,dt*9);
  recolteJ(dt);spotsJ(dt);dallesJ(dt);combatJ(dt);
  for(const n of M.noeuds){if(n.v<=0){n.t-=dt;if(aToi(n))n.t-=dt*2.5;if(n.t<=0){n.v=4;n.s=.05}}else n.s+=(1-n.s)*min(1,dt*5);n.sec*=1-min(1,dt*7)}
  // machines : on mesure aussi ce qui les freine, pour conseiller le joueur
  for(const m of M.mach){if(!m.ouv)continue;const q=MACH[m.i],deux=q.e.length>1,plein=m.s>=capStock(),vide=m.n<1||deux&&m.n2<1;m.act=0;if(!vide&&!plein&&!m.casse&&!m.feu){m.act=1;m.prog+=dt*cadence(m.i)*(m.sable?.35:1)*pression(m,dt);while(m.prog>=1&&m.n>=1&&(!deux||m.n2>=1)&&m.s<capStock()){m.prog--;m.n--;if(deux)m.n2--;m.s+=spec('m'+m.i)?.x&&random()<spec('m'+m.i).x?2:1;m.boum=1}if(m.prog>1)m.prog=1}
    const k=min(1,dt/9);m.occ+=(m.act-m.occ)*k;m.vide+=((vide&&!plein?1:0)-m.vide)*k;m.plein+=((plein?1:0)-m.plein)*k}
  for(const o of M.ouv)ouvrier(o,dt);
  majCara(dt);for(const mk of M.marches)if(mk.ouv)marche(mk,dt);
  majClients(dt);
  // chacun garde ses distances, et personne ne traverse les murs
  const G=M.ouv.filter(o=>!vole(o));ecarter(G);for(const o of G){const dx=o.x-J.x,dz=o.z-J.z,d=hypot(dx,dz);if(d<.7&&d>.01&&J.bouge>.1){o.x+=dx/d*(.7-d)*.6;o.z+=dz/d*(.7-d)*.6}degager(o,.26,M.obs);degager(o,.26,M.obsDyn);
    // bousculé dans un renfoncement : on le remet sur une case libre
    const k=idx(o.x,o.z);if(k>=0&&NAV.b[k]&&M.obs.some(q=>q.r!=null?hypot(o.x-q.x,o.z-q.z)<q.r+.1:abs(o.x-q.x)<q.a+.1&&abs(o.z-q.z)<q.b+.1)){o.in=(o.in||0)+dt;if(o.in>.3){const c=caseProche(o.x,o.z);if(c){o.x=c[0];o.z=c[1]}o.in=0}}else o.in=0}
  M.filon=max(0,(M.filon||0)-dt);vagues(dt);majDefenses(dt);commandes(dt);mode(dt);majMeca(dt);
  const c=colonies();if(c)S.or+=c*dt;
  M.revT+=dt;if(M.revT>=5){e.inc+=(M.rev/M.revT-e.inc)*(loi(2)?.035:.09);M.rev=0;M.revT=0}
  for(let i=M.vol.length;i--;){const v=M.vol[i];v.t+=dt/v.d;if(v.t>=1){M.vol.splice(i,1);v.fin&&v.fin()}}
  for(let i=M.part.length;i--;){const p=M.part[i];p.t-=dt;p.vy-=(p.g??14)*dt;p.x+=p.vx*dt;p.y=max(.05,p.y+p.vy*dt);p.z+=p.vz*dt;p.r+=dt*6;if(p.t<=0)M.part.splice(i,1)}}
function recolteJ(dt){const M=monde;J.rec-=dt;if(J.ko>0||J.combat>0)return;if(J.sac.length>=capSac()){J.frappe=0;return}
  let b=null,bd=1.75;for(const n of M.noeuds)if(n.v>0&&n.s>.6){const d=hypot(n.x-J.x,n.z-J.z);if(d<bd){bd=d;b=n}}
  if(!b){J.frappe=max(0,J.frappe-dt*4);return}
  J.frappe=1;J.dur=.4/(1+.15*re('force'));if(J.immo>.05)tourne(J,atan2(b.x-J.x,b.z-J.z),dt*12);
  if(J.rec<=0){J.rec=J.dur;coup(b);const ty=[0,2,5][b.r];for(let k=random()<.25*dec('abond')?2:1;k--;)if(J.sac.length<capSac()){voler('o'+ty,b.x,1,b.z,J);J.sac.push(ty)}S.stats.rec++;contrat('rec',1);son('coup')}}
function coup(n){n.v--;n.sec=1;eclats(n.x,1,n.z,3);if(n.v<=0){n.t=loiM(8)?9:4.4;n.res=null;eclats(n.x,.8,n.z,5);for(let i=0;i<4;i++)poussiere(n.x,n.z)}}
const brut=t=>t==0||t==2||t==5;
function spotsJ(dt){J.trans-=dt;if(J.ko>0)return;const M=monde,pas=min(.07,.8/capSac());let garde=0;J.zone=null;
  for(const s of M.spots){const pal=s.k=='ent'||s.k=='sor',d=hypot(s.x-J.x,s.z-J.z);if(d>(pal?1.75:s.k=='cmd'?2.7:s.k=='sta'?mecaId()==2?4.2:3:s.k=='hab'?2.3:s.k=='res'?2.2:1.45)){if(s.k=='res')s.pause=0;continue}J.zone=s;
    while(J.trans<=0&&garde++<6){let fait=false;const y=1+J.sac.length*.1;
      if(s.k=='ent'){const i=J.sac.lastIndexOf(s.ty),cl=s.j?'n2':'n';if(i>=0&&s.m[cl]<capStock()){J.sac.splice(i,1);s.m[cl]++;S.stats.dep++;voler('o'+s.ty,J.x,y,J.z,{x:s.x,z:s.z,y:.5+min(s.m[cl],32)*.05});son('pose');fait=true}}
      else if(s.k=='sor'){if(s.m.s>=1&&J.sac.length<capSac()){s.m.s--;J.sac.push(s.ty);S.stats.pris++;voler('o'+s.ty,s.x,.6,s.z,J);son('prend');fait=true}}
      else if(s.k=='mk'){let i=-1;for(let k=J.sac.length;k--;)if(!brut(J.sac[k])||J.immo>.9){i=k;break}if(i>=0&&somme(s.mk.s)<capMk()){const ty=J.sac.splice(i,1)[0];s.mk.s[ty]++;S.stats.vend++;contrat('vend',1);voler('o'+ty,J.x,y,J.z,{x:s.mk.x,z:s.mk.z,y:1});son('pose');fait=true}}
      else if(s.k=='pie'){if(s.mk.c>0){const t=min(12,Math.ceil(sqrt(s.mk.c/ech())));for(let k=0;k<t;k++)voler('piece',s.x+(random()-.5),.3+random()*.6,s.z+(random()-.5),J);texte('+'+fmt(s.mk.c),J.x,2.8,J.z,'or');gagne(s.mk.c);versCompte(J.x,1.6,J.z,min(6,t));S.stats.ram+=t;s.mk.c=0;son('piece')}break}
      else if(s.k=='pro'){const e=E(),i=J.sac.findIndex(t=>veut(t)>0);if(i>=0){const ty=J.sac.splice(i,1)[0];livrer(ty);voler('o'+ty,J.x,y,J.z,{x:s.x,z:s.z,y:.6});son('pose');fait=true}}
      else if(s.k=='cmd'){if(M.cmd?.etat!='pose')break;const l=E().cmd.l,i=J.sac.findIndex(t=>l.some(q=>q.t==t&&q.f<q.n));if(i>=0){const ty=J.sac.splice(i,1)[0];l.find(q=>q.t==ty).f++;voler('o'+ty,J.x,y,J.z,{x:s.x,z:s.z,y:.9});son('pose');bulleCmd();fait=true;if(l.every(q=>q.f>=q.n))finCmd()}}
      else if((s.k=='sta'||s.k=='hab')&&J.immo>.12){const ty=deposer(s);if(ty>=0){voler('o'+ty,J.x,y,J.z,{x:s.x,z:s.z,y:.9});son('pose');fait=true}}
      else if(s.k=='res'&&!s.pause&&J.immo>.25&&J.sac.length){const ty=J.sac.pop();E().res[ty]=min(999,E().res[ty]+1);voler('o'+ty,J.x,y,J.z,{x:s.x,z:s.z,y:1});son('pose');fait=true}
      if(!fait)break;J.trans+=pas}}
  if(J.trans<0)J.trans=0}
function livrer(ty){const e=E();if(CHW()){compteur('E');return}ty==4?e.mc++:e.me++;if(e.mc>=bes(0)&&e.me>=bes(1))majDalles()}
function dallesJ(dt){let pres=null;if(J.ko>0||monde.mach.some(m=>(m.feu||m.casse||m.sable)&&hypot(m.x-J.x,m.z-J.z)<3.3)){J.pres=null;return}
  for(const q of pads.values()){const dx=abs(q.x-J.x),dz=abs(q.z-J.z),r=q.taille/2+.05;q.att=max(0,q.att-dt);if(dx<r+.8&&dz<r+.8&&!pres)pres=q;if(dx<r&&dz<r){pres=q;q.sur=(q.sur||0)+dt;
      if(q.sur>.3&&q.att<=0&&(J.bouge<.35||q.sur>.8)){if(q.cout<=0){q.att=9;if(q.id=='depart')demanderDepart(q);else acheter(q);break}
        const v=min(S.or,q.cout-q.paye,max(1,q.cout*dt/.75));if(v>0){S.or-=v;q.paye+=v;q.pt=(q.pt||0)-dt;if(q.pt<=0){q.pt=.05;voler('piece',J.x,1.5,J.z,{x:q.x,z:q.z,y:.1});son('piece');dessinerDalle(q)}if(q.paye>=q.cout-1e-6*q.cout-.001){acheter(q);break}}}}
    else q.sur=0}
  J.pres=pres}
function acheter(q){
  const e=E();S.stats.am++;son('achat');
  if(q.zone){e.z[q.zone]=1;toast(ere(S.ere).zones[q.zone]+' : zone ouverte');refaire(q.id);if(q.zone==3)e.da++}
  else if(q.id=='mon'){e.mon++;e.aide=0;e.mc=e.me=0;gagneB(round(8*pow(1.35,S.ere)*e.mon));if(e.mon>=5){e.fini=1;toast(ere(S.ere).zones[8]+' : terminé !');confettis(q.x,q.z,60);son('ere')}refaire('mon')}
  else if(q.id=='depart'){voyager(S.ere+1);return}
  else{const l=e.p[q.id]=(e.p[q.id]||0)+1;if(q.id=='mur')monde.mur=pvMur();refaire(q.id);
    if(l>=q.mx&&q.mx>1)toast(q.n+' : niveau max !');else if(/^m\d/.test(q.id)&&l==5)toast(q.n+' : prix doublé !');
    if(q.id=='caisse')toast('La caissière encaisse pour toi : plus rien à ramasser.');
    if(/^m\d/.test(q.id)){const m=monde.mach[+q.id[1]];m.occ=.5;m.vide=m.plein=0}}
  const p=pads.get(q.id);if(p)p.att=.55;contrat('am',1);hud(true)}
let enVoyage=0;function voyager(i){if(enVoyage)return;noterStocks();enVoyage=1;$('voile').classList.add('on');son('ere');setTimeout(()=>{S.ere=i;E();lancerMonde();enVoyage=0;sauver(true);$('voile').classList.remove('on');carte()},650)}
function carte(){const D=ere(S.ere);$('carteNom').textContent=D.nom;$('carteLieu').textContent=D.lieu;$('carteLoi').textContent=D.loi;$('carte').classList.add('on');setTimeout(()=>$('carte').classList.remove('on'),3400)}

/* ---------- OUVRIERS, MARCHÉ, CLIENTS ---------- */
// priorité au joueur : là où il se sert, les ouvriers lui laissent la place, sauf s'il a le sac plein
const aToi=(q,r=3.4)=>J.ko<=0&&J.sac.length<capSac()&&hypot(q.x-J.x,q.z-J.z)<r;
// ce que les porteurs laissent sur la palette : de quoi finir la commande et la demande en cours
function garde(t){const e=E();let n=0;for(const q of e.cmd?.l||[])if(q.t==t)n+=q.n-q.f;const r=e.req;if(r?.k=='apporte'&&r.t==t)n+=r.n-r.f;if(!n)return 0;for(const q of J.sac)if(q==t)n--;return borne(n,0,floor(capStock()*.6))}
function ouvrier(o,dt){const M=monde,m=M.mach[o.i],v=vitOuv(),cap=capOuv(),CP=capPorteur();o.m=0;if(M.evt?.k=='greve'&&M.evt.qui==o.k){o.f=0;return}o.t-=dt;
  if(o.r=='bu'){
    if(o.st=='aller'){if(!o.c||o.c.v<=0||aToi(o.c)){if(o.c)o.c.res=null;const r=[0,1,-1,2][o.i];let bd=1e9;o.c=null;for(const n of M.noeuds)if(n.r==r&&n.v>0&&!aToi(n)&&(!n.res||n.res==o)){const d=hypot(n.x-o.x,n.z-o.z);if(d<bd){bd=d;o.c=n}}if(o.c)o.c.res=o;else{o.f=0;if(o.b)o.st='livrer';return}}
      if(aller(o,o.c.x,o.c.z,v,dt,1.25)){tourne(o,atan2(o.c.x-o.x,o.c.z-o.z),dt*10);o.f=1;if(o.t<=0&&o.c.s>.6){o.t=.8/(1+.08*re('chef'));coup(o.c);o.b=min(cap,o.b+rendement()*(M.filon>0?2:1));if(o.b>=cap){if(o.c)o.c.res=null;o.c=null;o.st='livrer';o.f=0}}}else o.f=0}
    else{o.f=0;const s=m.ent[0];if(aller(o,s.x,s.z,v,dt,1.3)){tourne(o,atan2(s.x-o.x,s.z-o.z),dt*10);if(o.t<=0&&o.b>0&&m.n<capStock()){o.t=.07;o.b--;m.n++;voler('o'+o.ty,o.x,.9,o.z,{x:s.x,z:s.z,y:.4+min(m.n,32)*.05})}if(!o.b)o.st='aller'}}}
  else{
    if(o.st=='aller'){const s=m.sor;if(avancer(o,s.x,s.z,v,dt,1.35)){tourne(o,atan2(s.x-o.x,s.z-o.z),dt*10);if(o.t<=0&&m.s-garde(o.ty)>=1&&o.b<CP&&!aToi(m.sor,2.6)){o.t=.08;m.s--;o.b++;o.w=0;voler('o'+o.ty,s.x,.6,s.z,o)}o.w=(o.w||0)+dt;if(o.b>=CP||o.b>0&&o.w>.8){o.st='livrer';o.d=destination(o)}}}
    else{const d=o.d;if(avancer(o,d.x,d.z,v,dt,d.k=='ent'?1.35:1.1)){if(o.t<=0&&o.b>0){o.t=.08;if(d.k=='mk'){if(somme(d.mk.s)<capMk()){d.mk.s[o.ty]++;o.b--;contrat('vend',1);voler('o'+o.ty,o.x,.9,o.z,{x:d.mk.x,z:d.mk.z,y:1})}}
          else if(d.k=='ent'){const c=d.j?'n2':'n';if(d.m[c]<capStock()){d.m[c]++;o.b--;voler('o'+o.ty,o.x,.9,o.z,{x:d.x,z:d.z,y:.4+min(d.m[c],32)*.05})}else o.d=destination(o)}
          else if(d.k=='quai'){const m=STA();if(m.s<meca().cap){m.s++;m.v+=valeur0(o.ty)/ech();if(o.ty==7)m.b++;o.b--}else o.d=destination(o)}
          else{if(veut(o.ty)>0){livrer(o.ty);o.b--}else o.d=destination(o)}}
        if(!o.b)o.st='aller'}}}}
function destination(o){const M=monde,e=E();o.n=(o.n||0)+1;
  if(M.projet&&o.n%3&&veut(o.ty)>0)return M.projet;
  for(const m of[M.mach[2],M.mach[4]])if(m.ouv)for(const s of m.ent)if(s.ty==o.ty&&m[s.j?'n2':'n']<capStock()*.7)return s;
  if(loi(2)&&M.quai&&o.n%5&&STA().s<meca().cap)return M.quai;
  let b=null,bd=1e9;for(const k of M.marches)if(k.ouv){const d=hypot(k.x-o.x,k.z-o.z)+(somme(k.s)>=capMk()?60:0);if(d<bd){bd=d;b=k}}return b.dep}
function marche(mk,dt){const M=monde;mk.t=bloque()?0:mk.t+dt*debitMarche()*(loi(1)?3.2:1);let g=0;while(mk.t>=1&&g++<8){mk.t--;let b=-1,bv=-1;for(let t=0;t<8;t++)if(mk.s[t]>=1){const v=valeur(t)*veutCara(t);if(v>bv){bv=v;b=t}}if(b<0){mk.t=min(mk.t,1);break}mk.s[b]--;if(M.cara){M.cara.n++;M.cara.g+=bv}M.vendu=M.vendu||{};M.vendu[b]=(M.vendu[b]||0)+1;venteLoi();
    if(lv('caisse')){const g=dime(bv);gagne(g,1);mk.txt+=g;if(mk.cl%2==0)voler('piece',mk.x-1*M.mir,1.2,mk.z+.4,{x:mk.pie.x+.4,z:mk.pie.z,y:1})}else{mk.c+=dime(bv);M.rev+=bv;voler('piece',mk.x,1.2,mk.z,{x:mk.pie.x,z:mk.pie.z,y:.4})}
    mk.cl++;mk.lv=(mk.lv||0)+1;if(mk.lv>=3&&(mk.der||0)<M.temps-.55){const c=M.clients.find(c=>c.mk==mk&&c.st==1&&c.o==0);if(c){c.st=lv('caisse')?2:3;c.ty=b;c.w=0;mk.lv=0;mk.der=M.temps}}}
  if(mk.t>1)mk.t=1;mk.txtT-=dt;if(mk.txt>0&&mk.txtT<=0){texte('+'+fmt(mk.txt),mk.pie.x,2.5,mk.pie.z-.6,'or');mk.txt=0;mk.txtT=1.1}
  const L=M.clients.filter(c=>c.mk==mk&&c.st<2);mk.cT=(mk.cT||0)-dt;if(!loi(1)&&L.length<4&&mk.cT<=0&&M.etat=='paix'){mk.cT=.9;const w=mk.k?M.portillon:null;if(!mk.k||w)M.clients.push({mk,st:0,o:L.length,x:w?w[0]:(random()-.5)*2,z:w?w[1]+.6:-29-random()*2,s:0,ry:0,ph:random()*6,k:floor(random()*4)})}
  L.sort((a,b)=>a.o-b.o).forEach((c,i)=>c.o=i)}
function majClients(dt){const M=monde,m=M.mir,A=[];for(let i=M.clients.length;i--;){const c=M.clients[i],k=c.mk;c.m=0;c.s=min(1,c.s+dt*2.5);
    if(M.etat=='vague'&&c.z<NORD+1){c.s-=dt*5;if(c.s<=0){M.clients.splice(i,1);continue}}
    if(c.st<2){if(aller(c,k.x+(c.o?.3+c.o*1.05:0)*m,k.z+1.95+(c.o?.35+c.o*.22:0),3,dt,.22)){c.st=1;tourne(c,c.o?-1.35*m:PI,dt*8)}else c.st=0}
    else if(c.st==2){if(aller(c,k.pie.x+.5*m,k.pie.z+1.15,3,dt,.35)){tourne(c,PI,dt*10);c.w+=dt;if(c.w>.35)c.st=3}}
    else{const w=k.k?M.portillon:null,X=w?w[0]:.9,Z=w?w[1]+.7:-29;if(aller(c,X,Z,3.1,dt,.6)||M.etat=='vague'&&c.z<-6){c.out=1}if(c.out||!k.k&&c.z<-24){c.s-=dt*4;if(c.s<=0){M.clients.splice(i,1);continue}}}
    if(c.m)A.push(c)}
  ecarter(A,.55,.35);for(const c of A){degager(c,.24,M.obs);degager(c,.24,M.obsDyn)}}

/* ---------- COMMANDES : un engin se pose et attend, sans limite de temps ---------- */
const cmdOuvert=()=>!!(E().z[1]||S.ere>0);
const valeur0=t=>valeurBase(t)*multPrix()*ech();
const primeCmd=()=>E().cmd.l.reduce((s,q)=>s+valeur0(q.t)*q.n,0)*3*(1+.5*dec('client'))+E().inc*18;
const billetsCmd=()=>Math.ceil((2+min(S.ncmd,40)*.12)*pow(1.35,S.ere));
function nouvelleCmd(){const T=monde.mach.filter(m=>m.ouv&&(m.i<1||lv('bu'+m.i)||lv('po'+m.i)||m.i==2||m.i==4)).map(m=>MACH[m.i].s),l=[],n=min(T.length,1+(random()<.6)+(random()<.3)),f=(1+min(S.ncmd,50)*.03)*sqrt(capSac()/10);while(l.length<n){const i=floor(pow(random(),.7)*T.length),t=T.splice(i,1)[0];l.push({t,n:max(3,round({1:12,3:10,6:9,4:7,7:5}[t]*f*(.75+random()*.5)/sqrt(n))),f:0})}E().cmd={l}}
function commandes(dt){const M=monde,e=E();if(!cmdOuvert()){return}if(!M.engin){M.engin=transporteur(M.st,ere(S.ere));if(M.st<=2)M.engin.scale.setScalar(.86);M.engin.visible=false;scene.add(M.engin);M.decorsM.push(M.engin);M.engin.userData.zone=0;M.engin.userData.vol=1;M.cmd={etat:'attente',t:e.cmd?1:7}}
  const c=M.cmd,g=M.engin,A=M.aire,h=M.st<=1?.0:M.st==2?.15:0;c.t+=c.etat=='attente'?-dt:dt/3;
  if(c.etat=='attente'){if(c.t<=0){if(!e.cmd)nouvelleCmd();c.etat='arrive';c.t=0;g.visible=true;son('engin')}}
  else if(c.etat=='arrive'){const k=1-pow(1-min(1,c.t),3);g.position.set(A.x-(1-k)*16*M.mir,h+(1-k)*15,A.z-(1-k)*7);g.rotation.y=(1-k)*-.6;if(c.t>=1){c.etat='pose';M.obsDyn=[{x:A.x,z:A.z,r:M.st<=1?.95:1.25}];bulleCmd();son('pose');for(let i=0;i<14;i++)poussiere(A.x+cos(i*.45)*1.5,A.z+sin(i*.45)*1.5)}}
  else if(c.etat=='pose')g.position.y=h+sin(M.temps*1.6)*.03;
  else{const k=pow(min(1,c.t),2);g.position.set(A.x+k*18*M.mir,h+k*17,A.z-k*9);if(c.t>=1){c.etat='attente';c.t=20;g.visible=false}}}
function finCmd(){const M=monde,e=E(),g=primeCmd(),b=billetsCmd();gagne(g,1);S.bi+=b;S.ncmd++;S.stats.cmd++;e.cmd=null;compteur('cmd');M.cmd.etat='part';M.cmd.t=0;M.obsDyn=[];toast(`Commande livrée : +${fmt(g)} pièces, +${fmt(b)} billets`);versCompte(M.aire.x,1.5,M.aire.z,8);confettis(M.aire.x,M.aire.z,24);son('gagne');contrat('cmd',1)}
// demande du moment : un produit se vend double pendant un temps
function mode(dt){const M=monde;if(!E().z[1]&&!S.ere)return;M.modeT-=dt;if(M.modeT>0)return;if(M.mode){M.mode=null;M.modeT=45+random()*25}else{const T=M.mach.filter(m=>m.ouv).map(m=>MACH[m.i].s);M.mode={t:T[floor(random()*T.length)]};M.modeT=60}panneauMode()}

/* ---------- COMBAT ---------- */
function combatJ(dt){const M=monde,L=M.enn;J.tir-=dt;J.combat=max(0,(J.combat||0)-dt);J.touche+=dt;if(J.ko>0)return;
  const mx=pvHeros();if(J.touche>2.5||!dehors())J.pv=min(mx,J.pv+mx*(dehors()?.08:.3)*dt);
  if(!L.length)return;let b=null,bd=1e9;for(const n of L){const d=hypot(n.x-J.x,n.z-J.z)-(n.s-.9)*.5;if(d<bd){bd=d;b=n}}
  if(bd<2.5){J.combat=.35;tourne(J,atan2(b.x-J.x,b.z-J.z),dt*(J.bouge>.1?4:16));if(J.tir<=0){J.tir=.42;J.coup=1;son('coup');for(const n of L){const dx=n.x-J.x,dz=n.z-J.z,d=hypot(dx,dz);if(d-(n.s-.9)*.5>2.75)continue;blesser(n,degHeros(),1);if(!n.bo){n.x+=dx/(d||1)*.7;n.z+=dz/(d||1)*.7}}}}
  else if(bd<9.5&&J.tir<=0&&(M.etat=='vague')){J.tir=.6;J.coup=1;tourne(J,atan2(b.x-J.x,b.z-J.z),.8);M.proj.push({x:J.x,y:1.2,z:J.z,c:b,d:degHeros()*.45,h:1});son('tir')}}
function blesser(n,d,heros){n.pv-=d;n.fl=.12;if(heros)n.her=1;for(let i=0;i<2&&monde.part.length<150;i++)monde.part.push({k:'sang',x:n.x,y:.9*n.s+(n.y||0),z:n.z,vx:(random()-.5)*4,vy:2+random()*3,vz:(random()-.5)*4,t:.45,r:0})}
function lancerVague(tot){const M=monde,e=E();if(M.etat!='paix')return;const w=e.vague+1,boss=w%5==0||cherche('boss');M.etat='vague';M.bonus=tot?1.5:1;M.vole=0;M.volTot=0;M.gainV=0;M.casseV=0;M.mmin=1;M.lot=[];M.aVenir=min(34,5+floor(w*.85))+(boss?1:0);for(let i=0;i<M.aVenir;i++)M.lot.push(typeEnnemi(w));M.vusT=M.vusT||{};const neuf1=M.lot.find(k=>NTYPE[k]&&!M.vusT[k]&&!(S.stats.vag>30));for(const k of M.lot)M.vusT[k]=1;M.fo=force(w,M.lot,boss);M.appT=0;M.boss=boss;son('alerte');toast((boss?'Vague '+w+' : un chef arrive !':'Vague '+w+' : '+ere(S.ere).en)+(neuf1&&!boss?'. '+NTYPE[neuf1]:w<3?' Sors te battre, ils paient double !':''),1)}
function vagues(dt){const M=monde,e=E(),w=e.vague+1,L=M.enn;
  if(M.etat=='paix'){M.mur=min(pvMur(),M.mur+pvMur()*.12*dt);if(e.z[1]||e.vague||S.ere){M.vagueT-=dt;if(M.vagueT<=0)lancerVague()}}
  else{M.appT-=dt;if(M.aVenir>0&&M.appT<=0){M.appT=max(.2,.8-w*.02);const bo=M.boss&&M.aVenir==1,ty=bo?'n':M.lot?.[M.aVenir-1]||'n',T=TYPE[ty],pv=M.fo.pv*(bo?6:T.pv);M.aVenir--;L.push({x:(random()-.5)*3.4,z:-43-random()*3,pv,mx:pv,ty,vol:ty=='v',v:(bo?1.9:(2.7+random()*.7)*T.v),d:M.fo.d*(bo?5:T.d),s:bo?2:(.85+random()*.3)*T.s,bo,st:0,ry:0,ph:random()*6,px:(random()-.5)*6.4,fl:0})}
    if(!dehors()&&abs(J.x)<5.5&&J.z<-5&&M.mur>0)M.mur=min(pvMur(),M.mur+pvMur()*.03*dt);
    if(!M.aVenir&&!L.length){M.etat='paix';M.vagueT=110;if(!M.vole){e.vague=w;S.stats.vag++;const g=(12+w*3)*ech()*dureV(w)*(1+.2*re('butin'))*(1+.5*dec('guerre'))*M.bonus+e.inc*14;gagne(g);const pa=!M.casseV&&M.mmin>.5,b=Math.ceil((M.boss?5+w*.4:1+w*.08)*pow(1.35,S.ere)*(1+.2*re('butin'))*(pa?2:1));if(pa)e.glo=min(10,(e.glo||0)+1);toast(pa?`Défense parfaite ! Billets doublés, prix +${3*e.glo} %`:`Vague ${w} repoussée : +${fmt(g+M.gainV)} pièces, +${fmt(b)} billets`);S.bi+=b;versCompte(J.x,1.6,J.z,12);son('gagne');contrat('vag',1);compteur('vag');if(M.boss){compteur('boss');confettis(J.x,J.z,40);e.da++}}else{const gl=e.glo;e.glo=0;toast(`Village pillé : ${fmt(M.volTot)} pièces volées`+(gl?', renommée perdue':'')+'. Renforce tes défenses !',1);son('perte')}hud(true)}}
  if(M.etat=='vague')M.mmin=min(M.mmin??1,M.mur/pvMur());const ouvre=M.mur<=0,out=dehors()&&J.ko<=0;
  for(let i=L.length;i--;){const n=L[i];n.m=0;n.fl-=dt;if(n.v0==null)n.v0=n.v;n.gel=max(0,(n.gel||0)-dt);n.v=n.v0*(n.gel>0?.45:1);n.ta=(n.ta||0)-dt;
    if(n.pv<=0){L.splice(i,1);eclats(n.x,.8,n.z,n.bo?14:4,'sang');const g=(ech()*(1+w*.35)*(n.bo?12:1)*(1+.2*re('butin'))*(1+.5*dec('guerre'))+e.inc*(n.bo?3:.15))*(n.her?2:1);gagne(g);M.gainV+=g;if(n.her||n.bo)texte('+'+fmt(g),n.x,1.8,n.z,'or');versCompte(n.x,1,n.z,n.bo?8:n.her?2:1);S.stats.tue++;contrat('tue',1);if(n.her){S.stats.heros++;contrat('heros',1)}son('mort');continue}
    const dj=hypot(n.x-J.x,n.z-J.z);
    if(n.vol){n.y=2.1+sin(M.temps*3+n.px)*.25;sabotage(n,dt);if(n.parti)L.splice(i,1);continue}
    if(n.ty=='t'&&n.st==0&&!ouvre&&n.z>NORD-8.5){tourne(n,atan2(-n.x,NORD-n.z),dt*8);n.tir=(n.tir??1)-dt;if(n.tir<=0){n.tir=1.5;M.mur-=n.d*1.6;n.saut=.3;M.tirE.push({x:n.x,y:1.1,z:n.z,X:(random()-.5)*2,Y:1.2,Z:NORD,t:0});if(M.mur<=0){son('perte');toast('La porte a cédé !',1)}}continue}
    if(out&&dj<7.5&&n.st==0){ // il s'en prend à toi
      if(dj>1+n.s*.35)allerE(n,J.x,J.z,n.v*1.05,dt);else{tourne(n,atan2(J.x-n.x,J.z-n.z),dt*10);if(n.ta<=0){n.ta=.85;n.saut=.3;J.pv-=pvHeros()*(n.bo?.16:n.ty=='g'?.1:.045);J.touche=0;son('touche');if(enJeu)$('degats').animate([{opacity:.75},{opacity:0}],{duration:420});if(J.pv<=0){J.pv=0;J.ko=2.6;toast('Assommé ! Tu te réveilles au village.',1);son('perte')}}}}
    else if(n.st==0){const tz=ouvre?-8:NORD-1.15-n.s*.3,tx=n.z<-27?borne(n.x,-1.7,1.7):n.px*(ouvre?.25:.55);if(hypot(n.x-tx,n.z-tz)<.45||!ouvre&&n.z>tz-.2){if(ouvre)n.st=1;else{tourne(n,0,dt*8);n.fr=(n.fr||0)+dt*9;M.mur-=n.d*dt;if(M.mur<=0){son('perte');toast('La porte a cédé !',1)}}}else allerE(n,tx,n.z<-27.5?-27:tz,n.v,dt)}
    else if(n.st==1&&(n.ty=='g'||n.bo)&&!n.fait)sabotage(n,dt);
    else if(n.st==1){const p=M.marches[0].pie;if(aller(n,p.x,p.z,n.v*1.2,dt,1.6)){n.st=2;const v=min(S.or*(n.bo?.05:.015),max(0,S.or*.1-M.volTot*.5));S.or-=v;M.vole++;M.volTot+=v;if(v>=1)texte('-'+fmt(v),n.x,2,n.z,'rouge')}}
    else if(n.z>NORD-1?(aller(n,0,NORD-1.6,n.v*1.4,dt,.6),0):(allerE(n,0,-46,n.v*1.5,dt),n.z<-43))L.splice(i,1);
    if(n.saut>0)n.saut-=dt}
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.vol!=b.vol)continue;const dx=a.x-b.x,dz=a.z-b.z,r=(a.s+b.s)*.55,d=dx*dx+dz*dz;if(d<r*r&&d>1e-5){const l=sqrt(d),k=(r-l)/l*.5;a.x+=dx*k;b.x-=dx*k;a.z+=dz*k*.6;b.z-=dz*k*.6}}
  for(const n of L){if(n.vol)continue;if(n.z<NORD+.2&&n.st==0){if(n.z>-27.5)degager(n,.45*n.s,M.obsDehors);else n.x=borne(n.x,-1.9,1.9);if(!ouvre)n.z=min(n.z,NORD-.95)}else degager(n,.35,M.obs);
    if(out){const dx=n.x-J.x,dz=n.z-J.z,d=hypot(dx,dz),r=.4+n.s*.45;if(d<r&&d>.01){n.x+=dx/d*(r-d);n.z+=dz/d*(r-d)}}}
  const vise=(x,z,p)=>{let b=null,bd=p*p;for(const n of L){const d=(n.x-x)**2+(n.z-z)**2;if(d<bd){bd=d;b=n}}return b},tir=(x,y,z,c,d)=>{M.proj.push({x,y,z,c,d});son('tir')};
  for(const t of M.tours){t.t-=dt;const c=vise(t.x,t.z,(abs(t.x)>12?21:17)+(arme().po||0));if(c){const a=atan2(c.x-t.x,c.z-t.z)+PI-t.tete.rotation.y;t.tete.rotation.y+=atan2(sin(a),cos(a))*min(1,dt*10);if(t.t<=0){t.t=arme().p;t.rec=1;tirer(t,c,degTour(lv(t.id)))}}}
  M.solT=(M.solT||0)-dt;const ns=lv('so');if(M.solT<=0&&ns&&L.length){M.solT=.8;for(let i=0;i<ns;i++){const x=posSol(i),c=vise(x,-9,14);if(c)tir(x,.9,-9,c,degTour(4))}}
  for(let i=M.tirE.length;i--;){const p=M.tirE[i];p.t+=dt*1.6;if(p.t>=1){eclats(p.X,p.Y,p.Z,3);M.tirE.splice(i,1)}}
  for(let i=M.proj.length;i--;){const p=M.proj[i],dx=p.c.x-p.x,dy=.8*p.c.s+(p.c.y||0)-p.y,dz=p.c.z-p.z,d=hypot(dx,dy,dz),v=(p.h?16:p.arc?15:p.id==0?20:24)*dt;p.r=(p.r||0)+dt*18;if(d<=v){p.id!=null?impact(p):blesser(p.c,p.d,p.h);M.proj.splice(i,1)}else{p.x+=dx/d*v;p.y+=dy/d*v;p.z+=dz/d*v}}}
function allerE(n,x,z,v,dt){const dx=x-n.x,dz=z-n.z,d=hypot(dx,dz)||1,k=min(1,v*dt/d);n.x+=dx*k;n.z+=dz*k;tourne(n,atan2(dx,dz),dt*8);n.ph+=dt*v*3;n.m=1}
const posSol=i=>(i%2?1:-1)*(2.9+floor(i/2)*.85);

/* ---------- OBJECTIFS ET CONTRATS ---------- */
const FEUILLE=['bu0','po0','m0:2','bu0:2','to0','zone1','bu1','po1','mur','caisse','m1:2','m0:4','zone2','ma0','po0:2','zone3','po2','marche:2','m2:2','to1','ma1','zone5','bu3','po3','zone4','so','ar:2','m3:2','zone6','po4','m4:2','zone7','ce','zone8'];
function objectif(){const D=ere(S.ere),M=monde,s=S.stats,o=i=>D.o[i][0],mm=M.mach[0];if(M.evt)return{t:M.evt.txt,f:Math.ceil(M.evt.t),n:EVT[M.evt.k].t,p:M.evt.p,s:1};{const h=M.mach.find(m=>m.ouv&&(m.casse||m.sable));if(h)return{t:(h.casse?'Répare : ':'Nettoie : ')+D.machines[h.i],f:max(0,Math.ceil(h.seul)),n:45,s:1,p:{x:h.x,z:h.z+2.2}}}
  if(S.ere==0&&!lv('bu0')){
    if(s.rec<6){const n=M.noeuds.find(q=>q.v>0);return{t:'Marche vers les arbres pour couper du bois',f:s.rec,n:6,p:n}}
    if(s.dep<6)return{t:'Dépose tes rondins à la scierie',f:s.dep,n:6,p:mm.ent[0]};
    if(s.pris<4)return{t:'Ramasse les planches de l’autre côté',f:s.pris,n:4,p:mm.sor};
    if(s.vend<4)return{t:'Porte les planches à la case Vente',f:min(4,s.vend),n:4,p:M.marches[0].dep};
    if(s.ram<4&&!lv('caisse'))return{t:'Ramasse tes pièces',f:min(4,s.ram),n:4,p:M.marches[0].pie}}
  for(const q of FEUILLE){const[id,n]=q.split(':'),zone=id.startsWith('zone');if(zone?E().z[+id[4]]:lv(id)>=(+n||1))continue;const d=pads.get(id);if(!d)continue;if(CHW()&&E().mon<5&&S.or+d.paye<d.cout){const b=butChap();if(b)return b}
    const v=zone?'Agrandis':/^(bu|po|ca|so)/.test(id)?'Engage':/^(m\d|marche|ar)/.test(id)?'Améliore':id=='mur'?'Barricade':'Construis';
    return{t:v+' : '+d.n+(+n>1&&!/^(bu|po)/.test(id)?` (niveau ${d.l+1})`:''),f:min(S.or+d.paye,d.cout),n:d.cout,p:d,or:1}}
  if(CHW()&&E().mon<5){const b=butChap();if(b)return b}
  const e=E();if(ouverte(8)){if(e.mon<5){const d=pads.get('mon');if(d)return{t:`${D.zones[8]}, étape ${e.mon+1} sur 5`,f:min(S.or+d.paye,d.cout),n:d.cout,p:d,or:1};
      if(e.mc<bes(0))return{t:`Livre au projet : ${o(4)}`,f:floor(e.mc),n:bes(0),p:J.sac.includes(4)?M.projet:M.mach[2].sor};return{t:`Livre au projet : ${o(7)}`,f:floor(e.me),n:bes(1),p:J.sac.includes(7)?M.projet:M.mach[4].sor}}
    return{t:'Pars vers : '+ere(S.ere+1).nom,f:1,n:1,p:pads.get('depart')}}
  return null}
function nouveauCt(){const L=Object.keys(CT).filter(k=>k!=S.ct?.k&&(S.ere||E().z[1]||!/tue|vag|cmd|heros/.test(k))),k=L[floor(random()*L.length)],f=1+min(S.nc,120)*.06,p=/am|vag|cmd/.test(k);S.ct={k,n:round(CT[k][1]*(p?1+min(f,3)*.3:k=='heros'?min(f,5):f)),f:0,r:Math.ceil((4+S.nc*.35)*pow(1.35,S.ere))}}
function contrat(k,n){avanceReq(k,n);if(!S.ct)nouveauCt();if(S.ct.k!=k)return;S.ct.f+=n;if(S.ct.f>=S.ct.n){gagneB(S.ct.r);S.nc++;son('gagne');nouveauCt()}}
function gagne(v,vente){S.or+=v;if(vente)monde.rev+=v}
function gagneB(n){S.bi+=n;texte('+'+fmt(n)+' billets',J.x,3.2,J.z,'vert')}
