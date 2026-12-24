'use strict';
/* ---------- INTERFACE ---------- */
let actF=null;const mis={},nb=s=>s.replace(/ (?=[%:?!])/g,'\u00a0');const ecr=(i,v)=>{if(mis[i]!==v){mis[i]=v;$(i).textContent=v}};
function hud(tout){const M=monde,e=E();M.obj=objectif();ecr('or',fmt(S.or));const d=e.inc+colonies();ecr('deb',d>.05?'+'+fmt(d)+'/s':'');ecr('bi',fmt(S.bi));ecr('sac',J.sac.length+'/'+capSac());$('sacB').classList.toggle('plein',J.sac.length>=capSac());
  const o=M.obj;$('obj').hidden=!o;if(o){ecr('objT',o.t);ecr('objN',o.s?o.f+' s':o.or?fmt(o.f)+' / '+fmt(o.n):o.f+' / '+fmt(o.n));$('objB').style.width=borne(o.f/o.n*100,0,100)+'%'}
  if(!S.ct)nouveauCt();{const c=S.ct,b=CHW()&&e.mon<5&&butCourt();$('ct').hidden=S.ere==0&&!lv('bu0');ecr('ctT',b?b.l:CT[c.k][0]);ecr('ctR',b?`${e.mon+1}/5`:'+'+fmt(c.r));$('ct').classList.toggle('chap',!!b);const f=b?b.f:c.f,n=b?b.n:c.n;ecr('ctN',fmt(f)+'/'+fmt(n));$('ctB').style.width=borne(f/n*100,0,100)+'%'}
  const v=M.etat=='vague',vis=e.z[1]||e.vague||S.ere;$('vague').hidden=!vis;if(vis){const s=max(0,Math.ceil(M.vagueT));ecr('vagT',v?'Vague '+(e.vague+1):'Vague '+(e.vague+1)+' dans '+floor(s/60)+':'+String(s%60).padStart(2,'0'));ecr('vagS',v?(M.enn.length+M.aVenir)+' en approche':e.glo?`Renommée : prix +${3*e.glo} %`:'Lancer : butin +50 %');$('vague').classList.toggle('feu',v);$('murB').style.width=borne(M.mur/pvMur()*100,0,100)+'%'}
  const p=J.pres,z=J.zone;let I0=null;if(p)I0=[p.n+(p.mx>1&&p.id!='mon'?`  ${p.l}/${p.mx}`:''),typeof p.d=='function'?p.d():p.d,p.cout?fmt(p.cout-p.paye):'Gratuit',p.cs?p.cs():''];
    else if(z&&z.k=='cmd'&&M.cmd?.etat=='pose')I0=['Commande',e.cmd.l.map(q=>`${q.f}/${q.n} ${ere(S.ere).o[q.t][0]}`).join(', ')+'. Apporte-les ici, sans limite de temps.',fmt(primeCmd()),`Prime : trois fois le prix, et ${fmt(billetsCmd())} billets.`];
    else if(z&&z.k=='sta'){const k=meca(),m=STA();I0=[k.n,k.txt(m),floor(m.s)+'/'+k.cap,'Accepte : '+k.acc().filter(t=>t==0||t==2||t==5||M.mach.some(q=>q.ouv&&MACH[q.i].s==t)).map(nomO).join(', ')+'.']}
    else if(z&&z.k=='hab'&&e.req)I0=[GENS[e.req.i],txtReq(e.req),e.req.f+'/'+e.req.n,'Un habitant satisfait : prix +3 % pour toute l’ère.'];
    else if(z&&z.k=='sor'&&garde(z.ty)>0)I0=[maj(nomO(z.ty)),'Tes porteurs en laissent '+garde(z.ty)+' ici pour ta commande ou ta demande en cours.',fmt(z.m.s),''];
    else if(z&&z.k=='res'){const t=somme(e.res);I0=['Réserve',t?e.res.map((v,i)=>v?`${v} ${nomO(i)}`:'').filter(Boolean).join(', ')+'.':'Vide ton sac ici : rien n’est perdu, tu reprends ce que tu veux.',fmt(t),t?'Une machine qui manque de matière y puise toute seule.':'']}
    else if(M.plP&&!z)I0=['À planter',`Dépose 4 produits au même endroit : un arbre pousse (${M.plP.n}/4).`,`${e.pl}/${PLN}`,''];
  const A=p?null:actionIci(z);$('act').hidden=!A;if(A){ecr('actT',A.n);$('act').disabled=!A.ok;$('act').classList.toggle('vert',!!A.c);$('act').classList.toggle('bas',!I0);actF=A.f}
  $('info').hidden=!I0;if(I0){ecr('infN',I0[0]);ecr('infD',nb(I0[1]));ecr('infC',I0[2]);ecr('infS',I0[3]);$('infS').hidden=!I0[3]}
  $('pastR').hidden=!RECH.some(r=>re(r.id)<maxR(r)&&S.bi>=coutR(r));
  for(const q of pads.values())if(q.ok!=(S.or+q.paye>=q.cout))dessinerDalle(q);
  if((M.ann||e.da>0||ouverte(3)&&!e.vu||specAFaire())&&enJeu&&!feuille&&!v&&!M.evt&&(jo.id==null&&J.bouge<.1||(M.attC=(M.attC||0)+.12)>12)&&!$('dlg').classList.contains('on')&&!$('choix').classList.contains('on')){M.attC=0;ouvrirChoixEnAttente()}
  const hh=$('haut').offsetHeight+12;if(hh!=hautHud){hautHud=hh;$('toast').style.top=$('carte').style.top=hh+'px'}if(tout)M.hudT=0}
let feuille=null;
function ouvrir(k){feuille=k;$('feuille').classList.add('on');for(const q of['rech','emp','opt','mar'])$(q).hidden=q!=k;$('titreF').textContent={rech:'Recherche',emp:'Ton empire',opt:'Réglages',mar:'Ton économie'}[k];if(k=='rech')listeR();if(k=='emp')listeE();if(k=='mar')listeM()}
function fermer(){feuille=null;$('feuille').classList.remove('on');sauver()}
function listeR(){$('biR').textContent=fmt(S.bi);$('listeR').innerHTML=RECH.map(r=>{const l=re(r.id),x=maxR(r),m=l>=x,fin=x>=r.f,c=coutR(r);return`<li><i class="ic">${svg(r.i)}</i><div><b>${r.n} <i>${l}/${x}</i></b><span>${nb(r.d(l)+(m?fin?'':'. La limite monte à la prochaine ère.':' → '+r.d(l+1)))}</span></div><button data-r="${r.id}" ${m||S.bi<c?'disabled':''}>${m?'Max':fmt(c)}</button></li>`}).join('')}
$('listeR').onclick=ev=>{const b=ev.target.closest('[data-r]');if(!b)return;const r=RECH.find(q=>q.id==b.dataset.r),c=coutR(r);if(S.bi<c||re(r.id)>=maxR(r))return;S.bi-=c;S.rech[r.id]=re(r.id)+1;son('achat');listeR();hud(true)};
function listeM(){const M=monde,D=ere(S.ere),e=E(),L=[];const etat=m=>m.plein>.5?['Sortie pleine, il manque un '+transp()[0].toLowerCase(),'r']:m.vide>.45?[`Manque de ${MACH[m.i].e.map(t=>D.o[t][0]).join(' ou ')}`,'j']:m.occ>.75?['Tourne à fond, à améliorer','v']:['Tourne bien','v'];
  M.mach.forEach(m=>{if(!m.ouv)return;const t=MACH[m.i].s,[x,c]=etat(m);L.push(`<li><img src="${vignettes[t].url}" alt="" width="52" height="52"><div><b>${maj(D.o[t][0])} <i>${fmt(valeur(t))} l’unité</i>${M.mode?.t==t?' <u>demandé ×'+(2+dec('mode'))+'</u>':''}</b><span>${D.machines[m.i]} niv. ${lv('m'+m.i)}/10 : jusqu’à ${pmin(cadence(m.i)*60)} par minute</span><span class="et ${c}">${x}</span>${ligneSpec('m'+m.i)}</div></li>`)});if(CHW())L.push(`<li><i class="ic">${svg('fusee')}</i><div><b>${e.mon<5?`Chapitre ${e.mon+1} : ${chap()[0]}`:'Monde terminé'}</b>${e.mon<5?chap()[1].map((b,j)=>`<span>${b[3]} ${floor(e.but[j]||0)}/${nB(b)}</span>`).join(''):'<span>Prends le départ depuis la dernière zone.</span>'}</div></li>`);if(CHW())L.push(`<li><i class="ic">${svg('eclair')}</i><div><b>Ici, tout change</b><span>${nb(descProd())}</span></div></li>`);if(ouverte(3))L.push(`<li><i class="ic">${svg('etoile')}</i><div><b>${meca().n}</b><span>${nb(descMeca())}</span></div></li>`);if(spec('marche'))L.push(`<li><i class="ic">${svg('piece')}</i><div><b>Marché</b>${ligneSpec('marche')}</div></li>`);
  $('marR').innerHTML=`Tu gagnes environ <b>${fmt(e.inc)}</b> pièces par seconde ici${colonies()?`, plus <b>${fmt(colonies())}</b> par tes colonies`:''}. Le marché vend jusqu’à ${pmin(debitMarche()*60)} objets par minute.`;$('listeM').innerHTML=L.join('');
  const dc=Object.keys(e.dec);$('decA').innerHTML=dc.length?'<h3>Décrets actifs</h3>'+dc.map(k=>`<p><b>${DECRETS[k].n}${e.dec[k]>1?' ×'+e.dec[k]:''}</b> : ${nb(DECRETS[k].d)}</p>`).join(''):''}
const ligneSpec=id=>spec(id)?`<span class="sp">Spécialité : ${spec(id).n} <button data-s="${id}" ${S.bi<prixSpec()?'disabled':''}>Changer (${fmt(prixSpec())} billets)</button></span>`:'<span>Une spécialité se choisit au niveau 5.</span>';
function listeE(){const c=colonies();$('empC').textContent=c?`Tes colonies rapportent ${fmt(c)} pièces par seconde.`:'Termine le grand projet d’une ère pour en faire une colonie qui rapporte toute seule.';
  const mx=maxEre(S),n=max(mx+3,ERES.length);let h='';const hex=v=>'#'+v.toString(16).padStart(6,'0');for(let i=0;i<min(n,mx+12);i++){const D=ere(i),e=S.eres[i],ici=i==S.ere;h+=`<li class="${e?'':'loin'} ${ici?'ici':''}"><em style="background:${hex(pays(i).sol[1])};border-color:${hex(D.m1)}"></em><div><b>${D.nom}</b><span>${e?(e.fini?'Colonie, '+fmt(e.inc*.12*(1+.25*re('herit')))+'/s':e.z.filter(Boolean).length+(e.z.filter(Boolean).length>1?' zones':' zone')+' sur 9')+', vague '+e.vague:D.lieu}</span></div>${ici?'<strong>Ici</strong>':e?`<button data-e="${i}">Aller</button>`:''}</li>`}
  $('listeE').innerHTML=h+'<li class="loin"><em></em><div><b>Et ensuite</b><span>D’autres univers, sans fin.</span></div></li>'}
$('listeE').onclick=ev=>{const b=ev.target.closest('[data-e]');if(b&&S.eres[b.dataset.e]){fermer();voyager(+b.dataset.e)}};
/* Décret : un choix parmi trois */
function tirage(){const K=Object.keys(DECRETS).filter(k=>!(k=='equipe'&&!lv('bu0'))),L=[];while(L.length<3)L.push(K.splice(floor(random()*K.length),1)[0]);return L}
function prendreDecret(k){const e=E();e.dec[k]=(e.dec[k]||0)+1;e.da=max(0,e.da-1);son('gagne');toast(DECRETS[k].n+' : en vigueur');majDalles();panneauMode()}
function ouvrirDecret(){choisir('Choisis un décret','Il s’applique à tout le village, jusqu’à la fin de l’ère.',tirage().map(k=>({i:DECRETS[k].i,n:DECRETS[k].n,d:DECRETS[k].d+(dec(k)?` Tu l’as déjà ${dec(k)} fois, ça s’ajoute.`:''),f:()=>prendreDecret(k)})))}
$('choixL').onclick=ev=>{if(performance.now()-choixT0<350)return;const b=ev.target.closest('[data-k]'),q=b&&choixF?.[+b.dataset.k];if(!q)return;$('choix').classList.remove('on');choixF=null;q.f();hud(true)};
function demanderDepart(q){const D=ere(S.ere+1);dialogue('Partir vers '+D.nom+' ?',`${D.loi} Cette ère devient une colonie : elle continue de te rapporter des pièces, et tu peux y revenir quand tu veux.`,'Partir',()=>ouvrirDanse(()=>acheter(q)),'Rester',()=>{q.att=1.5;q.sur=0})}
function dialogue(t,x,oui,f,non,g){$('dlgT').textContent=t;$('dlgX').textContent=x;$('dlgO').textContent=oui;$('dlgN').textContent=non||'';$('dlgN').hidden=!non;$('dlg').classList.add('on');$('dlgO').onclick=()=>{$('dlg').classList.remove('on');f&&f()};$('dlgN').onclick=()=>{$('dlg').classList.remove('on');g&&g()}}
function absence(){const s=(Date.now()-S.t)/1000;if(s<120||S.joue<60)return;const d=min(s,8*3600),g=(E().inc*(lv('caisse')?.5:0)+colonies())*d;if(g<1)return;S.or+=g;S.t=Date.now();dialogue('Pendant ton absence',`Tes équipes ont gagné ${fmt(g)} pièces.`,'Encaisser')}
$('act').onclick=()=>{if(!$('act').disabled&&actF){actF();hud(true)}};$('listeM').onclick=ev=>{const b=ev.target.closest('[data-s]');if(b&&SPEC[b.dataset.s]&&S.bi>=prixSpec()){fermer();choisirSpec(b.dataset.s,1)}};
$('sacB').onclick=viderSac;$('ct').onclick=()=>{if(CHW()&&E().mon<5)annoncer();else ouvrir('mar')};
$('bRech').onclick=()=>ouvrir('rech');$('bEmp').onclick=()=>ouvrir('emp');$('bOpt').onclick=()=>ouvrir('opt');$('orB').onclick=()=>ouvrir('mar');$('ferme').onclick=fermer;$('feuille').onclick=e=>{if(e.target==$('feuille'))fermer()};
$('bZoom').onclick=()=>{zoom=zoom<1.3?1.8:zoom<2?3.3:1};$('vague').onclick=()=>lancerVague(1);
const majOpt=()=>{$('oSon').setAttribute('aria-pressed',!!S.son);$('oOmb').setAttribute('aria-pressed',!!S.ombre);$('oEff').setAttribute('aria-pressed',!!S.eff);$('oEvt').dataset.v=['Normaux','Rares','Aucun'][S.evt];$('oDif').dataset.v=['Normales','Douces','Dures'][S.dif||0];soleil.castShadow=!!S.ombre&&Q.n<5};
$('oDif').onclick=()=>{S.dif=((S.dif||0)+1)%3;majOpt()};
$('oEvt').onclick=()=>{S.evt=(S.evt+1)%3;if(monde){monde.evtT=delaiEvt();if(S.evt==2)finEvt(0)}majOpt()};
$('oSon').onclick=()=>{S.son^=1;majOpt();son('achat')};$('oOmb').onclick=()=>{S.ombre^=1;qualite(0);majOpt()};$('oEff').onclick=()=>{S.eff^=1;qualite(0);majOpt()};
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))),decode=t=>JSON.parse(decodeURIComponent(escape(atob(t.trim()))));
$('oExp').onclick=()=>{noterStocks();const t=enc(S);$('code').value=t;navigator.clipboard?.writeText(t).then(()=>toast('Code copié'),()=>{$('code').select();toast('Sélectionne et copie le code')})};
/* Commencer directement dans un monde : lien ?monde=2, code MONDE2, ou menu Coup de pouce */
function partieMonde(n){const s=neuf(S.gen+1);s.son=S.son;s.ombre=S.ombre;s.eff=S.eff;s.joue=600;s.ere=n-1;for(let k=0;k<n-1;k++){const e=s.eres[k]=neuveEre();e.z=e.z.map(()=>1);e.fini=1;e.mon=5;e.vu=1;e.vague=10;e.inc=3*ech(k+1);for(const q of['m0','m1','m2','m3','m4','marche','mur','to0','to1'])e.p[q]=7;for(const q of['bu0','bu1','bu3','po0','po1','po2','po3','po4'])e.p[q]=3;e.p.caisse=1}
  s.eres[n-1]=installer(neuveEre(),n-1);for(const r of RECH)s.rech[r.id]=min(r.f,floor((r.m+r.p*(n-1))*.55));s.or=150*ech(n-1);s.bi=Math.ceil(15*pow(1.35,n-1));s.stats.vag=8;return s}
function allerMonde(n,direct){n=borne(n,1,10);const go=()=>{try{noterStocks();localStorage.setItem(CLE+'-avant',JSON.stringify(S))}catch(e){}S=n>1?partieMonde(n):neuf(S.gen+1);lancerMonde();majOpt();fermer();sauver(true);carte()};if(direct)go();else dialogue(`Commencer au monde ${n} ?`,`${ere(n-1).nom} : tu arrives avec une équipe, des recherches et de l’argent. Ça remplace ta partie en cours.`,'Commencer',go,'Annuler')}
function choisirMonde(){choisir('Choisir un monde','Pour découvrir ou faire tester un monde sans refaire les précédents.',[...ERES.slice(1).map((D,k)=>({i:'fusee',n:`${k+2}. ${D.nom}`,d:D.lieu+'.',f:()=>allerMonde(k+2)})),{i:'main',n:'Non merci',d:'Garder ma partie.',f(){}}])}
const CODES={COFFRE:['Gros coffre',1e8,'De quoi bien avancer.'],TRESOR:['Trésor',2e11,'Tout au niveau maximum dans ton ère.'],FORTUNE:['Fortune',1e13,'Tout au maximum, plus le grand projet.'],INFINI:['Argent infini',1e18,'Tu ne compteras plus.'],BILLETS:['100 M de billets',1e8,'Toutes les recherches disponibles.',1]};
function tricher(n,b){document.activeElement?.blur();fermer();if(b)S.bi+=n;else S.or+=n;sauver(true);hud(true);toast('+'+fmt(n)+(b?' billets':' pièces'));son('gagne')}
// toucher la ligne « Version » : les mêmes cadeaux, sans clavier
$('version').onclick=()=>{choisir('Coup de pouce','Les coffres suivent les prix de ton ère. Attention, ça raccourcit beaucoup le jeu.',[{i:'fusee',n:'Choisir un monde',d:'Commencer directement au monde 2, 3, 4…',f:choisirMonde},{i:'main',n:'Essayer la danse',d:'Les 20 secondes devant la caméra, sans changer de monde.',f:()=>{fermer();ouvrirDanse(()=>toast('Bien dansé !'),1)}},{i:'piece',n:'100 M de pièces',d:'Le montant exact, quelle que soit l’ère.',f:()=>tricher(1e8)},...Object.entries(CODES).map(([k,[n,m,d,b]])=>({i:b?'billet':'piece',n,d:`${b?fmt(m)+' billets':fmt(min(1e290,m*ech()))+' pièces'}. ${d} Code : ${k}`,f:()=>tricher(b?m:min(1e290,m*ech()),b)})),{i:'main',n:'Non merci',d:'Je joue normalement.',f(){}}]);fermer()};
// clavier ouvert : la case remonte au-dessus, et la touche Entrée valide
$('code').onfocus=()=>{const o=$('opt');o.style.paddingBottom='55vh';setTimeout(()=>$('code').scrollIntoView({block:'center'}),350)};
$('code').onblur=()=>setTimeout(()=>{$('opt').style.paddingBottom=''},300);
$('code').onkeydown=ev=>{if(ev.key=='Enter'){ev.preventDefault();$('oImp').click()}};
$('oImp').onclick=()=>{// code de triche : « 100M » donne des pièces, « 100M billets » des billets
  const mo=$('code').value.trim().match(/^monde\s*(\d{1,2})$/i);if(mo){$('code').value='';document.activeElement?.blur();fermer();allerMonde(+mo[1]);return}
  const mot=CODES[$('code').value.trim().toUpperCase().normalize('NFD').replace(/[^A-Z]/g,'')];if(mot&&$('code').value.length<20){$('code').value='';tricher(mot[3]?mot[1]:min(1e290,mot[1]*ech()),mot[3]);return}
  const tr=$('code').value.toLowerCase().replace(/[\s\u00a0\u202f.,'’"]/g,'').match(/^\+?(\d{1,15})(k|md|milliards?|m|millions?)?(?:de)?(pi[eè]ces?|cr[eé]dits?|billets?)?$/);
  if(tr){const u=tr[2]||'';$('code').value='';tricher(tr[1]*(u=='k'?1e3:u=='md'||u.startsWith('milliard')?1e9:u?1e6:1),/^b/.test(tr[3]||''));return}
  let p=null;try{p=propre(decode($('code').value))}catch(e){}if(!p){toast('Ce code n’est pas valide',1);return}dialogue('Charger cette partie ?','Elle remplace la partie en cours.','Charger',()=>{const g=max(S.gen,p.gen)+1;S=p;S.gen=g;lancerMonde();majOpt();fermer();sauver(true)},'Annuler')};
$('oRaz').onclick=()=>dialogue('Tout recommencer ?','Ta partie sera effacée, sans retour possible.','Effacer',()=>{S=neuf(S.gen+1);lancerMonde();majOpt();fermer();sauver(true)},'Annuler');

/* Commandes : joystick n'importe où sur l'écran, ou clavier */
const jo={id:null,x:0,y:0},cv=$('c');
function dir(dx,dy){entrees.x=dx*cos(YAW)+dy*sin(YAW);entrees.z=-dx*sin(YAW)+dy*cos(YAW)}
cv.addEventListener('pointerdown',e=>{if(jo.id!=null)return;jo.id=e.pointerId;jo.x=e.clientX;jo.y=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}$('joy').style.cssText=`display:block;left:${jo.x}px;top:${jo.y}px`;$('stick').style.transform=''});
cv.addEventListener('pointermove',e=>{if(e.pointerId!=jo.id)return;let dx=e.clientX-jo.x,dy=e.clientY-jo.y,d=hypot(dx,dy),R=52;if(d>R){jo.x+=dx*(1-R/d)*.6;jo.y+=dy*(1-R/d)*.6;$('joy').style.left=jo.x+'px';$('joy').style.top=jo.y+'px';dx*=R/d;dy*=R/d}$('stick').style.transform=`translate(${dx}px,${dy}px)`;dir(dx/R*1.15,dy/R*1.15)});
const lacher=e=>{if(e.pointerId!=jo.id)return;jo.id=null;$('joy').style.display='none';dir(0,0)};cv.addEventListener('pointerup',lacher);cv.addEventListener('pointercancel',lacher);
const tou={},T4={ArrowUp:[0,-1],z:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],q:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
const clavier=(e,v)=>{if(/TEXTAREA|INPUT/.test(e.target.tagName))return;const k=e.key.length==1?e.key.toLowerCase():e.key;if(!T4[k])return;if(v)tou[k]=1;else delete tou[k];let x=0,y=0;for(const q in tou){x+=T4[q][0];y+=T4[q][1]}const d=hypot(x,y)||1;dir(x/d,y/d);e.preventDefault()};
addEventListener('keydown',e=>{if(e.key=='Escape')fermer();clavier(e,1)});addEventListener('keyup',e=>clavier(e,0));addEventListener('blur',()=>{for(const k in tou)delete tou[k];dir(0,0)});
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest('#feuille,#choix'))e.preventDefault()},{passive:false});

/* ---------- QUALITÉ : on allège par étapes si l'appareil peine ----------
   En mode économie d'énergie, l'iPhone plafonne à 30 images : alléger n'y change rien, donc on revient en arrière et on n'insiste pas. */
const PIX=min(devicePixelRatio||1,2);
function qualite(n){Q.n=n;Q.av=0;Q.fige=0;const r=[PIX,min(PIX,1.6),min(PIX,1.6),min(PIX,1.6),1.25,1.1][n],m=n>=2?1024:2048;if(r!=ratio){ratio=r;rendu.setPixelRatio(r);taille()}if(soleil.shadow.mapSize.x!=m){soleil.shadow.mapSize.set(m,m);soleil.shadow.map?.dispose();soleil.shadow.map=null}soleil.castShadow=!!S.ombre&&n<5}
function mesurer(brut){if(brut>.25||!enJeu)return;Q.s+=brut;if(++Q.k<100)return;const m=Q.s/100;Q.s=Q.k=0;if(Q.chauffe<1){Q.chauffe++;return}
  if(Q.av&&m>Q.av*.9&&Q.av>.031&&Q.av<.036){const n=Q.n-1;qualite(n);Q.fige=1;return}if(Q.fige||m<.0225||Q.n>=5){Q.av=0;return}qualite(Q.n+1);Q.av=m}

/* ---------- BOUCLE ---------- */
let av=0,sv=0,lienMonde=0;
function boucle(t){if(window.__arret)return;requestAnimationFrame(boucle);const b=(t-av)/1000||0;av=t;if(enVoyage||danse.on)return;const dt=min(.05,b);
  if(!feuille&&!$('dlg').classList.contains('on')&&!$('choix').classList.contains('on')&&enJeu)etape(dt);else monde.temps+=dt;
  dessiner(dt);monde.hudT=(monde.hudT||0)-dt;if(monde.hudT<=0){monde.hudT=.12;hud()}
  if(enJeu&&(sv+=dt)>8){sv=0;sauver()}mesurer(b)}
$('jouer').onclick=()=>{try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch(e){}$('intro').classList.add('fini');enJeu=true;if(/monde=/.test(location.href))try{history.replaceState(null,'',location.pathname)}catch(e){}setTimeout(()=>$('intro').hidden=true,500);if(S.joue<5)carte();absence();if(lienMonde)allerMonde(lienMonde)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)sauver(true);else{ac?.resume?.();av=performance.now();Q.s=Q.k=0}});addEventListener('pagehide',()=>sauver(true));
(async()=>{try{const c=window.claude;if(!c?.use)return;const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
  const d=db.doc('data/users/'+id+'/partie');const s=await d.get();if(s.metadata?.fromCache&&!s.exists)return;cloud=d;
  if(s.exists){const p=propre(JSON.parse(s.data().j));if(p&&mieux(p,S)){S=p;if(monde){lancerMonde();majOpt();absence()}}}cloudPret=true;$('etatSave').textContent='Sauvegarde automatique, sur cet appareil et sur ton compte.'}catch(e){}})();
function demarrer(d){if(d&&d.s){const p=propre(d.s);if(p&&mieux(p,S))S=p}
  const lien=+(location.search+location.hash).match(/monde=(\d{1,2})/)?.[1]||0,deja=S.joue>=30;if(lien){if(!deja)S=partieMonde(borne(lien,2,10))}
  const go=()=>{taille();lancerMonde();majOpt();panneauMode();if(lien&&deja)lienMonde=lien;$('jouer').textContent=lien&&!deja?'Jouer':S.joue>5?'Continuer':'Jouer';$('jouer').disabled=false;requestAnimationFrame(boucle)};
  // les textures ont besoin de la police : on l'attend un instant, sans bloquer
  Promise.race([document.fonts?.load('20px "Lilita One"')??Promise.resolve(),new Promise(r=>setTimeout(r,1500))]).then(go,go)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>{noterStocks();return{s:S}});
hot?.ready?hot.ready(demarrer):demarrer(hot?.data);
