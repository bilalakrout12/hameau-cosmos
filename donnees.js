'use strict';
/* ---------- DONNÉES : ères, objets, zones, recherches ---------- */
// Objets : 0 brut A, 1 produit A, 2 brut B, 3 produit B, 4 assemblage C (A+B), 5 brut D, 6 produit D, 7 chef-d'œuvre E (C+D)
// o = [nom singulier, forme, couleur, couleur2]
const ERES = [
 {nom:'Le Hameau',lieu:'Une clairière',loi:'Le début : une hache, un sac, et beaucoup de forêt.',metiers:['Bûcheron','Carrier','Fermier'],mod:{},
  ciel:0xa9dcf2,sol:0x93c94f,terre:0xd3a26c,sauvage:0x6fae3f,route:0xc79a66,m1:0xe2543c,m2:0x3f74c9,acc:0xffc93c,decor:'sapin',maison:0,ennemi:'bete',ec:0x5a4636,en:'Sangliers',
  noeuds:['arbre','roche','ble'],machines:['Scierie','Taillerie','Atelier','Boulangerie','Manufacture'],zones:['Clairière','Carrière','Hameau','Atelier','Caserne','Champs','Manufacture','Moulin','Grande Halle'],
  o:[['rondin','buche',0x9a6236,0xe9bf85],['planche','planche',0xf0c878],['pierre','caillou',0x9aa3ad],['brique','brique',0xd9603f],['coffre','caisse',0xb5743a,0xffc93c],['blé','gerbe',0xf2c33d],['pain','pain',0xd98f3f],['chariot garni','chariot',0xc0392b,0xffd76a]]},
 {nom:'Le Bourg fortifié',lieu:'Une vallée de fer',loi:'Bourg marchand : le marché écoule 30 % plus vite.',metiers:['Mineur','Charbonnier','Berger'],mod:{vente:1.3},
  ciel:0xc7d9ea,sol:0x86b35a,terre:0xb79a78,sauvage:0x5f8c46,route:0xa8967e,m1:0x8a5a3c,m2:0x5b6472,acc:0xf08a2c,decor:'feuillu',maison:1,ennemi:'bete',ec:0x6b7078,en:'Loups',
  noeuds:['minerai','roche','mouton'],machines:['Fonderie','Cokerie','Forge','Tisserie','Armurerie'],zones:['Mine','Houillère','Faubourg','Forge','Garnison','Pâturage','Armurerie','Moulin à eau','Château'],
  o:[['minerai','caillou',0xb0633c],['lingot','lingot',0xc9d3de],['charbon','caillou',0x3a3d45],['coke','brique',0x565b66],['épée','epee',0xdfe7ef,0xc58b2a],['laine','boule',0xfbf6ea],['étoffe','rouleau',0xb0304a],['armure','armure',0xaebccb,0xb0304a]]},
 {nom:'La Cité industrielle',lieu:'Une plaine enfumée',loi:'Vapeur : les machines tournent 20 % plus vite.',metiers:['Mineur','Sableur','Planteur'],mod:{machine:1.2},
  ciel:0xe6d3b8,sol:0xa9a878,terre:0x9b8a78,sauvage:0x8a9460,route:0x6e6a68,m1:0x2f7d74,m2:0x7a4a35,acc:0xf4b63f,decor:'feuillu',maison:2,ennemi:'robot',ec:0x9a5b34,en:'Automates fous',
  noeuds:['minerai','tas','baril'],machines:['Tréfilerie','Verrerie','Ampoulerie','Pneumatique','Usine auto'],zones:['Cuivrière','Sablière','Cité ouvrière','Ampoulerie','Milice','Comptoir','Usine auto','Centrale vapeur','Grande Gare'],
  o:[['cuivre','caillou',0xd07a3e],['câble','rouleau',0xe8894a],['sable','boule',0xecd391],['verre','brique',0xa5e2ea],['ampoule','ampoule',0xffe682,0x8a8f98],['latex','boule',0xf3efe4],['pneu','pneu',0x33353b],['automobile','auto',0xd23c3c,0x2a2d34]]},
 {nom:'La Métropole',lieu:'Des millions d’habitants',loi:'Consommation : +25 % sur tous les prix.',metiers:['Foreur','Chimiste','Extracteur'],mod:{prix:1.25},
  ciel:0x9fd0f5,sol:0xb9c4cb,terre:0x8f9aa5,sauvage:0x7fae7a,route:0x4a5058,m1:0x3568e0,m2:0xe8edf2,acc:0x2fd7a0,decor:'tour',maison:3,ennemi:'drone',ec:0xd8364f,en:'Chiens-robots',
  noeuds:['cristal','baril','minerai'],machines:['Fonderie de puces','Plasturgie','Assemblage','Batteries','Robotique'],zones:['Silicium','Pétrochimie','Centre-ville','Assemblage','Sécurité','Lithium','Robotique','Centrale','Tour géante'],
  o:[['silicium','gemme',0x8d9bb5],['puce','puce',0x1f8f63,0xf5d36a],['polymère','boule',0xf27fb0],['coque','brique',0xf4f6f8],['téléphone','telephone',0x22262e,0x5fd0ff],['lithium','gemme',0xd8f06a],['batterie','batterie',0x36c46b,0x2a2d34],['robot','robot',0xf4f6f8,0x3568e0]]},
 {nom:'La Nation spatiale',lieu:'Le cosmodrome',loi:'Mobilisation : les ouvriers marchent 25 % plus vite.',metiers:['Mineur','Pétrolier','Extracteur'],mod:{ouvrier:1.25},
  ciel:0xffd2a6,sol:0xd8b483,terre:0xb8c0c8,sauvage:0xcfa56e,route:0x7d8790,m1:0xf06a2b,m2:0xf5f7fa,acc:0x35a7ff,decor:'cactus',maison:4,ennemi:'robot',ec:0x56606e,en:'Commandos',
  noeuds:['minerai','baril','cristal'],machines:['Aciérie titane','Raffinerie','Motoriste','Tissage carbone','Assemblage fusée'],zones:['Titane','Raffinerie','Base vie','Motoriste','Défense','Carbone','Assemblage','Réacteur','Pas de tir'],
  o:[['titane','caillou',0x9fb4c9],['alliage','lingot',0xdfe9f2],['pétrole','baril',0x2d2f38,0xe8453c],['kérosène','bidon',0xe8453c],['moteur','moteur',0x8c97a3,0xf06a2b],['graphite','gemme',0x4b515c],['composite','rouleau',0x3a3f49],['fusée','fusee',0xf7f9fb,0xe8453c]]},
 {nom:'L’Orbite',lieu:'400 km au-dessus du sol',loi:'Apesanteur : +50 % de capacité dans ton sac.',metiers:['Ferrailleur','Électricien','Glacier'],mod:{sac:1.5},espace:1,planete:0x3f8ee0,planete2:0x6cc26a,
  ciel:0x0b1230,sol:0x8794ad,terre:0x5d6a86,sauvage:0x27304d,route:0x4a5676,m1:0xf2f5fa,m2:0x2f64d6,acc:0xffb52e,decor:'asteroide',maison:5,ennemi:'drone',ec:0x9a4be0,en:'Essaim',
  noeuds:['debris','panneau','glace'],machines:['Recyclage','Photovoltaïque','Satellites','Électrolyse','Modules'],zones:['Débris','Champ solaire','Habitat','Satellites','Escadron','Glace','Modules','Réacteur','Station'],
  o:[['débris','caillou',0x8f99a8],['métal pur','lingot',0xeaf1f8],['photon','boule',0xffd84a],['cellule','puce',0x2b50c8,0x8fb4ff],['satellite','satellite',0xe9eef5,0x2b50c8],['glace','gemme',0xaeeaff],['oxygène','bidon',0x5fc6f5],['module','module',0xf5f7fa,0xffb52e]]},
 {nom:'La Lune',lieu:'Mer de la Tranquillité',loi:'Faible gravité : tu cours 20 % plus vite.',metiers:['Foreur','Chimiste','Glacier'],mod:{vitesse:1.2},
  ciel:0x3a3f55,sol:0xc4c7cf,terre:0xa2a6b2,sauvage:0x8a8e9b,route:0x9498a5,m1:0xf5f6f8,m2:0xd84f3a,acc:0x5fe0ff,decor:'cratere',maison:5,ennemi:'alien',ec:0x57c97b,en:'Sélénites',
  noeuds:['roche','cristal','glace'],machines:['Béton lunaire','Raffinerie He-3','Dômes','Fonte de glace','Serres'],zones:['Régolithe','Hélium-3','Colonie','Dômes','Garde','Pôle glacé','Serres','Fusion','Ascenseur lunaire'],
  o:[['régolithe','caillou',0xd5d8de],['béton lunaire','brique',0xe9ebef],['hélium-3','gemme',0xb58bff],['carburant','bidon',0x8f5bf0],['dôme','dome',0x9be6ff,0xe9ebef],['glace lunaire','gemme',0xbdf2ff],['eau','bidon',0x3f9df0],['serre','dome',0x6bd66b,0xe9ebef]]},
 {nom:'Mars',lieu:'Valles Marineris',loi:'Ruée rouge : +40 % sur tous les prix.',metiers:['Mineur','Prospecteur','Algoculteur'],mod:{prix:1.4},
  ciel:0xf3b48a,sol:0xd9764a,terre:0xb85a38,sauvage:0xbd5c38,route:0x9b4a30,m1:0xf5f6f8,m2:0x2a9d8f,acc:0x6fe07a,decor:'roc',maison:5,ennemi:'alien',ec:0x8f3fd1,en:'Vers de sable',
  noeuds:['minerai','cristal','algue'],machines:['Aciérie martienne','Optique','Foreuses','Biomasse','Terraformage'],zones:['Rouille','Cristaux','Dômes','Foreuses','Rangers','Algues','Terraformage','Géothermie','Terraformeur'],
  o:[['oxyde','caillou',0xa63d22],['acier rouge','lingot',0xe08a6a],['cristal','gemme',0xff5f8a],['laser','ampoule',0xff3d6e,0x4a4f5a],['foreuse','moteur',0xf0b429,0x5b6472],['algue','gerbe',0x4fc27a],['biomasse','boule',0x2f9e5b],['graine de monde','monde',0x4fae5f,0x3f8ee0]]},
 {nom:'La Ceinture',lieu:'Entre Mars et Jupiter',loi:'Automatisation totale : machines +40 %.',metiers:['Ferrailleur','Physicien','Prospecteur'],mod:{machine:1.4},espace:1,planete:0xe0a066,planete2:0xb8683c,
  ciel:0x120a22,sol:0x6f6a86,terre:0x4d4866,sauvage:0x2f2a47,route:0x453f61,m1:0xffc23c,m2:0x3b3557,acc:0xff5fa2,decor:'asteroide',maison:5,ennemi:'drone',ec:0xe0453a,en:'Flibustiers',
  noeuds:['debris','plasma','cristal'],machines:['Affinage','Confinement','Chantier naval','Cryogénie','Arche'],zones:['Platine','Plasma','Anneau','Chantier','Flotte','Comètes','Arches','Cœur stellaire','Sphère de Dyson'],
  o:[['astéroïde','caillou',0xb7a58f],['platine','lingot',0xf3f0ff],['plasma','boule',0xff7ad9],['cœur','ampoule',0xffa0f0,0x3b3557],['vaisseau','fusee',0xffc23c,0x3b3557],['comète','gemme',0x9df5ff],['cryo-bloc','brique',0x7fd8ff],['arche','module',0xffc23c,0xff5fa2]]},
 {nom:'La Galaxie',lieu:'Cent milliards d’étoiles',loi:'Divinité : +60 % prix, +20 % machines.',metiers:['Moissonneur','Physicien','Horloger'],mod:{prix:1.6,machine:1.2},espace:1,planete:0xff8ad0,planete2:0x7a5cff,
  ciel:0x0d0620,sol:0x5b4a9c,terre:0x3b2f73,sauvage:0x2a2057,route:0x33286a,m1:0xffe9a8,m2:0x20d0c4,acc:0xff7ac8,decor:'astre',maison:5,ennemi:'alien',ec:0x171226,en:'Le Vide',
  noeuds:['plasma','cristal','astre'],machines:['Forge d’étoiles','Condensateur','Portails','Horlogerie','Créateur'],zones:['Nébuleuse','Matière noire','Constellation','Portails','Gardiens','Temps','Genèse','Quasar','Porte des univers'],
  o:[['poussière d’étoile','gemme',0xffe066],['étoile en pot','ampoule',0xfff0a0,0x20d0c4],['matière noire','boule',0x2a1d4d],['singularité','pneu',0x120a24],['portail','portail',0x20d0c4,0xff7ac8],['instant','gemme',0xff9ad5],['éternité','rouleau',0xffc6ea],['planète','monde',0x7a5cff,0x20d0c4]]}
];
// Au-delà de la Galaxie : univers générés à l'infini à partir des mêmes briques
const UNIV=['Univers miroir','Univers liquide','Univers de papier','Univers inversé','Univers électrique','Univers gelé','Univers de braise','Univers doré','Univers muet','Univers fractal'];
const _ere={};
function ere(i){
  if(i<ERES.length)return ERES[i];
  if(_ere[i])return _ere[i];
  const n=i-ERES.length,b=ERES[(i*7+3)%ERES.length],h=(n*0.137+.55)%1,C=(dh,s,l)=>new THREE.Color().setHSL((h+dh)%1,s,l).getHex();
  const prix=1.5+(n%3)*.3,mach=1.1+(n%4)*.12;
  return _ere[i]=Object.assign({},b,{nom:UNIV[n%UNIV.length]+(n>=UNIV.length?' '+(1+Math.floor(n/UNIV.length)):''),lieu:'Univers n° '+(n+2),espace:1,planete:C(.5,.7,.6),planete2:C(.3,.6,.5),
    ciel:C(.1,.6,.07),sol:C(0,.35,.5),terre:C(.05,.35,.36),sauvage:C(.02,.35,.2),route:C(.04,.3,.28),m1:C(.5,.8,.7),m2:C(.6,.5,.35),acc:C(.55,.9,.6),decor:['asteroide','astre','sapin','cratere'][n%4],maison:n%6,ec:C(.45,.6,.35),
    mod:{prix,machine:mach},loi:`Physique locale : prix +${Math.round(prix*100-100)} %, machines +${Math.round(mach*100-100)} %.`});
}
// c,r : case dans la grille 3x3 ; besoin : zones requises ; de : zone où se trouve la dalle d'achat, avec sa position locale
const ZONES=[
 {id:'z0',c:0,r:0,cout:0,besoin:[]},
 {id:'z1',c:1,r:0,cout:260,besoin:['z0'],de:0,x:10.3,z:-2,d:'Une deuxième ressource, avec sa machine.'},
 {id:'z2',c:-1,r:0,cout:900,besoin:['z1'],de:0,x:-10.3,z:-8.3,d:'Des maisons : chaque habitant fait monter les prix.'},
 {id:'z3',c:0,r:1,cout:3200,besoin:['z1'],de:0,x:-2.4,z:8.4,d:'Assemble tes deux produits en un seul, bien plus cher.'},
 {id:'z4',c:-1,r:1,cout:18e3,besoin:['z2','z3'],de:2,x:3.75,z:8.4,d:'Des soldats à la porte et une meilleure arme pour toi.'},
 {id:'z5',c:1,r:1,cout:45e3,besoin:['z3'],de:1,x:0,z:8.4,d:'Une troisième ressource pour les chefs-d’œuvre.'},
 {id:'z6',c:0,r:2,cout:8e5,besoin:['z5'],de:3,x:-7,z:8.4,d:'Fabrique le produit le plus cher de l’ère.'},
 {id:'z7',c:1,r:2,cout:7e6,besoin:['z6'],de:5,x:0,z:8.4,d:'Accélère toutes tes machines et tes équipes.'},
 {id:'z8',c:-1,r:2,cout:3e7,besoin:['z4','z6'],de:4,x:0,z:8.4,d:'Le grand projet qui ouvre l’ère suivante.'}
];
/* Plan du village : les colonnes changent d'un monde à l'autre, le nord (porte, tours) reste en place.
   A = assemblage puis chef-d'œuvre, B = troisième ressource puis énergie, C = caserne puis grand projet ; ordre : ouest, centre, est */
const PLANS=['CAB','BCA','ACB','CBA','ABC','BAC'],SUITE={A:[3,6],B:[5,7],C:[4,8]},SUD=[[2,3.75],[0,-2.4],[1,0]];
function poserPlan(n){const p=PLANS[n%6];[...p].forEach((k,c)=>{const[a,b]=SUITE[k],[de,x]=SUD[c],h=ZONES[a],q=ZONES[b];h.c=q.c=c-1;h.r=1;q.r=2;h.de=de;h.x=x;h.z=8.4;h.besoin=[...new Set([...(a==3||a==5?['z1']:['z2']),...(a==5||a==4?['z3']:[]),'z'+de])]})}
// zone du nord indispensable pour rejoindre une zone ouverte
function relier(e,n){const p=PLANS[n%6];[...p].forEach((k,c)=>{const[a,b]=SUITE[k];if(e.z[b])e.z[a]=1;if(e.z[a])e.z[SUD[c][0]]=1});return e}
// Recherches : m = niveau max dans la première ère, p = niveaux gagnés à chaque nouvelle ère atteinte, f = plafond absolu
const RECH=[
 {id:'sac',n:'Sac à dos',i:'sac',d:l=>`${10+3*l} objets portés`,b:3,g:1.32,m:5,p:2,f:40},
 {id:'vit',n:'Bottes',i:'eclair',d:l=>`+${6*l} % de vitesse`,b:3,g:1.6,m:4,p:1,f:12},
 {id:'force',n:'Outil',i:'main',d:l=>`Récolte +${15*l} % plus vite`,b:3,g:1.45,m:4,p:2,f:20},
 {id:'arme',n:'Arme',i:'epee',d:l=>`Tes dégâts +${25*l} %`,b:3,g:1.35,m:5,p:3,f:60},
 {id:'vie',n:'Vigueur',i:'coeur',d:l=>`${100+25*l} points de vie`,b:3,g:1.35,m:5,p:3,f:60},
 {id:'negoce',n:'Négoce',i:'piece',d:l=>`Prix de vente +${10*l} %`,b:4,g:1.34,m:5,p:3,f:90},
 {id:'chef',n:'Contremaître',i:'ouvrier',d:l=>`Ouvriers +${8*l} % plus rapides`,b:5,g:1.5,m:4,p:2,f:20},
 {id:'chariot',n:'Brouettes',i:'charrette',d:l=>`${4+l} objets par ouvrier, ${1+Math.floor(l/4)} par coup d’outil`,b:5,g:1.42,m:4,p:2,f:40},
 {id:'ingen',n:'Ingénierie',i:'haut',d:l=>`Machines +${6*l} % plus rapides`,b:5,g:1.42,m:4,p:2,f:40},
 {id:'artil',n:'Artillerie',i:'tour',d:l=>`Tours et soldats +${15*l} %`,b:3,g:1.34,m:5,p:3,f:90},
 {id:'macon',n:'Maçonnerie',i:'mur',d:l=>`Remparts +${20*l} % de vie`,b:3,g:1.34,m:5,p:3,f:90},
 {id:'herit',n:'Héritage',i:'fusee',d:l=>`Colonies +${25*l} % de revenus`,b:8,g:1.42,m:3,p:3,f:90},
 {id:'butin',n:'Butin',i:'etoile',d:l=>`Récompenses de vague +${20*l} %`,b:4,g:1.36,m:4,p:3,f:90}
];
// Décrets : un choix parmi trois après chaque chef vaincu, valable pour toute l'ère
const DECRETS={
 label:{n:'Label qualité',i:'etoile',d:'Tous tes prix +20 %.'},
 soldes:{n:'Grand marché',i:'charrette',d:'Le marché vend 40 % plus vite.'},
 equipe:{n:'Double équipe',i:'ouvrier',d:'Tous les ouvriers vont 20 % plus vite.'},
 cadence:{n:'Cadence infernale',i:'eclair',d:'Toutes les machines tournent 20 % plus vite.'},
 poches:{n:'Grandes poches',i:'sac',d:'Tu portes 8 objets de plus.'},
 subv:{n:'Subvention',i:'haut',d:'Améliorer les machines coûte 15 % de moins.'},
 geo:{n:'Géomètre',i:'agrandir',d:'Les zones et le grand projet coûtent 15 % de moins.'},
 abond:{n:'Récolte abondante',i:'main',d:'Une récolte sur quatre compte double.'},
 guerre:{n:'Butin de guerre',i:'epee',d:'Les vagues rapportent 50 % de plus.'},
 client:{n:'Clients fidèles',i:'livre',d:'Les commandes paient 50 % de plus.'},
 tours:{n:'Poudre fine',i:'tour',d:'Tours et soldats font 30 % de dégâts en plus.'},
 mode:{n:'Effet de mode',i:'piece',d:'Le produit demandé se vend encore plus cher.'}
};

/* Paysages. sol/terre/route : [motif, couleur]. relief : hauteur au nord, sur les côtés, au sud.
   sc : semis [modèle, poids, taille min, taille max]. bas : petit semis [modèle, nombre]. rep : repères des zones sauvages. loin : grands décors autour */
const PAYS=[
 {st:0,sol:['herbe',0x7fb843],terre:['terre',0xc9995f],route:['terre',0xb98650],sec:0xffe9a0,roc:0x9c8f7c,rive:0xd9bd84,relief:[9,4,1],eau:[0x7fdcec,0x2f9fd6,0xffffff,0,1],
  soleil:0xfff0cf,ombre:0xb9d8ff,bas0:0x9a8a5c,sc:[['chene',4,.8,1.25],['bouleau',3,.8,1.2],['buisson',3,.8,1.3],['rocher',1.2,.7,1.4]],bas:[['touffe',1500],['fleur',300],['champi',26],['caillou',60]],berge:'roseau',
  rep:['ruine','cabane','grandChene','menhirs','puits','meules','charrette','etang'],loin:['moulinEau','cabane','meules','grandChene'],vie:['oiseaux','barques']},
 {st:1,neige:1,sol:['sable',0xe6eef6],terre:['terre',0xa8937c],route:['paves',0xa3a4ab],sec:0xffffff,roc:0x8d93a0,rive:0xdfe8f2,relief:[15,8,1.4],eau:[0xd3ecf6,0x86b4d2,0xffffff,0,.35],
  soleil:0xffdfb8,ombre:0xa9c0f2,bas0:0xb4bccb,sc:[['sapinN',6,.8,1.5],['buissonN',2,.8,1.3],['rocherN',2,.8,1.6]],bas:[['touffeN',260],['caillou',90]],berge:'touffeN',
  rep:['tourRuine','cabane','menhirs','ruine','charrette','cabane','puits','tourRuine'],loin:['chateauLoin','cabane','tourRuine','chateauLoin'],vie:['corbeaux','barques']},
 {st:2,sol:['herbe',0xa5a45a],terre:['terre',0x8d7a63],route:['paves',0x77716b],sec:0xd9b071,roc:0x7d756c,rive:0x7b6c58,relief:[5,3,1],eau:[0x7ba39a,0x3f6a6c,0xd9d2bd,0,.7],
  soleil:0xffd9a8,ombre:0xb9bfd6,bas0:0x7a6650,sc:[['automne',4,.8,1.2],['buissonSec',2,.8,1.2],['rocher',1,.7,1.2],['tasCharbon',.7,.8,1.2]],bas:[['toufseche',1200],['caillou',130]],berge:'toufseche',
  rep:['gazometre','wagons','usine','tasGrand','cheminees','usine','gazometre','wagons'],loin:['usine','cheminees','gazometre','usine'],vie:['train','dirigeable']},
 {st:3,sol:['dalles',0xc6ccd0],terre:['dalles',0x95a0ab],route:['asphalte',0x4f5762],sec:0xffffff,org:0,ligne:0xf4f6f8,roc:0x9aa5b1,rive:0xaab4be,relief:[0,0,0],eau:[0x67c4e0,0x2a78b8,0xffffff,0,1.2],
  soleil:0xfff4e2,ombre:0xbcd9ff,bas0:0x8b96a3,sc:[['arbreVille',4,.8,1.1],['immeubleA',2,.9,1.2],['immeubleB',1.6,.9,1.2],['lampad',1.4,1,1]],bas:[['touffeVille',160],['bordure',60]],berge:'bordure',
  rep:['immeubleC','parc','pub','immeubleC','parc','chantier','immeubleC','pub'],loin:['immeubleC','immeubleC','immeubleC','immeubleC'],vie:['voitures','helico','barques']},
 {st:4,sol:['sable',0xdcb27c],terre:['dalles',0xb9bfc4],route:['asphalte',0x757d86],sec:0xffd9a8,roc:0xc07a4c,rive:0xc99764,relief:[10,7,1.2],eau:[0x8fd6cf,0x3d9aa8,0xfff2d8,0,.8],
  soleil:0xffe0ae,ombre:0xc3d0f2,bas0:0xb08a5c,sc:[['cactus',4,.7,1.2],['rocherOcre',3,.8,1.9],['buissonSec',3,.7,1.2]],bas:[['toufseche',620],['caillouOcre',200]],berge:'toufseche',
  rep:['radar','hangar','reservoirs','mesa','antenne','hangar','reservoirs','radar'],loin:['fuseeLoin','mesa','mesa','radar'],vie:['helico','oiseaux']},
 {st:5,sol:['metal',0x9aa7c0],terre:['metal',0x6b7896],route:['metal',0x55617f],sec:0xffffff,org:0,ligne:0xffb52e,nuit:.35,soleil:0xfff6e6,ombre:0x8fa6e8,bas0:0x39456e,halo:0x7fc4ff,neb:[0x0a1433,0x1c3f8a,0x3b2a7a],
  sc:[['asteroide',3,.5,1.3],['conteneur',1,.9,1]],bas:[['balise',70]],rep:['solaires','modules','antenne','conteneurs','solaires','modules','antenne','conteneurs'],loin:['modules','solaires','solaires','modules'],vie:['navettes','satellites']},
 {st:5,sol:['regolithe',0xc3c6ce],terre:['regolithe',0x9ea2ae],route:['dalles',0x8b909d],sec:0xe8ecf8,roc:0x8e919c,rive:0x6f7280,nuit:.42,relief:[8,5,1.4],eau:[0x9fe8ff,0x2e6fa8,0xffffff,0,.15],
  soleil:0xffffff,ombre:0x8d9bd0,bas0:0x5b5f72,sc:[['rocherLune',4,.6,1.7],['cratere',3,.8,1.8]],bas:[['caillouLune',330],['cristalPetit',40]],berge:'caillouLune',
  rep:['cratereG','atterrisseur','solaires','cratereG','antenne','rover','modules','cratereG'],loin:['cratereG','atterrisseur','mesaLune','modules'],vie:['rovers','navettes']},
 {st:5,sol:['sable',0xd07a48],terre:['terre',0xb0603c],route:['dalles',0x9a6450],sec:0xffc08a,roc:0xa84c2c,rive:0x8f4327,nuit:.12,relief:[13,8,1.6],eau:[0xffe27a,0xff6a1f,0xfff3b0,1,.5],
  soleil:0xffd9b0,ombre:0xd0a6c8,bas0:0x8f4c34,sc:[['rocherMars',4,.7,1.9],['buissonMars',2,.7,1.1]],bas:[['caillouMars',330],['toufMars',160]],berge:'caillouMars',
  rep:['domeVert','rover','mesaMars','geyser','domeVert','solaires','geyser','mesaMars'],loin:['mesaMars','domeVert','mesaMars','mesaMars'],vie:['rovers','tourbillons']},
 {st:5,sol:['metal',0x7d7796],terre:['metal',0x544e70],route:['metal',0x443e5e],sec:0xffffff,org:0,ligne:0xff5fa2,nuit:.45,soleil:0xffe2c0,ombre:0x9a86d8,bas0:0x3a2f55,halo:0xffc48a,bande:1,anneau:1,neb:[0x160a26,0x5a2450,0x3a2a86],
  sc:[['asteroide',5,.6,2],['asteroideOr',1.4,.6,1.2]],bas:[['balise',70]],rep:['foreuse','asteroideG','conteneurs','foreuse','asteroideG','antenne','foreuse','modules'],loin:['asteroideG','foreuse','asteroideG','asteroideG'],vie:['navettes','asteroides']},
 {st:5,sol:['hexa',0x6a57b4],terre:['hexa',0x433684],route:['hexa',0x382c74],sec:0xffd0f4,org:0,ligne:0x20d0c4,nuit:.5,soleil:0xffe6ff,ombre:0x9a8aff,bas0:0x3a2a74,halo:0xff9ae0,neb:[0x0e0624,0x8a2a86,0x1d6a9a],
  sc:[['ile',2.4,.7,1.2],['cristalG',3,.7,1.4]],bas:[['cristalPetit',110],['balise',40]],rep:['portique','cristaux','ile2','portique','cristaux','ile2','portique','cristaux'],loin:['ile2','portique','ile2','cristaux'],vie:['baleine','lucioles']}
];
const pays=i=>{if(i<PAYS.length)return PAYS[i];if(_pays[i])return _pays[i];const E=ere(i),n=i-PAYS.length,b=PAYS[[9,8,5][n%3]];return _pays[i]=Object.assign({},b,{sol:[b.sol[0],E.sol],terre:[b.terre[0],E.terre],route:[b.route[0],E.route],ligne:E.acc,halo:E.acc,neb:[E.ciel,E.planete,E.planete2].map((c,k)=>new THREE.Color(c).multiplyScalar(k?.45:1).getHex())})},_pays={};
