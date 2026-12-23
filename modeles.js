'use strict';
/* ---------- MODÈLES 3D : tout est construit en code, couleurs et matières dans les sommets ---------- */
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
function rb(w,h,d,r=.08){ // boîte arrondie
  r=Math.min(r,w/2,h/2,d/2);const g=new THREE.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,n=g.attributes.normal,v=new V3(),c=new V3(),a=[w/2-r,h/2-r,d/2-r],H=[w/2,h/2,d/2];
  for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)].map((x,k)=>Math.abs(x)>H[k]-1e-4?x:Math.sign(x)*a[k]);
    c.set(...q.map((x,k)=>Math.max(-a[k],Math.min(a[k],x))));v.set(...q).sub(c);const l=v.length()||1;v.multiplyScalar(1/l);p.setXYZ(i,c.x+v.x*r,c.y+v.y*r,c.z+v.z*r);n.setXYZ(i,v.x,v.y,v.z)}
  return g}
const bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cy=(a,b,h,s=10)=>new THREE.CylinderGeometry(a,b,h,s),sp=(r,s=10)=>new THREE.SphereGeometry(r,s,Math.max(6,s*.7|0)),demi=(r,s=14)=>new THREE.SphereGeometry(r,s,Math.max(5,s*.45|0),0,Math.PI*2,0,Math.PI/2),co=(r,h,s=8)=>new THREE.ConeGeometry(r,h,s),ico=(r,d=0)=>new THREE.IcosahedronGeometry(r,d),tor=(r,t,s=16)=>new THREE.TorusGeometry(r,t,8,s),oct=r=>new THREE.OctahedronGeometry(r),caps=(r,h,s=10)=>new THREE.CapsuleGeometry(r,h,3,s);
function prisme(w,h,d){ // toit à deux pans, faîtage le long de z
  const a=w/2,b=d/2,q=[[-a,0,b],[a,0,b],[0,h,b],[-a,0,-b],[a,0,-b],[0,h,-b]],T=[0,1,2, 4,3,5, 1,4,5,1,5,2, 3,0,2,3,2,5, 0,3,4,0,4,1],p=[];T.forEach(i=>p.push(...q[i]));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
// P(géométrie, couleur, x,y,z, rx,ry,rz, sx,sy,sz)
const P=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>({g,c,x,y,z,rx,ry,rz,sx,sy,sz,a:1});
const met=o=>(o.a=.8,o),feu=o=>(o.a=.6,o),vit=o=>(o.a=.25,o),lum=o=>(o.a=0,o);
const dep=(L,x=0,y=0,z=0,ry=0,s=1)=>L.map(o=>{const c=cos(ry),n=sin(ry),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx,o.ry,o.rz))));return{...o,x:x+(o.x*c+o.z*n)*s,y:y+o.y*s,z:z+(o.z*c-o.x*n)*s,rx:e.x,ry:e.y,rz:e.z,sx:o.sx*s,sy:o.sy*s,sz:o.sz*s}});
function fusion(L){
  let n=0;const G=L.map(o=>{const g=o.g.index?o.g.toNonIndexed():o.g.clone();_m.compose(new V3(o.x,o.y,o.z),_q.setFromEuler(_e.set(o.rx,o.ry,o.rz)),new V3(o.sx,o.sy,o.sz));g.applyMatrix4(_m);n+=g.attributes.position.count;return g});
  const p=new Float32Array(n*3),no=new Float32Array(n*3),c=new Float32Array(n*4),K=new THREE.Color();let k=0;
  G.forEach((g,i)=>{const P=g.attributes.position.array,m=P.length/3;p.set(P,k*3);no.set(g.attributes.normal.array,k*3);K.set(L[i].c);const a=L[i].a??1;
    let y0=1e9,y1=-1e9;for(let j=0;j<m;j++){const y=P[j*3+1];if(y<y0)y0=y;if(y>y1)y1=y}
    for(let j=0;j<m;j++){const f=a<.5?1:.88+.16*(P[j*3+1]-y0)/Math.max(.05,y1-y0),o=(k+j)*4;c[o]=K.r*f;c[o+1]=K.g*f;c[o+2]=K.b*f;c[o+3]=a}k+=m;g.dispose()});
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(p,3));r.setAttribute('normal',new THREE.BufferAttribute(no,3));r.setAttribute('color',new THREE.BufferAttribute(c,4));return r}
const teinte=(c,f)=>{const k=new THREE.Color(c);f<0?k.multiplyScalar(1+f):k.lerp(new THREE.Color(0xffffff),f);return k.getHex()};
function mesh(L,mat=matG,ombre=true){const m=new THREE.Mesh(Array.isArray(L)?fusion(L):L,mat);m.castShadow=ombre;m.receiveShadow=true;return m}

/* Instances : matrices réécrites à chaque image, un seul appel de dessin par modèle */
class Inst{
  constructor(scene,geo,max,ombre=true,mat=matG){this.m=new THREE.InstancedMesh(geo,mat,max);this.m.frustumCulled=false;this.m.castShadow=ombre;this.m.receiveShadow=ombre;this.a=this.m.instanceMatrix.array;this.max=max;this.n=0;this.m.count=0;scene.add(this.m)}
  push(x,y,z,ry=0,sx=1,sy=sx,sz=sx){if(this.n>=this.max)return;const a=this.a,o=this.n++*16,c=Math.cos(ry),s=Math.sin(ry);
    a[o]=c*sx;a[o+1]=0;a[o+2]=-s*sx;a[o+3]=0;a[o+4]=0;a[o+5]=sy;a[o+6]=0;a[o+7]=0;a[o+8]=s*sz;a[o+9]=0;a[o+10]=c*sz;a[o+11]=0;a[o+12]=x;a[o+13]=y;a[o+14]=z;a[o+15]=1}
  // avec bascule autour de l'axe gauche-droite (bras, jambes, ailes)
  basc(x,y,z,ry,rx,k=1){if(this.n>=this.max)return;const a=this.a,o=this.n++*16,c=Math.cos(ry)*k,s=Math.sin(ry)*k,u=Math.cos(rx),v=Math.sin(rx);
    a[o]=c;a[o+1]=0;a[o+2]=-s;a[o+3]=0;a[o+4]=s*v;a[o+5]=u*k;a[o+6]=c*v;a[o+7]=0;a[o+8]=s*u;a[o+9]=-v*k;a[o+10]=c*u;a[o+11]=0;a[o+12]=x;a[o+13]=y;a[o+14]=z;a[o+15]=1}
  couleur(){this.m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(this.max*3).fill(1),3);this.c=this.m.instanceColor.array;return this}
  teindre(r,g,b){const o=(this.n-1)*3;this.c[o]=r;this.c[o+1]=g;this.c[o+2]=b}
  fin(){this.m.count=this.n;if(this.c)this.m.instanceColor.needsUpdate=true;this.m.visible=this.n>0;this.m.instanceMatrix.needsUpdate=true;this.n=0}
  jeter(){this.m.removeFromParent();this.m.geometry.dispose();this.m.dispose()}
}
// Semis fixe : matrices écrites une fois, teinte variable par exemplaire
function semis(geo,L,ombre=true){const m=new THREE.InstancedMesh(geo,matG,Math.max(1,L.length)),c=new THREE.Color();m.castShadow=ombre;m.receiveShadow=true;m.frustumCulled=false;
  L.forEach((q,i)=>{_m.compose(new V3(q.x,q.y||0,q.z),_q.setFromEuler(_e.set(q.rx||0,q.ry||0,q.rz||0)),new V3(q.s,q.sy||q.s,q.s));m.setMatrixAt(i,_m);const t=q.t??1;c.setRGB(t*(q.r??1),t,t*(q.b??1));m.setColorAt(i,c)});m.count=L.length;m.visible=L.length>0;return m}

/* Style de construction selon l'époque : 0 bois, 1 pierre, 2 vapeur, 3 moderne, 4 cosmodrome, 5 spatial */
const STYLE=[
 {mur:0xd9a566,mur2:0xb27a44,poteau:0x8a5a33,socle:0x9a917f,m:0x8b93a0},
 {mur:0xc9c4b8,mur2:0xa39d90,poteau:0x6b4a30,socle:0x8d887d,m:0x7d8794},
 {mur:0xb4553c,mur2:0x8e3f2d,poteau:0x4a4f57,socle:0x5d5852,m:0xc08a48},
 {mur:0xeef2f6,mur2:0xccd6e0,poteau:0x7e8b99,socle:0x667280,m:0xaebccb},
 {mur:0xf4f1ea,mur2:0xd8d2c5,poteau:0x7c8792,socle:0x69737e,m:0xaebccb},
 {mur:0xf3f6fb,mur2:0xc4cfe0,poteau:0x7886a6,socle:0x525f80,m:0xa9b9da}];
// parement d'un mur face à la caméra, selon le style
function parement(st,w,h,z,y0=0){const S=STYLE[st],L=[];
  if(st==0)for(let x=-w/2+.18;x<w/2;x+=.3)L.push(P(bx(.03,h*.94,.03),teinte(S.mur,-.28),x,y0+h/2,z));
  else if(st==1)for(let k=0;k<Math.round(w*h*2.2);k++){const u=(k*.618)%1,v=(k*.381+.13)%1;L.push(P(rb(.3,.16,.05,.02),k%2?S.mur2:teinte(S.mur,.18),(u-.5)*(w-.4),y0+.15+v*(h-.3),z))}
  else if(st==2){for(let y=y0+.2;y<y0+h-.05;y+=.22)L.push(P(bx(w-.06,.025,.02),teinte(S.mur,-.32),0,y,z));L.push(met(P(cy(.05,.05,h,8),S.m,w/2-.14,y0+h/2,z+.05)),met(P(cy(.05,.05,h,8),S.m,w/2-.28,y0+h/2,z+.05)))}
  else{L.push(P(bx(w-.1,.05,.03),S.mur2,0,y0+h*.33,z),lum(P(bx(w*.7,.045,.035),st==5?0x6fe3ff:0x8fd0ff,0,y0+h*.8,z)))}
  return L}
function toit(st,w,h,d,c,y){const D=teinte(c,-.2),L=[];
  if(st<=2){const a=atan2(h,w/2),l=hypot(h,w/2)+.12;L.push(P(prisme(w-.14,h-.06,d-.16),teinte(c,-.42),0,y,0));for(const s of[-1,1]){L.push(P(rb(l,.12,d,.04),c,s*w/4,y+h/2+.02,0,0,0,-s*a));for(let k=1;k<4;k++){const t=k/4;L.push(P(bx(.05,.04,d-.04),D,s*(w/2)*(1-t),y+h*t+.1,0,0,0,-s*a))}}L.push(P(rb(.2,.14,d+.06,.05),teinte(c,.15),0,y+h+.05,0))}
  else L.push(P(rb(w,.2,d,.08),c,0,y+.08,0),P(rb(w*.55,.22,d*.5,.06),teinte(c,.25),-.1,y+.26,0),met(P(bx(w*.3,.14,d*.3),0x8b97a5,w*.22,y+.24,-d*.12)));
  return L}

/* Objets transportés : environ .55 de large, h = hauteur d'empilement */
const H_OBJ={buche:.24,planche:.14,brique:.24,lingot:.22,caillou:.34,gemme:.36,boule:.36,caisse:.42,gerbe:.3,pain:.26,rouleau:.26,puce:.12,telephone:.13,pneu:.2,epee:.14};
function geoObjet([,f,c,c2]){
  c2=c2||teinte(c,-.3);const D=teinte(c,-.25),L=teinte(c,.3);
  switch(f){
    case'buche':return fusion([P(cy(.13,.13,.8,9),c,0,.13,0,0,0,Math.PI/2),P(cy(.105,.105,.82,9),c2,0,.13,0,0,0,Math.PI/2)]);
    case'planche':return fusion([P(bx(.85,.12,.34),c,0,.06,0),P(bx(.7,.125,.03),D,0,.063,.05)]);
    case'brique':return fusion([P(bx(.62,.22,.36),c,0,.11,0)]);
    case'lingot':return fusion([P(cy(.2,.3,.2,4),c,0,.1,0,0,Math.PI/4,0,1.2,1,.75),P(bx(.3,.03,.12),L,0,.205,0)]);
    case'caillou':return fusion([P(ico(.24),c,0,.18,0,.4,.3,0,1.15,.85,1),P(ico(.13),L,.16,.13,.1)]);
    case'gemme':return fusion([P(oct(.24),c,0,.2,0,0,.4,0,.85,1,.85),P(oct(.12),L,.17,.13,.06)]);
    case'boule':return fusion([P(sp(.2,10),c,0,.19,0),P(sp(.13,8),L,.13,.15,.1)]);
    case'caisse':return fusion([P(bx(.6,.38,.42),c,0,.19,0),P(bx(.63,.06,.45),D,0,.26,0),P(bx(.12,.14,.05),c2,0,.22,.21)]);
    case'gerbe':return fusion([P(cy(.2,.09,.3,7),c,0,.15,0),P(cy(.11,.11,.06,7),D,0,.12,0),P(cy(.09,.2,.1,7),L,0,.31,0)]);
    case'pain':return fusion([P(sp(.22,10),c,0,.13,0,0,0,0,1.5,.65,.85),P(bx(.05,.05,.28),L,-.12,.25,0,0,.4),P(bx(.05,.05,.28),L,.08,.26,0,0,.4)]);
    case'rouleau':return fusion([P(cy(.14,.14,.6,12),c,0,.14,0,0,0,Math.PI/2),P(cy(.06,.06,.62,8),D,0,.14,0,0,0,Math.PI/2)]);
    case'puce':return fusion([P(bx(.55,.08,.45),c,0,.05,0),P(bx(.26,.06,.22),0x23262e,0,.1,0),P(bx(.6,.04,.08),c2,0,.05,.12),P(bx(.6,.04,.08),c2,0,.05,-.12)]);
    case'telephone':return fusion([P(bx(.34,.09,.62),c,0,.05,0),P(bx(.28,.02,.5),c2,0,.1,0)]);
    case'pneu':return fusion([P(tor(.19,.09),c,0,.1,0,Math.PI/2),P(cy(.1,.1,.08,10),teinte(c,.5),0,.1,0)]);
    case'epee':return fusion([P(bx(.62,.05,.12),c,.1,.05,0),P(bx(.07,.08,.32),c2,-.2,.05,0),P(bx(.2,.07,.07),0x6b4226,-.32,.05,0)]);
    case'armure':return fusion([P(bx(.46,.42,.3),c,0,.22,0),P(bx(.18,.16,.32),D,-.26,.36,0),P(bx(.18,.16,.32),D,.26,.36,0),P(bx(.1,.36,.04),c2,0,.22,.15)]);
    case'ampoule':return fusion([P(sp(.18,10),c,0,.3,0),P(cy(.09,.09,.14,8),c2,0,.08,0)]);
    case'batterie':return fusion([P(cy(.15,.15,.36,12),c,0,.18,0),P(cy(.155,.155,.1,12),c2,0,.06,0),P(cy(.06,.06,.06,8),0xdddddd,0,.39,0)]);
    case'baril':case'bidon':return fusion([P(cy(.17,.17,.38,12),c,0,.19,0),P(cy(.18,.18,.04,12),f=='baril'?c2:L,0,.12,0),P(cy(.18,.18,.04,12),f=='baril'?c2:L,0,.27,0)]);
    case'moteur':return fusion([P(cy(.18,.18,.3,10),c,0,.3,0),P(co(.24,.26,10),c2,0,.12,0),P(tor(.19,.03,12),D,0,.32,0,Math.PI/2)]);
    case'auto':return fusion([P(bx(.78,.18,.4),c,0,.18,0),P(bx(.4,.18,.36),0xbfe6f5,-.03,.33,0),...[-.24,.24].flatMap(x=>[-.19,.19].map(z=>P(cy(.09,.09,.07,10),c2,x,.09,z,Math.PI/2)))]);
    case'chariot':return fusion([P(bx(.72,.2,.4),c,0,.24,0),P(sp(.16,8),c2,-.12,.38,0),P(sp(.13,8),0x7fbf4f,.14,.36,.05),...[-.22,.22].flatMap(x=>[-.22,.22].map(z=>P(cy(.12,.12,.05,10),0x6b4226,x,.12,z,Math.PI/2)))]);
    case'robot':return fusion([P(bx(.34,.28,.26),c,0,.2,0),P(bx(.28,.2,.24),c,0,.46,0),P(bx(.22,.08,.03),c2,0,.47,.12),P(bx(.08,.24,.1),c2,-.23,.2,0),P(bx(.08,.24,.1),c2,.23,.2,0)]);
    case'fusee':return fusion([P(cy(.13,.15,.42,12),c,0,.3,0),P(co(.13,.22,12),c2,0,.62,0),P(sp(.06,8),0x7fd8ff,0,.38,.11),...[0,2.1,4.2].map(a=>P(bx(.04,.2,.16),c2,Math.sin(a)*.17,.14,Math.cos(a)*.17,0,a))]);
    case'satellite':return fusion([P(bx(.24,.24,.24),c,0,.2,0),P(bx(.26,.03,.22),c2,-.28,.2,0),P(bx(.26,.03,.22),c2,.28,.2,0),P(co(.12,.1,10),0xffffff,0,.36,0,Math.PI)]);
    case'module':return fusion([P(cy(.2,.2,.5,12),c,0,.2,0,0,0,Math.PI/2),P(cy(.21,.21,.08,12),c2,-.1,.2,0,0,0,Math.PI/2),P(sp(.07,8),0x5fd0ff,.1,.33,.1)]);
    case'dome':return fusion([P(cy(.3,.32,.1,14),c2,0,.05,0),P(sp(.26,12),c,0,.1,0)]);
    case'monde':return fusion([P(sp(.24,12),c2,0,.24,0),P(ico(.16),c,.09,.31,.08),P(ico(.13),c,-.11,.18,.1),P(ico(.13),c,-.02,.22,-.13)]);
    case'portail':return fusion([P(tor(.21,.06),c,0,.27,0),P(cy(.17,.17,.03,14),c2,0,.27,0,Math.PI/2)]);
  }
  return fusion([P(bx(.4,.3,.4),c,0,.15,0)])}
/* ---------- RESSOURCES ---------- */
function geoNoeud(f,o){const c=o[2],c2=o[3]||teinte(c,.3),D=teinte(c,-.25);
  const roc=(k,k2)=>[P(ico(.68),k,-.1,.42,0,.3,.2,0,1.15,.95,1),P(ico(.46),k2,.5,.3,.28,.8,.3),P(ico(.36),teinte(k,.12),-.52,.24,.36,.2,1),P(ico(.2),k2,.12,.14,.72),P(ico(.4),teinte(k,.2),.1,.82,-.1,.5,.9)];
  switch(f){
    case'arbre':return fusion([P(cy(.15,.25,1,8),0x7d4f2c,0,.45,0),P(cy(.1,.3,.16,6),0x6a4326,0,.08,0),...[[1.02,1,.95,0x2f8a3c],[.86,.95,1.5,0x3a9a42],[.67,.85,2.02,0x4fae4a],[.44,.75,2.5,0x74c855]].flatMap(([r,h,y,k],i)=>[feu(P(co(r,h,9),k,0,y,0,0,i*.7)),feu(P(co(r*1.04,h*.24,9),teinte(k,-.18),0,y-h*.36,0,0,i*.7))])]);
    case'ble':return fusion([P(rb(1.6,.14,1.6,.06),0x7d5432,0,.05,0),...[-.5,-.17,.17,.5].flatMap((x,j)=>[-.5,-.17,.17,.5].flatMap((z,i)=>{const k=(i+j)%2?c:teinte(c,.18),u=x+((i*7+j*3)%5-2)*.03;return[feu(P(cy(.05,.03,.62,5),teinte(c,-.12),u,.38,z)),feu(P(cy(.035,.085,.34,5),k,u,.82,z,.12,0,.1))]}))]);
    case'mouton':return fusion([P(sp(.44,10),c,0,.68,0,0,0,0,1,.86,1.2),...[[.26,.86,.2],[-.26,.86,.2],[.24,.84,-.26],[-.24,.84,-.26],[0,.98,0],[0,.7,-.5]].map(q=>P(sp(.24,8),teinte(c,.2),...q)),P(sp(.21,9),0x3b3238,0,.86,.62,0,0,0,.9,1,1.1),P(sp(.17,8),c,0,1.06,.52),P(sp(.07,6),0x3b3238,-.22,.92,.55),P(sp(.07,6),0x3b3238,.22,.92,.55),P(sp(.04,6),0xffffff,-.1,.92,.8),P(sp(.04,6),0xffffff,.1,.92,.8),...[-.2,.2].flatMap(x=>[-.28,.28].map(z=>P(cy(.07,.06,.38,6),0x3b3238,x,.18,z)))]);
    case'cristal':case'glace':return fusion([P(ico(.5),0x6f7280,0,.12,0,.2,.4,0,1.5,.5,1.4),...[[.34,1.75,0,.85,0,0,0,c],[.25,1.25,.4,.55,.1,0,-.42,c2],[.23,1.1,-.4,.48,.12,.1,.46,D],[.19,.85,.06,.38,.46,.55,0,c2],[.15,.7,-.2,.35,-.4,-.4,.2,c]].map(([r,h,x,y,z,a,b,k])=>met(P(cy(r*.35,r,h,6),k,x,y,z,a,0,b))),...[[0,1.75,0],[.62,1.05,.1]].map(q=>met(P(co(.12,.24,6),teinte(c,.5),...q)))]);
    case'baril':return fusion([met(P(cy(.4,.4,1,16),c,-.12,.5,0)),P(cy(.425,.425,.07,16),c2,-.12,.3,0),P(cy(.425,.425,.07,16),c2,-.12,.72,0),met(P(cy(.3,.3,.72,14),D,.58,.36,.3)),P(cy(.32,.32,.06,14),c2,.58,.5,.3),P(cy(.1,.1,.06,8),0x222222,-.12,1.02,.18),P(cy(.55,.6,.03,14),teinte(c,-.45),.35,.03,.55)]);
    case'tas':return fusion([P(co(.95,1,14),c,0,.5,0),P(co(.62,.65,12),teinte(c,.14),.55,.32,.4),P(co(.5,.5,10),teinte(c,-.1),-.6,.25,.35),P(cy(.03,.03,.9,5),0x8a5a33,-.3,.9,.2,.3,0,.5),met(P(rb(.22,.28,.04,.02),0x9aa5b1,-.05,.5,.32,.3,0,.5))]);
    case'panneau':return fusion([met(P(cy(.08,.14,.9,8),0xb8c2d2,0,.45,0)),P(cy(.36,.42,.12,12),0x7c89a6,0,.06,0),met(P(rb(1.6,.08,1.15,.03),0x2348b5,0,1,0,.6)),...[-.4,0,.4].map(x=>P(bx(.03,.1,1.12),0xbfd0ff,x,1,0,.6)),P(bx(1.58,.1,.03),0xbfd0ff,0,1,0,.6),P(rb(1.68,.05,1.22,.02),0xe9eef5,0,.96,-.02,.6),lum(P(sp(.17,10),c,0,1.42,0)),P(tor(.24,.025,16),0xe9eef5,0,1.42,0,1.2)]);
    case'algue':return fusion([met(P(cy(.72,.78,.26,14),0x5b6472,0,.13,0)),lum(P(tor(.74,.03,20),c2,0,.25,0,PI/2)),...[0,1,2,3,4,5].map(i=>feu(P(caps(.12,.7+.25*(i%3),6),i%2?c:c2,sin(i*1.05)*.38,.75,cos(i*1.05)*.38,cos(i)*.25,0,sin(i)*.25)))]);
    case'plasma':return fusion([met(P(cy(.5,.62,.28,12),0x4a4466,0,.14,0)),lum(P(sp(.4,14),c,0,1,0)),met(P(tor(.62,.05,22),c2,0,1,0,1.2)),met(P(tor(.55,.04,22),0xffffff,0,1,0,.3,.8)),...[0,2.1,4.2].map(a=>P(rb(.08,.8,.08,.03),0x6b638f,sin(a)*.5,.55,cos(a)*.5,cos(a)*.3,0,-sin(a)*.3))]);
    case'astre':return fusion([lum(P(ico(.42,1),c,0,.95,0)),...[0,1,2,3,4].map(i=>met(P(oct(.12),c2,sin(i*1.26)*.72,.95+sin(i*2)*.2,cos(i*1.26)*.72))),met(P(tor(.75,.05,24),c2,0,.95,0,1.3,.3)),P(ico(.4),0x4a3f86,0,.12,0,0,0,0,1.4,.5,1.4)]);
    case'debris':return fusion([P(ico(.6),c,0,.5,0,.4,.2,0,1.1,.9,1),met(P(rb(.8,.08,.55,.02),c2,.3,.95,.1,.5,.3,.4)),met(P(cy(.12,.12,.8,10),D,-.35,.8,.1,.4,0,.9)),met(P(tor(.2,.05,12),0xffb52e,-.1,.75,.5)),P(ico(.3),teinte(c,-.15),.55,.25,.35)]);
    case'minerai':return fusion([...roc(0x8b857f,0xa19a93),...[[.25,.86,.34],[-.4,.62,.42],[.62,.46,.6],[-.02,.4,.66],[-.5,.3,.7],[.2,1.1,0]].map((q,i)=>met(P(oct(.12+.05*(i%2)),i%2?c:teinte(c,.25),...q)))]);
  }
  return fusion(roc(c,c2))}
// ce qui reste quand la ressource est épuisée
const geoReste=(f,o)=>f=='arbre'?fusion([P(cy(.2,.27,.26,9),0x7d4f2c,0,.13,0),P(cy(.17,.17,.03,9),0xe9bf85,0,.27,0),P(cy(.09,.09,.035,8),0xc99a5c,0,.275,0),feu(P(co(.16,.3,6),0x74c855,.34,.15,.1)),P(cy(.05,.09,.12,5),0x6a4326,-.24,.05,.1,0,0,.6)])
  :f=='mouton'?fusion([P(cy(.3,.34,.06,10),0x7a9a4a,0,.03,0)]):fusion([P(ico(.2),teinte(o[2],-.2),-.2,.08,.05),P(ico(.15),o[2],.2,.07,.15),P(ico(.12),teinte(o[2],.15),.02,.06,-.22),P(cy(.55,.6,.03,12),teinte(o[2],-.35),0,.015,0)]);

/* ---------- PERSONNAGES ---------- */
// corps d'un seul bloc, bras et jambes à part pour vraiment marcher
function geoCorps(haut,chapeau,o={}){const pe=o.peau||0xf0b78d,D=teinte(haut,-.18),cv=o.chev||0x5a3520;return fusion([
  P(rb(.5,.48,.34,.13),haut,0,.74,0),P(rb(.52,.1,.36,.04),o.ceint||0x5b4030,0,.53,0),met(P(rb(.1,.08,.05,.02),0xf2c24a,0,.53,.18)),P(rb(.47,.18,.32,.08),o.pant||0x5a4a40,0,.44,0),
  P(sp(.25,14),pe,0,1.19,0),P(sp(.05,6),teinte(pe,-.06),0,1.17,.25),P(sp(.036,6),0x241a16,-.095,1.22,.225),P(sp(.036,6),0x241a16,.095,1.22,.225),P(sp(.05,6),teinte(pe,-.02),-.25,1.18,0),P(sp(.05,6),teinte(pe,-.02),.25,1.18,0),
  ...(o.casque?[met(P(sp(.285,14),chapeau,0,1.27,-.03,0,0,0,1,.85,1)),lum(P(rb(.3,.1,.06,.03),0x7fe6ff,0,1.24,.24))]:o.long?[P(sp(.28,14),cv,0,1.25,-.04,0,0,0,1,.86,1),P(rb(.42,.36,.16,.07),cv,0,1.05,-.17)]
   :[P(sp(.268,14),chapeau,0,1.27,-.02,0,0,0,1,.78,1),P(rb(.36,.045,.26,.02),D==chapeau?chapeau:teinte(chapeau,-.12),0,1.275,.25),P(sp(.045,6),teinte(chapeau,.3),0,1.48,-.02)]),
  ...(o.barbe?[P(rb(.32,.2,.17,.08),o.barbe,0,1.05,.14)]:[]),...(o.gilet?[P(rb(.54,.34,.36,.1),o.gilet,0,.8,0),P(bx(.1,.33,.375),teinte(o.gilet,.45),-.12,.8,0),P(bx(.1,.33,.375),teinte(o.gilet,.45),.12,.8,0)]:[]),
  ...(o.salopette?[P(rb(.34,.3,.36,.05),o.salopette,0,.68,.005),P(bx(.06,.22,.36),o.salopette,-.14,.9,0),P(bx(.06,.22,.36),o.salopette,.14,.9,0)]:[]),...(o.tablier?[P(rb(.36,.5,.05,.03),o.tablier,0,.6,.175)]:[])])}
const geoBras=(m,main=0xf0b78d,arme)=>fusion([P(caps(.075,.22,8),m,0,-.14,0),P(sp(.085,8),main,0,-.34,0),...(arme?[met(P(cy(.045,.05,.75,8),0x4a4f5a,0,-.36,.2,PI/2)),P(rb(.1,.16,.26,.04),arme,0,-.36,.02),lum(P(sp(.05,6),0xffd24a,0,-.36,.58))]:[])]);
const geoJambe=(p,b=0x3a2c24)=>fusion([P(caps(.085,.14,8),p,0,-.1,0),P(rb(.19,.15,.29,.06),b,0,-.27,.045)]);

/* Ennemis */
function geoEnnemi(f,c){const L=teinte(c,.25),D=teinte(c,-.3);switch(f){
  case'bete':return fusion([P(rb(.72,.66,1.2,.3),c,0,.74,-.02),P(rb(.5,.3,.9,.14),D,0,1.06,-.08),...[-.35,-.1,.15].map(z=>P(co(.12,.3,5),D,0,1.26,z,-.4)),P(rb(.5,.48,.5,.2),L,0,.74,.72),P(rb(.26,.2,.24,.08),teinte(c,.4),0,.62,.99),P(sp(.03,5),0x2a1d18,-.06,.64,1.12),P(sp(.03,5),0x2a1d18,.06,.64,1.12),P(co(.07,.34,6),0xfff3dc,-.22,.68,.98,-.7,0,-.3),P(co(.07,.34,6),0xfff3dc,.22,.68,.98,-.7,0,.3),lum(P(sp(.05,6),0xff5030,-.16,.88,.93)),lum(P(sp(.05,6),0xff5030,.16,.88,.93)),P(co(.1,.22,5),D,-.2,1.06,.62,-.3),P(co(.1,.22,5),D,.2,1.06,.62,-.3),P(cy(.03,.05,.35,5),D,0,.9,-.72,-.8)]);
  case'robot':return fusion([met(P(rb(.8,.72,.6,.14),c,0,.98,0)),P(rb(.5,.4,.04,.06),D,0,.98,.31),lum(P(cy(.11,.11,.05,12),0xffb030,0,1,.33,PI/2)),met(P(rb(.52,.4,.46,.12),L,0,1.54,0)),lum(P(rb(.38,.1,.05,.03),0xff4030,0,1.56,.23)),P(cy(.02,.02,.3,5),D,.15,1.85,0),lum(P(sp(.05,6),0xff4030,.15,2,0)),met(P(rb(.2,.66,.24,.09),D,-.53,.95,.14,-.5)),met(P(rb(.2,.66,.24,.09),D,.53,.95,.14,-.5)),P(sp(.15,8),L,-.48,1.24,0),P(sp(.15,8),L,.48,1.24,0),P(rb(.24,.56,.3,.08),D,-.22,.3,0),P(rb(.24,.56,.3,.08),D,.22,.3,0)]);
  case'drone':return fusion([met(P(sp(.42,14),c,0,1.3,0,0,0,0,1.15,.66,1.15)),P(sp(.2,10),D,0,1.26,.3),lum(P(sp(.12,8),0xff4030,0,1.27,.43)),...[-.62,.62].flatMap(x=>[-.46,.46].flatMap(z=>[P(cy(.32,.32,.03,14),teinte(L,.3),x,1.5,z),P(tor(.33,.035,16),D,x,1.48,z,PI/2),P(cy(.05,.05,.16,6),D,x,1.42,z)])),P(rb(1.25,.08,.1,.03),D,0,1.38,.46),P(rb(1.25,.08,.1,.03),D,0,1.38,-.46),P(cy(.05,.09,.3,6),0x4a4f5a,0,1,.1,.5)]);
  default:return fusion([P(sp(.55,14),c,0,.62,0,0,0,0,1,1.05,1),P(sp(.44,12),L,0,.5,.16,0,0,0,1,.85,1),...[-.35,0,.35].map((x,i)=>P(sp(.16,8),D,x,.1,.15+.1*(i%2))),P(sp(.17,10),0xffffff,-.2,.86,.42),P(sp(.17,10),0xffffff,.2,.86,.42),lum(P(sp(.08,6),0xff3a5a,-.2,.86,.56)),lum(P(sp(.08,6),0xff3a5a,.2,.86,.56)),P(cy(.03,.04,.5,5),D,-.2,1.32,0,0,0,.3),P(cy(.03,.04,.5,5),D,.2,1.32,0,0,0,-.3),lum(P(sp(.09,8),L,-.28,1.56,0)),lum(P(sp(.09,8),L,.28,1.56,0)),P(rb(.24,.06,.05,.02),0x15101f,0,.56,.57)])}}

/* Personnage du joueur, membres séparés */
function heros(st){const g=new THREE.Group(),sp5=st==5,pe=0xeaaa7c,bl=sp5?0xeef2f8:0x2b57a6,or=sp5?0xf08a2c:0xf39a2d,pa=sp5?0xd5dce8:0x4a3a30,bo=sp5?0x5c6a8c:0x2f2520;
  const corps=mesh([P(rb(.62,.62,.42,.16),bl,0,.88,0),P(rb(.12,.6,.44,.04),sp5?or:0xe9e2d2,0,.88,.006),...(sp5?[]:[P(rb(.2,.2,.43,.05),teinte(bl,.14),-.17,.8,.005),P(rb(.2,.2,.43,.05),teinte(bl,.14),.17,.8,.005)]),P(rb(.58,.22,.4,.09),pa,0,.53,0),P(rb(.64,.1,.44,.04),0x7a4c2a,0,.64,0),met(P(rb(.14,.12,.06,.03),0xf2c24a,0,.64,.22)),P(rb(.14,.16,.12,.03),0x9a6a40,.3,.58,.1),
    P(rb(.46,.52,.24,.1),sp5?0xc9d3e4:0xb7472f,0,.95,-.32),P(rb(.32,.22,.12,.06),sp5?0x8b98b5:0xd96a4a,0,.84,-.46),P(caps(.1,.38,8),sp5?or:0xe9d8a8,0,1.27,-.32,0,0,PI/2),P(bx(.07,.5,.44),0x6b3a26,-.2,.96,-.01),P(bx(.07,.5,.44),0x6b3a26,.2,.96,-.01),P(rb(.36,.13,.34,.06),sp5?or:0xc93f32,0,1.17,.02),
    P(sp(.29,16),pe,0,1.44,0),P(sp(.055,6),teinte(pe,-.08),0,1.45,.29),P(sp(.06,6),pe,-.29,1.43,0),P(sp(.06,6),pe,.29,1.43,0),P(rb(.44,.24,.28,.11),0x5a3520,0,1.28,.12),P(rb(.24,.06,.07,.03),0x5a3520,0,1.385,.27),P(rb(.1,.035,.04,.015),0x4a2b19,-.115,1.57,.265,0,0,.12),P(rb(.1,.035,.04,.015),0x4a2b19,.115,1.57,.265,0,0,-.12),
    P(sp(.04,6),0x231a16,-.11,1.5,.255),P(sp(.04,6),0x231a16,.11,1.5,.255),P(sp(.014,5),0xffffff,-.1,1.515,.29),P(sp(.014,5),0xffffff,.12,1.515,.29),
    ...(sp5?[P(sp(.3,14),0x5a3520,0,1.52,-.05,0,0,0,1,.72,.95),met(P(tor(.3,.05,20),0xdfe6f0,0,1.2,0,PI/2))]:[P(sp(.315,16),or,0,1.54,-.02,0,0,0,1,.76,1),P(rb(.44,.05,.34,.025),teinte(or,-.14),0,1.55,.3),P(rb(.18,.12,.03,.03),0xfff2d2,0,1.65,.26,-.35),P(sp(.05,6),teinte(or,.3),0,1.78,-.02)])]);
  if(sp5){const v=new THREE.Mesh(sp(.43,18),matVerre);v.position.y=1.46;v.renderOrder=3;corps.add(v)}
  const bras=s=>{const b=mesh([P(caps(.1,.24,8),or,0,-.17,0),P(rb(.19,.07,.2,.03),teinte(or,-.2),0,-.33,0),P(sp(.115,8),sp5?0xdfe6f0:0x7a4a2c,0,-.44,0)]);b.position.set(s*.4,1.1,0);return b};
  const jambe=s=>{const b=mesh([P(caps(.115,.14,8),pa,0,-.11,0),P(rb(.25,.2,.36,.08),bo,0,-.32,.045),P(rb(.26,.06,.38,.02),teinte(bo,-.3),0,-.42,.045)]);b.position.set(s*.155,.48,0);return b};
  const bg=bras(-1),bd=bras(1),jg=jambe(-1),jd=jambe(1);
  const outil=mesh(st==0?[P(cy(.035,.045,1,7),0xa5713f,0,0,.32,PI/2),met(P(rb(.07,.44,.28,.03),0xdfe7ef,0,-.08,.72)),P(rb(.1,.16,.16,.03),0xd23c3c,0,.06,.74)]
   :st<=2?[P(cy(.035,.045,1,7),0xa5713f,0,0,.32,PI/2),met(P(tor(.42,.045,14),0xb9c4cf,0,-.32,.78,0,PI/2,0,1,1,1)),P(rb(.12,.14,.14,.03),0x5b6472,0,.05,.78)].map((o,i)=>i==1?{...o,g:new THREE.TorusGeometry(.42,.05,8,12,1.5),rx:0,ry:PI/2,rz:0,x:0,y:-.36,z:.78}:o)
   :[P(rb(.16,.2,.62,.06),st==5?0xf3f6fb:0xf4b63f,0,0,.26),met(P(cy(.07,.07,.3,10),0x5b6472,0,0,.68,PI/2)),lum(P(cy(.035,.035,.4,8),st==5?0x6fe3ff:0xff6a4a,0,0,.98,PI/2)),P(rb(.1,.2,.12,.03),0x3b4049,0,-.12,.12)]);
  outil.position.y=-.44;bd.add(outil);g.add(corps,bg,bd,jg,jd);g.userData={corps,bg,bd,jg,jd,outil};
  // silhouette visible quand un décor cache le personnage : dessinée avant lui, seulement là où il est masqué
  const L=[];g.traverse(o=>{if(o.isMesh&&o.material==matG)L.push(o)});for(const o of L){const s=new THREE.Mesh(o.geometry,matSilh);s.renderOrder=1;s.castShadow=false;s.userData.silh=1;o.add(s);o.renderOrder=2}
  return g}
const matSilh=new THREE.MeshBasicMaterial({color:0xffffff,opacity:.5,depthFunc:THREE.GreaterDepth,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
// on fait comme si elle était 1,6 unité plus près : son propre sac ne la déclenche pas
matSilh.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 pres=projectionMatrix*vec4(mvPosition.xy,mvPosition.z+1.6,1.);gl_Position.z=pres.z/pres.w*gl_Position.w;')};
/* ---------- BÂTIMENTS ---------- */
const roueDent=(r,e,c,A,n=8)=>[met(P(cy(r,r,e,18),c)),...Array.from({length:n},(_,k)=>met(P(rb(r*.36,e*.9,r*.4,.02),c,cos(k*2*PI/n)*r*1.12,0,sin(k*2*PI/n)*r*1.12,0,-k*2*PI/n))),P(cy(r*.42,r*.42,e*1.25,10),A),P(cy(r*.16,r*.16,e*1.5,8),0x2d3138)];
const palette=()=>fusion([...[-.45,-.15,.15,.45].map(z=>P(rb(1.3,.06,.24,.02),0xc8935a,0,.14,z)),...[-.5,0,.5].map(x=>P(bx(.14,.1,1.2),0x9a6a3c,x,.06,0))]);
const palierN=n=>(n>=3)+(n>=5)+(n>=8)+(n>=10); // l'aspect change aux niveaux 3, 5, 8 et 10
/* Machines : cinq fonctions, six styles d'époque. Les paliers ajoutent des dorures et un gyrophare */
function machine(i,E,niv,st){const g=new THREE.Group(),S=STYLE[st],a=E.m1,b=E.m2,A=E.acc,L=[],pal=min(4,palierN(niv)),gros=i==2||i==4,W=gros?3:2.3,or=0xffc93c;let rp=[0,0,0],r;
  L.push(P(rb(W+.1,.22,2.05,.07),S.socle,0,.11,0),P(rb(W-.02,.1,1.95,.04),teinte(S.socle,.2),0,.25,0));
  const bouche=(x,y,z,w=.6,h=.42)=>[P(rb(w+.12,h+.12,.08,.04),S.poteau,x,y,z),lum(P(rb(w,h,.05,.03),st>=3?0x2b7fa8:0xff8a2a,x,y,z+.03)),...(st>=3?[lum(P(bx(w*.7,.04,.02),0xbff4ff,x,y+.06,z+.065)),lum(P(bx(w*.45,.04,.02),0xbff4ff,x-w*.12,y-.06,z+.065))]:[P(bx(w,.03,.03),0x3a2a22,x,y,z+.06),P(bx(.03,h,.03),0x3a2a22,x,y,z+.06)])];
  const chem=(x,z,h,k)=>[P(cy(.2,.27,h,12),st==0?0x9a917f:k,x,h/2+.3,z),P(cy(.28,.25,.14,12),st>=2?A:teinte(k,-.2),x,h+.3,z),P(cy(.18,.18,.03,12),0x1d1a1a,x,h+.38,z)];
  if(i==0){ // coupe : table et grande lame
    L.push(P(rb(W-.3,.62,1.35,.1),S.mur,0,.6,-.1),...parement(st,W-.4,.55,.59,.32),P(rb(W-.1,.12,1.5,.05),a,0,.96,-.1),P(rb(.62,.78,.9,.1),b,-.72,1.35,-.35),P(rb(.7,.1,1,.04),teinte(b,-.25),-.72,1.78,-.35),met(P(cy(.05,.05,.9,8),S.m,.05,1.32,-.62,0,0,PI/2)),met(P(rb(.12,.7,.12,.04),S.poteau,.5,1.3,-.62)));
    r=mesh([met(P(cy(.66,.66,.06,22),0xe6edf4)),...Array.from({length:14},(_,k)=>met(P(rb(.17,.055,.12,.01),0xc3ced9,cos(k*.449)*.68,0,sin(k*.449)*.68,0,-k*.449+.35))),P(cy(.2,.2,.1,12),A),P(cy(.07,.07,.14,8),0x2d3138)]);rp=[.12,1.22,.02];r.rotation.x=PI/2}
  else if(i==1){ // four ou broyeur
    L.push(P(cy(.95,1.08,1.25,st==5?20:10),S.mur,0,.88,0),P(cy(1.02,.98,.14,st==5?20:10),a,0,1.52,0),P(cy(.55,.92,.42,14),b,0,1.78,0),...chem(0,-.1,2.35,st>=2?S.m:S.mur2),...bouche(0,.78,.97,.62,.44));if(st==1||st==0)for(let k=0;k<9;k++)L.push(P(rb(.32,.17,.06,.02),k%2?S.mur2:teinte(S.mur,.18),sin(k*.7-2.8)*1.02,.5+(k*.37%1)*.8,cos(k*.7-2.8)*1.02,0,k*.7-2.8));if(st>=2)L.push(met(P(tor(1,.05,24),S.m,0,1.2,0,PI/2)),met(P(cy(.09,.09,1.1,8),S.m,1,.9,.35)));
    r=mesh(roueDent(.32,.12,S.m,A));rp=[.72,1.05,.86];r.rotation.x=PI/2}
  else if(i==2){ // presse d'assemblage sous portique
    L.push(P(rb(W-.3,.6,1.5,.1),S.mur,0,.6,0),...parement(st,W-.4,.55,.76,.32),P(rb(W-.15,.12,1.65,.05),a,0,.96,0),...[-1.15,1.15].flatMap(x=>[P(rb(.28,1.75,.42,.07),S.poteau,x,1.85,-.1),P(rb(.36,.16,.5,.04),A,x,1.1,-.1)]),P(rb(2.75,.4,.6,.1),b,0,2.72,-.1),P(rb(2.85,.1,.7,.04),teinte(b,.25),0,2.95,-.1),met(P(cy(.13,.13,.8,10),0xe6edf4,0,2.2,-.1)),met(P(rb(.9,.24,.7,.05),S.m,0,1.75,-.1)),...[-.6,-.2,.2,.6].map((x,k)=>(k%2?P:P)(rb(.24,.1,.05,.02),k%2?0x2a2320:A,x,2.72,.21,0,0,.5)));
    r=mesh(roueDent(.34,.14,S.m,A));rp=[.95,1.95,.3];r.rotation.x=PI/2}
  else if(i==3){ // cuve tournante
    L.push(P(cy(.98,1.02,.95,18),S.mur,0,.75,0),...(st==0?Array.from({length:12},(_,k)=>P(bx(.05,.9,.04),teinte(S.mur,-.28),sin(k*.524)*1,.75,cos(k*.524)*1,0,k*.524)):[met(P(tor(1.02,.05,26),S.m,0,.5,0,PI/2)),met(P(tor(1.02,.05,26),S.m,0,1,0,PI/2))]),P(cy(1.08,1.04,.14,18),a,0,1.27,0),P(demi(.98,18),b,0,1.32,0,0,0,0,1,.62,1),P(cy(.16,.2,.34,10),A,0,2,0),...bouche(0,.72,1,.5,.36),met(P(cy(.08,.08,1.5,8),S.m,-.95,1,.4)),met(P(sp(.12,8),S.m,-.95,1.76,.4)));
    r=mesh([P(rb(1.9,.07,.2,.03),teinte(A,.2)),P(rb(.2,.07,1.9,.03),teinte(A,.2)),P(cy(.14,.14,.14,10),0x2d3138)]);rp=[0,2.24,0]}
  else{ // manufacture
    L.push(P(rb(W-.25,1.35,1.6,.09),S.mur,0,.97,0),...parement(st,W-.4,1.2,.81,.36),...toit(st,st<=2?1.75:W,st<=2?.75:.2,st<=2?W+.05:1.8,a,1.64).map(o=>st<=2?dep([o],0,0,0,PI/2)[0]:o),...chem(-.95,-.45,2.75,st>=2?S.m:S.mur2),...chem(-.35,-.5,2.35,st>=2?S.m:S.mur2),...bouche(-.62,.85,.83,.7,.5),P(rb(.7,.8,.08,.03),S.poteau,.85,.72,.81),P(rb(.58,.7,.05,.02),b,.85,.7,.84),P(rb(1.3,.34,.1,.04),b,.35,1.55,.86),lum(P(rb(1.1,.16,.04,.02),0xffe08a,.35,1.55,.92)));
    r=mesh(roueDent(.36,.14,S.m,A));rp=[1.28,1.25,.84];r.rotation.x=PI/2}
  if(pal){for(const s of[-1,1])L.push(met(P(rb(.09,.34,.09,.03),or,s*(W/2-.06),.42,.98)),met(P(sp(.09,8),or,s*(W/2-.06),.64,.98)));L.push(met(P(bx(W-.2,.05,.05),or,0,.33,1.01)))}
  for(let k=0;k<pal;k++)L.push(met(P(oct(.12),or,(k-(pal-1)/2)*.32,.62,.95,0,.4)));
  if(pal>=2)L.push(P(cy(.09,.11,.12,10),0x3b4049,W/2-.3,1.12,-.7),lum(P(sp(.1,8),pal>=3?0x8fe9ff:0xff7a3a,W/2-.3,1.24,-.7)));
  g.add(mesh(L));r.position.set(...rp);g.add(r);g.userData={roue:r,W,cheminee:i==1?[0,2.8,-.1]:i==4?[-.95,3.2,-.45]:i==3?[-.95,1.9,.4]:null};return g}
// tapis entre palette et machine
const tapis=(l,S)=>fusion([P(rb(l,.2,.78,.04),0x3d434d,0,.2,0),met(P(bx(l,.1,.07),S.m,0,.32,.4)),met(P(bx(l,.1,.07),S.m,0,.32,-.4)),...[-l*.36,l*.36].flatMap(x=>[-.32,.32].map(z=>P(bx(.08,.2,.08),S.poteau,x,.08,z)))]);
/* Maisons : quatre tailles selon le niveau */
function maison(t,niv,E,v,st){const k=min(3,niv-1),S=STYLE[st],T=[[0xd2553a,0x3f7fc4,0xe0a02f],[0x8a4a38,0x55606e,0x9b3b34],[0x3d4650,0x2f6b62,0x54423a],[0x3568e0,0x2fbf98,0x7a5cff],[0xf06a2b,0x35a7ff,0xf4c542],[E.acc,E.m2,0x5fe0ff]][t][v%3],L=[];
  const fen=(x,y,z,w=.34,h=.38)=>[P(rb(w+.1,h+.1,.06,.03),st<=1?0x7a5236:teinte(S.mur2,-.1),x,y,z),vit(P(bx(w,h,.04),0xffd98a,x,y,z+.025)),P(bx(w,.03,.03),st<=1?0x7a5236:0xffffff,x,y,z+.05),P(bx(.03,h,.03),st<=1?0x7a5236:0xffffff,x,y,z+.05)];
  if(t<=2){const w=1.75+k*.16,h=1+k*.34,d=1.55,m=[0xf8ead0,0xe4d6bf,0xc56a4c][t];
    L.push(P(rb(w+.12,.16,d+.12,.04),0x9a917f,0,.08,0),P(rb(w,h,d,.06),m,0,h/2+.12,0));
    if(t==0||t==1)for(const x of[-w/2+.06,w/2-.06])L.push(P(bx(.12,h,.05),0x7a4f2e,x,h/2+.12,d/2));if(t<=1)L.push(P(bx(w,.1,.05),0x7a4f2e,0,h+.06,d/2));if(t==1)L.push(P(bx(.1,h*.9,.04),0x7a4f2e,.05,h/2+.12,d/2+.005,0,0,.5));if(t==2)L.push(...parement(2,w,h,d/2+.01,.12).slice(0,-2));
    L.push(...dep(toit(min(st,2),d+.42,.85+k*.06,w+.36,T,h+.1),0,0,0,PI/2));L.push(...dep([P(prisme(d-.1,.8,.06),m,0,h+.1,0)],-w/2+.02,0,0,PI/2),...dep([P(prisme(d-.1,.8,.06),m,0,h+.1,0)],w/2-.02,0,0,PI/2));
    L.push(P(rb(.48,.78,.08,.03),0x6b4127,-w*.22,.5,d/2+.02),P(rb(.38,.68,.06,.03),teinte(T,-.1),-w*.22,.48,d/2+.05),met(P(sp(.035,6),0xf2c24a,-w*.22+.13,.48,d/2+.1)),P(rb(.6,.08,.3,.03),0xb9b0a0,-w*.22,.06,d/2+.16),...fen(w*.22,.72,d/2+.01));
    L.push(P(rb(.5,.13,.17,.03),0x8a5a33,w*.22,.42,d/2+.09),...[-.15,0,.15].map((q,j)=>feu(P(ico(.09),[0xff6f91,0xffd34a,0xffffff][j],w*.22+q,.53,d/2+.1))));
    L.push(P(rb(.26,.8,.26,.03),t==2?0x8e3f2d:0xa39d90,w*.28,h+.85,-.25),P(rb(.34,.1,.34,.03),0x7d776b,w*.28,h+1.26,-.25));
    if(k>=1)L.push(...fen(-w*.22,1.18+k*.1,d/2+.01,.28,.26));if(k>=1)L.push(...fen(w*.24,1.2+k*.12,d/2+.01,.28,.26));
    if(k>=2)L.push(...dep([P(rb(.95,.9,1.05,.05),teinte(m,-.05),0,.55,0),...toit(min(st,2),1.2,.5,1.15,teinte(T,.1),1),...fen(0,.6,.53,.26,.3)],w/2+.42,0,.12));
    if(k>=3)L.push(P(cy(.03,.03,.8,5),0x5b3a24,-w*.3,h+1.3,0),P(bx(.4,.22,.03),E.acc,-w*.3+.2,h+1.55,0))}
  else if(t<=4){const H=1.5+k*.95,w=1.9;L.push(P(rb(w+.3,.14,1.9,.04),0xaab3bd,0,.07,0),P(rb(w,H,1.6,.1),v%2?0xe9eef4:teinte(T,.55),0,H/2+.1,0));for(let y=.6;y<H-.15;y+=.48)for(const x of[-.62,-.2,.22,.64])L.push(vit(P(bx(.3,.28,.04),t==3?0xa9dcff:0xffdf9a,x,y+.22,.8)),vit(P(bx(.04,.28,.3),t==3?0xa9dcff:0xffdf9a,w/2+.0,y+.22,x*.85)));
    L.push(P(rb(w+.1,.16,1.7,.05),T,0,H+.12,0),P(rb(.7,.36,.12,.04),T,0,.3,.84),lum(P(rb(.5,.26,.05,.02),0xffe9b0,0,.27,.9)),met(P(rb(.5,.28,.4,.04),0x9aa5b1,-.4,H+.32,-.2)),met(P(cy(.18,.18,.36,10),0xc3ced9,.45,H+.38,-.15)));
    if(k>=1)for(let y=1;y<H-.3;y+=.96)L.push(P(rb(.8,.08,.3,.02),T,-.42,y+.04,.92),P(bx(.8,.16,.03),0xffffff,-.42,y+.14,1.05));
    if(k>=2)L.push(feu(P(ico(.26,1),0x57b058,.4,H+.35,.35)),feu(P(ico(.2,1),0x6cc26a,.05,H+.3,.42)));if(k>=3)L.push(P(cy(.03,.04,1,6),0x7e8b99,-.4,H+.9,-.2),lum(P(sp(.07,8),0xff5a4a,-.4,H+1.42,-.2)))}
  else{const r=.98+k*.06;L.push(met(P(cy(r+.16,r+.3,.34,20),0x7a88a4,0,.17,0)),lum(P(tor(r+.18,.035,28),T,0,.34,0,PI/2)),P(demi(r,20),v%2?0xf3f7fb:0xdfe9f6,0,.33,0),...[0,1,2,3,4,5].map(q=>P(tor(r+.012,.022,18),0xaebbd0,0,.33,0,0,q*PI/3)).slice(0,3),...[.5,-.5,1.35,-1.35].map(q=>vit(P(sp(.2,10),0x8fe6ff,sin(q)*r*.88,.33+r*.46,cos(q)*r*.88))),P(rb(.62,.74,.5,.14),T,0,.42,r*.9),lum(P(rb(.34,.46,.05,.03),0xffe9b0,0,.4,r*.9+.25)));
    if(k>=1)L.push(P(cy(.04,.05,.8,6),0xc3ced9,0,r+.65,0),lum(P(sp(.09,8),T,0,r+1.08,0)));if(k>=2)L.push(met(P(cy(.3,.3,.9,14),0xdfe6f0,r+.35,.5,-.2)),P(cy(.32,.32,.1,14),T,r+.35,.72,-.2));if(k>=3)L.push(P(demi(.5,14),teinte(T,.4),-r*.9,.2,.35),met(P(cy(.55,.6,.2,16),0x7a88a4,-r*.9,.12,.35)))}
  return mesh(L)}
/* Tours de défense : bois, pierre, acier, énergie */
const rangTour=n=>n>=9?3:n>=6?2:n>=3?1:0;
function tour(niv,E,st){const k=rangTour(niv),L=[],h=[1.7,2,2.25,2.4][k],A=E.acc;
  if(k==0)L.push(...[-.42,.42].flatMap(x=>[-.42,.42].map(z=>P(cy(.09,.12,h,7),0x8a5a33,x,h/2,z,z*.12,0,-x*.12))),P(rb(.1,.1,1.1,.02),0x6e4526,-.45,.7,0),P(rb(.1,.1,1.1,.02),0x6e4526,.45,.7,0),P(rb(1.1,.1,.1,.02),0x6e4526,0,.7,.45,0,0,.5),P(rb(1.35,.14,1.35,.04),0xb27a44,0,h,0),...[0,1,2,3].flatMap(q=>dep([P(bx(1.3,.08,.07),0x8a5a33,0,h+.32,.62),P(bx(.09,.34,.09),0x8a5a33,.6,h+.2,.62)],0,0,0,q*PI/2)));
  else if(k==1){L.push(P(cy(.58,.76,h,12),0xb9bec5,0,h/2,0),P(cy(.8,.62,.3,12),0x9aa1aa,0,h+.05,0));for(let q=0;q<14;q++)L.push(P(rb(.26,.15,.07,.02),q%2?0xa3a9b2:0xcfd4da,sin(q*.9)*(.68-.1*(q/14)),.2+q*.125,cos(q*.9)*(.68-.1*(q/14)),0,q*.9));for(let q=0;q<6;q++)L.push(P(rb(.26,.3,.2,.03),0xb9bec5,sin(q*1.047)*.7,h+.32,cos(q*1.047)*.7,0,q*1.047));L.push(vit(P(bx(.14,.34,.05),0xffc760,0,1.1,.68)))}
  else if(k==2)L.push(met(P(cy(.5,.74,h,8),0x8593a3,0,h/2,0)),P(cy(.6,.8,.24,8),0x4d5866,0,.12,0),met(P(cy(.82,.62,.3,8),0x5c6878,0,h+.05,0)),...[.6,1.2,1.75].map(y=>P(cy(.72-y*.1,.74-y*.1,.09,8),A,0,y,0)),lum(P(rb(.3,.1,.05,.02),0xffb030,0,1.4,.6)));
  else L.push(met(P(cy(.42,.72,h,16),0xeaf0f8,0,h/2,0)),P(cy(.78,.86,.22,16),0x3c4866,0,.11,0),...[.55,1.1,1.65,2.1].map(y=>lum(P(tor(.72-y*.13,.04,24),A,0,y,0,PI/2))),met(P(cy(.72,.5,.26,16),0x55648c,0,h+.02,0)));
  const g=new THREE.Group();g.add(mesh(L));
  const T=k==0?[P(rb(.3,.24,.8,.05),0x7a4f2e,0,.26,-.05),P(rb(1.3,.08,.1,.03),0xa5713f,0,.32,-.4),met(P(cy(.03,.03,.9,6),0xdfe7ef,0,.42,-.35,PI/2)),P(cy(.1,.16,.3,8),0x5b6472,0,.12,0)]
   :k==1?[P(rb(.5,.3,.5,.06),0x6e4526,0,.16,0),met(P(cy(.15,.2,.95,14),0x3b4049,0,.4,-.35,PI/2)),met(P(cy(.21,.21,.1,14),0x5b6472,0,.4,-.8,PI/2)),P(cy(.2,.2,.08,12),0x8a5a33,-.32,.24,0,0,0,PI/2),P(cy(.2,.2,.08,12),0x8a5a33,.32,.24,0,0,0,PI/2)]
   :k==2?[met(P(rb(.66,.46,.8,.12),E.m2,0,.28,.05)),...[-.16,.16].flatMap(x=>[met(P(cy(.08,.1,.95,12),0x3b4049,x,.32,-.7,PI/2)),met(P(cy(.12,.12,.16,12),A,x,.32,-1.12,PI/2))]),lum(P(rb(.2,.08,.04,.02),0xff5a3a,0,.44,-.36))]
   :[met(P(sp(.38,16),0xf3f6fb,0,.3,0)),met(P(cy(.1,.16,.8,12),0x55648c,0,.32,-.5,PI/2)),lum(P(sp(.15,10),A,0,.32,-.95)),...[-.5,-.7].map(z=>lum(P(tor(.2,.03,16),A,0,.32,z)))];
  const t=mesh(T);t.position.y=h+.12;g.add(t);g.userData={tete:t,h};return g}
const MURS=[[0xa9713f,'Branchages'],[0x9a6538,'Palissade'],[0xb3b8be,'Pierre'],[0xc7694c,'Brique armée'],[0x6f7d8d,'Acier'],[0x9fe8ff,'Bouclier']];
const rangMur=n=>n<=0?0:n<3?1:n<5?2:n<7?3:n<9?4:5;
function geoMur(k){const c=MURS[k][0],D=teinte(c,-.25),L=teinte(c,.2);
  if(k==0)return fusion([P(cy(.08,.11,.95,6),c,-.62,.46,0,0,0,.04),P(cy(.08,.11,.9,6),L,.55,.44,0,0,0,-.06),P(cy(.055,.07,2.1,6),D,0,.34,.07,0,0,PI/2+.06),P(cy(.055,.07,2.1,6),c,0,.68,-.06,0,0,PI/2-.05),feu(P(ico(.14),0x6fae3f,-.2,.2,.1)),P(cy(.075,.075,.07,6),0xd9c08a,-.62,.68,.02),P(cy(.075,.075,.07,6),0xd9c08a,.55,.34,.02)]);
  if(k==1)return fusion([-.8,-.4,0,.4,.8].flatMap((x,i)=>[P(cy(.19,.21,1.2+.1*(i%2),8),i%2?c:L,x,.6,0),P(co(.19,.36,8),0xe0b47c,x,1.38+.05*(i%2),0)]).concat(P(bx(2,.11,.1),D,0,.85,.2),P(bx(2,.11,.1),D,0,.38,.2),...[-.8,0,.8].map(x=>P(cy(.03,.03,.04,6),0x4a4f5a,x,.85,.26,PI/2))));
  if(k==2||k==3){const R=[P(rb(2.02,1.25,.5,.04),c,0,.62,0),P(bx(2.02,.14,.64),D,0,1.26,0)];[-.72,-.02,.68].forEach(x=>R.push(P(bx(.42,.34,.58),L,x,1.48,0)));for(let j=0;j<4;j++)for(let i=0;i<4;i++)if((i*3+j*5)%4<3)R.push(P(bx(.42,.2,.05),(i+j)%2?D:L,-.75+i*.5+(j%2)*.12,.2+j*.27,.25));if(k==3)[-.95,.95].forEach(x=>R.push(met(P(bx(.14,1.5,.62),0x5b6472,x,.75,0))));return fusion(R)}
  if(k==4)return fusion([met(P(rb(2.02,1.45,.34,.04),c,0,.76,0)),P(bx(.2,1.8,.6),D,-.94,.9,0),P(bx(2,.2,.5),D,0,.1,0),...[-.55,.05,.65].map(x=>P(bx(.3,.16,.36),x>.5?0x2a2d34:0xf4b63f,x,1.3,0)),...[-.25,.35].map(x=>P(bx(.3,.16,.36),0x2a2d34,x,1.3,0)),...[-.5,.1,.7].flatMap(x=>[.45,.95].map(y=>met(P(cy(.05,.05,.04,8),L,x,y,.18,PI/2)))),lum(P(sp(.08,8),0xff9a3a,-.94,1.88,0))]);
  return fusion([met(P(cy(.17,.26,2,10),0x55648c,-1,1,0)),met(P(cy(.3,.34,.16,10),0x3c4866,-1,.08,0)),lum(P(sp(.18,10),c,-1,2.1,0)),...[.35,.85,1.35,1.8].map(y=>lum(P(bx(1.75,.05,.05),c,0,y,0))),P(bx(1.8,.1,.3),0x3c4866,0,.05,0)])}
const poteau=(rg,E)=>{const c=MURS[rg][0],D=teinte(c,-.2);return[P(rb(1.02,2.7,1.02,.08),rg==5?0x55648c:D,0,1.35,0),P(rb(1.2,.22,1.2,.05),teinte(D,-.2),0,.11,0),...(rg==0||rg==1?[-.35,0,.35].map(x=>P(bx(.05,2.4,.04),teinte(D,-.25),x,1.3,.52)):rg<4?[.5,1.1,1.7,2.2].map((y,i)=>P(rb(.4,.22,.05,.02),i%2?c:teinte(c,.2),i%2?-.2:.2,y,.51)):[lum(P(bx(.5,.06,.04),E.acc,0,1.9,.52)),lum(P(bx(.5,.06,.04),E.acc,0,1.6,.52))]),P(rb(1.3,.26,1.3,.07),E.acc,0,2.8,0),P(co(.72,.6,4),teinte(E.m1,-.05),0,3.2,0,0,PI/4)]};
function battant(rg,s){const c=MURS[rg][0],D=teinte(c,-.32),L=[];if(rg<5){for(let i=0;i<3;i++)L.push(P(rb(.76,1.75-.12*Math.abs(1-i),.16,.04),i%2?c:teinte(c,.12),s*(.42+i*.78),.92,0));L.push(P(rb(2.3,.16,.26,.04),D,s*1.2,.5,0),P(rb(2.3,.16,.26,.04),D,s*1.2,1.3,0),met(P(tor(.11,.03,12),0xf2c24a,s*2.1,.9,.16)))}else L.push(P(rb(2.3,.16,.2,.05),0x55648c,s*1.2,.1,0),P(rb(.14,1.8,.2,.05),0x55648c,s*2.25,.9,0),...[.45,.85,1.25,1.65].map(y=>lum(P(bx(2.1,.07,.07),c,s*1.15,y,0))));return mesh(L)}
function etal(E,st){const L=[],S=STYLE[st],A=[E.m1,0xfff6e6];for(let q=0;q<7;q++){const x=-1.35+q*.45;L.push(P(rb(.46,.09,1.75,.03),A[q%2],x,2.12,.05,.2),P(sp(.225,8),A[q%2],x,1.9,.93,0,0,0,1,.75,.35))}
  [-1.35,1.35].forEach(q=>L.push(P(cy(.06,.07,1.95,8),S.poteau,q,.98,.72),P(cy(.06,.07,2.3,8),S.poteau,q,1.15,-.66),P(sp(.09,8),E.acc,q,2.33,-.66)));
  L.push(P(rb(2.75,.78,.78,.06),S.mur,0,.39,.2),...dep(parement(st>2?3:st,2.6,.7,.6,.04)),P(rb(2.95,.12,.98,.04),teinte(S.mur,.25),0,.84,.2),...[-.95,0,.95].flatMap((x,i)=>[P(rb(.72,.3,.42,.03),0xb5834c,x,.2,.86),...[-.18,.04,.22].map((u,k)=>P(sp(.12,7),[[0xe5533d,0xf28c38,0xe5533d],[0x8bc34a,0x6fae3f,0xa6d05a],[0xffcf4a,0xf2b632,0xffdf7a]][i][k],x+u,.4,.86))]),P(rb(1.5,.5,.1,.05),E.m2,0,2.62,-.5),P(rb(1.34,.36,.06,.04),0xfff6e6,0,2.62,-.44));return mesh(L)}
// comptoir de la caissière : remplace la case « Pièces »
function comptoir(E,st){const S=STYLE[st];return mesh([P(rb(1.75,.76,.62,.07),S.mur,0,.38,0),...parement(st>2?3:st,1.6,.66,.32,.05),P(rb(1.92,.12,.8,.04),teinte(S.mur,.25),0,.8,0),P(rb(1.76,.12,.64,.03),E.m1,0,.1,0),
  met(P(rb(.52,.24,.4,.05),E.m2,-.45,.98,.02)),met(P(rb(.46,.28,.12,.04),teinte(E.m2,.2),-.45,1.2,-.1,-.35)),lum(P(bx(.32,.13,.03),0xbdf5a8,-.45,1.23,-.03,-.35)),P(rb(.4,.05,.18,.02),0xf5f1e6,-.45,1.11,.12,.3),
  ...[0,1,2,3].map(i=>met(P(cy(.11,.11,.045,12),0xffc21f,.28,.885+i*.047,.05))),...[0,1].map(i=>met(P(cy(.11,.11,.045,12),0xffc21f,.52,.885+i*.047,.1))),P(rb(.3,.05,.17,.02),0x5cc45a,.4,.88,-.18),P(rb(.3,.05,.17,.02),0x6fd36a,.43,.93,-.17,0,.2),
  P(cy(.04,.05,1.3,7),S.poteau,.8,1.45,-.15),P(rb(.62,.42,.08,.05),E.m2,.52,2.08,-.15),met(P(cy(.15,.15,.05,16),0xffc21f,.52,2.08,-.09,PI/2)),met(P(cy(.09,.09,.06,14),0xffe27a,.52,2.08,-.085,PI/2))])}
/* Caserne, centrale, transporteur */
function caserne(E,st){const S=STYLE[st],a=E.m1;return mesh([P(rb(5.2,.2,3,.05),S.socle,0,.1,0),P(rb(4.6,1.7,2.3,.08),S.mur,0,1,0),...parement(st,4.4,1.5,1.16,.25),...(st<=2?dep(toit(st,2.75,1,4.7,teinte(a,-.1),1.8),0,0,0,PI/2):[P(rb(4.9,.3,2.6,.08),teinte(S.mur2,-.1),0,1.95,0),P(rb(1.6,.6,1.4,.08),E.m2,.4,2.3,-.2),vit(P(bx(1.3,.26,.04),0x9fe0ff,.4,2.35,.52))]),
  ...[-2.35,2.35].flatMap(q=>[P(cy(.62,.7,2.7,14),S.mur2,q,1.35,.75),P(cy(.74,.64,.24,14),teinte(S.mur2,-.2),q,2.75,.75),...(st<=2?[P(co(.82,1.1,14),a,q,3.4,.75),P(sp(.1,8),E.acc,q,3.98,.75)]:[P(demi(.66,14),a,q,2.85,.75),lum(P(sp(.1,8),E.acc,q,3.55,.75))]),vit(P(bx(.18,.42,.05),0xffc760,q,1.7,1.42))]),
  P(rb(1.25,1.3,.16,.04),S.poteau,0,.8,1.18),P(rb(1.02,1.12,.1,.04),0x5b3a24,0,.74,1.25),P(cy(.045,.05,2.6,7),0x5b3a24,-1.2,3,-.5),P(rb(1,.56,.05,.02),E.acc,-.7,3.95,-.5),P(oct(.13),0xffffff,-.7,3.95,-.46),...[-1.5,1.5].map(x=>P(rb(.7,.7,.06,.1),E.m2,x,1.25,1.2)),...[-1.5,1.5].map(x=>met(P(oct(.18),0xf2c24a,x,1.25,1.26,0,0,0,1,1.3,.5)))])}
function centrale(E,st){const S=STYLE[st],g=new THREE.Group(),A=E.acc,T=[];let L;
  if(st==0||st==1){const h=3.1;L=[P(cy(2,2.2,.22,20),S.socle,0,.11,0),P(cy(1,1.45,h,12),st?S.mur:0xf6e8cf,0,h/2+.2,0),...(st?Array.from({length:16},(_,k)=>P(rb(.36,.18,.07,.02),k%2?S.mur2:teinte(S.mur,.15),sin(k*1.3)*(1.42-k*.022),.4+k*.17,cos(k*1.3)*(1.42-k*.022),0,k*1.3)):[P(cy(1.27,1.3,.12,12),0x8a5a33,0,1.3,0),P(cy(1.12,1.15,.12,12),0x8a5a33,0,2.3,0)]),P(co(1.25,1.15,12),E.m1,0,h+.75,0),P(rb(.62,.95,.14,.05),0x6b4127,0,.7,1.36,-.1),vit(P(bx(.3,.36,.06),0xffd98a,.05,2,1.2,-.14)),P(rb(.42,.42,.7,.08),0x8a5a33,0,h-.1,1),...[[1.7,.9],[1.95,.3],[-1.8,.8]].map(q=>P(sp(.28,8),0xe6cfa2,q[0],.42,q[1],0,0,0,1,.8,1))];
    const v=mesh([P(cy(.17,.17,.24,10),0x5b3a24,0,0,0,PI/2),...[0,1,2,3].flatMap(k=>dep([P(rb(.11,2.3,.08,.02),0x8a5a33,0,1.2,0)],0,0,0).map(o=>{const a=k*PI/2;return{...o,x:-sin(a)*1.2,y:cos(a)*1.2,rz:a}}).concat([0].map(()=>{const a=k*PI/2;return P(rb(.5,1.75,.04,.01),0xfff6e6,-sin(a)*1.35+cos(a)*.3,cos(a)*1.35+sin(a)*.3,.02,0,0,a)})).concat([.7,1.2,1.7].map(u=>{const a=k*PI/2;return P(bx(.52,.05,.06),0x8a5a33,-sin(a)*u+cos(a)*.3,cos(a)*u+sin(a)*.3,.03,0,0,a)})))]);v.position.set(0,h-.1,1.42);T.push([v,'z',.7]);g.add(v)}
  else if(st<=4){const cx=st==2;L=[P(rb(7.4,.2,3,.05),S.socle,0,.1,0),...(cx?[P(rb(2.6,1.7,2.1,.07),S.mur,-1.9,1.05,-.2),...dep(parement(2,2.4,1.5,.86,.25),-1.9),...dep(toit(2,2.5,.8,2.8,E.m2,1.9),-1.9,0,-.2,PI/2),...[0,.9,1.8].flatMap(x=>[P(cy(.26,.36,3.4,12),S.mur2,1+x,1.9,-.5),P(cy(.38,.32,.16,12),A,1+x,3.6,-.5),P(cy(.32,.34,.12,12),0xf0e6d6,1+x,2.8,-.5)]),met(P(cy(.55,.55,2.6,16),S.m,1.9,.85,.5,0,0,PI/2)),met(P(tor(.57,.05,20),0x5b4030,1.2,.85,.5,0,PI/2)),met(P(tor(.57,.05,20),0x5b4030,2.6,.85,.5,0,PI/2))]
      :[...[-2.1,.3].flatMap(x=>[P(new THREE.LatheGeometry([[1.25,0],[1,.7],[.78,1.6],[.74,2.2],[.84,2.9]].map(q=>new THREE.Vector2(...q)),22),0xf3f5f7,x,.2,-.3),P(tor(.84,.06,22),A,x,3.1,-.3,PI/2),P(cy(.78,.78,.05,18),0xdfe6ec,x,3,-.3)]),P(rb(1.9,1.5,1.9,.1),E.m1,2.5,.95,-.1),...dep(parement(3,1.7,1.3,.86,.3),2.5),P(demi(.8,16),0xffffff,2.5,1.7,-.1)])];
    const v=mesh(cx?roueDent(.72,.18,S.m,A,12):[P(cy(.12,.12,.2,10),0x5b6472,0,0,0,PI/2),...[0,1,2].map(k=>{const a=k*2.094;return P(rb(.16,1.3,.05,.04),0xffffff,-sin(a)*.7,cos(a)*.7,0,0,0,a)})]);if(cx){v.rotation.x=PI/2;v.position.set(-1.9,1.1,1.02);T.push([v,'y',1.6])}else{L.push(P(cy(.07,.1,2.6,8),0xe6ebf0,3.4,1.4,.7));v.position.set(3.4,2.7,.84);T.push([v,'z',2.2])}g.add(v)}
  else{L=[met(P(cy(2,2.4,.4,24),0x55648c,0,.2,0)),lum(P(tor(2.05,.06,36),A,0,.42,0,PI/2)),met(P(cy(.7,1.2,.9,16),0xdfe6f0,0,.85,0)),lum(P(sp(.78,18),A,0,2.15,0)),...[0,1,2,3].flatMap(k=>dep([met(P(rb(.24,2.9,.34,.08),0xeef2f8,0,1.65,0,-.22)),lum(P(sp(.1,8),0xffffff,0,3.15,-.34))],sin(k*PI/2+.78)*1.75,0,cos(k*PI/2+.78)*1.75,k*PI/2+.78)),...[-3.3,3.3].flatMap(q=>[P(rb(1.3,1.1,1.4,.14),E.m1,q,.6,0),lum(P(rb(.8,.12,.05,.02),0xbff4ff,q,.75,.71)),met(P(cy(.12,.12,1.2,8),0xaebccb,q*.72,.6,.2,0,0,PI/2))])];
    const v=mesh([met(P(tor(1.5,.08,36),0xffffff)),...[0,1,2,3].map(k=>P(rb(.3,.3,.3,.07),E.m1,cos(k*PI/2)*1.5,sin(k*PI/2)*1.5,0))]),w=mesh([met(P(tor(1.2,.06,32),E.m2))]);v.position.y=w.position.y=2.15;v.rotation.x=1.2;w.rotation.set(.4,.5,0);T.push([v,'z',.9],[w,'z',-1.4]);g.add(v,w)}
  g.add(mesh(L));g.userData.tourne=T;return g}
// engin qui vient chercher les commandes
function transporteur(st,E){const g=new THREE.Group(),L=[],T=[];
  if(st<=1){const c=[E.m1,0xfff3dc];L.push(...Array.from({length:12},(_,k)=>P(new THREE.SphereGeometry(1.15,3,12,k*PI/6,PI/6,0,PI*.86),c[k%2],0,3.55,0,0,0,0,1,1.12,1)),P(cy(.42,.32,.22,14),0x8a5a33,0,2.38,0),...[-.4,.4].flatMap(x=>[-.4,.4].map(z=>P(cy(.018,.018,1.35,4),0x6b4a2c,x*.92,1.6,z*.92,z*-.05,0,x*.05))),P(rb(1.1,.7,1.1,.1),0xc08a4e,0,.45,0),P(rb(1.2,.14,1.2,.05),0x8a5a33,0,.82,0),...[.2,.42,.64].map(y=>P(rb(1.13,.05,1.13,.02),0x9a6a3c,0,y,0)),lum(P(co(.12,.3,8),0xffa030,0,1.95,0)),met(P(cy(.12,.14,.2,8),0x5b6472,0,1.72,0)),...[-.62,.62].map(x=>P(sp(.15,8),0xe6cfa2,x,.62,.3)))}
  else if(st==2){L.push(met(P(sp(1.1,18),E.m2,0,2.9,0,0,0,0,1.75,.85,.85)),...[-.9,0,.9].map(x=>P(tor(1.1*sqrt(1-(x/1.95)**2)*.85+.01,.035,20),0xd9b26a,x,2.9,0,0,PI/2)),P(rb(1.7,.55,.7,.12),0x8e5a34,0,1.5,0),vit(P(bx(1.3,.2,.72),0xffe0a0,0,1.6,0)),P(rb(.5,.8,.05,.03),E.m1,-1.75,2.9,0),P(rb(.5,.05,.9,.03),E.m1,-1.75,2.9,0),...[-.55,.55].map(x=>P(cy(.03,.03,.7,5),0x4a4f57,x,2.05,0)),P(rb(1.2,.7,.9,.06),0xb5834c,0,.5,0),P(rb(1.25,.08,.95,.02),0x5b4030,0,.62,0),...[-.45,.45].map(x=>P(cy(.02,.02,.5,4),0x3a3a3a,x,1.05,0)));const h=mesh([P(rb(.06,.9,.1,.02),0xe8d6a8),P(rb(.06,.1,.9,.02),0xe8d6a8)]);h.position.set(-1.2,1.5,0);g.add(h);T.push([h,'x',14])}
  else if(st<=4){L.push(P(rb(1.5,.95,1.05,.24),E.m1,.1,1.35,0),vit(P(rb(.6,.5,.95,.16),0xaee4ff,.72,1.42,0)),P(rb(1.5,.24,.3,.08),E.m1,-1.25,1.6,0),P(rb(.3,.6,.08,.03),0xffffff,-1.9,1.85,0),P(rb(1.55,.14,1.07,.04),0xffffff,.1,1.18,0),P(cy(.08,.1,.35,8),0x5b6472,.05,1.98,0),...[-.42,.42].flatMap(z=>[P(caps(.06,1.3,6),0x3b4049,.1,.52,z,0,0,PI/2),P(cy(.03,.03,.45,5),0x3b4049,-.3,.75,z*.9),P(cy(.03,.03,.45,5),0x3b4049,.5,.75,z*.9)]),P(rb(.9,.44,.7,.05),0xb5834c,.05,.32,0));const h=mesh([P(rb(3.4,.04,.18,.02),0x3b4049),P(rb(.18,.04,3.4,.02),0x3b4049)]);h.position.set(.05,2.18,0);g.add(h);T.push([h,'y',22])}
  else{L.push(met(P(caps(.62,1.3,16),0xf3f6fb,0,1.1,0,0,0,PI/2)),P(rb(1.5,.12,2.3,.05),E.m1,-.25,.95,0),vit(P(sp(.42,14),0x7fe6ff,.85,1.28,0,0,0,0,1.1,.7,.95)),P(rb(.7,.7,.1,.04),E.m2,-1,1.75,0,0,0,.3),...[-.85,.85].flatMap(z=>[met(P(cy(.2,.24,.7,12),0x55648c,-.6,.95,z,0,0,PI/2)),lum(P(cy(.16,.05,.3,12),0x6fe3ff,-1.05,.95,z,0,0,PI/2))]),...[[.7,.35],[.7,-.35],[-.7,.35],[-.7,-.35]].map(q=>met(P(cy(.04,.09,.6,6),0x7886a6,q[0],.32,q[1]))),lum(P(tor(.63,.03,20),E.acc,.25,1.1,0,0,PI/2)))}
  g.add(mesh(L));g.userData.tourne=T;return g}

/* Grand projet : n étapes construites sur 5 */
const monument=(i,n,E)=>mesh(partsMonument(i,n,E));
function partsMonument(i,n,E){const L=[P(cy(4,4.2,.3,24),0xd9dee4,0,.15,0),P(cy(3.5,3.5,.12,24),E.acc,0,.33,0)],a=E.m1,b=E.m2,A=E.acc,W=0xf2efe6;
  const pour=(k,f)=>{if(n>=k)L.push(...f())};const t=i<10?i:i%10;
  switch(t){
   case 0:pour(1,()=>[P(rb(5,.3,3.6,.05),0x9a6a40,0,.55,0)]);pour(2,()=>[-2.2,-.75,.75,2.2].flatMap(x=>[-1.5,1.5].map(z=>P(cy(.18,.2,2.2,8),0xb5793f,x,1.7,z))));pour(3,()=>[P(rb(4.6,2,2.6,.06),0xf3dfb4,0,1.7,0),P(rb(1.1,1.5,.2,.05),0x7a4a2c,0,1.4,1.35)]);pour(4,()=>[P(cy(.02,3.9,1.8,4),a,0,3.6,0,0,Math.PI/4,0,1,1,.72)]);pour(5,()=>[P(rb(.9,1.5,.9,.05),0xf3dfb4,0,4.6,0),P(cy(.02,.85,1,4),b,0,5.8,0,0,Math.PI/4),P(sp(.18,8),A,0,6.4,0)]);break;
   case 1:pour(1,()=>[P(rb(5,1.4,5,.06),0xb3b8be,0,1,0)]);pour(2,()=>[-2.4,2.4].flatMap(x=>[-2.4,2.4].map(z=>P(cy(.7,.8,3.2,10),0xc6cbd1,x,1.8,z))));pour(3,()=>[-2.4,2.4].flatMap(x=>[-2.4,2.4].map(z=>P(co(.95,1.4,10),0x9b3b34,x,4.1,z))));pour(4,()=>[P(rb(2.6,3.6,2.6,.06),0xd0d5da,0,2.6,0),P(rb(1.1,1.4,.2,.05),0x5b3a24,0,1.1,2.55)]);pour(5,()=>[P(cy(.8,.9,2.4,10),0xc6cbd1,0,5.4,0),P(co(1.1,1.8,10),0x9b3b34,0,7.4,0),P(rb(.9,.5,.05,.01),A,.45,8.5,0)]);break;
   case 2:pour(1,()=>[P(rb(6,.4,3.6,.05),0x8a8f98,0,.6,0),P(rb(6.4,.1,.12,.01),0x4a4f5a,0,.85,1.2),P(rb(6.4,.1,.12,.01),0x4a4f5a,0,.85,.5)]);pour(2,()=>[P(rb(5.4,2,1.4,.06),0xc9714f,0,1.7,-1)]);pour(3,()=>[-2.2,-1.1,0,1.1,2.2].map(x=>P(tor(1.6,.1,20),0x3d4650,x,1,.4,0,Math.PI/2)));pour(4,()=>[P(rb(1.4,4.6,1.4,.06),0xd8c5a6,2.2,3,-1),P(cy(.55,.55,1.5,16),0xffffff,2.2,4.4,-1,Math.PI/2)]);pour(5,()=>[P(cy(.02,1.1,1.4,4),0x2f7d74,2.2,6,-1,0,Math.PI/4),P(rb(2.6,1,.9,.15),a,-1,1.5,.85),P(cy(.18,.25,.6,8),0x23262e,-1.9,2.2,.85)]);break;
   case 3:for(let k=1;k<=5;k++)pour(k,()=>[P(rb(4-k*.6,2.2,4-k*.6,.1),k%2?0xdfe7ef:0x9fc4ea,0,.4+k*2.2-1.1,0),...[.5,1.1,1.7].map(y=>P(rb(4.05-k*.6,.18,4.05-k*.6,.02),a,0,.4+(k-1)*2.2+y,0))]);pour(5,()=>[P(cy(.05,.15,2.5,8),A,0,12.4,0)]);break;
   case 4:pour(1,()=>[P(cy(1.9,2.2,.7,12),0x7d8790,0,.7,0)]);pour(2,()=>[P(rb(.7,8,.7,.04),0xe8453c,-2.3,4.3,0),...[2,4,6,8].map(y=>P(rb(1.8,.14,.3,.02),0xe8453c,-1.6,y,0))]);pour(3,()=>[P(cy(1,1.1,3,16),W,0,2.7,0),P(cy(1.12,1.12,.4,16),a,0,1.6,0)]);pour(4,()=>[P(cy(1,1,2.8,16),W,0,5.6,0),P(sp(.35,10),0x5fd0ff,0,6,.85),P(cy(1.03,1.03,.35,16),0x2f3a4a,0,4.2,0)]);pour(5,()=>[P(co(1,2.2,16),a,0,8.1,0),...[0,1.57,3.14,4.71].map(q=>P(rb(.16,1.8,1.1,.06),a,Math.sin(q)*1.3,1.9,Math.cos(q)*1.3,0,q))]);break;
   case 5:pour(1,()=>[P(cy(.9,.9,3,14),W,0,3,0)]);pour(2,()=>[P(rb(2.6,.08,1.6,.02),0x2b50c8,-2.4,3,0),P(rb(2.6,.08,1.6,.02),0x2b50c8,2.4,3,0)]);pour(3,()=>[P(tor(3,.28,30),0xdfe7ef,0,3,0,Math.PI/2)]);pour(4,()=>[P(cy(.7,.9,1.4,14),A,0,5.2,0),P(sp(.7,12),0xaee9ff,0,6,0)]);pour(5,()=>[P(tor(2.2,.2,30),b,0,5,0,Math.PI/2),P(cy(.05,.05,2,6),0xffffff,0,7.4,0)]);break;
   case 6:pour(1,()=>[P(cy(1.6,2.4,1.2,12),0x8b97a5,0,.9,0)]);for(let k=2;k<=4;k++)pour(k,()=>[P(cy(.22,.22,4,10),0xf5f6f8,0,1.5+(k-2)*4+2,0),P(tor(.6,.1,16),b,0,1.5+(k-1)*4,0,Math.PI/2)]);pour(5,()=>[P(cy(1.1,1.1,1.2,12),A,0,5,0),P(cy(1.8,1.4,.8,16),W,0,13.6,0)]);break;
   case 7:pour(1,()=>[P(cy(1.8,2.6,1.6,10),0x5b6472,0,1.1,0)]);pour(2,()=>[P(cy(.8,1.4,3,10),W,0,3.4,0)]);pour(3,()=>[0,2.1,4.2].map(q=>P(sp(1,12),b,Math.sin(q)*2.4,1.1,Math.cos(q)*2.4)));pour(4,()=>[P(cy(2,.6,1.2,14),a,0,5.4,0)]);pour(5,()=>[P(sp(1.4,16),0x3f8ee0,0,7.2,0),P(ico(.95,1),0x4fae5f,.5,7.6,.6),P(ico(.7,1),0x4fae5f,-.7,6.9,.7)]);break;
   case 8:pour(1,()=>[P(sp(1.3,18),0xffd84a,0,4.4,0),P(cy(.3,.6,2.8,8),b,0,1.6,0)]);for(let k=2;k<=5;k++)pour(k,()=>[P(tor(1.6+k*.38,.14,36),k%2?a:E.acc,0,4.4,0,k*.7,k*.5)]);break;
   default:pour(1,()=>[P(rb(4.5,.6,2,.1),b,0,.7,0)]);pour(2,()=>[P(tor(2.6,.32,36),a,0,3.8,0)]);pour(3,()=>[0,1,2,3,4,5,6,7].map(k=>P(oct(.35),A,Math.cos(k*.785)*2.6,3.8+Math.sin(k*.785)*2.6,.25)));pour(4,()=>[P(cy(2.3,2.3,.06,32),0x7a5cff,0,3.8,0,Math.PI/2)]);pour(5,()=>[P(cy(1.5,1.5,.1,32),0xff7ac8,0,3.8,.05,Math.PI/2),P(cy(.7,.7,.14,32),0xffffff,0,3.8,.08,Math.PI/2)])}
  return L}