'use strict';
/* ---------- MATIÈRES, SOL, EAU, LUMIÈRE ET EFFETS D'IMAGE ---------- */
const U={uT:{value:0},uBruit:{value:null},uNuit:{value:0},uNuage:{value:1},uHaut:{value:new THREE.Color(0xbfe3ff)},uBas:{value:new THREE.Color(0x8a7a60)}};

/* Courbe d'image commune, appliquée dans chaque matière : hautes lumières douces, couleurs franches */
THREE.ShaderChunk.tonemapping_fragment=`#if defined(PHONG)||defined(GRADE)
{ vec3 x=max(gl_FragColor.rgb,0.)*.86; x=(x*(2.2*x+.06))/(x*(2.05*x+.62)+.13);
  float l=dot(x,vec3(.3,.59,.11)); gl_FragColor.rgb=max(mix(vec3(l),x,1.05),0.); }
#endif`;

/* Bruit raccordable, calculé une fois : R grandes taches, G détail, B grain */
function bruitCPU(per,seed){const r=graine(seed),t=new Float32Array(per*per);for(let i=0;i<t.length;i++)t[i]=r();
  return(x,y)=>{x=(x%1+1)%1*per;y=(y%1+1)%1*per;const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),i1=(i+1)%per,j1=(j+1)%per,ii=i%per,jj=j%per;
    const p=t[jj*per+ii],q=t[jj*per+i1],s=t[j1*per+ii],w=t[j1*per+i1];return(p+(q-p)*a)*(1-b)+(s+(w-s)*a)*b}}
(function(){const n=256,d=new Uint8Array(n*n*4),A=[4,8,16,32].map((p,i)=>bruitCPU(p,11+i)),B=[16,32,64,128].map((p,i)=>bruitCPU(p,31+i)),C=[64,128].map((p,i)=>bruitCPU(p,51+i));
  const f=(L,x,y)=>{let s=0,k=1,t=0;for(const b of L){s+=b(x,y)*k;t+=k;k*=.52}return borne((s/t-.5)*1.9+.5,0,1)};
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=(j*n+i)*4,x=i/n,y=j/n;d[o]=f(A,x,y)*255;d[o+1]=f(B,x,y)*255;d[o+2]=f(C,x,y)*255;d[o+3]=255}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;U.uBruit.value=t})();

/* Matière des objets. L'alpha de la couleur de sommet code la matière :
   1 mat · .8 métal brillant · .6 feuillage (bouge au vent) · .25 vitre (s'allume la nuit) · 0 lumière */
const VERT_PARS='uniform float uT;varying vec3 vMonde;varying float vMat;varying vec3 vNM;\n';
const FRAG_PARS='uniform sampler2D uBruit;uniform float uT,uNuit,uNuage;uniform vec3 uHaut,uBas;varying vec3 vMonde;varying float vMat;varying vec3 vNM;\n';
const VERT_FIN=`{vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
vMonde=(modelMatrix*wp).xyz;}`;
const NUAGE=`float nua=texture2D(uBruit,vMonde.xz*.0105+vec2(uT*.0055,uT*.0035)).r;diffuseColor.rgb*=mix(1.,mix(.74,1.06,smoothstep(.36,.62,nua)),uNuage*(1.-uNuit));`;
const LUMFIN=`vec3 vV=normalize(vViewPosition),upV=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
float fr=pow(1.-saturate(dot(normal,vV)),3.2);vec3 env=mix(uBas,uHaut,smoothstep(-.3,.75,dot(reflect(-vV,normal),upV)));`;
function habiller(mat,cle,vs,fs){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U,mat.userData.u||{});
    s.vertexShader=VERT_PARS+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+VERT_FIN);
    s.fragmentShader=FRAG_PARS+s.fragmentShader;vs&&(s.vertexShader=vs(s.vertexShader));fs&&(s.fragmentShader=fs(s.fragmentShader))};
  mat.customProgramCacheKey=()=>cle;return mat}
const vsObjet=v=>v.replace('#include <begin_vertex>',`#include <begin_vertex>
vMat=color.a;vNM=vec3(0.,1.,0.);
if(color.a>.5&&color.a<.7){
#ifdef USE_INSTANCING
vec3 pie=instanceMatrix[3].xyz;
#else
vec3 pie=modelMatrix[3].xyz;
#endif
float ph=pie.x*.55+pie.z*.4;float am=.016*position.y*position.y/(1.+position.y*.35)+.012*position.y;
transformed.x+=(sin(uT*1.5+ph)+.45*sin(uT*3.7+ph*2.+position.z*2.))*am;transformed.z+=cos(uT*1.2+ph*1.3)*am*.7;}`);
const fsObjet=f=>f.replace('#include <color_fragment>',`#include <color_fragment>
diffuseColor.a=1.;vec3 brute=diffuseColor.rgb;diffuseColor.rgb*=mix(mix(vec3(.56,.55,.68),vec3(1.),smoothstep(-.12,.8,vMonde.y)),vec3(1.),vMat>.5&&vMat<.7?.75:0.);`+NUAGE)
 .replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
float met=step(.7,vMat)*step(vMat,.9);specularStrength=mix(.55,3.2,met);`)
 .replace('#include <opaque_fragment>',LUMFIN+`outgoingLight+=env*(fr*.3+met*(.12+brute*.25))*mix(1.,.45,uNuit);
if(vMat<.1)outgoingLight=brute*1.75;else if(vMat<.4)outgoingLight+=brute*(.06+uNuit*1.7);
#include <opaque_fragment>`);
const matG=habiller(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x2c2c2c,shininess:26}),'objet',vsObjet,fsObjet);
const matGlow=new THREE.MeshBasicMaterial({vertexColors:true,fog:false});
const matVerre=new THREE.MeshPhongMaterial({color:0xcfefff,transparent:true,opacity:.26,shininess:90,specular:0xffffff,depthWrite:false});

/* ---------- SOL ---------- */
// Textures de sol dessinées en code, raccordables ; chacune couvre 6 unités
const hx=(c,f=0)=>'#'+new THREE.Color(f?teinteT(c,f):c).getHexString(),teinteT=(c,f)=>{const k=new THREE.Color(c);return f<0?k.multiplyScalar(1+f):k.lerp(new THREE.Color(0xffffff),f)};
function texSol(type,c,seed){const W=512,cv=document.createElement('canvas');cv.width=cv.height=W;const g=cv.getContext('2d'),al=graine(seed);
  const n=(a,b)=>a+(b-a)*al(),tu=(x,y,r,f)=>{for(const dx of x<r?[0,W]:x>W-r?[0,-W]:[0])for(const dy of y<r?[0,W]:y>W-r?[0,-W]:[0]){g.save();g.translate(x+dx,y+dy);f();g.restore()}};
  const pts=(k,a,b,fs)=>{for(let i=0;i<k;i++){const r=n(a,b),x=al()*W,y=al()*W,q=al();tu(x,y,r*2,()=>fs(r,q))}};
  g.fillStyle=hx(c);g.fillRect(0,0,W,W);
  const taches=(k,a,b,f)=>pts(k,a,b,(r,q)=>{const h=g.createRadialGradient(0,0,0,0,0,r),t=hx(c,q<.5?-f:f);h.addColorStop(0,t+'66');h.addColorStop(1,t+'00');g.fillStyle=h;g.fillRect(-r,-r,2*r,2*r)});
  const cailloux=(k,a,b,f=.2)=>pts(k,a,b,(r,q)=>{g.rotate(q*6);g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(1.5,2,r*1.15,r*.85,0,0,7);g.fill();g.fillStyle=hx(c,-.1+q*f*.6);g.beginPath();g.ellipse(0,0,r,r*.75,0,0,7);g.fill();g.fillStyle=hx(c,f);g.beginPath();g.ellipse(-r*.25,-r*.25,r*.5,r*.32,0,0,7);g.fill()});
  if(type=='herbe'){taches(26,40,110,.13);pts(2600,5,12,(r,q)=>{g.rotate((q-.5)*1.1);g.strokeStyle=hx(c,q<.45?-.05-q*.28:(q-.45)*.32);g.lineWidth=2.4;g.lineCap='round';g.globalAlpha=.55;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.2,-r*.6,r*.45*(q-.5),-r);g.stroke()});g.globalAlpha=1}
  else if(type=='terre'){taches(30,30,100,.12);g.globalAlpha=.5;pts(900,1,3,(r,q)=>{g.fillStyle=hx(c,q<.5?-.18:.2);g.fillRect(0,0,r,r)});g.globalAlpha=1;cailloux(46,3,8)}
  else if(type=='sable'){taches(20,50,130,.1);g.globalAlpha=.35;for(let y=0;y<16;y++){g.strokeStyle=hx(c,y%2?-.14:.16);g.lineWidth=5;g.beginPath();for(let x=0;x<=W;x+=16)g.lineTo(x,y*32+16+sin(x/W*PI*4+y)*7+sin(x/W*PI*2+y*2)*6);g.stroke()}g.globalAlpha=1;cailloux(18,3,7)}
  else if(type=='paves'||type=='brique'){const L=type=='brique'?16:10,h=W/L;g.fillStyle=hx(c,-.36);g.fillRect(0,0,W,W);for(let j=0;j<L;j++){const k=type=='brique'?8:9,w=W/k;for(let i=0;i<k;i++){const x=(i+(j%2)*.5)*w,q=al(),m=3;for(const dx of[0,-W]){g.fillStyle=hx(c,(q-.5)*.24);g.beginPath();g.roundRect(x+dx+m,j*h+m,w-2*m,h-2*m,type=='brique'?4:13);g.fill();g.fillStyle=hx(c,.22)+'';g.globalAlpha=.4;g.beginPath();g.roundRect(x+dx+m+4,j*h+m+3,w-2*m-10,5,3);g.fill();g.globalAlpha=1}}}taches(10,60,120,.12)}
  else if(type=='dalles'||type=='asphalte'){if(type=='dalles'){const k=4,w=W/k;for(let j=0;j<k;j++)for(let i=0;i<k;i++){g.fillStyle=hx(c,(al()-.5)*.1);g.fillRect(i*w,j*w,w,w);g.fillStyle=hx(c,.2);g.globalAlpha=.5;g.fillRect(i*w+3,j*w+3,w-6,4);g.fillRect(i*w+3,j*w+3,4,w-6);g.globalAlpha=1;g.strokeStyle=hx(c,-.28);g.lineWidth=4;g.strokeRect(i*w,j*w,w,w)}}taches(22,30,90,.12);g.globalAlpha=.4;pts(1500,1,2.6,(r,q)=>{g.fillStyle=hx(c,q<.5?-.22:.22);g.fillRect(0,0,r,r)});g.globalAlpha=1}
  else if(type=='metal'||type=='hexa'){if(type=='metal'){const k=4,w=W/k;for(let j=0;j<k;j++)for(let i=0;i<k;i++){if(al()<.25&&i%2==0){g.fillStyle=hx(c,(al()-.5)*.14);g.fillRect(i*w,j*w,w*2,w)}else{g.fillStyle=hx(c,(al()-.5)*.14);g.fillRect(i*w,j*w,w,w)}g.strokeStyle=hx(c,-.34);g.lineWidth=5;g.strokeRect(i*w,j*w,w,w);g.strokeStyle=hx(c,.24);g.lineWidth=2;g.strokeRect(i*w+5,j*w+5,w-10,w-10);g.fillStyle=hx(c,-.3);for(const a of[14,w-14])for(const b of[14,w-14]){g.beginPath();g.arc(i*w+a,j*w+b,3.4,0,7);g.fill()}if(al()<.18){g.fillStyle=hx(c,-.26);for(let q=0;q<5;q++)g.fillRect(i*w+30,j*w+36+q*12,w-60,6)}}}
      else{const h=W/8,w=W/7;for(let j=-1;j<9;j++)for(let i=-1;i<8;i++){const x=(i+(j&1)*.5)*w,y=j*h,r=h*.62;g.fillStyle=hx(c,(graine(((i+7)%7)*13+((j+8)%8)*7+seed)()-.5)*.26);g.beginPath();for(let a=0;a<6;a++)g.lineTo(x+cos(a*PI/3+PI/6)*r*1.02,y+sin(a*PI/3+PI/6)*r*1.06);g.closePath();g.fill();g.strokeStyle=hx(c,-.3);g.lineWidth=4;g.stroke()}}taches(12,50,120,.1)}
  else if(type=='regolithe'){taches(30,30,110,.12);pts(60,6,24,(r,q)=>{g.fillStyle=hx(c,-.16);g.globalAlpha=.55;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.strokeStyle=hx(c,.25);g.lineWidth=r*.22;g.beginPath();g.arc(0,0,r,PI*.1,PI*.95);g.stroke();g.globalAlpha=1});g.globalAlpha=.5;pts(1200,1,3,(r,q)=>{g.fillStyle=hx(c,q<.5?-.2:.22);g.fillRect(0,0,r,r)});g.globalAlpha=1;cailloux(26,2,7)}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

// Masque du sol : R = zone travaillée, G = route/place, B = ombre au pied des objets
const MASQ={n:768,x:-60,z:-44,w:120,h:120};
const cvMasque=document.createElement('canvas');cvMasque.width=cvMasque.height=MASQ.n;const gM=cvMasque.getContext('2d',{willReadFrequently:true});
const texMasque=new THREE.CanvasTexture(cvMasque);texMasque.colorSpace=THREE.NoColorSpace;texMasque.generateMipmaps=false;texMasque.minFilter=THREE.LinearFilter;texMasque.flipY=false;
const uSol={uMasque:{value:texMasque},uM:{value:new THREE.Vector4(MASQ.x,MASQ.z,MASQ.w,MASQ.h)},tSol:{value:null},tTerre:{value:null},tRoute:{value:null},uRoc:{value:new THREE.Color()},uRive:{value:new THREE.Color()},uLigne:{value:new THREE.Color()},uOrg:{value:1},uSec:{value:new THREE.Color(1,1,1)}};
const matSol=new THREE.MeshPhongMaterial({color:0xffffff,specular:0x0a0a0a,shininess:8});matSol.userData.u=uSol;
habiller(matSol,'sol',v=>v.replace('#include <begin_vertex>','#include <begin_vertex>\nvMat=1.;vNM=normalize(mat3(modelMatrix)*normal);'),
 f=>'uniform sampler2D uMasque,tSol,tTerre,tRoute;uniform vec4 uM;uniform vec3 uRoc,uRive,uLigne,uSec;uniform float uOrg;\n'+f.replace('#include <color_fragment>',`
vec2 p=vMonde.xz;vec4 b1=texture2D(uBruit,p*.085),b2=texture2D(uBruit,p*.019+.37);float b3=texture2D(uBruit,p*.27).g;
vec3 m=texture2D(uMasque,(p-uM.xy)/uM.zw).rgb;vec2 dm=step(uM.xy,p)*step(p,uM.xy+uM.zw);m*=dm.x*dm.y;
float gr=((b1.g-.5)*.62+(b3-.5)*.34)*uOrg;
vec3 cS=texture2D(tSol,p/6.).rgb*mix(.8,1.16,b2.r);cS=mix(cS,cS*uSec*1.06,smoothstep(.4,.95,b2.g)*uOrg*.42);
vec3 cT=texture2D(tTerre,p/6.+.31).rgb*mix(.88,1.1,b2.g),cR=texture2D(tRoute,p/6.).rgb*mix(.9,1.08,b2.r);
float vT=m.r+gr*step(.02,m.r),vR=m.g+gr*.6*step(.02,m.g);
float kT=smoothstep(.30,.35,vT),kR=smoothstep(.34,.39,vR);
cS*=1.+.16*smoothstep(.14,.30,vT)*(1.-kT)*uOrg;
cT*=1.-.30*(1.-smoothstep(.35,.62,vT))*mix(.35,1.,uOrg);
cR*=1.-.26*(1.-smoothstep(.39,.6,vR))*mix(.35,1.,uOrg);
vec3 c=mix(mix(cS,cT,kT),cR,kR);
c=mix(c,uLigne,(1.-uOrg)*(smoothstep(.24,.28,vT)*(1.-smoothstep(.32,.36,vT))*(1.-kR))*.8);
float pente=1.-vNM.y;c=mix(c,uRoc*mix(.72,1.22,b1.r)*mix(.85,1.1,step(.5,fract(vMonde.y*.9+b1.g*.7))),smoothstep(.13,.24,pente+(b1.g-.5)*.08));
c=mix(c,uRive*mix(.85,1.1,b1.g),smoothstep(-.02,-.3,vMonde.y+(b1.g-.5)*.2)*(1.-smoothstep(.13,.3,pente)*.5));
c*=mix(vec3(1.),vec3(.44,.43,.58),clamp(m.b,0.,1.));
diffuseColor.rgb=c;`+NUAGE));

/* ---------- EAU, LAVE ---------- */
const uEau={uPeu:{value:new THREE.Color()},uProf:{value:new THREE.Color()},uEcume:{value:new THREE.Color()},uFeu:{value:0},uC:{value:1}};
const matEau=new THREE.ShaderMaterial({fog:true,uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),U,uEau),
 vertexShader:`attribute float prof;varying float vP;varying vec3 vMonde;
#include <fog_pars_vertex>
void main(){vP=prof;vec4 w=modelMatrix*vec4(position,1.);vMonde=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
 fragmentShader:`uniform sampler2D uBruit;uniform float uT,uNuit,uNuage,uFeu,uC;uniform vec3 uPeu,uProf,uEcume,uHaut;varying float vP;varying vec3 vMonde;
#include <common>
#include <fog_pars_fragment>
void main(){vec2 p=vMonde.xz;float k=uT*uC;
float a=texture2D(uBruit,p*vec2(.030,.055)+vec2(k*.016,k*.004)).g,b=texture2D(uBruit,p*vec2(.05,.08)+vec2(k*.026,-k*.009)+.5).g,v=a+b;
vec3 c=mix(uPeu,uProf,smoothstep(.08,.85,vP+(v-1.)*.5));
float l=1.-smoothstep(.0,.045,abs(v-1.02));c=mix(c,uEcume,l*.32*smoothstep(.0,.35,vP));
float l2=1.-smoothstep(.0,.03,abs(v-1.32));c=mix(c,uEcume,l2*.4);
float e=vP+(v-1.)*.28+.035*sin(uT*1.6+p.x*1.1);c=mix(c,uEcume,(1.-smoothstep(.05,.12,e))*.92+ (1.-smoothstep(.0,.03,abs(e-.21)))*.55);
float s=texture2D(uBruit,p*.13+vec2(k*.05,k*.03)).b*texture2D(uBruit,p*.17-vec2(k*.04,0.)).b;c+=vec3(1.,.97,.85)*smoothstep(.5,.62,s)*.55*(1.-uFeu);
float nua=texture2D(uBruit,p*.0105+vec2(uT*.0055,uT*.0035)).r;c*=mix(1.,mix(.78,1.05,smoothstep(.36,.62,nua)),uNuage*(1.-uNuit));
c=mix(c*mix(vec3(1.),vec3(.34,.42,.66),uNuit),c*1.5,uFeu);
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
#include <fog_fragment>
}`});
Object.assign(matEau.uniforms,U,uEau);

/* ---------- PLANÈTE ET NÉBULEUSE (ères spatiales) ---------- */
const matPlanete=new THREE.ShaderMaterial({uniforms:Object.assign({cA:{value:new THREE.Color()},cB:{value:new THREE.Color()},cN:{value:new THREE.Color()},uBande:{value:0}},U),
 vertexShader:'varying vec3 vN,vO;varying vec3 vW;void main(){vO=normalize(position);vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`uniform sampler2D uBruit;uniform float uT,uBande;uniform vec3 cA,cB,cN;varying vec3 vN,vO,vW;
#include <common>
float tri(vec3 q,float s){vec3 w=abs(vO);w/=w.x+w.y+w.z;return texture2D(uBruit,q.yz*s).r*w.x+texture2D(uBruit,q.xz*s).r*w.y+texture2D(uBruit,q.xy*s).r*w.z;}
void main(){float n=tri(vO,.55)*.65+tri(vO,1.7)*.35;float t=smoothstep(.49,.53,n);
if(uBande>.5){t=smoothstep(.3,.7,sin(vO.y*16.+n*7.)*.5+.5);}
vec3 c=mix(cA*mix(.75,1.15,n),cB*mix(.7,1.2,tri(vO,3.1)),t);
float nu=tri(vO+vec3(uT*.0016,0.,uT*.001),.9)*.6+tri(vO,2.6)*.4;c=mix(c,vec3(1.),smoothstep(.55,.7,nu)*.8*(1.-uBande));
vec3 L=normalize(vec3(-.6,.65,.35)),V=normalize(cameraPosition-vW);float d=max(dot(vN,L),0.);
c*=.08+1.15*pow(d,.8);float f=pow(1.-max(dot(vN,V),0.),2.6);c+=cN*f*(.25+d)*1.6;
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});
const matHalo=new THREE.ShaderMaterial({uniforms:{cN:matPlanete.uniforms.cN},transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,
 vertexShader:'varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'uniform vec3 cN;varying vec3 vN,vW;void main(){vec3 V=normalize(cameraPosition-vW);float f=pow(max(dot(-vN,V),0.),3.);gl_FragColor=vec4(cN*f*2.2,f);}'});
const matNebuleuse=new THREE.ShaderMaterial({uniforms:Object.assign({c1:{value:new THREE.Color()},c2:{value:new THREE.Color()},c0:{value:new THREE.Color()}},U),depthWrite:false,
 vertexShader:'varying vec2 vU;void main(){vU=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D uBruit;uniform float uT;uniform vec3 c0,c1,c2;varying vec2 vU;
void main(){vec2 p=vU*.0034;float w=texture2D(uBruit,p*.7+uT*.0006).r;float a=texture2D(uBruit,p+w*.22).r,b=texture2D(uBruit,p*1.9-w*.3+.4).r,d=texture2D(uBruit,p*4.).g;
vec3 c=c0+c1*smoothstep(.42,.85,a)*(.55+.5*d)+c2*smoothstep(.5,.9,b)*(.5+.6*d);
vec2 g=vU*.55;vec2 i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5);float e=smoothstep(.14*h,.0,length(f+vec2(fract(h*17.)-.5,fract(h*31.)-.5)*.7))*step(.86,h)*(.6+.4*sin(uT*2.*h+h*40.));
c+=vec3(1.,.96,.9)*e*1.5;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});

/* ---------- EFFETS D'IMAGE : lueurs, flou de maquette en haut et en bas, vignette ---------- */
const POST={ok:true,rt:null,q1:null,q2:null,scene:new THREE.Scene(),cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1)};
{const vs='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 vU;\n'+f,depthTest:false,depthWrite:false});
 POST.reduire=M({t:{value:null},p:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.)*2.-1.,float(i/2)*2.-1.);c+=texture2D(t,vU+o*p).rgb;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c,smoothstep(.86,1.,l));}`);
 POST.flou=M({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,vU)*.196;c+=(texture2D(t,vU+d*1.41)+texture2D(t,vU-d*1.41))*.2969;c+=(texture2D(t,vU+d*3.29)+texture2D(t,vU-d*3.29))*.0945;c+=(texture2D(t,vU+d*5.2)+texture2D(t,vU-d*5.2))*.0106;gl_FragColor=c;}`);
 POST.fin=M({t:{value:null},b:{value:null},h:{value:.2},lu:{value:.5},vi:{value:.3}},`uniform sampler2D t,b;uniform float h,lu,vi;void main(){vec3 c=texture2D(t,vU).rgb;vec4 f=texture2D(b,vU);
  float k=max(smoothstep(1.-h*1.5,1.,vU.y),smoothstep(.13,-.05,vU.y)*.8);c=mix(c,f.rgb,k*.92);c+=f.rgb*f.a*lu;
  vec2 q=vU-.5;c*=1.-vi*smoothstep(.18,.62,dot(q,q)*1.6);
  gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`);
 POST.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),POST.fin);POST.quad.frustumCulled=false;POST.scene.add(POST.quad)}
function postTaille(r,w,h){for(const k of['rt','q1','q2'])POST[k]?.dispose();const o={colorSpace:THREE.SRGBColorSpace,depthBuffer:false,generateMipmaps:false};
  POST.rt=new THREE.WebGLRenderTarget(w,h,{...o,depthBuffer:true,samples:4});const a=max(2,w>>2),b=max(2,h>>2);POST.q1=new THREE.WebGLRenderTarget(a,b,o);POST.q2=new THREE.WebGLRenderTarget(a,b,o);
  POST.reduire.uniforms.p.value.set(1/w,1/h);POST.a=1/a;POST.b=1/b;
  try{r.setRenderTarget(POST.rt);const g=r.getContext();POST.ok=g.checkFramebufferStatus(g.FRAMEBUFFER)==g.FRAMEBUFFER_COMPLETE;r.setRenderTarget(null)}catch(e){POST.ok=false}}
function rendreAvecEffets(r,scene,cam){const P=POST,pas=(m,cible)=>{P.quad.material=m;r.setRenderTarget(cible);r.render(P.scene,P.cam)};
  r.setRenderTarget(P.rt);r.render(scene,cam);P.appels=r.info.render.calls;P.tri=r.info.render.triangles;
  const om=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;
  P.reduire.uniforms.t.value=P.rt.texture;pas(P.reduire,P.q1);
  P.flou.uniforms.t.value=P.q1.texture;P.flou.uniforms.d.value.set(P.a,0);pas(P.flou,P.q2);P.flou.uniforms.t.value=P.q2.texture;P.flou.uniforms.d.value.set(0,P.b);pas(P.flou,P.q1);
  P.flou.uniforms.t.value=P.q1.texture;P.flou.uniforms.d.value.set(P.a*2,0);pas(P.flou,P.q2);P.flou.uniforms.t.value=P.q2.texture;P.flou.uniforms.d.value.set(0,P.b*2);pas(P.flou,P.q1);
  P.fin.uniforms.t.value=P.rt.texture;P.fin.uniforms.b.value=P.q1.texture;pas(P.fin,null);r.shadowMap.autoUpdate=om}
