'use strict';
/* ---------- DÉCORS ----------
   MOD : modèles de décor (E = couleurs de l'ère, S = style de construction, al = hasard) */
const boule=(r,c,x,y,z,f=1)=>feu(P(ico(r,1),c,x,y,z,x*2,y*3,0,1,f,1));
const roche=(c,k=1)=>[P(ico(.8),c,0,.42*k,0,.3,.4,0,1.15*k,.9*k,k),P(ico(.5),teinte(c,.12),.62*k,.26*k,.3*k,.7,.2,0,k),P(ico(.36),teinte(c,-.14),-.6*k,.2*k,.36*k,.2,1,0,k),P(ico(.42),teinte(c,.22),.05,.86*k,-.1,.5,.9,0,k)];
const arbre=(t,L)=>[P(cy(.13,.26,1.3,8),t,0,.6,0),P(cy(.06,.09,.7,6),t,.24,1.15,0,0,0,-.7),P(cy(.06,.09,.6,6),t,-.2,1.05,.1,.3,0,.7),...L];
const immeuble=(w,h,d,m,v,t,al)=>{const L=[P(rb(w,h,d,.06),m,0,h/2,0),P(rb(w+.12,.2,d+.12,.04),t,0,h+.05,0),P(rb(w+.1,.35,d+.1,.03),teinte(m,-.3),0,.17,0)];for(let y=.75;y<h-.25;y+=.62){for(let x=-w/2+.35;x<w/2-.15;x+=.5)L.push(vit(P(bx(.3,.36,.04),al()<.3?0xffe0a0:v,x,y,d/2+.005)));L.push(vit(P(bx(.04,.36,d*.72),v,w/2+.005,y,0)))}L.push(met(P(rb(.5,.3,.4,.03),0x9aa5b1,-w*.2,h+.3,0)),met(P(cy(.17,.17,.4,10),0xc3ced9,w*.22,h+.34,.1)));return L};
const caisseB=(c,x,y,z,s=.62,ry=0)=>[P(rb(s,s*.86,s,.04),c,x,y+s*.43,z,0,ry),P(rb(s+.03,.08,s+.03,.02),teinte(c,-.3),x,y+s*.2,z,0,ry),P(rb(s+.03,.08,s+.03,.02),teinte(c,-.3),x,y+s*.68,z,0,ry)];
const MOD={
 chene:()=>arbre(0x7a5030,[boule(.95,0x4f9a3c,0,2.05,0,.9),boule(.7,0x5fae45,.72,1.75,.25),boule(.66,0x458c36,-.7,1.8,-.1),boule(.6,0x74c050,.1,2.65,.2),boule(.5,0x8ad05e,.4,2.4,.55),boule(.5,0x559f3f,-.35,1.6,.6)]),
 bouleau:()=>[P(cy(.09,.14,2.2,8),0xf1ece0,0,1.05,0),...[.4,.8,1.25,1.6].map((y,i)=>P(bx(.12,.06,.05),0x4a4640,(i%2?.04:-.04),y,.1)),boule(.6,0x9bcf4e,0,2.35,0,1.3),boule(.46,0xb2de62,.32,1.95,.2,1.1),boule(.44,0x86bd42,-.32,2,-.05,1.1),boule(.36,0xc5e97a,.05,2.95,.08,1.1)],
 cypres:()=>[P(cy(.1,.16,.5,7),0x6b4a30,0,.25,0),feu(P(caps(.42,1.5,9),0x3f7a3f,0,1.55,0)),feu(P(co(.4,1.1,9),0x4d8f48,0,2.95,0)),feu(P(caps(.3,.9,8),0x549a4e,.14,1.4,.18))],
 sapinN:()=>[P(cy(.12,.18,.6,7),0x5b4030,0,.3,0),...[[1.02,1,.95],[.82,.95,1.6],[.6,.9,2.2],[.36,.7,2.75]].flatMap(([r,h,y],i)=>[feu(P(co(r,h,9),i%2?0x3c6e62:0x33604f,0,y,0,0,i)),feu(P(co(r*.8,h*.62,9),0xf4f8fd,0,y+h*.24,0,0,i))])],
 buissonN:()=>[boule(.46,0xf0f5fb,0,.3,0,.8),boule(.34,0xe2ebf6,.4,.24,.16),boule(.3,0x4c7567,-.36,.2,.12),...[[.2,.55,.3],[-.16,.5,.34]].map(q=>feu(P(ico(.06),0xd8343a,...q)))],
 rocherN:()=>[P(ico(.62),0x8a909c,0,.28,0,.4,.3),P(ico(.4),0x767c89,.55,.2,.2,1,.6),feu(P(sp(.5,9),0xf6f9fd,0,.56,0,0,0,0,1,.45,.9)),feu(P(sp(.3,8),0xf6f9fd,.55,.42,.2,0,0,0,1,.45,.9))],
 touffeN:()=>[feu(P(sp(.3,7),0xf4f8fd,0,.02,0,0,0,0,1,.4,.8)),feu(P(co(.03,.4,4),0xb59a62,.06,.22,0,0,0,.2)),feu(P(co(.03,.34,4),0xa88c55,-.05,.2,.04,.1,0,-.25))],
 automne:()=>arbre(0x5f4632,[boule(.95,0xc9752f,0,2,0,.9),boule(.68,0xdd9638,.7,1.7,.25),boule(.66,0xa9572a,-.7,1.78,-.1),boule(.58,0xe8b04a,.1,2.6,.2),boule(.48,0xd0852f,-.3,1.55,.6)]),
 arbreVille:()=>[P(rb(1.15,.3,1.15,.06),0xe6ebf0,0,.15,0),P(rb(.95,.06,.95,.02),0x6b4a30,0,.3,0),P(cy(.08,.12,1.2,8),0x7a5a3c,0,.85,0),boule(.72,0x4fae5a,0,1.95,0),boule(.46,0x69c46d,.38,1.7,.3),boule(.4,0x3f9a50,-.4,1.75,.1)],
 buisson:()=>[boule(.5,0x5a9f3e,0,.34,0,.85),boule(.36,0x74bb4c,.42,.28,.18),boule(.34,0x4a8a35,-.4,.26,.12),...[[.2,.62,.3],[-.16,.56,.36],[.5,.46,.3]].map(q=>feu(P(ico(.07),0xff7f8f,...q)))],
 buissonSec:()=>[boule(.42,0xa98d4a,0,.3,0,.8),boule(.3,0xc2a55c,.36,.24,.16),boule(.28,0x8f763c,-.34,.22,.1),P(cy(.02,.03,.7,4),0x6b5233,.1,.5,0,0,0,.4)],
 buissonMars:(E)=>[feu(P(caps(.12,.5,6),0x3fae74,0,.35,0)),feu(P(caps(.1,.36,6),0x5fcf8f,.24,.26,.1,0,0,-.4)),feu(P(caps(.1,.3,6),0x2f9560,-.22,.24,.08,0,0,.4)),lum(P(sp(.09,8),0xb7ffd0,0,.76,0))],
 rocher:()=>roche(0x9b958a),rocherOcre:()=>roche(0xc27e50),rocherMars:()=>roche(0xa9502f),rocherLune:()=>roche(0xa6a9b4),
 souche:()=>[P(cy(.26,.34,.4,9),0x7d5231,0,.2,0),P(cy(.24,.24,.03,9),0xe2b57d,0,.4,0)],
 roseau:()=>[...[[0,0,1.2],[.14,.1,1],[-.12,.08,.9],[.05,-.12,1.05]].flatMap(([x,z,h])=>[feu(P(cy(.02,.03,h,4),0x7fae4a,x,h/2,z,z,0,-x)),feu(P(cy(.04,.045,.22,5),0x7a4c2a,x*1.6,h,z*1.6))])],
 touffe:()=>[0,1,2,3].map(i=>feu(P(co(.05,.42+.1*(i%2),3),i%2?0x9fd658:0x7fbf46,sin(i*1.7)*.09,.2,cos(i*1.7)*.09,cos(i*1.7)*.28,0,-sin(i*1.7)*.28))),
 toufseche:()=>[0,1,2,3].map(i=>feu(P(co(.045,.4+.1*(i%2),3),i%2?0xd6bd6a:0xb99e52,sin(i*1.7)*.09,.19,cos(i*1.7)*.09,cos(i*1.7)*.3,0,-sin(i*1.7)*.3))),
 toufMars:()=>[0,1,2].map(i=>feu(P(co(.06,.3+.08*i,3),i%2?0x6fd69a:0x3fa673,sin(i*2.1)*.09,.15,cos(i*2.1)*.09,cos(i*2.1)*.3,0,-sin(i*2.1)*.3))),
 touffeVille:()=>[boule(.24,0x5fb562,0,.18,0,.8),boule(.18,0x7ccc78,.18,.15,.05,.8),P(rb(.7,.12,.45,.04),0xdfe6ec,.05,.05,0)],
 bordure:()=>[P(rb(.9,.16,.2,.04),0xe6ebf0,0,.08,0),P(rb(.3,.165,.205,.03),0xf4b63f,0,.08,0)],
 fleur:()=>[feu(P(cy(.012,.016,.3,4),0x5a9a3c,0,.15,0)),...[0,1,2,3,4].map(i=>feu(P(oct(.06),0xffffff,sin(i*1.257)*.075,.31,cos(i*1.257)*.075,0,0,0,1,.5,1))),feu(P(oct(.05),0xffc93c,0,.33,0))],
 champi:()=>[P(cy(.05,.07,.18,6),0xfff3dc,0,.09,0),P(demi(.15,10),0xe2453a,0,.16,0),...[[.06,.27,.06],[-.07,.25,.05],[0,.28,-.06]].map(q=>P(sp(.028,5),0xffffff,...q))],
 caillou:()=>[P(ico(.14),0xa8a295,0,.05,0,.3,0,0,1.2,.7,1)],caillouOcre:()=>[P(ico(.15),0xcf9163,0,.05,0,.3,0,0,1.2,.7,1)],caillouMars:()=>[P(ico(.15),0xb35c38,0,.05,0,.3,0,0,1.2,.75,1)],caillouLune:()=>[P(ico(.14),0xb4b7c1,0,.05,0,.3,0,0,1.2,.75,1)],
 cristalPetit:(E)=>[met(P(co(.1,.5,5),E.acc,0,.22,0,0,0,.15)),met(P(co(.07,.32,5),teinte(E.acc,.4),.12,.14,.05,0,0,-.4))],
 balise:(E)=>[P(cy(.08,.12,.14,8),0x3c4866,0,.07,0),lum(P(sp(.07,8),E.acc,0,.18,0))],
 lampad:()=>[met(P(cy(.05,.08,2.6,8),0x5b6673,0,1.3,0)),met(P(rb(.7,.07,.12,.03),0x5b6673,.28,2.6,0)),vit(P(rb(.36,.06,.16,.02),0xfff0c0,.46,2.55,0))],
 cactus:()=>[P(caps(.24,1.5,10),0x5da05a,0,1,0),P(caps(.14,.6,8),0x69b164,.5,1.35,0),P(caps(.13,.22,8),0x5da05a,.3,1.05,0,0,0,PI/2),P(caps(.13,.4,8),0x69b164,-.46,1.05,0),P(caps(.12,.2,8),0x5da05a,-.28,.82,0,0,0,PI/2),P(sp(.1,7),0xff7fa6,.06,1.98,.05)],
 tasCharbon:()=>[P(co(1,.9,9),0x2f3138,0,.4,0),P(co(.6,.6,8),0x43464f,.6,.26,.35),P(ico(.2),0x24262b,-.6,.12,.5)],
 immeubleA:(E,S,al)=>immeuble(2.1,3.4,1.9,0xe9eef3,0x9fd2f5,0x3568e0,al),immeubleB:(E,S,al)=>immeuble(1.8,2.4,1.8,0xf2c9a8,0xa9dcff,0xb4553c,al),
 conteneur:(E)=>[met(P(rb(1.9,.9,.9,.05),E.m2,0,.45,0)),...[-.7,-.35,0,.35,.7].map(x=>P(bx(.06,.8,.94),teinte(E.m2,-.25),x,.45,0)),lum(P(bx(.3,.06,.02),E.acc,.6,.7,.47))],
 asteroide:()=>[P(ico(1,1),0x7d7790,0,0,0,.4,.3,0,1.25,.85,1),P(ico(.5),0x9a94ad,.65,.35,.3),P(ico(.4),0x655f78,-.7,-.2,.4),P(cy(.24,.3,.06,10),0x5a546c,.1,.82,.2,.2)],
 asteroideOr:()=>[P(ico(.9,1),0x6d6480,0,0,0,.4,.3,0,1.2,.85,1),...[[.5,.5,.4],[-.4,.55,.5],[.1,.2,.95],[-.8,.1,.3]].map(q=>met(P(oct(.2),0xffc23c,...q)))],
 cratere:()=>[P(tor(1,.24,20),0xb9bcc6,0,.02,0,PI/2,0,0,1,1,.8),P(cy(.95,.8,.06,18),0x83868f,0,.02,0)],
 ile:(E)=>[P(co(1.3,1.9,7),0x4a3f86,0,-1.05,0,PI),P(cy(1.32,1.2,.3,9),teinte(E.sol,.1),0,0,0),feu(P(cy(.06,.1,.9,6),0xe8dcff,0,.55,0)),boule(.5,E.acc,0,1.3,0),boule(.34,teinte(E.acc,.3),.32,1.05,.2),lum(P(oct(.12),0xffffff,.7,.4,.3))],
 cristalG:(E)=>[[.42,2.2,0,1,0,0,0,E.m2],[.3,1.5,.55,.65,.15,0,-.4,E.acc],[.26,1.3,-.5,.55,.2,.12,.46,E.m2],[.2,.9,.1,.4,.5,.55,0,teinte(E.acc,.3)]].map(([r,h,x,y,z,a,b,k])=>met(P(cy(r*.25,r,h,6),k,x,y,z,a,0,b))),
 /* grands repères : [rayon au sol] placés dans les zones sauvages et autour */
 grandChene:()=>[P(cy(.4,.75,2.4,10),0x74492b,0,1.1,0),...[0,1.3,2.6,3.9,5.2].map(a=>P(cy(.1,.24,.9,6),0x74492b,sin(a)*.65,.2,cos(a)*.65,cos(a)*.9,0,-sin(a)*.9)),boule(1.9,0x4a9038,0,3.7,0,.85),boule(1.35,0x5fae45,1.5,3.1,.4),boule(1.3,0x3f8232,-1.5,3.2,-.2),boule(1.2,0x74c050,.2,4.8,.4),boule(1,0x8ad05e,.8,4.2,1.1),boule(1,0x529a3c,-.7,3,1.2),P(rb(.5,.7,.1,.05),0x4a2d1a,0,.7,.62)],
 ruine:()=>[P(rb(4,.18,3,.05),0xa39d90,0,.09,0),...[[-1.7,2.2,-1.2],[-.6,1.5,-1.2],[1.7,2.7,-1.2],[1.7,1,1.2],[-1.7,.6,1.2]].flatMap(([x,h,z])=>[P(cy(.24,.28,h,10),0xd4cdbd,x,h/2+.15,z),P(rb(.68,.16,.68,.03),0xb9b2a2,x,.2,z)]),P(rb(2.4,.26,.6,.05),0xcac3b3,-.7,2.1,-1.2,0,0,-.5),P(rb(.7,.4,.5,.05),0xb9b2a2,.4,.3,.6,.1,.5),feu(P(ico(.4,1),0x5a9f3e,-1.2,.3,.9)),feu(P(ico(.3,1),0x74bb4c,1.4,.25,.2))],
 cabane:()=>[P(rb(2.5,1.5,2.1,.05),0xb07a48,0,.85,0),...[.35,.65,.95,1.25].map(y=>P(bx(2.54,.04,2.14),0x7d5230,0,y,0)),...dep(toit(0,2.7,1,2.9,0x6b8a4a,1.6),0,0,0,PI/2),P(rb(.62,1,.08,.03),0x5b3a22,-.5,.66,1.06),vit(P(bx(.44,.4,.06),0xffd98a,.6,1,1.06)),P(rb(.34,1.1,.34,.03),0x9a917f,.8,2.4,-.3),...[0,1,2].map(i=>P(cy(.13,.13,.9,8),0x9a6236,1.75,.14+(i==2?.24:0),(i%2)*.28+(i==2?.14:0),PI/2))],
 menhirs:()=>[[0,2.4,0,.1],[1.5,1.7,.5,-.15],[-1.4,1.9,.4,.12],[.8,1.2,1.5,.2],[-.8,1.1,1.6,-.1]].map(([x,h,z,r])=>P(rb(.75,h,.5,.2),0xa8a599,x,h/2-.05,z,0,x,r)).concat([[.2,.9,.27],[-1.3,.7,.66]].map(([x,y,z])=>P(tor(.16,.03,12),0x7fc4b0,x,y,z))),
 puits:()=>[P(cy(.85,.95,.8,14),0xb3ab9c,0,.4,0),P(cy(.66,.66,.06,14),0x2f7fae,0,.72,0),P(tor(.8,.1,18),0x8f887a,0,.82,0,PI/2),...[-.75,.75].map(x=>P(rb(.13,1.7,.13,.03),0x7a4f2e,x,1.55,0)),...toit(0,2.1,.65,1.6,0xc4573d,2.35),P(cy(.09,.09,1.4,8),0x9a6a3c,0,1.8,0,0,0,PI/2),P(cy(.17,.13,.26,10),0x8a5a33,.12,1.15,0)],
 fontaine:(E)=>[P(cy(1.35,1.45,.4,20),0xd4cdbd,0,.2,0),P(cy(1.18,1.18,.05,20),0x4fb8e0,0,.4,0),P(cy(.2,.3,1.1,10),0xc4bdad,0,.75,0),P(cy(.6,.2,.22,16),0xd4cdbd,0,1.3,0),P(cy(.52,.52,.04,16),0x7fd6f0,0,1.42,0),met(P(oct(.18),E.acc,0,1.68,0))],
 bassin:(E)=>[met(P(cy(1.35,1.5,.4,24),0x7886a6,0,.2,0)),lum(P(tor(1.4,.04,30),E.acc,0,.42,0,PI/2)),P(cy(1.2,1.2,.05,20),0x3c4866,0,.4,0),boule(.5,0x4fbf6a,0,.75,0),boule(.36,0x7fe08f,.4,.62,.25),boule(.34,0x3fa65c,-.42,.6,.15),met(P(cy(.05,.05,1.2,6),0xdfe6f0,0,1.1,0)),lum(P(sp(.14,10),0xffffff,0,1.75,0))],
 meules:()=>[[0,0,1],[1.7,.5,.85],[-1.1,1.3,.8]].flatMap(([x,z,s])=>[P(cy(.75*s,.85*s,1*s,14),0xe6bf56,x,.5*s,z),P(co(.9*s,.75*s,14),0xf2d06c,x,1.35*s,z),P(tor(.8*s,.04,16),0xb98a32,x,.55*s,z,PI/2),P(cy(.03,.03,.5,5),0x8a5a33,x,1.85*s,z)]).concat(P(cy(.03,.03,1.8,5),0x8a5a33,.75,.85,1.2,.3,0,-.3),P(rb(.34,.05,.05,.01),0x8b93a0,1.02,1.66,1.46)),
 charrette:()=>[P(rb(1.9,.12,1.1,.03),0xa8733f,0,.62,0),...[-.5,.5].map(z=>P(rb(1.9,.34,.07,.02),0xb98247,0,.82,z)),...[-.62,.62].flatMap(z=>[P(tor(.42,.055,16),0x6b4127,-.2,.45,z),...[0,1,2].map(k=>P(bx(.05,.8,.05),0x8a5a33,-.2,.45,z,0,0,k*PI/3))]),P(cy(.04,.05,1.5,6),0x8a5a33,1.5,.45,.3,0,0,PI/2-.25),P(cy(.04,.05,1.5,6),0x8a5a33,1.5,.45,-.3,0,0,PI/2-.25),...[[-.5,.95],[.1,1],[.55,.9]].map(q=>P(sp(.32,9),0xe6cfa2,q[0],q[1],0,0,0,0,1,.8,1)),P(sp(.2,8),0xf28c38,-.1,1.25,.15),P(sp(.18,8),0xf28c38,.3,1.2,-.1)],
 etang:()=>[P(cy(2.3,2.3,.04,24),0x4fb0d6,0,.03,0,0,0,0,1,1,.8),P(cy(1.8,1.8,.04,24),0x3a97c6,.1,.05,0,0,0,0,1,1,.78),...Array.from({length:11},(_,k)=>P(ico(.24+.08*(k%3)),k%2?0xa8a295:0xbdb7a9,sin(k*.571)*2.35,.1,cos(k*.571)*1.9)),...[[.8,.4],[-.7,-.3],[-.2,.8]].map(q=>P(cy(.24,.24,.03,10),0x5fae45,q[0],.08,q[1])),P(sp(.08,6),0xffb3cf,.8,.14,.4),...dep(MOD.roseau(),-1.8,0,-.9),...dep(MOD.roseau(),1.9,0,-.7)],
 tourRuine:()=>[P(cy(1.1,1.3,3.4,12),0xb3aca0,0,1.7,0),...Array.from({length:20},(_,k)=>P(rb(.4,.22,.08,.02),k%2?0x9a9388:0xc9c2b5,sin(k*1.1)*(1.27-k*.009),.3+k*.15,cos(k*1.1)*(1.27-k*.009),0,k*1.1)),...[0,1,2,3].map(k=>P(rb(.5,.45+.3*k,.4,.04),0xb3aca0,sin(k*.8)*1.0,3.5+.12*k,cos(k*.8)*1.0,0,k*.8)),P(rb(.6,1,.2,.06),0x3a332c,0,.55,1.2),P(rb(.8,.5,.6,.05),0x9a9388,1.7,.2,.8,.2,.5),feu(P(ico(.5,1),0x5a9f3e,-1.2,.35,.8)),...[1,1.9].map(y=>feu(P(ico(.3,1),0x5a9f3e,.95,y,.75)))],
 vigne:()=>[-1.6,-.55,.5,1.55].flatMap(z=>[...[-2,-.65,.7,2.05].map(x=>P(cy(.04,.05,.95,5),0x7a5236,x,.47,z)),...[-1.7,-1,-.3,.4,1.1,1.8].map((x,i)=>feu(P(ico(.34,1),i%2?0x6fa53e:0x5b9235,x,.68,z,0,x))),...[-1.3,-.1,1.3].map(x=>P(ico(.11),0x6a3a86,x,.5,z+.3))]),
 usine:(E,S,al)=>[P(rb(4.4,2,2.8,.06),0xb4553c,0,1,0),...parement(2,4.2,1.9,1.41,0).slice(0,-2),...[-1.45,0,1.45].flatMap(x=>[P(prisme(1.45,.8,2.8),0x4a4f57,x,2,0),vit(P(bx(.05,.6,2.4),0xbfe0ea,x+.42,2.36,0,0,0,.74))]),...[-1.4,-.5,.4,1.3].map(x=>vit(P(bx(.5,.8,.05),0xffdf9a,x,1.05,1.42))),P(cy(.36,.5,4.6,12),0x9a4632,1.5,2.3,-.7),P(cy(.44,.4,.24,12),0xe8d9c4,1.5,4.5,-.7)],
 cheminees:()=>[...[[-1.2,4.6],[0,5.6],[1.2,4.2]].flatMap(([x,h])=>[P(cy(.34,.52,h,12),0xa34c36,x,h/2,0),P(cy(.42,.38,.24,12),0xe8d9c4,x,h-.1,0),P(cy(.41,.43,.3,12),0xe8d9c4,x,h*.62,0)]),P(rb(3.8,.9,1.7,.06),0x6e6a68,0,.45,0),vit(P(bx(2.8,.24,.04),0xffc060,0,.55,.87))],
 gazometre:()=>[met(P(cy(1.8,1.8,1.9,24),0x7f8d86,0,.95,0)),P(demi(1.8,24),0x8e9c94,0,1.88,0,0,0,0,1,.3,1),...Array.from({length:8},(_,k)=>P(rb(.13,3,.13,.02),0x4a4f57,sin(k*PI/4)*1.98,1.5,cos(k*PI/4)*1.98)),P(tor(1.98,.06,30),0x4a4f57,0,3,0,PI/2),P(tor(1.98,.05,30),0x4a4f57,0,1.6,0,PI/2)],
 wagons:()=>[P(rb(6,.08,1.5,.02),0x7a7068,0,.04,0),...[-.45,.45].map(z=>met(P(bx(6,.1,.08),0x9aa0a8,0,.14,z))),...[-1.6,.6].flatMap((x,i)=>[P(rb(1.8,.85,1.15,.05),i?0x7a4a35:0x2f6b62,x,.85,0),P(rb(1.5,.3,.9,.14),i?0x2a2c32:0xc98a4a,x,1.3,0),...[-.55,.55].flatMap(u=>[-.55,.55].map(z=>met(P(cy(.22,.22,.08,12),0x3b4049,x+u,.36,z,PI/2))))])],
 tasGrand:()=>[P(co(2.1,1.7,12),0x34363d,0,.8,0),P(co(1.3,1.1,10),0x464952,1.5,.5,.8),P(rb(.2,3,.2,.04),0x7a5236,-1.7,1.5,.6),P(rb(3.2,.14,.5,.03),0x5b6068,-.3,2.5,.4,0,0,.35)],
 immeubleC:(E,S,al)=>immeuble(2.8,4.6,2.6,[0xe9eef3,0xcfd9e4,0xf4e4d4][floor(al()*3)],0x8fcbf5,E.m1,al).concat(P(cy(.04,.05,1.4,6),0x7e8b99,.4,5.5,0),lum(P(sp(.09,8),0xff5a4a,.4,6.2,0))),
 parc:()=>[P(rb(4.4,.14,3.2,.05),0x74bb5c,0,.07,0),P(rb(4.6,.1,3.4,.05),0xe6ebf0,0,.04,0),P(rb(4.4,.03,.7,.01),0xe4d3b0,0,.15,.4),...dep(MOD.arbreVille().slice(2),-1.4,.1,-.8),...dep(MOD.arbreVille().slice(2),1.3,.1,-.9,1,1.15),P(rb(.95,.08,.34,.03),0xa5713f,.2,.44,1),P(rb(.95,.3,.07,.03),0xa5713f,.2,.62,.86),...[-.35,.35].map(x=>P(rb(.07,.36,.3,.02),0x4a4f57,.2+x,.24,1))],
 pub:(E)=>[...[-1,1].map(x=>met(P(cy(.09,.11,2.2,8),0x5b6673,x,1.1,0))),P(rb(3,1.7,.2,.05),0x2f3a4a,0,2.7,0),lum(P(bx(2.76,1.46,.04),0x2b63d8,0,2.7,.11)),lum(P(cy(.42,.42,.03,20),0xffd24a,-.75,2.75,.14,PI/2)),lum(P(bx(1.1,.18,.03),0xffffff,.5,3,.14)),lum(P(bx(.8,.13,.03),0x7fe6ff,.35,2.65,.14)),lum(P(bx(1,.13,.03),0xffffff,.45,2.36,.14))],
 chantier:()=>[P(rb(3,.2,2.4,.04),0x9aa5b1,0,.1,0),...[-1.2,0,1.2].flatMap(x=>[-.9,.9].map(z=>P(rb(.2,2.2,.2,.02),0xb7c0c9,x,1.2,z))),P(rb(3,.16,2.3,.03),0xaab3bd,0,1.3,0),P(rb(3,.16,2.3,.03),0xaab3bd,0,2.3,0),P(rb(.24,5,.24,.03),0xf4b63f,1.9,2.5,-.8),P(rb(4.4,.22,.22,.03),0xf4b63f,.6,5,-.8),P(cy(.015,.015,1.6,4),0x333333,-1,4.2,-.8),P(rb(.7,.3,.5,.03),0xb5743a,-1,3.3,-.8),P(rb(.5,.5,.4,.05),0x3b4049,2.4,4.8,-.8)],
 radar:()=>[P(rb(2,1.1,1.8,.08),0xf4f1ea,0,.55,0),vit(P(bx(.9,.36,.05),0x9fe0ff,-.3,.65,.91)),P(rb(2.1,.14,1.9,.04),0xf06a2b,0,1.15,0),met(P(cy(.18,.3,1.2,10),0x8c97a3,0,1.8,0))],
 hangar:(E)=>[P(new THREE.CylinderGeometry(1.7,1.7,3.6,20,1,false,-PI/2,PI),0xe8e4da,0,0,0,PI/2,PI,0).valueOf(),P(rb(3.4,.16,3.7,.04),0x9aa5b1,0,.08,0),P(rb(2,1.1,.12,.04),0x5b6673,0,.6,1.82),...[-.6,-.2,.2,.6].map(x=>P(bx(.05,1,.05),0xaebccb,x,.6,1.9)),P(rb(1.2,.22,.08,.03),E.m1,0,1.4,1.8)],
 reservoirs:()=>[[-1.1,0],[1,.2]].flatMap(([x,z])=>[met(P(sp(.95,18),0xf3f5f7,x,1.35,z)),P(tor(.96,.05,24),0xf06a2b,x,1.35,z,PI/2),...[0,1,2,3].map(k=>P(cy(.06,.07,1.2,6),0x7e8b99,x+cos(k*PI/2+.7)*.72,.5,z+sin(k*PI/2+.7)*.72))]).concat(met(P(cy(.08,.08,2,8),0x9aa5b1,0,.4,.9,0,0,PI/2))),
 mesa:()=>[P(cy(1.7,2.3,1.6,9),0xc27a4a,0,.7,0),P(cy(1.5,1.72,.5,9),0xdb9a62,0,1.6,0),P(cy(1.3,1.5,.7,9),0xb86c40,0,2.1,0),P(cy(1.25,1.3,.16,9),0xe5b07c,0,2.5,0),P(ico(.6),0xc27a4a,2.2,.2,.8),P(ico(.4),0xdb9a62,-2.2,.15,1)],
 mesaMars:()=>[P(cy(1.7,2.4,1.7,8),0x9e4526,0,.7,0),P(cy(1.5,1.72,.5,8),0xc7683e,0,1.7,0),P(cy(1.2,1.5,.9,8),0x8f3c20,0,2.3,0),P(cy(1.15,1.2,.16,8),0xd98358,0,2.8,0),P(ico(.6),0x9e4526,2.2,.2,.8),P(ico(.45),0xc7683e,-2.2,.15,1)],
 mesaLune:()=>[P(cy(1.6,2.4,1.5,8),0x8f929d,0,.6,0),P(cy(1.3,1.6,.6,8),0xb1b4be,0,1.5,0),P(ico(.6),0xa6a9b4,2.2,.2,.8)],
 antenne:(E)=>[met(P(cy(.06,.14,4.2,8),0xc3ced9,0,2.1,0)),...[1,2,3].map(y=>met(P(rb(.9-.15*y,.05,.05,.01),0x8c97a3,0,y,0))),...[0,2.1,4.2].map(a=>P(cy(.02,.02,2.6,4),0x8c97a3,sin(a)*.6,1.2,cos(a)*.6,cos(a)*.46,0,-sin(a)*.46)),P(rb(1.2,.24,1.2,.05),0x7886a6,0,.12,0),lum(P(sp(.12,8),0xff5a4a,0,4.25,0)),met(P(new THREE.SphereGeometry(.55,14,6,0,PI*2,0,PI*.35),0xffffff,.2,3,.3,2.2)),lum(P(sp(.07,6),E.acc,.2,2.95,.75))],
 fuseeLoin:(E)=>dep(partsMonument(4,5,E),0,0,0,0,1.1),
 solaires:()=>[[-1.4,0],[1.4,0],[0,2]].flatMap(([x,z])=>[met(P(cy(.07,.12,1,8),0xb8c2d2,x,.5,z)),met(P(rb(2.2,.07,1.3,.02),0x2348b5,x,1.1,z,.5)),...[-.7,0,.7].map(u=>P(bx(.03,.09,1.28),0xa9bcf5,x+u,1.105,z,.5)),P(bx(2.18,.09,.03),0xa9bcf5,x,1.105,z,.5)]),
 modules:(E)=>[met(P(caps(.75,2,16),0xf3f6fb,0,.95,0,0,0,PI/2)),...[-.8,0,.8].map(x=>P(tor(.77,.05,24),0x7886a6,x,.95,0,0,PI/2)),met(P(caps(.6,1,16),0xdfe6f0,.3,.9,1.5,PI/2)),lum(P(tor(.62,.04,22),E.acc,.3,.9,1.7)),vit(P(sp(.24,10),0x9ff0ff,-.8,1.55,.35)),vit(P(sp(.24,10),0x9ff0ff,.6,1.55,.35)),...[-1,1].map(x=>met(P(rb(.2,.5,1,.05),0x55648c,x,.25,0)))],
 conteneurs:(E,S)=>[...MOD.conteneur(E),...dep(MOD.conteneur({...E,m2:E.m1}),.3,0,1.15,.1),...dep(MOD.conteneur({...E,m2:0xf4b63f}),0,.92,.4,-.08)],
 cratereG:()=>[P(tor(2.1,.42,26),0xb4b7c1,0,.02,0,PI/2,0,0,1,1,.9),P(cy(1.95,1.6,.1,24),0x767984,0,.02,0),P(ico(.4),0x9da0ab,.5,.16,.3),P(tor(.6,.14,16),0xa6a9b4,2.6,.02,1.2,PI/2)],
 atterrisseur:()=>[met(P(cy(.9,1,.7,8),0xe0b04a,0,1,0)),met(P(cy(.55,.8,.7,8),0xf3f6fb,0,1.7,0)),vit(P(rb(.4,.24,.1,.03),0x7fe6ff,0,1.8,.62)),P(cy(.3,.45,.3,12),0x4a4f57,0,.55,0),...[0,1,2,3].flatMap(k=>{const a=k*PI/2+.78;return[met(P(cy(.04,.05,1.3,6),0xc3ced9,cos(a)*1.15,.55,sin(a)*1.15,sin(a)*.6,0,-cos(a)*-.6)),P(cy(.22,.26,.08,10),0xe0b04a,cos(a)*1.5,.05,sin(a)*1.5)]}),met(P(cy(.02,.02,1,5),0xffffff,.3,2.5,0)),met(P(cy(.03,.03,2,5),0xdddddd,2.2,1,.6)),P(rb(.85,.5,.04,.01),0xff7a3a,2.62,1.75,.6)],
 rover:()=>[met(P(rb(1.5,.3,.9,.08),0xf3f6fb,0,.62,0)),met(P(rb(.7,.05,1.2,.02),0x2348b5,-.3,.95,0,.1)),P(cy(.04,.05,.7,6),0x7e8b99,.55,1.1,0),met(P(rb(.3,.18,.22,.04),0xf4b63f,.6,1.5,0)),lum(P(sp(.05,6),0x7fe6ff,.76,1.5,0)),...[-.55,0,.55].flatMap(x=>[-.55,.55].map(z=>P(cy(.24,.24,.18,12),0x3b4049,x,.25,z,PI/2)))],
 domeVert:(E)=>[met(P(cy(2,2.2,.4,26),0x7886a6,0,.2,0)),lum(P(tor(2.02,.05,34),E.acc,0,.4,0,PI/2)),P(cy(1.85,1.85,.05,24),0x5fbf62,0,.42,0),...[[0,0,.9],[.9,.3,.6],[-.8,.5,.65],[.2,-.9,.7],[-.6,-.7,.5]].flatMap(([x,z,s])=>dep([P(cy(.07,.11,.8,6),0x7a5030,0,.4,0),boule(.5,0x4fae4a,0,1.1,0),boule(.34,0x7bd067,.25,1.3,.12)],x,.42,z,0,s)),...[0,1,2,3].map(k=>met(P(tor(1.92,.035,26),0xf3f6fb,0,.4,0,0,k*PI/4)))],
 geyser:()=>[P(co(1.1,1.1,10),0x9e4526,0,.45,0),P(cy(.34,.5,.4,10),0xc7683e,0,.95,0),lum(P(cy(.28,.28,.04,10),0xffb347,0,1.16,0)),P(ico(.4),0xb35c38,1.1,.2,.4),P(ico(.3),0x8f3c20,-1,.15,.5)],
 foreuse:(E)=>[...roche(0x6d6480,1.9),...[0,1,2,3].map(k=>met(P(cy(.06,.08,3.6,6),E.m1,cos(k*PI/2+.7)*.7,2.6,sin(k*PI/2+.7)*.7,-sin(k*PI/2+.7)*.2,0,cos(k*PI/2+.7)*.2))),P(rb(1,.4,1,.06),E.m2,0,4.3,0),met(P(cy(.12,.05,3,8),0xdfe6f0,0,2.6,0)),lum(P(sp(.16,8),E.acc,0,4.65,0)),lum(P(cy(.3,.3,.1,12),0xffa030,0,1.4,0))],
 asteroideG:()=>[P(ico(2.1,1),0x7d7790,0,.6,0,.4,.3,0,1.25,.8,1),P(ico(1),0x9a94ad,1.7,.9,.7),P(ico(.8),0x655f78,-1.8,.2,.9),P(cy(.6,.7,.1,12),0x5a546c,.2,2.2,.3,.25),P(cy(.36,.42,.1,12),0x5a546c,-1,1.9,.5,.3,0,.3)],
 portique:(E)=>[met(P(tor(1.9,.2,34),E.m1,0,2,0)),...Array.from({length:8},(_,k)=>lum(P(oct(.18),E.acc,cos(k*PI/4)*1.9,2+sin(k*PI/4)*1.9,.2))),lum(P(cy(1.65,1.65,.03,30),teinte(E.m2,-.2),0,2,0,PI/2)),P(rb(3,.4,1.4,.08),0x4a3f86,0,.1,0)],
 cristaux:(E)=>[...dep(MOD.cristalG(E),0,0,0,0,1.6),...dep(MOD.cristalG({...E,m2:E.acc,acc:E.m2}),1.9,0,.6,1,.9),...dep(MOD.cristalG(E),-1.7,0,.8,2,.8)],
 ile2:(E)=>[...dep(MOD.ile(E),0,2.4,0,0,1.5),...dep(MOD.ile({...E,acc:E.m2}),2.4,1.6,.8,1,.7),lum(P(cy(.05,.3,2.2,10),teinte(E.m2,.3),0,.6,0))],
 chateauLoin:(E)=>dep(partsMonument(1,5,E),0,0,0,.3,1),
 moulinEau:()=>[P(rb(2.6,2,2,.06),0xc9c2b5,0,1,0),...dep(toit(1,2.4,1.1,3,0x8a4a38,2),0,0,0,PI/2),...parement(1,2.4,1.8,1.02,.1),vit(P(bx(.4,.44,.05),0xffd98a,.4,1.2,1.04)),P(rb(.55,.95,.08,.03),0x6b4127,-.5,.55,1.03)],
 cible:()=>[...[-.45,.45].map(x=>P(rb(.1,1.4,.1,.02),0x7a4f2e,x,.7,-.1,.12)),P(cy(.6,.6,.14,20),0xe6cfa2,0,1,0,PI/2-.12),P(cy(.5,.5,.16,20),0xd8433a,0,1,.01,PI/2-.12),P(cy(.35,.35,.18,20),0xfff6e6,0,1,.02,PI/2-.12),P(cy(.17,.17,.2,16),0xd8433a,0,1,.03,PI/2-.12),P(cy(.015,.015,.6,4),0x6b4127,.1,1.1,.35,PI/2)],
 feuCamp:()=>[...Array.from({length:8},(_,k)=>P(ico(.16),0x9a958a,cos(k*PI/4)*.6,.06,sin(k*PI/4)*.6)),...[0,1,2].map(k=>P(cy(.07,.08,.9,6),0x7a4c2a,0,.18,0,PI/2-.2,k*2.1)),lum(P(co(.24,.7,7),0xff8a2a,0,.45,0)),lum(P(co(.14,.45,6),0xffe07a,.03,.4,.06)),P(cy(.16,.16,1.3,8),0x8a5a33,1.4,.16,.2,PI/2,.5),P(cy(.16,.16,1.3,8),0x8a5a33,-1.3,.16,.5,PI/2,-.5)],
 grueB:(E,S)=>[P(rb(1.6,.3,1.6,.05),S.socle,0,.15,0),P(rb(.32,3.4,.32,.05),S.poteau,0,1.8,0),P(rb(3,.24,.26,.05),S.poteau,.8,3.4,0),P(rb(.14,1.7,.14,.03),S.poteau,.62,2.8,0,0,0,-.8),P(cy(.02,.02,1.5,4),0x3a3a3a,2.05,2.6,0),P(rb(.6,.5,.5,.06),E.m2,2.05,1.65,0),P(rb(.5,.6,.6,.08),0x8d8a84,-.6,3.4,0)],
 silo:(E,S)=>[P(cy(.95,1,2.6,18),S.mur,0,1.3,0),...[.6,1.3,2].map(y=>met(P(tor(.99,.04,24),S.m,0,y,0,PI/2))),P(co(1.15,.9,18),E.m1,0,3,0),P(rb(.5,.8,.12,.03),0x6b4127,0,.45,.97),met(P(cy(.06,.06,2.4,6),S.m,1.05,1.3,.2))],
 pile:(E,S)=>[...caisseB(0xb5834c,-.5,0,0,.8,.1),...caisseB(0xc9955a,.5,0,.1,.75,-.15),...caisseB(0xa8733f,0,.68,.05,.7,.3),P(cy(.32,.32,.7,12),E.m2,1.25,.35,.1),met(P(cy(.34,.34,.06,12),E.acc,1.25,.5,.1))],
 batterie:(E)=>[[-.6,0],[.6,0],[0,.9]].flatMap(([x,z])=>[met(P(cy(.45,.5,1.5,16),0xdfe6f0,x,.75,z)),lum(P(tor(.48,.04,22),E.acc,x,.5,z,PI/2)),lum(P(tor(.48,.04,22),E.acc,x,1.05,z,PI/2)),P(cy(.2,.2,.14,12),0x55648c,x,1.56,z)])
};
/* Petits objets solides posés dans les zones ouvertes : [modèle, rayon de collision] */
const petitObjet=(k,E,S,st,al)=>{switch(k){case 0:return[...caisseB(st>=3?E.m2:0xb5834c,0,0,0,.66,al()),...(al()<.5?caisseB(st>=3?E.m1:0xc9955a,.05,.57,.02,.5,al()):[])];
  case 1:return[P(cy(.27,.27,.66,12),st>=3?E.m1:0x9a6a3c,0,.33,0),met(P(cy(.29,.29,.06,12),S.m,0,.16,0)),met(P(cy(.29,.29,.06,12),S.m,0,.5,0)),P(cy(.23,.23,.03,12),st>=3?teinte(E.m1,.4):0x5b3a24,0,.665,0)];
  case 2:return[P(rb(.7,.34,.7,.06),st>=3?0xdfe6ec:0x9a6a3c,0,.17,0),...(E.espace||st==5?[met(P(co(.16,.6,5),E.acc,0,.6,0)),met(P(co(.11,.4,5),teinte(E.acc,.3),.18,.5,.08,0,0,-.3))]:[boule(.32,0x5a9f3e,0,.52,0,.8),...[[.12,.74,.16],[-.16,.68,.14],[.2,.62,-.1]].map((q,i)=>feu(P(ico(.075),[0xff6f91,0xffd34a,0xffffff][i],...q)))])];
  default:return[P(sp(.3,9),0xe6cfa2,-.16,.24,0,0,0,0,1,.85,.9),P(sp(.28,9),0xd9bf8e,.24,.22,.12,0,0,0,1,.85,.9),P(sp(.24,9),0xf0dcb4,.05,.55,.04,0,0,0,1,.8,.9)]}};
const lanterne=(E,st)=>st>=3?[met(P(cy(.05,.09,2.2,8),0x5b6673,0,1.1,0)),P(cy(.2,.26,.12,10),0x3c4866,0,.06,0),lum(P(caps(.09,.34,8),st==5?E.acc:0xfff0c0,0,2.3,0))]:[P(rb(.13,2.1,.13,.03),0x6e4526,0,1.05,0),P(rb(.62,.1,.1,.03),0x6e4526,.22,2.05,0),P(cy(.15,.18,.06,8),0x3a332c,.44,1.92,0),vit(P(rb(.2,.26,.2,.04),0xffd070,.44,1.74,0)),P(cy(.16,.12,.05,8),0x3a332c,.44,1.59,0),P(rb(.34,.12,.34,.04),0x9a917f,0,.06,0)];

/* ---------- TERRAIN ---------- */
const RIV={z:x=>-33.2+1.1*sin(x*.055+1)+.7*sin(x*.13+.4)*lisse(4,14,abs(x)),l:3.1};
function creerRelief(PA,seed){const b1=bruitCPU(16,seed),b2=bruitCPU(16,seed+3),[n,c,s]=PA.relief,ville=n+c+s==0;
  return(x,z)=>{const dx=max(0,abs(x)-40),dz=z>54?z-54:z<-39?-39-z:0,d=hypot(dx,dz);let h=0;
    if(!ville&&d>0){const A=(z<-39&&dz>dx*.4)?n:z>54&&dz>dx?s:c,r=b1(x/90+.5,z/90+.5)*.75+b2(x/38+.3,z/38+.1)*.35;h=lisse(1,22,d)*A*lisse(.12,.85,r)+lisse(0,8,d)*.5*r;if(PA.sol[0]=='sable'||n>9)h=h>A*.42?h*.55+A*.32*lisse(A*.42,A*.6,h):h}
    const k=1-lisse(RIV.l-.1,RIV.l+1.5,abs(z-RIV.z(x)));return h+(-2.1-h)*k}}
function creerPaysage(M,D,PA,i){ // tout ce qui entoure le village ; renvoie un groupe
  const g=new THREE.Group(),al=graine(i*131+7),S=STYLE[PA.st],esp=!!D.espace,st=PA.st;M.tournants=[];M.vie={};M.geos={};
  const geo=k=>M.geos[k]||(M.geos[k]=fusion(MOD[k](D,S,graine(i+3))));M.geo=geo;
  const h=M.haut=esp?()=>0:creerRelief(PA,i*7+3);
  uSol.tSol.value?.dispose();uSol.tTerre.value?.dispose();uSol.tRoute.value?.dispose();
  uSol.tSol.value=texSol(PA.sol[0],PA.sol[1],i*3+1);uSol.tTerre.value=texSol(PA.terre[0],PA.terre[1],i*3+2);uSol.tRoute.value=texSol(PA.route[0],PA.route[1],i*3+3);
  uSol.uSec.value.set(PA.sec);uSol.uOrg.value=PA.org??1;uSol.uLigne.value.set(PA.ligne||0xffffff);uSol.uRoc.value.set(PA.roc||0x888888);uSol.uRive.value.set(PA.rive||0x888888);
  if(!esp){
    const X=[],Z=[];for(let x=-96;x<=96;x+=2)X.push(x);for(let z=-100;z<=100;z+=z>-39&&z<-27?.6:2.5)Z.push(z);
    const p=[],ix=[],nx=X.length;for(const z of Z)for(const x of X)p.push(x,h(x,z),z);for(let b=0;b<Z.length-1;b++)for(let a=0;a<nx-1;a++){const o=b*nx+a;ix.push(o,o+nx,o+1,o+1,o+nx,o+nx+1)}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();const t=new THREE.Mesh(q,matSol);t.receiveShadow=true;g.add(t);
    const w=[],pr=[],wi=[],N=[-4.6,-3.2,-2.4,-1.2,0,1.2,2.4,3.2,4.6];let n=0;for(let x=-96;x<=96;x+=2){for(const o of N){w.push(x,-.62,RIV.z(x)+o);pr.push(max(0,1-abs(o)/3.35))}if(n){const a=(n-1)*9;for(let k=0;k<8;k++)wi.push(a+k,a+k+1,a+k+9,a+k+1,a+k+10,a+k+9)}n++}
    const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(w,3));e.setAttribute('prof',new THREE.Float32BufferAttribute(pr,1));e.setIndex(wi);const eau=new THREE.Mesh(e,matEau);eau.frustumCulled=false;g.add(eau);
    const c=PA.eau;uEau.uPeu.value.set(c[0]);uEau.uProf.value.set(c[1]);uEau.uEcume.value.set(c[2]);uEau.uFeu.value=c[3];uEau.uC.value=c[4];
  }else{
    const u=matPlanete.uniforms;u.cA.value.set(D.planete);u.cB.value.set(D.planete2);u.cN.value.set(PA.halo);u.uBande.value=PA.bande?1:0;
    const pl=new THREE.Group(),s=new THREE.Mesh(new THREE.SphereGeometry(34,64,48),matPlanete),a=new THREE.Mesh(new THREE.SphereGeometry(37.5,48,36),matHalo);pl.add(s,a);if(PA.anneau){const r=new THREE.Mesh(new THREE.RingGeometry(43,66,90,3),new THREE.MeshBasicMaterial({color:PA.halo,transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false,fog:false}));r.rotation.x=-1.25;pl.add(r)}
    pl.position.set(-26*M.mir,-66,-26);g.add(pl);M.planete=s;
    const n=matNebuleuse.uniforms;n.c0.value.set(PA.neb[0]);n.c1.value.set(PA.neb[1]);n.c2.value.set(PA.neb[2]);const nb=new THREE.Mesh(new THREE.PlaneGeometry(900,900).rotateX(-PI/2),matNebuleuse);nb.position.y=-120;nb.renderOrder=-5;g.add(nb);M.fondSpatial=[pl,nb];
    // parvis devant la porte
    const dk=mesh([P(rb(64,1.4,18.5,.2),teinte(PA.sol[1],-.35),0,-.73,-19.2),...Array.from({length:15},(_,k)=>lum(P(bx(2.4,.1,.08),PA.ligne,-28+k*4,-.35,-9.92))),...Array.from({length:15},(_,k)=>lum(P(bx(2.4,.1,.08),PA.ligne,-28+k*4,-.35,-28.5)))]);dk.castShadow=false;g.add(dk);
    const top=new THREE.Mesh(new THREE.PlaneGeometry(64,18.4).rotateX(-PI/2),matSol);top.position.set(0,.0,-19.2);top.receiveShadow=true;g.add(top)}
  // pont
  const B=[],L=st==0?[0xb98247,0x7a4f2e]:st==1?[0xb5ab9b,0x8f887a]:st==2?[0x7a6a5a,0x4a4f57]:st<=4?[0xb7c0c9,0x7e8b99]:[0x7886a6,0x3c4866];
  if(st==0)for(let z=-38.6;z<-27.6;z+=.5)B.push(P(rb(5,.14,.44,.03),z%1?L[0]:teinte(L[0],-.1),0,.0,z));else B.push(P(rb(5.2,.3,11.4,.06),L[0],0,-.08,-33.1),P(rb(4.2,.04,11.3,.01),PA.route[1],0,.08,-33.1));
  for(const x of[-2.45,2.45]){for(let z=-38.4;z<=-27.8;z+=1.77)B.push(P(st==1?rb(.4,.9,.4,.05):rb(.17,1.05,.17,.03),L[1],x,.45,z));B.push(P(rb(st==1?.34:.13,.13,11,.03),st<=1?L[1]:L[0],x,.92,-33.1),P(rb(.09,.09,11,.02),L[1],x,.52,-33.1));if(st==2)for(let z=-37.5;z<-28;z+=1.77)B.push(P(rb(.09,1.9,.09,.02),L[1],x,1.4,z,.8),P(rb(.09,1.9,.09,.02),L[1],x,1.4,z+.9,-.8));if(st>=3)B.push(lum(P(bx(.05,.05,10.6),PA.ligne||0xfff0c0,x,.72,-33.1)));B.push(...dep(lanterne(D,st),x*1.12,0,-27.7,x<0?PI:0),...dep(lanterne(D,st),x*1.12,0,-38.4,x<0?PI:0))}
  if(st<=2)for(const z of[-35.4,-31])for(const x of[-1.8,1.8])B.push(P(st==0?cy(.17,.2,2.6,8):rb(.7,2.6,.7,.08),L[1],x,-1.2,z));
  if(esp)B.push(P(rb(5,.5,40,.08),L[1],0,-.35,-58),...[-2.3,2.3].map(x=>lum(P(bx(.07,.07,40),PA.ligne,x,.0,-58))));
  g.add(mesh(B));
  // semis : grands et petits éléments, mémorisés avec leur position pour pouvoir dégager une zone qui s'ouvre
  M.semis={};const add=(k,x,z,s,o={})=>(M.semis[k]||(M.semis[k]=[])).push({x,z,s,y:o.y??h(x,z),ry:al()*6.3,sy:s*(.9+al()*.25),t:.86+al()*.26,r:.94+al()*.16,b:.9+al()*.14,...o});
  const tot=PA.sc.reduce((a,q)=>a+q[1],0),bn=bruitCPU(16,i+77),dansT=(x,z,m)=>abs(x)<36+m&&z>-10-m&&z<50+m,champB=(x,z,m)=>abs(x)<32+m&&z>-28-m&&z<-10+m;
  M.reperes=[];const rep=(k,x,z,ry,s)=>M.reperes.push({k,x,z,ry,s});
  ZONES.forEach((q,j)=>{if(!j)return;const k=PA.rep[j-1];rep(k,(q.c*CW+(al()-.5)*5)*M.mir,q.r*CH+(al()-.5)*4-1,(al()-.5)*.7,1.25)});
  const ez=esp?[[-47,4],[47,12],[-46,36],[46,40]]:[[-13,-41.5],[15,-42.5],[-46,8],[47,22]];PA.loin.forEach((k,j)=>rep(k,ez[j][0]*M.mir,ez[j][1],(al()-.5)*.6,j<2&&!esp?1.7:1.9));
  const pris=(x,z,m)=>M.reperes.some(q=>hypot(q.x-x,q.z-z)<3.2*q.s+m);
  let n=0;const nT=esp?70:210,nM=esp?170:500;for(let e=0;e<5200&&n<nM;e++){const ici=n<nT,x=(al()-.5)*(ici?74:150),z=ici?-9+al()*62:-72+al()*150,T=dansT(x,z,2);if(bn(x/30+.5,z/30+.5)<(T?.3:.45)+al()*.14)continue;if(abs(x)<4.8&&z<-7)continue;if(champB(x,z,1)&&(!T||z<-9)&&(abs(x)<27||esp))continue;
    let r=al()*tot,k=PA.sc[0];for(const q of PA.sc){r-=q[1];if(r<=0){k=q;break}}const y=h(x,z);if(!esp&&y<-.12)continue;if(pris(x,z,.6))continue;const s=k[2]+al()*(k[3]-k[2]);
    if(Object.values(M.semis).some(l=>l.some(q=>abs(q.x-x)<1.5&&abs(q.z-z)<1.5)))continue;
    if(esp){if(T||dansT(x,z,5))add(k[0],x,z,s*(T?.8:1),{y:-2.6-al()*5,rx:al(),rz:al()});else add(k[0],x,z,s*1.5,{y:-9+al()*8,rx:al(),rz:al()})}else add(k[0],x,z,s*(y>1?1.25:1),{y:y-.04});n++}
  // rochers sur le terrain de combat : solides
  M.obsDehors=[];const rk=st>=5?(esp?'conteneur':PA.sc[0][0]):st==3?'bordure':st==2?'tasCharbon':PA.sc.find(q=>/rocher/.test(q[0]))?.[0]||'rocher';
  for(let e=0;e<60&&M.obsDehors.length<11;e++){const x=(al()-.5)*56,z=-13-al()*12.5;if(abs(x)<5.5||i==2&&(abs(z+17)<2.6||z>-16&&x<-4)||M.obsDehors.some(q=>hypot(q.x-x,q.z-z)<5))continue;const s=.75+al()*.55;add(rk,x,z,s,{y:0});M.obsDehors.push({x,z,r:rk=='conteneur'?1:.85*s})}
  if(!esp&&PA.berge)for(let x=-60;x<60;x+=1.3){for(const c of[-1,1]){if(al()<.45||abs(x)<4.5)continue;const z=RIV.z(x)+c*(3.05+al()*.7);add(PA.berge,x+al(),z,.8+al()*.5,{y:h(x,z)-.05})}}
  return g}
/* Petit semis (herbe, fleurs, cailloux) : évite la terre battue, relu depuis le masque du sol */
function petitSemis(M,D,PA,i,px){const al=graine(i*17+5),L={},esp=!!D.espace,n=MASQ.n,lire=(x,z)=>{const a=floor((x-MASQ.x)/MASQ.w*n),b=floor((z-MASQ.z)/MASQ.h*n);if(a<0||b<0||a>=n||b>=n)return 0;const o=(b*n+a)*4;return max(px[o],px[o+1])};
  for(const[k,q]of PA.bas){const R=L[k]=[];for(let e=0;e<q*2.2&&R.length<q;e++){const x=(al()-.5)*96,z=-31+al()*86,s=.75+al()*.7,ry=al()*6.3,t=.85+al()*.3;const y=esp?0:M.haut(x,z);if(!esp&&y<-.1)continue;if(lire(x,z)>46)continue;if(esp&&!(zoneOuverte(x,z)||z<-10.5&&z>-28&&abs(x)<31))continue;if(k!='caillou'&&M.obs.some(o=>abs(o.x-x)<(o.r??o.a)+.1&&abs(o.z-z)<(o.r??o.b)+.1))continue;
      R.push({x,z,y:y-.02,s,ry,t,...(k=='fleur'?[{r:1.5,b:1.5},{r:1.5,b:.5},{r:.9,b:1.6},{r:1.6,b:1}][floor(al()*4)]:{})})}}return L}
