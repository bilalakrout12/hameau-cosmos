// tout le jeu est gardé sur l'appareil : il s'ouvre sans réseau
const V='hameau-8cf2cc7e50',F=["./", "danse.js", "decor.js", "defenses.js", "donnees.js", "etat.js", "icone-180.png", "icone-192.png", "icone-512.png", "index.html", "interface.js", "jeu.js", "manifest.webmanifest", "materiaux.js", "meca.js", "modeles.js", "monde.js", "mondes.js", "nav.js", "outils.js", "rendu.js", "three.min.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hameau-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
