const CACHE='mms-radio-mobile-080-connection-icon';
const FILES=['./','./index.html','./radio-core-v062.js','./manifest.webmanifest?v=080','./icon.svg','./icon-180-v061.png?v=080','./icon-192-v061.png?v=080','./icon-512-v061.png?v=080','./shared/client-v080.mjs','./radio-rotation-v079.js','./radio-ads-v079.js','./radio-install-v063.js','./shared/core.mjs','./shared/sha256.mjs'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('mms-radio-mobile-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==self.location.origin)return;const base=new URL('./',self.location.href);const known=FILES.some(file=>new URL(file,base).pathname===url.pathname);if(!known)return;
 if(request.mode==='navigate'){event.respondWith(fetch(request,{cache:'no-cache'}).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(new URL('./index.html',base).href,copy)))}return response}).catch(()=>caches.match(new URL('./index.html',base).href)));return}
 event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(request,{ignoreSearch:true}))||fetch(request)));
});

