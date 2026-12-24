/* ---------- LA DANSE DU DÉPART : 20 secondes de mouvement devant la caméra pour changer de monde ----------
   Le mouvement se mesure sur l'appareil, en comparant deux petites images grises de suite (36 x 48 points).
   La danse est filmée en mémoire. À la fin, le joueur choisit : l'envoyer lui-même avec le partage du téléphone, ou l'effacer. */
const DANSE=20,DW=36,DH=48,DN=DW*DH;
const danse={on:0,fini:null,flux:null,t:0,n:0,mode:'',prec:null,cour:new Float32Array(DN),act:new Uint8Array(DN),zones:[0,0,0,0,0,0],bruit:3,en:0,pas:0,part:[],mus:null};
const danseCv=document.createElement('canvas');danseCv.width=DW;danseCv.height=DH;const danseG=danseCv.getContext('2d',{willReadFrequently:true});

/* Analyse d'une image. Rend {e: part de l'image qui bouge, z: nombre de zones du corps actives, secoue: le téléphone lui-même bouge} */
function analyserDanse(px){const D=danse,C=D.cour;let my=0;for(let i=0;i<DN;i++)my+=C[i]=px[i*4]*.3+px[i*4+1]*.59+px[i*4+2]*.11;my/=DN;for(let i=0;i<DN;i++)C[i]-=my; // la lumière qui change ne compte pas
  const P=D.prec;if(!P){D.prec=C.slice();return null}
  // bruit de la caméra : la médiane des écarts, élevée quand il fait sombre
  const H=new Uint16Array(64);let s0=0;for(let i=0;i<DN;i++){const d=abs(C[i]-P[i]);s0+=d;H[min(63,d|0)]++}let k=0,q=0;while(q<DN*.4)q+=H[k++];D.bruit+=(min(k,12)-D.bruit)*.1;
  const seuil=max(9,D.bruit*3.2);let n=0;const Z=[0,0,0,0,0,0];
  for(let y=0;y<DH;y++)for(let x=0;x<DW;x++){const i=y*DW+x,a=abs(C[i]-P[i])>seuil?1:0;D.act[i]=a;if(a){n++;Z[(y/16|0)*2+(x<DW/2?0:1)]++}}
  // téléphone secoué : décaler toute l'image d'un cran suffit à retrouver la précédente
  let secoue=0;if(n>DN*.12){let b=1e9;const m0=((x)=>{let s=0,c=0;for(let y=4;y<DH-4;y+=2)for(let x=4;x<DW-4;x+=2){s+=abs(C[y*DW+x]-P[y*DW+x]);c++}return s/c})();
    for(let u=-4;u<5;u++)for(let v=-4;v<5;v++){if(!u&&!v)continue;let s=0,c=0;for(let y=4;y<DH-4;y+=2)for(let x=4;x<DW-4;x+=2){s+=abs(C[y*DW+x]-P[(y+v)*DW+x+u]);c++}b=min(b,s/c)}
    secoue=b<m0*.55?1:0}
  D.prec.set(C);return{e:n/DN,z:Z.filter(v=>v>DN/6*.025).length,Z,secoue}}
/* Une image de plus : la barre n'avance que si ça bouge vraiment. Une courte pause entre deux gestes est permise */
function suivreDanse(r,dt){const D=danse;if(!r)return 0;D.sec=(D.sec||0)*pow(.25,dt)+(r.secoue?dt*1.6:0);D.en+=((r.secoue?0:r.e)-D.en)*min(1,dt*5);
  for(let i=0;i<6;i++)D.zones[i]=!r.secoue&&r.Z[i]>DN/6*.025?.9:max(0,D.zones[i]-dt);
  const z=D.zones.filter(v=>v>0).length,ok=D.sec<.45&&D.en>.011&&z>=2;if(ok)D.t+=dt;D.etat=ok?'ok':D.sec>=.45?'secoue':D.en>.004?'peu':'rien';return ok}

const DTXT={ok:['Continue !','Oui, comme ça !','Quel style !','Le village est en feu !','Lâche-toi !'],peu:['Plus grand : les bras aussi !'],rien:['Danse pour faire avancer la barre'],secoue:['C’est toi qui danses, pas le téléphone : pose-le']};
function ouvrirDanse(fini,essai){const D=danse,N=ere(essai?S.ere:S.ere+1).nom;Object.assign(D,{on:1,fini,t:0,n:0,mode:'',prec:null,en:0,sec:0,etat:'rien',zones:[0,0,0,0,0,0],part:[],bruit:3});entrees.x=entrees.z=0;sauver(true);
  $('danse').className='on';$('danT').textContent='Danse pour partir !';$('danP').textContent=`20 secondes de danse ouvrent la route : ${N}. Pose ton téléphone debout, recule d’un ou deux pas et bouge comme tu veux.`;
  $('danE').hidden=$('danX').hidden=true;$('danO').hidden=$('danN').hidden=false;$('danO').textContent='Activer la caméra';$('danO').disabled=false;$('danB').style.width=0;$('danC').textContent=''}
/* Le film : gardé en mémoire seulement, effacé dès qu'on quitte cet écran */
function filmer(){const D=danse;D.bouts=[];D.film=null;D.rec=null;if(!window.MediaRecorder||!D.flux)return;try{const T=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),b=D.bouts,q=D.rec=new MediaRecorder(D.flux,{...(T?{mimeType:T}:{}),videoBitsPerSecond:2e6});q.ondataavailable=e=>{if(e.data.size)b.push(e.data)};q.start(1000);setTimeout(()=>{if(q.state=='recording')q.stop()},6e4)}catch(e){D.rec=null}}
const finirFilm=()=>new Promise(ok=>{const D=danse,q=D.rec,b=D.bouts;if(!q)return ok(null);const f=()=>{const t=(q.mimeType||b[0]?.type||'video/mp4').split(';')[0];ok(b.length?new File(b,`danse-hameau-cosmos.${/webm/.test(t)?'webm':'mp4'}`,{type:t}):null)};if(q.state=='inactive')return f();q.onstop=f;try{q.stop()}catch(e){ok(null)}setTimeout(f,2500)});
function effacerFilm(){const D=danse;try{if(D.rec&&D.rec.state!='inactive'){D.rec.onstop=null;D.rec.stop()}}catch(e){}D.rec=null;D.film=null;D.bouts=[];const v=$('danR');v.pause();v.removeAttribute('src');v.load();if(D.url)URL.revokeObjectURL(D.url);D.url=null}
function couperCamera(){const D=danse;D.flux?.getTracks().forEach(t=>t.stop());D.flux=null;$('danF').srcObject=null}
function fermerDanse(){const D=danse;D.on=0;D.mode='';D.n++;effacerFilm();couperCamera();musique(0);$('danse').className=''}
async function lancerCamera(){const D=danse,n=D.n;$('danO').disabled=true;$('danO').textContent='Un instant…';try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch(e){}
  try{if(!navigator.mediaDevices?.getUserMedia)throw{name:'absente'};const f=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}});
    if(!D.on||D.n!=n){f.getTracks().forEach(t=>t.stop());return}D.flux=f;const v=$('danF');v.srcObject=f;await v.play();if(D.n!=n)return;f.getVideoTracks()[0].onended=()=>{if(D.on&&D.mode)panneCamera('coupee')};compter('cam')}
  catch(e){if(D.on&&D.n==n)panneCamera(e.name)}}
function panneCamera(n){effacerFilm();couperCamera();danse.mode='';danse.n++;musique(0);$('danse').className='on';$('danT').textContent='Pas de caméra';$('danP').textContent=(/NotAllowed|Security/.test(n)?'L’accès à la caméra est refusé. Tu peux l’autoriser dans les réglages du téléphone, puis réessayer.':n=='coupee'?'La caméra s’est coupée.':'Je ne trouve pas de caméra utilisable ici.')+' Sans danse, pas de nouveau monde. Tu peux continuer dans celui-ci et réessayer quand tu veux.';$('danO').textContent='Réessayer';$('danO').disabled=false;$('danO').hidden=$('danN').hidden=false}
// trois, deux, un : le temps de reculer
function compter(mode){const D=danse,n=D.n;$('danse').className='on joue '+mode;$('danO').hidden=true;$('danP').textContent='Recule un peu, qu’on te voie bien';let c=5;D.mode='attente';
  const f=()=>{if(D.n!=n||!D.on)return;if(c>0){$('danC').textContent=c--;son('pose');setTimeout(f,1000)}else{$('danC').textContent='Danse !';setTimeout(()=>D.n==n&&($('danC').textContent=''),900);D.mode=mode;D.prec=null;D.av=performance.now();musique(1);filmer();boucleDanse()}};f()}
function boucleDanse(){const D=danse,n=D.n,v=$('danF'),cv=$('danD'),g=cv.getContext('2d');let der=0,mot=0,tx='';const W=cv.width=360,H=cv.height=480;
  const pas=t=>{if(D.n!=n||!D.on)return;requestAnimationFrame(pas);const dt=min(.12,(t-der)/1000);if(der&&dt<.062)return;const prem=!der;der=t;if(prem||document.hidden)return;let ok=0;
    if(D.mode=='cam'){const w=v.videoWidth,h=v.videoHeight;if(!w)return;const r=min(w/3,h/4),sw=r*3,sh=r*4;danseG.drawImage(v,(w-sw)/2,(h-sh)/2,sw,sh,0,0,DW,DH);const a=analyserDanse(danseG.getImageData(0,0,DW,DH).data);ok=suivreDanse(a,dt);
      if(a&&!a.secoue)for(let k=0;k<5;k++){const i=floor(random()*DN);for(let j=0;j<DN;j+=7){const q=(i+j)%DN;if(D.act[q]){D.part.push({x:(1-(q%DW+.5)/DW)*W,y:((q/DW|0)+.5)/DH*H,v:1,c:floor(random()*4)});break}}}}
    // paillettes là où ça bouge
    g.clearRect(0,0,W,H);for(let i=D.part.length;i--;){const p=D.part[i];p.v-=dt*1.6;p.y-=dt*40;if(p.v<=0){D.part.splice(i,1);continue}g.globalAlpha=min(1,p.v*1.4);g.fillStyle=['#ffd84a','#ff6fb1','#5fe0ff','#8ef07a'][p.c];const s=3+p.v*9;g.beginPath();g.moveTo(p.x,p.y-s);g.lineTo(p.x+s*.3,p.y-s*.3);g.lineTo(p.x+s,p.y);g.lineTo(p.x+s*.3,p.y+s*.3);g.lineTo(p.x,p.y+s);g.lineTo(p.x-s*.3,p.y+s*.3);g.lineTo(p.x-s,p.y);g.lineTo(p.x-s*.3,p.y-s*.3);g.fill()}g.globalAlpha=1;
    mot-=dt;if(D.etat!=D.vu||mot<=0){D.vu=D.etat;mot=2.4;const L=DTXT[D.etat];tx=L[floor(random()*L.length)];$('danP').textContent=tx}
    $('danse').classList.toggle('vif',!!ok);$('danB').style.width=min(100,D.t/DANSE*100)+'%';$('danT').textContent=Math.ceil(max(0,DANSE-D.t))+' s';
    if(D.t>=DANSE)reussirDanse()};requestAnimationFrame(pas)}
async function reussirDanse(){const D=danse;D.mode='';D.n++;D.t=0;const n=D.n;musique(0);son('ere');$('danse').className='on gagne';$('danT').textContent='Bravo !';$('danP').textContent='Le chemin est ouvert.';$('danO').hidden=$('danN').hidden=true;
  const f=await finirFilm();couperCamera();if(D.n!=n)return;
  if(!f){setTimeout(()=>D.n==n&&partirDanse(),1500);return}
  D.film=f;D.url=URL.createObjectURL(f);const v=$('danR');v.src=D.url;v.play().catch(()=>{});$('danse').className='on gagne revoir';$('danP').textContent='Envoie ta danse au créateur du jeu : touche Envoyer, puis choisis Messages ou WhatsApp. Sinon, elle est effacée.';
  $('danE').textContent='Envoyer ma danse';$('danE').hidden=$('danX').hidden=false;$('danX').textContent='Effacer et partir'}
function partirDanse(){const f=danse.fini;fermerDanse();f&&f()}
async function envoyerFilm(){const D=danse,f=D.film;if(!f)return;const o={files:[f],title:'Hameau Cosmos',text:'Ma danse dans Hameau Cosmos !'};
  if(navigator.canShare?.(o)){try{await navigator.share(o)}catch(e){if(e.name!='AbortError')garder(f);return}}else garder(f);if(D.film!==f)return;$('danP').textContent='Merci ! Tu peux partir.';$('danE').textContent='Envoyer encore';$('danX').textContent='Partir'}
function garder(f){const a=document.createElement('a');a.href=danse.url;a.download=f.name;a.click();toast('Vidéo enregistrée dans tes téléchargements')}
/* Petit morceau fabriqué sur place : grosse caisse, charley, basse */
function musique(on){const D=danse;clearInterval(D.mus);D.mus=null;if(!on||!S.son||!ac)return;let k=0,t=ac.currentTime+.08;const no=(f,t0,d,v,ty,f2)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g).connect(ac.destination);o.start(t0);o.stop(t0+d+.02)};
  const B=[55,55,65.4,73.4],M=[440,523,659,523,587,440,659,784];const f=()=>{if(t<ac.currentTime)t=ac.currentTime+.05;while(t<ac.currentTime+.5){const b=B[(k>>4)%4];if(k%4==0)no(150,t,.18,.3,'sine',45);if(k%4==2)no(6200,t,.04,.035,'square');if(k%8==4)no(210,t,.12,.12,'triangle',120);if(k%2)no(b*2,t,.13,.09,'sawtooth');if([0,3,6,10,12].includes(k%16))no(M[(k*5+(k>>4))%8]*(1+((k>>4)%4==2?.189:0)),t,.16,.05,'square');t+=.121;k++}};f();D.mus=setInterval(f,180)}
$('danO').onclick=lancerCamera;$('danE').onclick=envoyerFilm;$('danX').onclick=partirDanse;$('danN').onclick=()=>{fermerDanse();const d=pads.get('depart');if(d){d.att=1.5;d.sur=0}};
// appli quittée : on coupe la caméra tout de suite, la danse reprendra au début
document.addEventListener('visibilitychange',()=>{if(document.hidden&&danse.on&&danse.flux)panneCamera('coupee')});
