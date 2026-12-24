'use strict';
/* ---------- SCÈNE ---------- */
const rendu=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
let ratio=min(devicePixelRatio||1,2),hautHud=190;rendu.setPixelRatio(ratio);rendu.shadowMap.enabled=true;rendu.shadowMap.type=THREE.PCFSoftShadowMap;rendu.info.autoReset=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,1,4,420);scene.fog=new THREE.Fog(0xffffff,50,110);
const hemi=new THREE.HemisphereLight(0xffffff,0x9a8f7a,1.5);scene.add(hemi);
const soleil=new THREE.DirectionalLight(0xfff1d6,2.9);soleil.castShadow=true;soleil.shadow.mapSize.set(2048,2048);soleil.shadow.bias=-.0005;soleil.shadow.normalBias=.035;soleil.shadow.radius=2.2;scene.add(soleil,soleil.target);
const LD=new V3(-.56,.74,.37).normalize(),LX=new V3(),LY=new V3();{const f=LD.clone().negate();LX.crossVectors(f,new V3(0,1,0)).normalize();LY.crossVectors(LX,f)}
let distBase=40,zoom=1,zoomV=1,zoomO=0;const YAW=.3,cible=new V3(0,0,2),PITCH=.95;
function taille(){calerHauteur();const w=innerWidth,h=hauteur();rendu.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();distBase=borne(12.4/(2*Math.tan(cam.fov*PI/360)*cam.aspect),24,52);
  const b=rendu.getDrawingBufferSize(new THREE.Vector2());postTaille(rendu,b.x,b.y);hautHud=($('haut').offsetHeight||178)+12}
addEventListener('resize',taille);if(navigator.standalone)for(const t of[150,600,1500,3000])setTimeout(taille,t); // iOS corrige sa hauteur après coup

const statique=new THREE.Group(),padsG=new THREE.Group();scene.add(statique,padsG);
let I={},monde=null,fond=null,joueur=null;
const J={x:0,z:3,ry:0,sac:[],ph:0,bouge:0,rec:0,trans:0,tir:0,frappe:0,porte:0,pv:100,ko:0,touche:9,coup:0};
const fleche=mesh([P(rb(.5,.8,.24,.08),0x3f9bff,0,1.1,0),P(co(.62,.75,4),0x3f9bff,0,.4,0,PI,0,0,1,1,.5)],matGlow,false);scene.add(fleche);
// un monde sur deux, le premier quartier est retourné : le marché à la porte, l'atelier au fond
const retourne=(x,y)=>abs(x)<7&&y>-5&&y<.9?y+7.1:x>9&&y>.9?y-3.2:x>-7&&y>.9&&!(abs(x)<3&&y>8)?y-6.6:y;
const loc=(z,x,y)=>{const q=ZONES[z];if(!z&&S.ere%2){if(x==5.6&&y==-6.7)x=2.7;else if(x==2.9&&y==-6.4){x=-.3;y=-5}else y=retourne(x,y)}return[(q.c*CW+x)*monde.mir,q.r*CH+y]};
const ouverte=i=>!!E().z[i];
function zoneOuverte(x,z){const c=round(x*monde.mir/CW),r=round(z/CH);for(let i=0;i<9;i++)if(ZONES[i].c==c&&ZONES[i].r==r)return ouverte(i);return false}
// où le joueur peut poser les pieds : zones ouvertes, passage de la porte, terrain devant
const libre=(x,z)=>zoneOuverte(x-.6,z-.6)&&zoneOuverte(x+.6,z-.6)&&zoneOuverte(x-.6,z+.6)&&zoneOuverte(x+.6,z+.6)||abs(x)<1.6&&z>-13&&z<-8||x>PARVIS.x0&&x<PARVIS.x1&&z>PARVIS.z0+.4&&z<NORD-.85;

/* Registre du décor construit : on ne refait que ce qui a changé */
const POSE=new Map();let tourP=0;
const jeterObj=o=>{o.removeFromParent();o.traverse(q=>{if(q.geometry&&!q.userData.garde)q.geometry.dispose();if(q.isInstancedMesh)q.dispose()})};
function poser(cle,sig,faire,x=0,z=0,ry=0){let q=POSE.get(cle);if(!q||q.sig!==sig){if(q)jeterObj(q.o);q={sig,o:faire()};POSE.set(cle,q);statique.add(q.o)}q.vu=tourP;q.o.position.set(x,q.o.userData.y||0,z);q.o.rotation.y=ry;return q.o}

/* Semis : milliers d'éléments, seuls ceux proches de la vue sont dessinés */
class Semis{constructor(geo,L,ombre){this.L=L;const n=L.length;this.m=semis(geo,L,ombre);this.m.userData.garde=1;this.M=this.m.instanceMatrix.array.slice();this.C=this.m.instanceColor.array.slice();this.ok=new Uint8Array(n).fill(1);scene.add(this.m)}
  filtrer(f){this.L.forEach((q,i)=>this.ok[i]=f(q)?1:0)}
  vue(x0,x1,z0,z1){let k=0;const A=this.m.instanceMatrix.array,B=this.m.instanceColor.array;for(let i=0;i<this.L.length;i++){const q=this.L[i];if(!this.ok[i]||q.x<x0||q.x>x1||q.z<z0||q.z>z1)continue;A.set(this.M.subarray(i*16,i*16+16),k*16);B.set(this.C.subarray(i*3,i*3+3),k*3);k++}this.m.count=k;this.m.visible=k>0;this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true}
  jeter(){this.m.removeFromParent();if(this.bas==2)this.m.geometry.dispose();this.m.dispose()}}

/* ---------- MARQUAGES AU SOL ---------- */
const texD={},plan1=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);
function matDecal(txt,ico,coul='#fff',rond){const k=txt+ico+coul+rond;if(texD[k])return texD[k];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  g.fillStyle='rgba(20,14,8,.26)';g.strokeStyle=coul;g.lineWidth=9;g.lineCap='round';g.setLineDash([24,20]);g.beginPath();rond?g.arc(128,128,116,0,7):g.roundRect(14,14,228,228,34);g.fill();g.stroke();g.setLineDash([]);
  g.fillStyle=coul;g.textAlign='center';let f=40;do g.font=(f-=2)+'px "Lilita One", sans-serif';while(g.measureText(txt).width>(rond?150:206));g.lineWidth=7;g.strokeStyle='rgba(20,14,8,.5)';g.lineJoin='round';const y=ico?(rond?186:196):228;g.strokeText(txt,128,y);g.fillText(txt,128,y);
  if(ico){g.save();g.translate(82,54);g.scale(3.8,3.8);g.fill(new Path2D(ICO[ico]),'evenodd');g.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return texD[k]=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false})}
function decal(cle,x,z,txt,ico,coul,t,rond){const o=poser('d'+cle,txt+t,()=>{const m=new THREE.Mesh(plan1,matDecal(txt,ico,coul,rond));m.userData.garde=1;m.userData.y=.03;m.scale.set(t,1,t);m.renderOrder=1;return m},x,z);return o}

/* ---------- VIGNETTES : chaque objet photographié une fois, pour les bulles et les menus ---------- */
const vignettes=[];
function photographier(D){const n=96,rt=new THREE.WebGLRenderTarget(n,n,{colorSpace:THREE.SRGBColorSpace,samples:4}),sc=new THREE.Scene(),ca=new THREE.PerspectiveCamera(26,1,.1,20);ca.position.set(.9,1.5,2.5);ca.lookAt(0,.17,0);sc.add(new THREE.HemisphereLight(0xffffff,0xb0a090,2.4));const l=new THREE.DirectionalLight(0xffffff,2.6);l.position.set(-2,4,3);sc.add(l);
  const px=new Uint8Array(n*n*4),vn=U.uNuit.value,vg=U.uNuage.value;U.uNuit.value=0;U.uNuage.value=0;const ca0=rendu.getClearAlpha();
  D.o.forEach((o,i)=>{const m=new THREE.Mesh(geoObjet(o),matG);m.position.y=.02;m.rotation.y=-.35;sc.add(m);rendu.setRenderTarget(rt);rendu.setClearColor(0,0);rendu.clear();rendu.render(sc,ca);rendu.readRenderTargetPixels(rt,0,0,n,n,px);sc.remove(m);m.geometry.dispose();
    const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)d.data.set(px.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4);g.putImageData(d,0,0);vignettes[i]=c;c.url=c.toDataURL()});
  rendu.setRenderTarget(null);rendu.setClearAlpha(ca0);rt.dispose();U.uNuit.value=vn;U.uNuage.value=vg}

/* ---------- LANCEMENT D'UNE ÈRE ---------- */
function lancerMonde(){document.documentElement.style.background=document.body.style.background='#'+pays(S.ere).sol[1].toString(16).padStart(6,'0');
  poserPlan(S.ere);const e=E(),D=ere(S.ere),PA=pays(S.ere),st=PA.st;
  for(const k in I)I[k].jeter();I={};if(fond){scene.remove(fond);fond.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
  if(monde){for(const k in monde.geos||{})monde.geos[k].dispose();for(const s of monde.semisV||[])s.jeter();for(const o of monde.decorsM||[])o.removeFromParent()}
  for(const q of POSE.values())jeterObj(q.o);POSE.clear();for(const q of pads.values())jeterDalle(q);pads.clear();for(const k in texD){texD[k].map.dispose();texD[k].dispose();delete texD[k]}
  if(joueur)jeterObj(joueur);joueur=heros(st,mondeId());scene.add(joueur);
  const M=monde={mir:S.ere%2?-1:1,st,noeuds:[],mach:[],marches:[],ouv:[],enn:[],proj:[],tirE:[],vol:[],part:[],clients:[],obs:[],obsDyn:[],spots:[],tours:[],semisV:[],decorsM:[],petits:[],mur:0,vagueT:75,etat:'paix',vole:0,rev:0,revT:0,temps:0,porteO:0,mode:null,modeT:40,anim:[],navRev:-1,vieT:6,jour:.12};
  NAV.sig='';
  rendu.setRenderTarget(null);photographier(D);
  D.o.forEach((o,i)=>(I['o'+i]=new Inst(scene,geoObjet(o),700,true)).m.castShadow=false);
  const R=(k,g,n,o)=>I[k]=new Inst(scene,Array.isArray(g)?fusion(g):g,n,o);
  R('piece',[met(P(cy(.2,.2,.07,14),0xffb91f)),met(P(cy(.14,.14,.085,12),0xffdf6a))],420,true);
  [0,2,5].forEach((o,i)=>{R('n'+i,geoNoeud(D.noeuds[i],D.o[o]),14);R('r'+i,geoReste(D.noeuds[i],D.o[o]),14,false)});
  for(const k in METIER){const q=METIER[k];R(k,geoCorps(q.c,q.h,{...q.o,tete:st,casque:st==5&&k!='so'?1:0}),6)}
  R('cais',geoCorps(0xd6457a,0xfff0f5,{long:1,chev:0x5a2f1c,tablier:0xfff6ea,pant:0x5b4a7a}),2);
  [[0xcfc3ae,0x7a4a2c],[0x9fb3bf,0xe9c46a],[0xc7a98c,0x2f2520],[0xb7bfa2,0xa8583a]].forEach(([c,h],i)=>R('c'+i,geoCorps(c,h,{tete:st,long:i%2,chev:h,casque:st==5?1:0,peau:[0xf0b78d,0xa86b43,0xd99a6c,0xf5c9a5][i],pant:[0x5b6472,0x6b5648,0x4a5a4a,0x5a4a5f][i]}),12));
  for(const k in METIER)R('b_'+k,geoBras(METIER[k].c,0xf0b78d,k=='so'?0x5b6472:0),14,false);R('b_cais',geoBras(0xd6457a),4,false);R('b_c',geoBras(0xb9ad9a),60,false);
  R('jambe',geoJambe(0x4a4038),150,false);
  R('enn',ennemiMonde(D),40);R('vieF',[P(bx(1.12,.2,.05),0x2a1c12)],50,false);R('vieE',[lum(P(bx(1,.12,.08),0xff4a3d))],50,false);R('vieJ',[lum(P(bx(1,.12,.08),0x5fdc5a))],2,false);
  R('balle',[lum(P(ico(.13),st>=5?D.acc:0xffd76a))],70,false);R('hache',[P(cy(.03,.035,.6,6),0xa5713f,0,0,0),met(P(rb(.06,.24,.26,.03),0xdfe7ef,0,.22,.1))],20,false);
  R('eclat',[P(rb(.16,.16,.16,.03),D.o[0][2])],90,false);R('sang',[P(ico(.1),teinte(D.ec,.2))],60,false);[0xff5f5f,0xffd84a,0x4fc3ff,0x7be07b].forEach((c,i)=>R('k'+i,[P(rb(.2,.05,.13,.01),c)],40,false));
  R('chev',[P(rb(.5,.05,.16,.02),0x4fa8ff,-.16,0,0,0,-.75),P(rb(.5,.05,.16,.02),0x4fa8ff,.16,0,0,0,.75)],8,false);
  R('fum',[P(sp(.22,8),0xeceff2)],60,false);R('pou',[P(ico(.2),teinte(PA.terre[1],.35))],60,false);
  R('socle',[P(rb(1,.1,1,.045),0xffffff)],50,false);I.socle.couleur();
  R('grain',[lum(P(ico(.035),0xffffff))],70,false);I.grain.couleur();
  fond=creerPaysage(M,D,PA,S.ere);scene.add(fond);
  for(const k in M.semis)M.semisV.push(new Semis(M.geo(k),M.semis[k],!/touf|caillou|balise|roseau|bordure/.test(k)));
  M.reperes.forEach((q,i)=>{const o=mesh(M.geo(q.k));o.userData.garde=1;o.position.set(q.x,M.haut(q.x,q.z)-(D.espace?1.2:.05),q.z);o.rotation.y=q.ry;o.scale.setScalar(q.s);o.userData.zone=i<8?i+1:0;scene.add(o);M.decorsM.push(o);reperesAnimes(q,o,D)});
  const FEU={vie:vieAmbiante(M,D,PA)};void FEU;
  [0,1,2,3,4].forEach(i=>{const t=e.st[i]||[];M.mach.push({i,n:t[0]||0,n2:t[1]||0,s:t[2]||0,prog:0,act:0,occ:.5,vide:0,plein:0,roue:0})});
  [0,1].forEach(k=>{const a=e.mk[k]||{s:[0,0,0,0,0,0,0,0],c:0};M.marches.push({k,s:a.s.slice(),c:a.c,t:0,cl:0,txt:0,txtT:0})});
  initMeca();initChap();initDefenses();M.mur=pvMur();J.x=0;J.z=1.5;J.sac=[];J.pv=pvHeros();J.ko=0;cible.set(0,0,1);planPetits(M,D,st);refaire();ambianceLumiere(0);zoomO=0;hud(true)}
function noterStocks(){if(!monde)return;const e=E();monde.mach.forEach(m=>e.st[m.i]=[m.n,m.n2,m.s]);monde.marches.forEach(m=>e.mk[m.k]={s:m.s.slice(),c:m.c})}
function reperesAnimes(q,o,D){const M=monde,T=(L,x,y,z,axe,v,rx=0,ry=0)=>{const r=mesh(L);r.position.set(x,y,z);r.rotation.set(rx,ry,0);o.add(r);M.tournants.push([r,axe,v])};
  if(q.k=='moulinEau')T([...Array.from({length:10},(_,k)=>P(rb(.5,.1,.42,.02),0x8a5a33,0,cos(k*.628)*1.1,sin(k*.628)*1.1,-k*.628)),P(tor(1.1,.07,22),0x6b4127,.2,0,0,0,PI/2),P(tor(1.1,.07,22),0x6b4127,-.2,0,0,0,PI/2),...[0,1,2].map(k=>P(bx(.08,2.1,.08),0x6b4127,0,0,0,k*1.047))],1.6,1,0,'x',.8);
  if(q.k=='radar')T([met(P(new THREE.SphereGeometry(1.1,20,8,0,PI*2,0,PI*.36),0xffffff,0,.35,-.75,PI/2-.35)),P(cy(.05,.05,.9,6),0x8c97a3,0,.55,.35,PI/2-.35),lum(P(sp(.09,8),0xff5a4a,0,.72,.8))],0,2.5,0,'y',.7);
  if(q.k=='foreuse')T([met(P(cy(.26,.1,1.2,6),D.acc))],0,1.4,0,'y',5)}

/* ---------- PLAN DU VILLAGE : tout ce qui se construit, avec ses collisions ---------- */
function planVillage(){const L=[],D=ere(S.ere),st=monde.st,m=monde.mir,Y=STYLE[st];
  const a=(z,cle,sig,faire,x,y,ob=[],o={})=>{const[px,pz]=loc(z,x,y);L.push({z,cle,sig,faire,x:px,y:pz,ob:ob.map(q=>q.length==3?{x:px+q[0]*m,z:pz+q[1],r:q[2]}:{x:px+q[0]*m,z:pz+q[1],a:q[2],b:q[3]}),on:true,...o})};
  const mac=(i,z,x,y,ent,sor)=>{const l=lv('m'+i),W=i==2||i==4?3:2.3;a(z,'m'+i,palierN(l),()=>machine(i,D,l,st),x,y,[[0,0,W/2+.05,1.03]],{m:i});
    const pal=(cle,q,ty,sp)=>{a(z,cle,0,()=>mesh(palette()),q[0],q[1],[[0,0,.66,.6]],{spot:sp,ty});const dx=q[0]-x,dy=q[1]-y,h=abs(dx)>abs(dy),g=(h?abs(dx)-W/2-.66:abs(dy)-1.03-.6)+.12,c=h?[x+Math.sign(dx)*(W/2+g/2-.06),y]:[x,y+Math.sign(dy)*(1.03+g/2-.06)];a(z,'t'+cle,0,()=>mesh(tapis(g,Y)),c[0],c[1],[h?[0,0,g/2,.45]:[0,0,.45,g/2]],{ry:h?0:PI/2})};
    ent.forEach((q,k)=>pal('e'+i+k,q,MACH[i].e[k],{k:'ent',i,j:k}));pal('s'+i,sor,MACH[i].s,{k:'sor',i})};
  mac(0,0,.5,-4,[[-3,-4]],[4,-4]);mac(1,1,-1,-4,[[2.6,-4]],[-4.6,-4]);mac(2,3,0,-4.6,[[-4.4,-4.6],[4.4,-4.6]],[0,-1.3]);mac(3,5,-1,-4,[[2.6,-4]],[-4.6,-4]);mac(4,6,0,-4.6,[[-4.4,-4.6],[4.4,-4.6]],[0,-1.3]);
  const mk=(k,z,x,y)=>{a(z,'mk'+k,0,()=>{const o=etalMonde(D,st);const p=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.44),matMode);p.position.set(0,2.62,-.4);p.userData.garde=0;o.add(p);return o},x,y,[[0,.2,1.45,.95]],{mk:k});if(lv('caisse'))a(z,'cp'+k,1,()=>comptoir(D,st),x-3.1,y+3.6,[[0,0,.98,.42],[-.1,-.85,.32]],{})};
  mk(0,0,6.3,3.4);mk(1,6,6.6,3.8);
  [['to0',0,-6.2,-8.7],['to1',0,6.2,-8.7],['to2',1,-6,-8.7],['to3',2,6,-8.7]].forEach(([id,z,x,y])=>{const l=lv(id);a(z,id,rangTour(l),()=>tour(l,D),x,y,[[0,0,.8]],{on:l>0,tour:id})});
  for(let i=0;i<6;i++){const l=lv('ma'+i),k=min(3,max(0,l-1)),t=D.maison;a(2,'ma'+i,l,()=>{const o=maison(t,l,D,i,st);if(l>=5)o.scale.setScalar(1.08);return o},-7.5+7.5*(i%3),i<3?-5.8:2.3,t==5?[[0,0,1.3+k*.07],[k>=2?1.35:0,-.2,.4]]:[[k>=2?.42:0,.05,1.05+k*.08+(k>=2?.5:0),1.02]],{on:l>0})}
  a(4,'cas',0,()=>caserne(D,st),0,-5.6,[[0,0,2.65,1.5],[-2.35,.75,.75],[2.35,.75,.75]]);
  a(7,'cen',0,()=>centrale(D,st),0,-4.8,st<=1?[[0,0,2]]:st<=4?[[0,0,3.75,1.5]]:[[0,0,2.3],[-3.3,0,.7,.75],[3.3,0,.7,.75]],{ce:1});
  a(8,'mon',E().mon,()=>monument(S.ere,E().mon,D),0,-3,[[0,0,4.25]]);
  {const i=mecaId(),tr=i==2;a(3,tr?'lasta':'sta',i,()=>{const o=mesh(modeleStation(i,D,Y,st));if(i==3){const p=new THREE.Mesh(new THREE.PlaneGeometry(2.36,1.28),matCours);p.position.set(0,1.75,.14);o.add(p)}return o},tr?-10-ZONES[3].c*CW:4.8,tr?-13.6-ZONES[3].r*CH:6.2,[tr?[0,0,3.4,1.3]:[0,0,1.6]],{sta:1})}
  a(0,'res',0,()=>mesh(modeleReserve(D,Y)),8.4,-6.6,[[0,0,1.35,.75]],{res:1});
  // mobilier de zone
  const mob=(z,cle,k,x,y,ob,ry=0)=>a(z,cle,0,()=>mesh(MOD[k](D,Y,graine(z))),x,y,ob,{ry});
  mob(2,'fo',st==5?'bassin':'fontaine',3.75,-.6,[[0,0,1.45]]);mob(1,'gr','grueB',-8.4,3.4,[[0,0,.95]]);mob(1,'pi1','pile',2,5.4,[[.2,.1,1.15,.55]]);
  mob(3,'pi3','pile',8.6,3,[[.2,.1,1.15,.55]]);mob(3,'si3','silo',-9,-5.6,[[0,0,1.1]]);mob(4,'ci1','cible',-8.4,4.6,[[0,0,.7,.35]]);mob(4,'ci2','cible',-6.2,5.6,[[0,0,.7,.35]]);
  if(st<5)mob(4,'fe','feuCamp',7.6,4.8,[[0,0,.75],[1.4,.2,.2,.7],[-1.3,.5,.2,.7]]);else mob(4,'fe','batterie',8,4.8,[[0,.3,1.1]]);
  mob(5,'si5','silo',-8.6,3.6,[[0,0,1.1]]);if(st==0||st==1)mob(5,'me5','meules',2.4,5.2,[[0,0,.95],[1.7,.5,.8],[-1.1,1.3,.75]]);else mob(5,'pi5','pile',2.2,5.4,[[.2,.1,1.15,.55]]);
  mob(6,'pi6','pile',-9,3.4,[[.2,.1,1.15,.55]]);mob(7,'ba7',st>=2?'batterie':'pile',-8.6,5.2,[[0,.3,1.15]]);mob(7,'ba8',st>=2?'batterie':'charrette',8.4,5.4,[[0,.2,1.2,.75]]);
  [[0,-11.2,9],[0,11.2,9],[1,11.2,9],[2,-11.2,9],[2,11.2,-9],[3,-11.2,8.8],[3,11.2,8.8],[4,-11.2,9],[5,11.2,9],[6,-11,9],[6,11,-8.8],[7,11,9],[8,-11,9],[8,9.4,6],[0,3.2,-9.1+.2]].forEach(([z,x,y],i)=>{if(i==14)return;a(z,'la'+i,0,()=>mesh(lanterne(D,st)),x,y,[[0,0,.2]],{lampe:1})});
  return L}
function planPetits(M,D,st){ // caisses, tonneaux, bacs à fleurs : jamais sur une dalle, un passage ou un dépôt
  const al=graine(S.ere*41+9),V=listeDalles(true),PL=planVillage(),Y=STYLE[st];
  ZONES.forEach((q,z)=>{let n=0;for(let e=0;e<70&&n<7;e++){const c=floor(al()*4),u=al()-.5,x=c<2?(c?10.9:-10.9):u*20,y=c<2?u*16:(c==2?9:-9),k=floor(al()*4),s=al(),[X,Z]=loc(z,x,y);
      if(z==0&&(y<-6&&abs(x)<9||x>2&&y>1)||z==6&&(y>7&&abs(x+5)<2.4||x>2&&y>1))continue;
      if(V.some(p=>hypot(p[0]-X,p[1]-Z)<2.2)||PL.some(p=>hypot(p.x-X,p.y-Z)<(p.cle=='mon'?5.4:p.cle=='cas'||p.cle=='cen'?4.6:2.3))||M.petits.some(p=>hypot(p.x-X,p.y-Z)<2.4)||NOEUDS.some(([,zz,xs])=>zz==z&&x>min(...xs)-1.3&&x<max(...xs)+1.3))continue;
      M.petits.push({z,x:X,y:Z,k,L:dep(petitObjet(k,D,Y,st,graine(floor(s*1e6))),X,0,Z,s*6)});n++}
    // verdure au milieu des zones, là où personne ne passe
    const x0=q.c*CW*M.mir,z0=q.r*CH,axe=z0+.9,seg=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=borne(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)},pts=V.filter(p=>abs(p[0]-x0)<CW/2&&abs(p[1]-z0)<CH/2).concat(PL.filter(p=>p.z==z).map(p=>[p.x,p.y]));
    const F=VERDURE[S.ere]||VERDURE[st>=5?9:0];for(let e=0,m2=0;e<160&&m2<7;e++){const p=[x0+(al()-.5)*20,z0+(al()-.5)*16.5],f=F[floor(al()*F.length)],s=.62+al()*.3;if(abs(p[1]-axe)<2.7||abs(p[0]-x0)<2.5&&p[1]>axe-1||z==0&&abs(p[0])<3.4)continue;if(pts.some(a=>seg(p,a,[x0+(a[0]-x0)*.55,axe])<1.9))continue;if(PL.some(a=>hypot(a.x-p[0],a.y-p[1])<(a.cle=='mon'?6.2:a.cle=='cas'||a.cle=='cen'?5.4:3))||V.some(a=>hypot(a[0]-p[0],a[1]-p[1])<2.6)||M.petits.some(a=>hypot(a.x-p[0],a.y-p[1])<2.3)||NOEUDS.some(([,zz,xs])=>zz==z&&(p[0]-x0)*M.mir>min(...xs)-1.9&&(p[0]-x0)*M.mir<max(...xs)+1.9))continue;
      if(z==0&&(p[0]*M.mir>2.4&&p[1]>1)||z==6&&(p[0]-x0)*M.mir>2)continue;
      M.petits.push({z,x:p[0],y:p[1],k:4,rr:f[1],L:dep(MOD[f[0]](D,Y,graine(e)),p[0],0,p[1],al()*6,s)});m2++}})}
const VERDURE=[[['chene',.42],['bouleau',.36],['buisson',.5],['rocher',.75]],[['sapinN',.45],['buissonN',.5],['rocherN',.75],['buissonN',.5]],[['automne',.42],['buissonSec',.45],['tasCharbon',.8]],[['arbreVille',.6],['arbreVille',.6],['lampad',.25]],[['cactus',.4],['rocherOcre',.75],['buissonSec',.45]],[['cristalG',.55],['conteneur',.9]],[['rocherLune',.75],['cristalG',.55]],[['rocherMars',.75],['buissonMars',.4]],[['conteneur',.9],['cristalG',.55]],[['cristalG',.55],['cristalG',.6]]];
const NOEUDS=[[0,0,[-10.2,-7.6],-5.2],[1,1,[7.4,10],-7],[2,5,[7.4,10],-7]]; // ressource, zone, colonnes, première ligne

/* ---------- MISE À JOUR DU VILLAGE CONSTRUIT ---------- */
const matMode=new THREE.MeshBasicMaterial({transparent:true,fog:false});
function refaire(neufId){
  tourP++;const e=E(),D=ere(S.ere),M=monde,m=M.mir,st=M.st;M.obs=[];M.spots=[];M.tours=[];M.lampes=[];M.obsPlan=[];const PL=planVillage();
  for(const q of PL){if(!e.z[q.z])continue;M.obsPlan.push(q);if(!q.on)continue;const g=poser(q.cle,q.sig,q.faire,q.x,q.y,q.ry||0);M.obs.push(...q.ob);
    if(q.m!=null){const mm=M.mach[q.m];Object.assign(mm,{x:q.x,z:q.y,g,ouv:true,roue:g.userData.roue,W:g.userData.W});mm.ent=[];g.scale.setScalar(1+.025*palierN(lv('m'+q.m)))}
    if(q.spot){const mm=M.mach[q.spot.i],s={...q.spot,m:mm,ty:q.ty,x:q.x,z:q.y};M.spots.push(s);if(s.k=='ent')mm.ent[s.j]=s;else mm.sor=s;decal(q.cle,q.x,q.y+.28,maj(D.o[q.ty][0]),'',s.k=='ent'?'#ffe2b0':'#b6ecff',2.5)}
    if(q.mk!=null){const k=M.marches[q.mk];Object.assign(k,{x:q.x,z:q.y,ouv:true});k.dep={k:'mk',mk:k,x:q.x-3.1*m,z:q.y+.2};k.pie={k:'pie',mk:k,x:q.x-3.1*m,z:q.y+3.6};M.spots.push(k.dep);decal('v'+q.mk,k.dep.x,k.dep.z,'Vente','charrette','#ffffff',2.5);
      // la case « Pièces » n'existe que tant que personne ne tient la caisse
      if(!lv('caisse')){M.spots.push(k.pie);decal('p'+q.mk,k.pie.x,k.pie.z,'Pièces','piece','#ffd84a',2.3)}else if(k.c>0){gagne(k.c,0);k.c=0}}
    if(q.tour)M.tours.push({id:q.tour,x:q.x,z:q.y,h:g.userData.h+.45,tete:g.userData.tete,t:random()});
    if(q.sta){M.sta={k:'sta',x:q.x,z:q.y};M.spots.push(M.sta);M.quai={k:'quai',x:q.x,z:q.y+2.1}}
    if(q.res){M.res={k:'res',x:q.x,z:q.y+1.5};M.spots.push(M.res);decal('res',M.res.x,M.res.z,'Réserve','caisse','#ffffff',2.5)}
    if(q.lampe)M.lampes.push([q.x+(st>=3?0:.44),q.y,3.6]);
    if(q.ce)M.tourneC=g.userData.tourne;
    if(neufId==q.cle)pop(g)}
  // petits objets solides
  ZONES.forEach((_,z)=>{if(!e.z[z])return;const L=M.petits.filter(p=>p.z==z);if(!L.length)return;poser('po'+z,0,()=>mesh(L.flatMap(p=>p.L)));for(const p of L)M.obs.push({x:p.x,z:p.y,r:p.rr??[.5,.34,.48,.5][p.k]})});
  // ressources
  NOEUDS.forEach(([r,z,xs,z0])=>{if(!e.z[z])return;if(!M.noeuds.some(q=>q.r==r))for(let k=0;k<12;k++){const[x,y]=loc(z,xs[k%2]+(k%4<2?-.2:.2),z0+floor(k/2)*2.35);M.noeuds.push({r,x,z:y,v:4,t:0,s:.01,sec:0,ry:k*1.7,res:null})}});
  M.noeuds.forEach(q=>M.obs.push({x:q.x,z:q.z,r:.5}));
  // aire d'atterrissage des commandes, livraison du grand projet
  {const[x,z]=loc(0,-3.2,4.9);M.aire={x,z};if(cmdOuvert())M.spots.push({k:'cmd',x,z}),decal('cmd',x,z,'Commandes','','#ffffff',3.7,1)}
  if(e.z[2]){const[x,z]=loc(2,3.75,3);M.hab={k:'hab',x,z};M.spots.push(M.hab);M.obs.push({x,z,r:.35})}
  M.projet=null;if(e.z[8]&&e.mon<5){const[x,z]=loc(8,4,5.2);M.projet={k:'pro',x,z};M.spots.push(M.projet);decal('proj',x,z,'Projet','caisse','#ffd84a',2.6)}
  remparts(D,st);
  M.obs.push(...M.obsDehors);
  for(const[k,q]of POSE)if(q.vu!=tourP){jeterObj(q.o);POSE.delete(k)}
  if(D.espace)plateformes(D,st);
  const zs=e.z.join('')+(lv('caisse')?'c':'');navMaj(M.obs,e.z);
  if(M.navRev!=NAV.rev||M.zs!=zs){M.navRev=NAV.rev;M.zs=zs;peindre();const px=gM.getImageData(0,0,MASQ.n,MASQ.n).data;for(const s of M.bas||[])s.jeter();M.bas=[];const L=petitSemis(M,D,pays(S.ere),S.ere,px);for(const k in L)if(L[k].length)M.bas.push(new Semis(M.geo(k),L[k],false));
    M.semisV=M.semisV.filter(s=>s.bas!=1);M.bas.forEach(s=>{s.bas=1;M.semisV.push(s)});
    const dans=(q,mg)=>ZONES.some((w,i)=>e.z[i]&&abs(q.x-w.c*CW*m)<CW/2+mg&&q.z>w.r*CH-CH/2-mg&&q.z<w.r*CH+CH/2+mg+(D.espace?1:1.6));
    for(const s of M.semisV)if(!s.bas)s.filtrer(q=>!dans(q,1.7));for(const o of M.decorsM)o.visible=!(o.userData.zone&&e.z[o.userData.zone]);
    // lueurs des lampes au sol
    if(M.halos)jeterObj(M.halos);M.halos=halosLampes(M.lampes.concat([[-2.55,-9.2,4],[2.55,-9.2,4],[-2.4,-27.7,3.6],[2.4,-27.7,3.6]]));scene.add(M.halos);M.vueT=0}
  majDalles();majOuvriers();if(neufId&&/^zone/.test(neufId)){const q=ZONES[+neufId[4]];confettis(q.c*CW*m,q.r*CH,40);for(let i=0;i<26;i++)poussiere(q.c*CW*m+(random()-.5)*20,q.r*CH+(random()-.5)*16)}}
function remparts(D,st){const e=E(),M=monde,m=M.mir,rg=rangMur(lv('mur')),seg=[],coins=[],a=(c,r)=>{const i=ZONES.findIndex(q=>q.c==c&&q.r==r);return i>=0&&e.z[i]?1:0};M.portillon=null;
  ZONES.forEach((q,i)=>{if(!e.z[i])return;const x=q.c*CW*m,z=q.r*CH;
    if(!a(q.c,q.r-1))for(let k=0;k<12;k++){const px=x-CW/2+1+k*2;if(i==0&&abs(px)<2)continue;seg.push([px,z-CH/2,0])}
    if(!a(q.c,q.r+1))for(let k=0;k<12;k++){const px=x-CW/2+1+k*2;if(i==6&&abs(px-loc(6,-5,0)[0])<.6){M.portillon=[px,z+CH/2];continue}seg.push([px,z+CH/2,0])}
    if(!a(q.c-m,q.r))for(let k=0;k<10;k++)seg.push([x-CW/2,z-CH/2+1+k*2,PI/2]);if(!a(q.c+m,q.r))for(let k=0;k<10;k++)seg.push([x+CW/2,z-CH/2+1+k*2,PI/2]);
    for(const u of[-1,1])for(const v of[-1,1]){const n=1+a(q.c+u*m,q.r)+a(q.c,q.r+v)+a(q.c+u*m,q.r+v);if(n==1||n==3||n==2&&a(q.c+u*m,q.r+v)&&!a(q.c+u*m,q.r))coins.push([x+u*CW/2,z+v*CH/2])}});
  const C=[...new Set(coins.map(c=>c.join()))].map(c=>c.split(',').map(Number));
  poser('mur',rg+e.z.join(''),()=>{const g=new THREE.Group();M.murS?.jeter();M.semisV=M.semisV.filter(q=>q!=M.murS);M.murS=new Semis(geoMur(rg),seg.map(q=>({x:q[0],z:q[1],ry:q[2],s:1,t:.94+((q[0]*7+q[1]*3)%5+5)%5*.03})),true);M.murS.bas=2;M.semisV.push(M.murS);M.vueT=0;
    const pc=MURC[mondeId()][0];g.add(mesh([...[-2.55,2.55].flatMap(x=>dep(poteau(rg,D),x,0,NORD)),...C.flatMap(([x,z])=>dep([P(rb(.95,2.05,.95,.07),teinte(pc,-.18),0,1.02,0),P(rb(1.15,.2,1.15,.05),teinte(pc,-.34),0,2.1,0),P(rb(.2,.34,.2,.04),0x3a332c,0,2.36,0),vit(P(rb(.3,.28,.3,.06),0xffd070,0,2.42,0)),P(co(.3,.24,4),teinte(D.m1,-.1),0,2.7,0,0,PI/4)],x,0,z))]));
    if(M.portillon)g.add(mesh(dep([...[-.95,.95].map(x=>P(rb(.36,2.1,.6,.05),teinte(pc,-.2),x,1.05,0)),P(rb(2.4,.34,.8,.07),D.acc,0,2.2,0),P(rb(2.1,.2,.7,.05),teinte(D.m1,-.05),0,2.45,0)],M.portillon[0],0,M.portillon[1])));return g});
  C.forEach(([x,z])=>M.lampes.push([x,z,3.8]));
  const v1=poser('ba',rg,()=>battant(rg,1),-2.06,NORD),v2=poser('bb',rg,()=>battant(rg,-1),2.06,NORD);v1.scale.x=v2.scale.x=.87;M.battants=[v1,v2]}
const texHalo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),h=g.createRadialGradient(64,64,0,64,64,64);h.addColorStop(0,'rgba(255,214,140,.9)');h.addColorStop(.35,'rgba(255,190,100,.38)');h.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=h;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const matHaloSol=new THREE.MeshBasicMaterial({map:texHalo,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:0});
function halosLampes(L){const m=new THREE.InstancedMesh(plan1,matHaloSol,max(1,L.length));m.userData.garde=1;m.frustumCulled=false;m.renderOrder=1;L.forEach(([x,z,s],i)=>{_m.makeScale(s*2,1,s*2);_m.setPosition(x,.06,z);m.setMatrixAt(i,_m)});m.count=L.length;return m}
function plateformes(D,st){const e=E(),M=monde,PA=pays(S.ere);tourP; // ères sans sol : une plateforme par zone ouverte, une ossature pour les autres
  ZONES.forEach((q,i)=>{const x=q.c*CW*M.mir,z=q.r*CH;poser('pf'+i,e.z[i],()=>{if(!e.z[i]){const c=teinte(PA.sol[1],-.45),o=mesh([...[-1,1].flatMap(s=>[P(rb(CW,.35,.35,.05),c,0,-1.1,s*(CH/2-.4)),P(rb(.35,.35,CH,.05),c,s*(CW/2-.4),-1.1,0)]),...[-6,0,6].map(u=>P(rb(.2,.2,CH,.04),c,u,-1.15,0)),...[-5,0,5].map(u=>P(rb(CW,.2,.2,.04),c,0,-1.15,u)),...[-1,1].flatMap(u=>[-1,1].map(v=>lum(P(sp(.16,8),PA.ligne,u*(CW/2-.4),-.85,v*(CH/2-.4)))))]);return o}
      const g=mesh([P(rb(CW+.1,1.5,CH+.1,.12),teinte(PA.sol[1],-.35),0,-.78,0),P(rb(CW-3,1.2,CH-3,.2),teinte(PA.sol[1],-.5),0,-2,0),...[-1,1].flatMap(s=>[lum(P(bx(CW-2,.1,.08),PA.ligne,0,-.4,s*(CH/2+.06))),lum(P(bx(.08,.1,CH-2),PA.ligne,s*(CW/2+.06),-.4,0))])]);g.castShadow=false;const t=new THREE.Mesh(new THREE.PlaneGeometry(CW+.06,CH+.06).rotateX(-PI/2),matSol);t.receiveShadow=true;g.add(t);return g},x,z).userData.vu=1;POSE.get('pf'+i).vu=tourP})}
function peindre(){ // terre battue sous les ateliers, chemins entre les dalles, route de la porte, ombre au pied des bâtiments
  const g=gT,k=MASQ.n/MASQ.w,X=v=>(v-MASQ.x)*k,Z=v=>(v-MASQ.z)*k,e=E(),M=monde,m=M.mir;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,MASQ.n,MASQ.n);g.globalCompositeOperation='lighter';g.lineCap=g.lineJoin='round';
  const dur0=(pays(S.ere).org??1)<.5;const c=h=>{g.fillStyle=g.strokeStyle=h},rond=(x,z,r)=>{g.beginPath();g.arc(X(x),Z(z),r*k,0,7);g.fill()},trait=(L,w)=>{g.lineWidth=w*k;g.beginPath();L.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke()};
  c('#f00',1.5);const V=listeDalles(true);
  ZONES.forEach((q,i)=>{if(!e.z[i])return;const x=q.c*CW*m,z=q.r*CH,W=(p,s=0)=>abs(p[0]-x)<CW/2+s&&abs(p[1]-z)<CH/2+s,axe=z+.9;
    const pts=V.filter(p=>W(p)).map(p=>[p[0],p[1],1.25]).concat(M.obsPlan.filter(p=>p.z==i&&!/^la|^t[es]/.test(p.cle)).map(p=>[p.x,p.y,p.cle=='mon'?5:p.cle=='cas'||p.cle=='cen'?3.6:1.9]));
    for(const[a,b,r]of pts){if(dur0){g.beginPath();g.roundRect(X(a-r),Z(b-r),r*2*k,r*2*k,.5*k);g.fill();trait([[a,b],[a,axe]],1.7)}else{rond(a,b,r);trait([[a,b],[x+(a-x)*.55,axe]],1.9)}}
    trait([[x-CW*.36,axe],[x+CW*.36,axe]],2.6);trait([[x,axe],[x,z+CH*.36]],2.2);
    for(const[u,v]of[[1,0],[0,1]]){const j=ZONES.findIndex(w=>w.c==q.c+u&&w.r==q.r+v);if(j>=0&&e.z[j])trait([[x,axe],[x+u*CW*m,axe+v*CH]],2.8)}
    if(i==1||i==5||i==0){const n=NOEUDS.find(w=>w[1]==i);c('#700',1);trait([[x+(n[2][0]+n[2][1])/2*m,z+n[3]],[x+(n[2][0]+n[2][1])/2*m,z+n[3]+11.7]],3);c('#f00',1.5)}});
  const al=graine(S.ere+3);c('#c00',2);rond(0,-13,4.2);for(let i=0;i<9;i++)rond((al()-.5)*50,-13-al()*12,1+al()*1.6);
  c('#0f0',1.1);trait([[0,-100],[0,2]],3.3);{const k=M.marches[0];trait([[0,1],[k.dep.x,k.dep.z]],2.6);rond(k.x-1.4*m,k.z+1.8,3.1)}if(M.marches[1].ouv){const k=M.marches[1];rond(k.x-1.4*m,k.z+1.8,3.1);if(M.portillon)trait([M.portillon,[k.x-2*m,k.z+3]],2)}
  c('rgba(0,0,255,.6)',1.1);for(const q of M.obs){if(q.r!=null)rond(q.x,q.z,q.r+.12);else g.fillRect(X(q.x-q.a-.12),Z(q.z-q.b-.12),(q.a*2+.24)*k,(q.b*2+.24)*k)}
  c('rgba(0,0,255,.5)',1);ZONES.forEach((q,i)=>{if(!e.z[i])return;const x=q.c*CW*m,z=q.r*CH,a=(c,r)=>{const j=ZONES.findIndex(w=>w.c==c&&w.r==r);return j>=0&&e.z[j]};const w=CW/2,h=CH/2;if(!a(q.c,q.r-1)){if(i)trait([[x-w,z-h],[x+w,z-h]],.7);else{trait([[x-w,z-h],[-2.6,z-h]],.7);trait([[2.6,z-h],[x+w,z-h]],.7)}}if(!a(q.c,q.r+1))trait([[x-w,z+h],[x+w,z+h]],.7);if(!a(q.c-m,q.r))trait([[x-w,z-h],[x-w,z+h]],.7);if(!a(q.c+m,q.r))trait([[x+w,z-h],[x+w,z+h]],.7)});
  // bords adoucis : on réduit puis on agrandit, bien plus rapide qu'un flou forme par forme
  const n=MASQ.n,a1=dur0?384:192,a2=dur0?256:128;for(const[c2,d,m1]of[[cvA,a1,n],[cvB,a2,a1],[cvA,a1,a2]]){const q=c2.getContext('2d');q.globalCompositeOperation='copy';q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(c2==cvB?cvA:m1==n?cvT:cvB,0,0,m1,m1,0,0,d,d)}
  gM.globalCompositeOperation='copy';gM.imageSmoothingEnabled=true;gM.imageSmoothingQuality='high';gM.drawImage(cvA,0,0,a1,a1,0,0,n,n);texMasque.needsUpdate=true}
const cvT=document.createElement('canvas');cvT.width=cvT.height=MASQ.n;const gT=cvT.getContext('2d'),cvA=document.createElement('canvas'),cvB=document.createElement('canvas');cvA.width=cvA.height=cvB.width=cvB.height=384;
function pop(g){g.userData.sx=g.scale.x;monde.anim.push({g,t:0,b:g.scale.x});confettis(g.position.x,g.position.z,14);for(let i=0;i<9;i++)poussiere(g.position.x+cos(i*.7)*1.6,g.position.z+sin(i*.7)*1.3)}
function majOuvriers(){const M=monde;[['bu',[0,1,3]],['po',[0,1,2,3,4]]].forEach(([r,L])=>L.forEach(i=>{let n=lv(r+i)-M.ouv.filter(o=>o.r==r&&o.i==i).length;const mm=M.mach[i];if(!mm.ouv)return;while(n-->0){const p=pads.get(r+i),x=p?p.x:mm.x,z=p?p.z:mm.z+2.6;M.ouv.push({r,i,k:r+i,x:x+(random()-.5),z:z+(random()-.5),ry:0,b:0,ty:r=='bu'?MACH[i].e[0]:MACH[i].s,st:'aller',t:0,ph:random()*6})}}))}

/* ---------- DALLES D'ACHAT ---------- */
const pads=new Map();
function jeterDalle(q){q.mesh.material.map.dispose();q.mesh.material.dispose();padsG.remove(q.mesh)}
function majDalles(){const L=listeDalles(),vus=new Set();for(const d of L){vus.add(d.id);let q=pads.get(d.id);
    if(!q){const c=document.createElement('canvas');c.width=c.height=256;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;q={c,mesh:new THREE.Mesh(plan1,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false})),paye:0,att:0,h:0};q.mesh.renderOrder=2;padsG.add(q.mesh);pads.set(d.id,q)}
    if(q.l!=d.l)q.paye=0;q.zone=q.t=q.cs=null;Object.assign(q,d);q.taille=d.t||2.05;q.col=new THREE.Color(teinte(d.cat||0x5a3d24,-.12));dessinerDalle(q)}
  for(const[id,q]of pads)if(!vus.has(id)){jeterDalle(q);pads.delete(id)}}
function dessinerDalle(q){const g=q.c.getContext('2d'),W=256,ok=S.or+q.paye>=q.cout,cat='#'+new THREE.Color(q.cat||0x5a3d24).getHexString();g.clearRect(0,0,W,W);
  g.fillStyle='rgba(38,25,15,.92)';g.beginPath();g.roundRect(14,14,228,228,30);g.fill();
  const h=g.createLinearGradient(0,14,0,150);h.addColorStop(0,cat);h.addColorStop(1,cat+'b0');g.save();g.clip();g.fillStyle=h;g.fillRect(14,14,228,136);
  const f=q.cout?q.paye/q.cout:0;if(f>0){g.fillStyle='#46c24a';g.fillRect(14,242-228*f,228,228*f)}g.restore();
  g.strokeStyle=ok?'#fff':'rgba(255,255,255,.55)';g.lineWidth=ok?9:6;g.beginPath();g.roundRect(14,14,228,228,30);g.stroke();
  const n=q.mx>1&&q.id!='mon',ic=(dx,dy,k,col)=>{g.fillStyle=col;g.save();g.translate(128-12*k+dx,(q.cout?n?70:82:128)-12*k+dy);g.scale(k,k);g.fill(new Path2D(ICO[q.ico]),'evenodd');g.restore()},k=q.cout?n?4.1:4.9:6.2;ic(0,5,k,'rgba(0,0,0,.3)');ic(0,0,k,'#fff');
  if(n){const w=min(18,196/q.mx-3),t=q.mx*(w+3)-3;for(let i=0;i<q.mx;i++){g.fillStyle=i<q.l?'#ffd84a':'rgba(0,0,0,.42)';g.beginPath();g.roundRect(128-t/2+i*(w+3),130,w,13,4);g.fill()}} // un cran par niveau
  if(q.cout){const t=fmt(Math.ceil(q.cout-q.paye));let s=62;do g.font=(s-=2)+'px "Lilita One", sans-serif';while(g.measureText(t).width>158);const w=g.measureText(t).width,x0=(W-w-48)/2,y=196;g.beginPath();g.arc(x0+18,y,18,0,7);g.fillStyle='#ffb91f';g.fill();g.beginPath();g.arc(x0+18,y,11,0,7);g.fillStyle='#ffe07a';g.fill();g.fillStyle=ok||f>0?'#fff':'#ffb09f';g.textAlign='left';g.fillText(t,x0+48,y+s*.35)}
  q.ok=ok;q.mesh.material.map.needsUpdate=true}

/* ---------- LUMIÈRE DU JOUR ---------- */
const CJ={j:new THREE.Color(),s:new THREE.Color(0xff9a52),n:new THREE.Color(0x7f9cff),h:new THREE.Color(),hn:new THREE.Color(0x4a62b8),f:new THREE.Color(),fn:new THREE.Color(0x1b2550),t:new THREE.Color()};
function ambianceLumiere(dt){const M=monde,D=ere(S.ere),PA=pays(S.ere);
  let n,soir=0;if(PA.nuit!=null){n=PA.nuit;if(loiM(5)){M.omb=(M.omb||0)+((auSoleil()?0:1)-(M.omb||0))*min(1,dt*1.2);n=min(1,n+M.omb*.55)}}else{const p=M.jour;n=p<.62?0:p<.72?lisse(.62,.72,p):p<.9?1:1-lisse(.9,1,p);soir=max(0,1-abs(p-.655)/.07)+max(0,1-abs(p-.955)/.05);n*=.82}
  U.uNuit.value=n;U.uNuage.value=D.espace||S.ere==6?0:1;const k=PA.nuit!=null?loiM(5)?M.omb*.75:0:n;
  CJ.j.set(PA.soleil);soleil.color.copy(CJ.j).lerp(CJ.s,soir*.75).lerp(CJ.n,k*.85);soleil.intensity=(D.espace?3:3.1)*(1-k*.62);
  CJ.h.set(PA.ombre);hemi.color.copy(CJ.h).lerp(CJ.hn,k*.7);hemi.groundColor.set(PA.bas0).lerp(CJ.fn,k*.5);hemi.intensity=(D.espace?1.35:1.55)*(1-k*.25);
  U.uHaut.value.copy(hemi.color);U.uBas.value.copy(hemi.groundColor);CJ.f.set(D.ciel);scene.fog.color.copy(CJ.f).lerp(CJ.s,soir*.35).lerp(CJ.fn,k*.85);if(!scene.background)scene.background=new THREE.Color();scene.background.copy(scene.fog.color);
  matHaloSol.opacity=min(.5,n*.6);matHaloSol.visible=n>.03}

/* ---------- VIE D'AMBIANCE ---------- */
function vieAmbiante(M,D,PA){const st=PA.st,V=PA.vie,R=(k,g,n,o)=>I[k]=new Inst(scene,fusion(g),n,o),a={};
  if(V.includes('oiseaux')||V.includes('corbeaux')){const c=V.includes('corbeaux')?0x2f3138:0xffffff;R('ois',[P(caps(.09,.26,8),c,0,0,0,PI/2),P(co(.05,.14,6),0xf2a23a,0,.02,.27,PI/2),P(bx(.14,.03,.18),c,0,0,-.26)],12);R('aile',[P(bx(.2,.025,.44),c,0,0,.24),P(bx(.14,.024,.2),teinte(c,-.35),0,0,.5)],24)}
  if(V.includes('barques'))R('bar',st==3?[P(rb(2.2,.4,1,.14),0xffffff,0,.12,0),P(rb(.9,.42,.7,.1),0x3568e0,-.2,.45,0),vit(P(bx(.6,.2,.72),0xbfe6ff,-.2,.5,0))]:[P(rb(1.9,.3,.85,.14),0x9a6236,0,.08,0),P(rb(1.5,.12,.55,.04),0x5b3a22,0,.2,0),P(cy(.04,.05,1.3,6),0x7a4f2e,.1,.8,0),P(prisme(.03,1,.9),0xfff3dc,.1,.4,0,0,0,0),P(sp(.18,8),0xe6cfa2,-.6,.32,0)],4);
  if(V.includes('train')){R('loco',[P(cy(.5,.5,1.7,16),0x2f6b62,.3,.95,0,0,0,PI/2),P(rb(1,1.2,1.15,.08),0x9a4632,-1,1.05,0),P(rb(1.2,.14,1.35,.04),0x2a2c32,-1,1.7,0),P(cy(.16,.22,.6,10),0x2a2c32,.8,1.65,0),met(P(sp(.2,10),0xd9b26a,.2,1.45,0)),lum(P(cy(.13,.13,.05,12),0xffe9a0,1.18,1.1,0,0,0,PI/2)),...[-1.1,-.2,.6].flatMap(x=>[-.55,.55].map(z=>met(P(cy(.32,.32,.1,14),0x4a4f57,x,.34,z,PI/2))))],1);R('wag',[P(rb(2.2,.85,1.15,.06),0x7a4a35,0,.85,0),P(rb(1.9,.4,.95,.14),0x2a2c32,0,1.3,0),...[-.7,.7].flatMap(x=>[-.55,.55].map(z=>met(P(cy(.26,.26,.1,12),0x4a4f57,x,.3,z,PI/2))))],6);
    const r=mesh([P(rb(190,.12,2,.04),0x7a7068,0,.05,0),...[-.5,.5].map(z=>met(P(bx(190,.12,.1),0xa8aeb6,0,.16,z))),...Array.from({length:110},(_,i)=>P(bx(.28,.08,1.7),0x5b4030,-95+i*1.75,.13,0))]);r.position.set(0,.35,-43);r.castShadow=false;fond?.add;M.rail=r;scene.add(r);M.decorsM.push(r);r.userData.zone=0}
  if(V.includes('voitures')){for(let i=0;i<4;i++)R('voi'+i,[P(rb(2,.5,1,.14),[0xd8433a,0xf2b632,0xffffff,0x3568e0][i],0,.42,0),P(rb(1.15,.45,.88,.14),teinte([0xd8433a,0xf2b632,0xffffff,0x3568e0][i],.15),-.05,.82,0),vit(P(rb(1.2,.28,.9,.08),0xaee4ff,-.05,.84,0)),lum(P(bx(.05,.12,.7),0xfff0c0,1,.46,0)),lum(P(bx(.05,.1,.7),0xff4a3a,-1,.46,0)),...[-.62,.62].flatMap(x=>[-.46,.46].map(z=>P(cy(.22,.22,.12,12),0x2a2d34,x,.22,z,PI/2)))],6);
    const r=mesh([P(rb(190,.1,6.4,.02),0x454c56,0,.0,0),...Array.from({length:48},(_,i)=>P(bx(1.9,.02,.12),0xf5f1e6,-94+i*4,.055,0)),...[-3.3,3.3].map(z=>P(rb(190,.22,.3,.03),0xd5dbe1,0,.06,z))]);r.position.set(0,.04,-43);r.castShadow=false;M.decorsM.push(r);r.userData.zone=0;scene.add(r)}
  const gros=V.includes('dirigeable')?2:V.includes('helico')?3:V.includes('navettes')?5:0;if(gros){const o=transporteur(gros,{...D,m1:D.m2,m2:D.m1});o.visible=false;scene.add(o);M.decorsM.push(o);o.userData.zone=0;o.userData.vol=1;M.volant=o}
  if(V.includes('baleine')){const c=0x6f7be0,o=new THREE.Group();o.add(mesh([P(caps(1.5,3.4,16),c,0,0,0,PI/2),P(caps(1.3,2.8,16),0xd9d4ff,0,-.35,.2,PI/2),...[-1,1].map(s=>lum(P(sp(.16,8),0xfff0a0,s*1.35,.2,2.2))),...[-1,1].map(s=>P(rb(2,.16,.9,.08),teinte(c,-.15),s*2.1,-.3,1,0,s*.4,s*-.3)),...Array.from({length:16},(_,i)=>lum(P(sp(.07+.05*(i%3),6),0xbff4ff,sin(i*2.4)*1.1,1+.35*cos(i*1.7),-2+i*.27)))]));const q=mesh([P(rb(.9,.3,2.2,.14),c,0,0,-.8),P(rb(3.2,.14,1,.07),teinte(c,-.1),0,0,-2)]);q.position.z=-2.7;o.add(q);o.userData.queue=q;o.visible=false;scene.add(o);M.decorsM.push(o);o.userData.vol=1;M.volant=o}
  if(V.includes('rovers')){R('rov',MOD.rover(),2)}
  if(V.includes('tourbillons'))R('tou',[P(ico(.16),0xe0a070)],90,false);
  return a}
function animerVie(dt){const M=monde,t=M.temps,V=pays(S.ere).vie,m=M.mir;
  if(I.ois){M.volO=(M.volO||random()*20)+dt;const p=M.volO%46;if(p<17){const g=floor(M.volO/46),s=g%2?-1:1,z0=cible.z-10+((g*7)%5)*3;for(let i=0;i<7;i++){const x=cible.x+s*(p*4.4-36-abs(i-3)*1.1),z=z0+(i-3)*1.05+sin(p*.5)*2,y=8.5+sin(t*1.3+i)*.35,ry=s>0?PI/2:-PI/2,b=sin(t*9+i*1.3)*.75;I.ois.push(x,y,z,ry);I.aile.basc(x,y+.04,z+.05,0,b);I.aile.basc(x,y+.04,z-.05,PI,b)}}}
  if(I.bar)for(let i=0;i<3;i++){const x=((t*1.1+i*47)%140)-70,s=i%2?-1:1,X=x*s;I.bar.push(X,-.6+sin(t*1.6+i)*.05,RIV.z(X)+(i-1)*.9,atan2(-(RIV.z(X+.5)-RIV.z(X-.5)),1)+(s<0?PI:0)+sin(t+i)*.04)}
  if(I.loco){const x=((t*7)%230)-115;I.loco.push(x,.4,-43,0);for(let i=0;i<6;i++)I.wag.push(x-2.8-i*2.5,.4,-43,0);if(random()<dt*7&&abs(x)<95)fumee(x+.8,2.6,-43,1.3)}
  if(I.voi0)for(let i=0;i<16;i++){const s=i%2?-1:1,x=((t*(6+(i%3))+i*31)%190)-95;I['voi'+i%4].push(x*s,.08,-43+s*1.6,s>0?0:PI)}
  if(I.rov){const x=sin(t*.05)*38;I.rov.push(x,M.haut(x,-41.5)+.02,-41.5,cos(t*.05)>0?0:PI,1.3)}
  if(I.tou)for(let k=0;k<2;k++){const cx=sin(t*.07+k*3)*34,cz=(k?-20:46)+cos(t*.09+k)*6;for(let i=0;i<42;i++){const h=i/42*5,r=.25+h*.3,a=t*(6-h*.6)+i*1.9;I.tou.push(cx+cos(a)*r+sin(t+h)*.4,M.haut(cx,cz)+h,cz+sin(a)*r,a,.5+h*.22)}}
  if(M.volant){const o=M.volant;M.volT=(M.volT??22)-dt;if(M.volT<0){const p=-M.volT/15;if(p>=1){M.volT=34+random()*22;o.visible=false}else{if(!o.visible){o.visible=true;M.volD=random()<.5?-1:1;M.volZ=cible.z-16*max(1,zoomV*.7)+random()*5}const w=26*max(1,zoomV*.8);o.position.set(cible.x+M.volD*(p*2-1)*w,o.userData.queue?9+sin(t)*.6:7.5,M.volZ+sin(p*3)*3);o.rotation.y=o.userData.queue?M.volD*PI/2:M.volD>0?0:PI;if(o.userData.queue)o.userData.queue.rotation.x=sin(t*2)*.35;for(const[r,x,v]of o.userData.tourne||[])r.rotation[x]+=v*dt}}}
  for(const[o,x,v]of M.tournants)o.rotation[x]+=v*dt;if(M.tourneC)for(const[o,x,v]of M.tourneC)o.rotation[x]+=v*dt;
  // pollen le jour, lucioles la nuit
  if(pays(S.ere).neige){for(let i=0;i<70;i++){const x=cible.x+((i*7.3+t*(.3+i%3*.15)+sin(t*.6+i)*.8-cible.x)%26+26)%26-13,z=cible.z+((i*5.1+t*.25-cible.z)%34+34)%34-20,y=7-((i*1.7+t*(.9+i%4*.22))%7);I.grain.push(x,y,z,0,1.5+i%3*.6);I.grain.teindre(1.25,1.3,1.4)}return}
  const n=U.uNuit.value,esp=ere(S.ere).espace,c=esp?[.6,.9,1.3]:n>.4?[1.5,1.4,.35]:[1,.98,.85];for(let i=0;i<46;i++){const a=i*2.399,x=cible.x+((i*7.3+t*(.35+i%3*.1)+sin(t*.4+a)*1.4-cible.x*.98)%26+26)%26-13,z=cible.z+((i*5.1+sin(t*.3+a)*1.6-cible.z*.98)%34+34)%34-20,f=n>.4&&!esp?max(0,sin(t*1.8+a)):.8;if(f>.05)I.grain.push(x,.5+(i%7)*.42+sin(t*.8+a)*.35,z,0,f*(n>.4?1.5:.9)),I.grain.teindre(...c)}}
