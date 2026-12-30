const C='primary-app';
self.addEventListener('install', e=>{ e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','icon.png']).catch(()=>{}))); self.skipWaiting(); });
self.addEventListener('activate', e=>{ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET' || u.origin!==location.origin || u.pathname.endsWith('version.json') || u.search.includes('fresh=')) return;
  e.respondWith(caches.open(C).then(async c=>{
    const key=u.pathname.endsWith('/') ? './' : u.pathname.split('/').pop()+u.search;
    const hit=await c.match(key) || await c.match(e.request);
    if(hit) return hit;
    const r=await fetch(e.request);
    if(r.ok){ c.put(key, r.clone()); if(key.startsWith('data.enc')){ (await c.keys()).forEach(k=>{ const n=new URL(k.url); if(n.pathname.endsWith('data.enc') && n.search!==u.search) c.delete(k); }); } }
    return r;
  }));
});
