// Keeps the app working offline. Only the app's own files are cached; data calls go straight to the server.
const CACHE='tasks-v14';
const SHELL=['./','index.html','supabase.js','manifest.webmanifest','fonts/schibsted-latin.woff2','fonts/schibsted-latin-ext.woff2','icons/apple-touch-icon-v3.png','icons/icon-192-v3.png','icons/icon-512-v3.png','icons/favicon-v3.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tasks-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;const u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/ini/'))return; // INI has its own offline helper
  if(r.mode==='navigate'){
    e.respondWith(Promise.race([fetch(r),new Promise((_,no)=>setTimeout(no,4000))])
      .then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put('index.html',copy));return res})
      .catch(()=>caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>{
    const net=fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}return res});
    return hit||net;
  }));
});

// Reminder alerts
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={title:'Tasks',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Tasks',{body:d.body||'',tag:d.tag||undefined,icon:'icons/icon-192-v3.png',badge:'icons/icon-192-v3.png',data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if('focus' in w)return w.focus()}return clients.openWindow(url)}));
});
