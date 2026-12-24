'use strict';
/* ---------- SONS ET EFFETS ---------- */
let ac=null;const der={};
function son(k){if(!S.son||!ac||!enJeu)return;const t=ac.currentTime;if(t-(der[k]||-1)<({prend:.05,pose:.05,piece:.06,coup:.08,tir:.09,mort:.06}[k]||.1))return;der[k]=t;
  const n=(f,d,v,ty='sine',f2=f,dt=0)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+dt);o.frequency.exponentialRampToValueAtTime(max(20,f2),t+dt+d);g.gain.setValueAtTime(v,t+dt);g.gain.exponentialRampToValueAtTime(.0008,t+dt+d);o.connect(g).connect(ac.destination);o.start(t+dt);o.stop(t+dt+d)};
  const r=1+random()*.12;({prend:()=>n(420*r,.08,.05,'triangle',620),pose:()=>n(300*r,.07,.05,'triangle',210),piece:()=>n(980*r,.09,.035,'square',1300),coup:()=>n(170*r,.09,.13,'triangle',70),tir:()=>n(620*r,.08,.025,'sawtooth',180),mort:()=>n(200,.16,.05,'square',60),touche:()=>n(130,.18,.12,'sawtooth',55),
    porte:()=>{n(110,.28,.09,'sawtooth',160);n(70,.2,.1,'triangle',50,.16)},engin:()=>{n(140,1.1,.05,'sawtooth',90);n(420,.8,.03,'triangle',260,.1)},
    achat:()=>[523,659,784,1046].forEach((f,i)=>n(f,.16,.07,'triangle',f,i*.06)),alerte:()=>[330,247,330,247].forEach((f,i)=>n(f,.2,.08,'square',f,i*.2)),gagne:()=>[392,523,659,784].forEach((f,i)=>n(f,.22,.07,'triangle',f,i*.1)),perte:()=>[330,262,196].forEach((f,i)=>n(f,.28,.08,'sawtooth',f*.8,i*.16)),ere:()=>[262,392,523,659,784,1046,1318].forEach((f,i)=>n(f,.5,.07,'triangle',f,i*.12))}[k]||(()=>{}))()}
function voler(ty,x,y,z,to,fin){if(monde.vol.length>150){fin&&fin();return}monde.vol.push({ty,x,y,z,to,t:0,d:.28+random()*.1,fin})}
function eclats(x,y,z,n,k='eclat'){for(let i=0;i<n&&monde.part.length<220;i++)monde.part.push({k,x,y,z,vx:(random()-.5)*5,vy:2+random()*4,vz:(random()-.5)*5,t:.6,r:random()*6})}
function confettis(x,z,n){for(let i=0;i<n;i++)monde.part.push({k:'k'+i%4,x:x+(random()-.5)*4,y:1+random(),z:z+(random()-.5)*4,vx:(random()-.5)*6,vy:6+random()*5,vz:(random()-.5)*6,t:1.6,r:random()*6})}
function poussiere(x,z,s=1){if(monde.part.length<220)monde.part.push({k:'pou',x:x+(random()-.5)*.3,y:.12,z:z+(random()-.5)*.3,vx:(random()-.5)*1.2,vy:.7+random()*.6,vz:(random()-.5)*1.2,g:1.2,t:.5+random()*.2,r:0,s})}
function fumee(x,y,z,s=1){if(monde.part.length<220)monde.part.push({k:'fum',x:x+(random()-.5)*.15,y,z,vx:.55,vy:1.5+random()*.4,vz:-.2,g:-.3,t:1.5,r:0,s})}
const flot=Array.from({length:16},()=>{const e=document.createElement('b');$('flottants').append(e);return{e,t:0}});let fi=0;
function texte(s,x,y,z,c=''){const f=flot[fi=(fi+1)%16];f.t=1;f.x=x;f.y=y;f.z=z;f.e.textContent=s;f.e.className=c}
// les gains filent vers le compteur, en haut
const pcs=Array.from({length:26},()=>{const e=document.createElement('i');e.className='pc';$('vols').append(e);return e});let pi=0;
function versCompte(x,y,z,n){if(!enJeu||document.hidden)return;proj.set(x,y,z).project(cam);const a=borne((proj.x+1)/2,.02,.98)*innerWidth,b=borne((1-proj.y)/2,.05,.95)*hauteur(),r=$('orB').getBoundingClientRect(),X=r.left+18,Y=r.top+r.height/2;
  for(let i=0;i<n;i++){const e=pcs[pi=(pi+1)%26],u=a+(random()-.5)*60,v=b+(random()-.5)*50;e.animate([{transform:`translate(${a}px,${b}px) scale(.3)`,opacity:1},{transform:`translate(${u}px,${v}px) scale(1.1)`,opacity:1,offset:.25},{transform:`translate(${X}px,${Y}px) scale(.7)`,opacity:1}],{duration:560+i*45,easing:'cubic-bezier(.5,0,.75,.6)'}).onfinish=()=>{$('orB').animate([{transform:'scale(1.1)'},{transform:'none'}],{duration:130});son('piece')}}}
let toT;function toast(s,mal){const e=$('toast');e.textContent=s;e.className='on'+(mal==2?' petit':mal?' mal':'');clearTimeout(toT);toT=setTimeout(()=>e.className='',mal==2?2200:2900)}

/* ---------- BULLES : état des machines, commande en cours, demande ---------- */
const bulles={};
function matBulle(k,W,H,f){if(texD[k])return texD[k];const c=document.createElement('canvas');c.width=W;c.height=H;f(c.getContext('2d'),W,H);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return texD[k]=new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false})}
const fondBulle=(g,W,H,c='#f1e3c6',b='#2a1c12')=>{g.fillStyle=c;g.strokeStyle=b;g.lineWidth=7;g.lineJoin='round';g.beginPath();g.roundRect(8,8,W-16,H-34,24);g.fill();g.stroke();g.beginPath();g.moveTo(W/2-15,H-29);g.lineTo(W/2,H-7);g.lineTo(W/2+15,H-29);g.stroke();g.fill()};
function bulle(id){let s=bulles[id];if(!s||!s.parent){s=bulles[id]=new THREE.Sprite();s.renderOrder=9;scene.add(s);s.visible=false}return s}
const bulleManque=t=>matBulle('bm'+t,128,150,(g,W,H)=>{fondBulle(g,W,H);g.drawImage(vignettes[t],18,8,92,92);g.fillStyle='#c23b2c';g.beginPath();g.arc(98,30,19,0,7);g.fill();g.fillStyle='#fff';g.font='30px "Lilita One"';g.textAlign='center';g.fillText('?',98,41)});
const bullePlein=()=>matBulle('bp',128,150,(g,W,H)=>{fondBulle(g,W,H,'#e2452f','#5a140c');g.fillStyle='#fff';g.font='84px "Lilita One"';g.textAlign='center';g.fillText('!',64,90)});
function bulleCmd(){const M=monde,e=E(),s=bulle('cmd');if(!e.cmd){s.visible=false;return}const l=e.cmd.l,W=108*l.length+34,H=186;if(texD.cmd){texD.cmd.map.dispose();texD.cmd.dispose();delete texD.cmd}
  s.material=matBulle('cmd',W,H,g=>{fondBulle(g,W,H);l.forEach((q,i)=>{const x=17+i*108,ok=q.f>=q.n;g.globalAlpha=ok?.45:1;g.drawImage(vignettes[q.t],x+8,10,92,92);g.globalAlpha=1;g.textAlign='center';g.font='32px "Lilita One"';g.fillStyle=ok?'#2f9a34':'#2a1c12';g.fillText(ok?'OK':q.f+'/'+q.n,x+54,134)})});s.scale.set(W/H*2.1,2.1,1)}
let cvMode=null;function panneauMode(){const M=monde;if(!cvMode){cvMode=document.createElement('canvas');cvMode.width=256;cvMode.height=88;matMode.map=new THREE.CanvasTexture(cvMode);matMode.map.colorSpace=THREE.SRGBColorSpace;matMode.needsUpdate=true}
  const g=cvMode.getContext('2d');g.clearRect(0,0,256,88);g.textAlign='center';if(M.mode){g.drawImage(vignettes[M.mode.t],34,-3,94,94);g.fillStyle='#c23b2c';g.font='66px "Lilita One"';g.fillText('×'+(2+dec('mode')),178,68)}else{g.fillStyle='#5b3a24';g.font='50px "Lilita One"';g.fillText('Marché',128,62)}matMode.map.needsUpdate=true}

/* ---------- RENDU D'UNE IMAGE ---------- */
const proj=new V3();
function pile(k,n,x,z,h,mx=40,y0=.18){n=min(floor(n),mx);for(let i=0;i<n;i++){const c=i%4,e=floor(i/4);I[k].push(x+(c%2?.3:-.3),y0+e*h,z+(c>1?.27:-.27),e%2*.06,.92)}}
const ho=t=>H_OBJ[ere(S.ere).o[t][1]]||.38;
/* un personnage : corps, deux bras, deux jambes. bras : angle voulu, sinon balancement de marche */
function gens(o,k,b,s=1,bg=null,bd=null){const c=cos(o.ry),n=sin(o.ry),q=o.m?sin(o.ph):0,y=o.m?abs(cos(o.ph))*.07:0;I[k].push(o.x,y,o.z,o.ry,s);
  I[b].basc(o.x-c*.32*s,y+.95*s,o.z+n*.32*s,o.ry,bg??q*.8,s);I[b].basc(o.x+c*.32*s,y+.95*s,o.z-n*.32*s,o.ry,bd??-q*.8,s);
  I.jambe.basc(o.x-c*.13*s,y*.4+.36*s,o.z+n*.13*s,o.ry,-q*.75,s);I.jambe.basc(o.x+c*.13*s,y*.4+.36*s,o.z-n*.13*s,o.ry,q*.75,s)}
function barreVie(x,y,z,f,w,k){I.vieF.push(x,y,z,YAW,w,1,1);const c=cos(YAW),n=sin(YAW),d=(1-f)*w*.5;I[k].push(x-c*d+n*.05,y,z+n*d+c*.05,YAW,max(.02,f)*w,1,1)}
function dessiner(dt){const M=monde,t=M.temps,st=M.st;U.uT.value=t;ambianceLumiere(dt);
  // joueur
  const u=joueur.userData,b=J.bouge>.08?1:0,s=sin(J.ph),ko=J.ko>0;joueur.position.set(J.x,abs(cos(J.ph))*.08*b+(J.pres&&abs(J.pres.x-J.x)<1&&abs(J.pres.z-J.z)<1?.07:0),J.z);joueur.rotation.set(ko?-1.45:0,J.ry,0,'YXZ');u.jg.rotation.x=s*.85*b;u.jd.rotation.x=-s*.85*b;const pt=J.sac.length?1:0;
  u.bg.rotation.x=-s*.75*b;J.coup=max(0,J.coup-dt*3.2);const fr=J.frappe?1-borne(J.rec/(J.dur||.4),0,1):0;u.bd.rotation.x=J.coup>0?-2.5+2.6*pow(1-J.coup,2):J.frappe?-2.3+2*pow(fr,3):s*.75*b;u.outil.visible=J.frappe>0||J.coup>0||J.combat>0||!pt;u.corps.scale.y=1+sin(t*4)*.012;u.corps.rotation.y=J.coup>0?sin(J.coup*3)*.5:s*.08*b;u.corps.rotation.x=b*.06;
  if(!ko){let h=.72;const bx=-sin(J.ry)*.64,bz=-cos(J.ry)*.64,sw=b*.03;J.sac.forEach((ty,i)=>{if(i>55)return;const w=sin(J.ph*.5)*sw*i*.3;I['o'+ty].push(J.x+bx*(1+i*.01*b)+cos(J.ry)*w,h,J.z+bz*(1+i*.01*b)-sin(J.ry)*w,J.ry,.8);h+=ho(ty)*.8})}
  if(!ko&&(M.enn.length&&dehors()||J.pv<pvHeros()*.99))barreVie(J.x,2.35,J.z,J.pv/pvHeros(),1.35,'vieJ');
  for(const o of M.ouv){if(o.r=='po'&&transp()[1])continue;const p=o.b>0&&!o.f,c=o.f?-1.5+sin(t*11+o.ph)*.75:null;gens(o,o.k,'b_'+o.k,.95,p?-1.2:null,c??(p?-1.2:null));const sn=sin(o.ry),cs=cos(o.ry);
    if(o.f){const a=c;I.hache.basc(o.x+cs*.3+sn*-sin(a)*.33,.9-cos(a)*.33,o.z-sn*.3+cs*-sin(a)*.33,o.ry,a+PI/2,1.1)}
    const hh=ho(o.ty)*.72;for(let i=0;i<min(o.b,12);i++)I['o'+o.ty].push(o.x+sn*.46,.62+i*hh,o.z+cs*.46,o.ry,.72)}
  for(const c of M.clients){gens(c,'c'+c.k,'b_c',.88*c.s,c.ty!=null?-1.1:null,c.ty!=null?-1.1:null);if(c.ty!=null)I['o'+c.ty].push(c.x+sin(c.ry)*.42,.62,c.z+cos(c.ry)*.42,c.ry,.68*c.s)}
  for(let i=0;i<lv('so');i++){const x=posSol(i);gens({x,z:-9+(i>3?.5:0),ry:PI,ph:0,m:0},'so','b_so',.96,-.35,M.etat=='vague'?-1.45+max(0,(M.solT||0)-.5):-.5)}
  if(lv('caisse'))for(const k of M.marches)if(k.ouv){const a=k.cl%2;gens({x:k.pie.x+.1*M.mir,z:k.pie.z-.86,ry:0,ph:0,m:0},'cais','b_cais',.96,-.95+(k.txt>0?sin(t*13)*.28:0),-1.05+(k.txt>0?cos(t*12)*.28:0))}
  for(const n of M.noeuds){if(n.j)I.rond.push(n.x,.05,n.z,0,1);if(n.v>0){const k=n.s*(.72+.07*n.v);I['n'+n.r].push(n.x+sin(n.sec*20)*.07*n.sec,0,n.z,n.ry,k*(1+n.sec*.08),k*(1-n.sec*.1),k*(1+n.sec*.08))}else I['r'+n.r].push(n.x,0,n.z,n.ry,1)}
  for(const m of M.mach){const sp=bulle('m'+m.i);if(!m.ouv){sp.visible=false;continue}const q=MACH[m.i];pile('o'+q.e[0],m.n,m.ent[0].x,m.ent[0].z,ho(q.e[0])*.92);if(q.e[1]!=null)pile('o'+q.e[1],m.n2,m.ent[1].x,m.ent[1].z,ho(q.e[1])*.92);pile('o'+q.s,m.s,m.sor.x,m.sor.z,ho(q.s)*.92);
    const vi=cadence(m.i),tr=palierN(lv('m'+m.i)),ech0=1+.025*tr;m.vr=(m.vr||0)+((m.act?min(20,4+vi*5):0)-(m.vr||0))*min(1,dt*4);m.roue.rotation.y+=dt*m.vr;
    if(m.act){m.boum=max(0,(m.boum||0)-dt*6);m.g.scale.y=ech0*(1+m.boum*.05+sin(t*24)*.006);const f=m.prog,p=(a,b,k)=>a+(b-a)*k;q.e.forEach((ty,j)=>{const e=m.ent[j],k=f*.55+.12;I['o'+ty].push(p(e.x,m.x,k),.34,p(e.z,m.z,k),0,.72*(1-max(0,f-.8)*5))});const k=.42+.45*f;I['o'+q.s].push(p(m.x,m.sor.x,k),.34,p(m.z,m.sor.z,k),0,.72*min(1,f*5));
      const ch=m.g.userData.cheminee;if(ch&&random()<dt*(2+min(6,vi*1.6)))fumee(m.x+ch[0],ch[1],m.z+ch[2],.9);if(m.i==0&&S.ere<3&&random()<dt*vi*7)eclats(m.x+.5,1.2,m.z+.3,1)}else m.g.scale.y=ech0;
    const e=M.temps>10&&(S.ere>0||lv('po0')>0),et=!e?0:m.plein>.55?2:m.vide>.6&&(m.i==2||m.i==4||lv('bu'+m.i)>0)?1:0;sp.visible=et>0;if(et){sp.material=et==2?bullePlein():bulleManque(m.n<1?q.e[0]:q.e[1]??q.e[0]);sp.position.set(m.x,3.9+sin(t*3+m.i)*.08,m.z);sp.scale.set(1.15,1.35,1)}}
  for(const k of M.marches){if(!k.ouv)continue;let i=0;for(let ty=7;ty>=0;ty--)for(let n=0;n<min(k.s[ty],14)&&i<21;n++,i++)I['o'+ty].push(k.x-1.15+(i%7)*.38,.91+floor(i/7)*.22,k.z+.05,0,.6);const n=k.c>0?min(60,Math.ceil(k.c/ech()/4)):0;for(let j=0;j<n;j++)I.piece.push(k.pie.x+(j%4-1.5)*.42,.06+floor(j/12)*.09,k.pie.z+(floor(j/4)%3-1)*.42)}
  for(const n of M.enn){const g=n.st==0&&!n.m,y=g?abs(sin(n.fr||0))*.14:abs(sin(n.ph))*.13,a=(g?sin(n.fr||0)*.16:sin(n.ph)*.1)+(n.saut>0?-.5*sin(n.saut*10):0),k=n.fl>0?1.12:1;if(n.vol)I.volE.basc(n.x,(n.y||0)-1,n.z,n.ry,sin(t*8+n.px)*.12,n.s*k);else{I.enn.basc(n.x,y,n.z,n.ry,a,n.s*k);const q=TYPE[n.bo?'n':n.ty||'n'].c,ge=n.gel>0;I.enn.teindre(ge?.6:q[0],ge?1.2:q[1],ge?1.8:q[2])}if(n.pv<n.mx)barreVie(n.x,2.15*n.s+(n.vol?1.3:0),n.z,n.pv/n.mx,n.bo?2.2:1,'vieE')}
  for(const p of M.tirE)I.balle.push(p.x+(p.X-p.x)*p.t,p.y+(p.Y-p.y)*p.t+sin(p.t*PI)*1.2,p.z+(p.Z-p.z)*p.t,t*9,1.3);
  for(const p of M.proj)if(p.id!=null){const f=p.arc?sin(borne(hypot(p.x-p.x0,p.z-p.zz)/(hypot(p.c.x-p.x0,p.c.z-p.zz)||1),0,1)*PI)*p.arc*.6:0;I.mun.basc(p.x,p.y+f,p.z,atan2(p.c.x-p.x,p.c.z-p.z),p.id==0||p.id==4?.12:p.r*.4,1);if(p.id==4&&random()<.5)fumee(p.x,p.y+f,p.z,.6)}else p.h&&st<3?I.hache.basc(p.x,p.y,p.z,atan2(p.c.x-p.x,p.c.z-p.z),p.r,1.25):I.balle.push(p.x,p.y,p.z,t*9,1.1);
  for(const p of M.part)I[p.k]&&I[p.k].push(p.x,p.y,p.z,p.r,p.k=='fum'?(.5+(1.5-p.t)*.9)*min(1,p.t*2.4)*p.s:p.k=='pou'?(.45+(.6-p.t)*1.1)*min(1,p.t*4)*p.s:min(1,p.t*2));
  for(const v of M.vol){const T=v.to,k=v.t,y=T.y??1.4;I[v.ty].push(v.x+(T.x-v.x)*k,v.y+(y-v.y)*k+sin(k*PI)*1.2,v.z+(T.z-v.z)*k,k*6,.8)}
  // porte, tours, engins, animations de pose
  if(M.battants){const a=1.75*M.porteO,k=M.etat=='vague'&&M.enn.some(n=>n.fr&&!n.m&&n.st==0)?sin(t*50)*.03:0;M.battants[0].rotation.y=a+k;M.battants[1].rotation.y=-a-k}
  for(const q of M.tours){q.rec=max(0,(q.rec||0)-dt*5);q.tete.position.x=sin(q.tete.rotation.y)*q.rec*.16;q.tete.position.z=cos(q.tete.rotation.y)*q.rec*.16}
  if(M.engin)for(const[r,a,v]of M.engin.userData.tourne)r.rotation[a]+=v*dt;
  {const sp=bulle('cmd'),v=M.cmd?.etat=='pose'&&!!E().cmd;sp.visible=v;if(v)sp.position.set(M.aire.x+(st<=1?1.7:0),st<=1?2.2:3.7+sin(t*2)*.06,M.aire.z+(st<=1?1:0))}
  dessinerMeca(dt);dessinerDefenses(dt);animerVie(dt);
  M.anim=M.anim.filter(a=>{a.t+=dt*2.6;const k=a.t>=1?1:1+sin(a.t*PI*2.2)*.25*(1-a.t)-.5*pow(1-a.t,4);a.g.scale.setScalar(a.b*k);return a.t<1&&a.g.parent});
  // flèche d'objectif
  const o=M.obj;fleche.visible=!!(o&&o.p&&!(o.or&&o.f<o.n)&&M.etat!='vague');if(fleche.visible){fleche.position.set(o.p.x,(o.p.sec!=null?3.4:o.p.k=='ent'||o.p.k=='sor'?2.3:1.4)+sin(t*5)*.25,o.p.z);fleche.rotation.y=YAW;if(hypot(o.p.x-J.x,o.p.z-J.z)>3.2){M.trT=(M.trT||0)-dt;if(M.trT<=0||M.trP!=o.p){M.trT=.25;M.trP=o.p;NAV.budget=max(1,NAV.budget);M.tr=tracer(J.x,J.z,o.p.x,o.p.z,22)}
      let r=1.1+(t*1.6%1)*.6,n=0,a=[J.x,J.z];for(let i=1;i<M.tr.length&&n<6;i++){const b=M.tr[i],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);while(r<=l&&n<6){if(hypot(o.p.x-a[0]-dx*r/l,o.p.z-a[1]-dz*r/l)<1.1)break;I.chev.push(a[0]+dx*r/l,.16,a[1]+dz*r/l,atan2(-dx,-dz)+PI,1);n++;r+=.6}r-=l;a=b}}}
  // dalles : de vrais boutons, qui s'enfoncent sous le pied
  for(const q of pads.values()){const ap=q.sur>0?1:0;q.h+=((ap?.02:.1)-q.h)*min(1,dt*14);const k=q.taille*(q.ok?1+sin(t*5)*.025:1);q.mesh.position.set(q.x,q.h+.056,q.z);q.mesh.scale.set(k,1,k);I.socle.push(q.x,q.h,q.z,0,k*1.03,1,k*1.03);I.socle.teindre(q.col.r,q.col.g,q.col.b)}
  for(const k in I)I[k].fin();
  // caméra
  zoomV+=(zoom-zoomV)*min(1,dt*5);const kk=min(1,dt*6),ho2=ko?0:1;cible.x+=(J.x-cible.x)*kk*ho2;cible.z+=(J.z-(dehors()?1.6:.6)-cible.z)*kk*ho2;const dist=distBase*zoomV,ph=PITCH+.05*(zoomV-1);cam.position.set(cible.x+sin(YAW)*cos(ph)*dist,sin(ph)*dist,cible.z+cos(YAW)*cos(ph)*dist);cam.lookAt(cible.x,0,cible.z);scene.fog.near=dist*1.12;scene.fog.far=dist*2.05;
  // semis visibles, rafraîchis de temps en temps
  M.vueT=(M.vueT||0)-dt;if(M.vueT<=0||hypot(cible.x-(M.vx??1e9),cible.z-M.vz)>2.5){M.vueT=.5;M.vx=cible.x;M.vz=cible.z;const W=dist*Math.tan(cam.fov*PI/360)*cam.aspect+9*zoomV+6;for(const s2 of M.semisV)s2.vue(cible.x-W,cible.x+W,cible.z-31*zoomV-4,cible.z+17*zoomV+4)}
  // soleil : carte d'ombre calée sur sa grille pour ne pas scintiller
  const L=15.5*zoomV+6;if(abs(L-zoomO)>zoomO*.08){zoomO=L;const c=soleil.shadow.camera;c.left=c.bottom=-L;c.right=c.top=L;c.near=1;c.far=70+L*3;c.updateProjectionMatrix()}
  const tx=2*zoomO/soleil.shadow.mapSize.x,T=soleil.target.position.set(cible.x,0,cible.z-5*zoomV),a=T.dot(LX),b2=T.dot(LY);T.addScaledVector(LX,round(a/tx)*tx-a).addScaledVector(LY,round(b2/tx)*tx-b2);soleil.position.copy(T).addScaledVector(LD,36+zoomO*1.4);
  if(M.fondSpatial){M.fondSpatial[0].position.x=cible.x*.82-26*M.mir;M.fondSpatial[0].position.z=cible.z*.82-26;M.fondSpatial[1].position.x=cible.x*.9;M.fondSpatial[1].position.z=cible.z*.9}
  for(const f of flot){if(f.t<=0)continue;f.t-=dt*.95;f.y+=dt*1.5;proj.set(f.x,f.y,f.z).project(cam);const Y=(1-proj.y)/2*hauteur();f.e.style.transform=`translate(${(proj.x+1)/2*innerWidth}px,${Y}px) translate(-50%,-50%) scale(${min(1,(1.05-f.t)*7)})`;f.e.style.opacity=Y<hautHud?0:max(0,min(1,f.t*2.5))}
  rendu.info.reset();if(S.eff&&POST.ok&&Q.n<3)rendreAvecEffets(rendu,scene,cam);else{rendu.setRenderTarget(null);rendu.render(scene,cam)}}
