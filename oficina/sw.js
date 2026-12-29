/* Mi oficina: funciona sin conexión y recibe los avisos */
const V='oficina-6',FIJOS=['./','./app.js','./voz.js','./instala.js','./datos.js','./three.min.js','./supabase.js','./letra.woff2','./icono-192.png','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FIJOS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('oficina-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(()=>self.clients.matchAll({type:'window'})).then(l=>Promise.all(l.map(c=>c.postMessage({nueva:V}))))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request.mode==='navigate'?new Request(e.request.url,{cache:'no-cache',credentials:'same-origin'}):new Request(e.request,{cache:'no-cache'})).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request.mode==='navigate'?'./':e.request,c)))}return r}).catch(()=>caches.match(e.request.mode==='navigate'?'./':e.request).then(r=>r||Response.error())))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
 const t=[self.registration.showNotification(d.titulo||'Mi oficina',{body:d.cuerpo||'',icon:'./icono-192.png',tag:d.tag||'oficina',data:{p:d.pestana||'oficina'}})];
 if(navigator.setAppBadge)t.push((d.pendientes?navigator.setAppBadge(d.pendientes):navigator.clearAppBadge()).catch(()=>{}));
 e.waitUntil(Promise.all(t))});
self.addEventListener('notificationclick',e=>{e.notification.close();const p=(e.notification.data||{}).p||'oficina';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){c.postMessage({pestana:p});return c.focus()}return self.clients.openWindow('./#'+p)}))});
