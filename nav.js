'use strict';
/* ---------- COLLISIONS ET CHEMINS ----------
   Obstacles : rond {x,z,r} ou boîte {x,z,a,b} (demi-tailles). Tout ce qui est solide à l'écran est ici.
   Les ouvriers suivent des champs de distance calculés une fois par destination. */
const CW=24,CH=20; // taille d'une zone
const NORD=-CH/2,PARVIS={x0:-31,x1:31,z0:-28,z1:NORD}; // terrain devant la porte, où l'on peut sortir
const NAV={c:.5,x0:-38,z0:-37,nx:152,nz:176,b:null,p:null,champs:new Map(),sig:'',budget:0,rev:0};
NAV.b=new Uint8Array(NAV.nx*NAV.nz);NAV.p=new Uint8Array(NAV.nx*NAV.nz);
function degager(o,r,obs){let t=false;for(const q of obs){const dx=o.x-q.x,dz=o.z-q.z;
    if(q.r!=null){const R=q.r+r,d2=dx*dx+dz*dz;if(d2<R*R){t=true;const d=sqrt(d2)||.01;o.x+=dx/d*(R-d);o.z+=dz/d*(R-d)}}
    else{const ex=dx-borne(dx,-q.a,q.a),ez=dz-borne(dz,-q.b,q.b),d2=ex*ex+ez*ez;if(d2>=r*r)continue;t=true;if(d2>1e-8){const d=sqrt(d2),k=(r-d)/d;o.x+=ex*k;o.z+=ez*k}
      else{const px=q.a+r-abs(dx),pz=q.b+r-abs(dz);if(px<pz)o.x+=dx<0?-px:px;else o.z+=dz<0?-pz:pz}}}return t}
const idx=(x,z)=>{const i=floor((x-NAV.x0)/NAV.c),j=floor((z-NAV.z0)/NAV.c);return i<0||j<0||i>=NAV.nx||j>=NAV.nz?-1:j*NAV.nx+i};
function navMaj(obs,ouvert){const sig=obs.map(q=>[q.x,q.z,q.r??q.a,q.b||0].map(v=>round(v*20)).join()).join(';')+ouvert.join();if(sig==NAV.sig)return;NAV.sig=sig;NAV.rev++;NAV.champs.clear();
  const{c,x0,z0,nx,nz,b,p}=NAV,R=.3;b.fill(1);p.fill(0);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+(i+.5)*c,z=z0+(j+.5)*c;if(z<NORD+.4?(abs(x)<1.9&&z>=z0)||(x>PARVIS.x0&&x<PARVIS.x1&&z>PARVIS.z0&&z<NORD-.7):zoneOuverte(x-.5,z)&&zoneOuverte(x+.5,z)&&zoneOuverte(x,z-.5)&&zoneOuverte(x,z+.5))b[j*nx+i]=0;const w=monde.portillon;if(w&&abs(x-w[0])<.8&&z>w[1]-1.2)b[j*nx+i]=0}
  for(const q of obs){const a=(q.r??q.a)+R,d=(q.r??q.b)+R,i0=max(0,floor((q.x-a-x0)/c)),i1=min(nx-1,floor((q.x+a-x0)/c)),j0=max(0,floor((q.z-d-z0)/c)),j1=min(nz-1,floor((q.z+d-z0)/c));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=x0+(i+.5)*c-q.x,dz=z0+(j+.5)*c-q.z;if(q.r!=null?dx*dx+dz*dz<a*a:abs(dx)<a&&abs(dz)<d)b[j*nx+i]=1}}
  for(let j=1;j<nz-1;j++)for(let i=1;i<nx-1;i++){const o=j*nx+i;if(!b[o]&&(b[o-1]||b[o+1]||b[o-nx]||b[o+nx]||b[o-nx-1]||b[o-nx+1]||b[o+nx-1]||b[o+nx+1]))p[o]=7}}
// distances depuis une destination (files par coût, coûts entiers)
function champ(tx,tz){const k=idx(tx,tz);if(k<0)return null;const e=NAV.champs.get(k);if(e)return e;if(NAV.budget<=0)return null;NAV.budget--;
  const{nx,nz,b,p,c,x0,z0}=NAV,D=new Uint16Array(nx*nz).fill(65535),F=Array.from({length:40},()=>[]);D[k]=0;F[0].push(k);let reste=1,d=0;const V=[[1,0,10],[-1,0,10],[0,1,10],[0,-1,10],[1,1,14],[1,-1,14],[-1,1,14],[-1,-1,14]];
  while(reste>0){const f=F[d%40];while(f.length){const o=f.pop();reste--;if(D[o]!=d)continue;const i=o%nx,j=(o-i)/nx;for(const[u,v,w]of V){const a=i+u,g=j+v;if(a<0||g<0||a>=nx||g>=nz)continue;const n=g*nx+a;let q=w+p[n];
        if(b[n]){const X=x0+(a+.5)*c-tx,Z=z0+(g+.5)*c-tz;if(X*X+Z*Z>1.9)continue;q+=12}else if(u&&v&&(b[o+u]||b[o+v*nx]))continue;
        if(d+q<D[n]&&d+q<65000){D[n]=d+q;F[(d+q)%40].push(n);reste++}}}d++}
  NAV.champs.set(k,D);return D}
function vueLibre(x,z,tx,tz,fin=0){const dx=tx-x,dz=tz-z,d=hypot(dx,dz),n=Math.ceil((d-fin)/.3);for(let i=1;i<=n;i++){const t=min(1,i*.3/d),o=idx(x+dx*t,z+dz*t);if(o<0||NAV.b[o])return false}return true}
/* Avance vers (tx,tz) en contournant ; vrai une fois arrivé à moins de `prec` */
function aller(o,tx,tz,v,dt,prec=1.2){const dx=tx-o.x,dz=tz-o.z,d=hypot(dx,dz);if(d<prec)return true;
  let ax=tx,az=tz;o.vt=(o.vt||0)-dt;if(o.vt<=0||o.vx!=tx||o.vz!=tz){o.vt=.22+random()*.12;o.vx=tx;o.vz=tz;
    if(vueLibre(o.x,o.z,tx,tz,prec)){o.ax=tx;o.az=tz}
    else{const D=champ(tx,tz);let k=idx(o.x,o.z);if(D&&k>=0){const nx=NAV.nx;let bi=k,X=null;
        for(let s=0;s<14;s++){let m=D[bi],n=-1;const i=bi%nx,j=(bi-i)/nx;for(let u=-1;u<2;u++)for(let w=-1;w<2;w++){const a=i+u,g=j+w;if(a<0||g<0||a>=nx||g>=NAV.nz)continue;const q=g*nx+a;if(D[q]<m){if(u&&w&&(NAV.b[bi+u]||NAV.b[bi+w*nx])&&!NAV.b[bi])continue;m=D[q];n=q}}if(n<0)break;bi=n;const x=NAV.x0+(n%nx+.5)*NAV.c,z=NAV.z0+(floor(n/nx)+.5)*NAV.c;if(s<2||vueLibre(o.x,o.z,x,z))X=[x,z];else break}
        if(X){o.ax=X[0];o.az=X[1]}else{o.ax=tx;o.az=tz}}else{o.ax=tx;o.az=tz}}}
  ax=o.ax;az=o.az;const ex=ax-o.x,ez=az-o.z,l=hypot(ex,ez)||1,k=min(1,v*dt/l,ax==tx&&az==tz?max(.02,(l-prec*.92)/l):1);if(l<.25&&(ax!=tx||az!=tz))o.vt=0;o.x+=ex*k;o.z+=ez*k;
  let a=atan2(ex,ez)-o.ry;a=atan2(sin(a),cos(a));o.ry+=a*min(1,dt*9);o.ph+=dt*v*2.6;o.m=1;
  // coincé : on repart d'une case libre voisine
  o.ct=(o.ct||0)+dt;if(o.ct>1.6){if(hypot(o.x-(o.cx??1e9),o.z-(o.cz??0))<.35){const q=caseProche(o.x,o.z);if(q){o.x=q[0]+(random()-.5)*.3;o.z=q[1]+(random()-.5)*.3}o.vt=0}o.cx=o.x;o.cz=o.z;o.ct=0}
  return false}
function caseProche(x,z){const{nx,nz,c,x0,z0,b}=NAV,i0=floor((x-x0)/c),j0=floor((z-z0)/c);for(let r=1;r<9;r++){const L=[];for(let u=-r;u<=r;u++)for(let w=-r;w<=r;w++){if(max(abs(u),abs(w))!=r)continue;const i=i0+u,j=j0+w;if(i<0||j<0||i>=nx||j>=nz||b[j*nx+i])continue;L.push([x0+(i+.5)*c,z0+(j+.5)*c])}if(L.length)return L[floor(random()*L.length)]}return null}
// tracé au sol jusqu'à un objectif, en contournant les bâtiments
function tracer(x,z,tx,tz,n){const D=champ(tx,tz);if(!D||vueLibre(x,z,tx,tz,1.2))return[[x,z],[tx,tz]];const L=[[x,z]],nx=NAV.nx;let k=idx(x,z);if(k<0)return[[x,z],[tx,tz]];for(let s=0;s<n&&D[k]>0;s++){let m=D[k],b=-1;const i=k%nx,j=(k-i)/nx;for(let u=-1;u<2;u++)for(let w=-1;w<2;w++){const q=(j+w)*nx+i+u;if(D[q]<m){m=D[q];b=q}}if(b<0)break;k=b;if(s%2)L.push([NAV.x0+(k%nx+.5)*NAV.c,NAV.z0+(floor(k/nx)+.5)*NAV.c])}return L}
// les gens s'écartent les uns des autres au lieu de se superposer
function ecarter(L,R=.62,k=.5){for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=a.x-b.x,dz=a.z-b.z;if(abs(dx)>R||abs(dz)>R)continue;const d2=dx*dx+dz*dz;if(d2>=R*R)continue;const d=sqrt(d2)||.01,f=(R-d)/d*k*.5,ux=d2<1e-4?random()-.5:dx*f,uz=d2<1e-4?random()-.5:dz*f,pa=a.m?1:.35,pb=b.m?1:.35;a.x+=ux*pa-(a.m?uz*.35:0);a.z+=uz*pa+(a.m?ux*.35:0);b.x-=ux*pb;b.z-=uz*pb}}
