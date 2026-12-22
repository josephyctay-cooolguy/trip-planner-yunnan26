// Yunnan trip offline cache
const V='yt26-v2';
const CORE=["./", "index.html", "photos.html", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "leaflet/leaflet.js", "leaflet/leaflet.css", "leaflet/images/layers.png", "leaflet/images/layers-2x.png", "leaflet/images/marker-icon.png", "leaflet/images/marker-shadow.png"];
const PHOTOS=["photos/green-1.jpg", "photos/green-2.jpg", "photos/green-3.jpg", "photos/yuantong-1.jpg", "photos/yuantong-2.jpg", "photos/yuantong-3.jpg", "photos/cable-1.jpg", "photos/cable-2.jpg", "photos/haigeng-1.jpg", "photos/haigeng-2.jpg", "photos/haigeng-3.jpg", "photos/dounan-1.jpg", "photos/dounan-2.jpg", "photos/shuang-1.jpg", "photos/shuang-2.jpg", "photos/shuang-3.jpg", "photos/xizhou-1.jpg", "photos/xizhou-2.jpg", "photos/yan-1.jpg", "photos/yan-2.jpg", "photos/yan-3.jpg", "photos/zhoucheng-1.jpg", "photos/zhoucheng-2.jpg", "photos/zhoucheng-3.jpg", "photos/pagodas-1.jpg", "photos/pagodas-2.jpg", "photos/pagodas-3.jpg", "photos/nanzhao-1.jpg", "photos/nanzhao-2.jpg", "photos/nanzhao-3.jpg", "photos/putuo-1.jpg", "photos/putuo-2.jpg", "photos/putuo-3.jpg", "photos/oldtown-1.jpg", "photos/oldtown-2.jpg", "photos/oldtown-3.jpg", "photos/blackdragon-1.jpg", "photos/blackdragon-2.jpg", "photos/blackdragon-3.jpg", "photos/mufu-1.jpg", "photos/mufu-2.jpg", "photos/mufu-3.jpg", "photos/baisha-1.jpg", "photos/shuhe-1.jpg", "photos/shuhe-2.jpg", "photos/shuhe-3.jpg", "photos/lashihai-1.jpg", "photos/lashihai-2.jpg", "photos/laojie-1.jpg", "photos/laojie-2.jpg", "photos/laojie-3.jpg", "photos/museum-1.jpg", "photos/museum-2.jpg", "photos/museum-3.jpg", "photos/dali_old-1.jpg", "photos/dali_old-2.jpg", "photos/corridor-1.jpg", "photos/corridor-2.jpg", "photos/corridor-3.jpg", "photos/guandu-1.jpg", "photos/guandu-2.jpg", "photos/guandu-3.jpg", "photos/daguan-1.jpg", "photos/daguan-2.jpg", "photos/daguan-3.jpg", "photos/wangu-1.jpg", "photos/wangu-2.jpg", "photos/wangu-3.jpg", "photos/dongba-1.jpg", "photos/dongba-2.jpg", "photos/dongba-3.jpg", "photos/naxi-1.jpg", "photos/ganhaizi-1.jpg", "photos/bluemoon-1.jpg", "photos/bluemoon-2.jpg"];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(CORE.map(p=>new Request(p,{cache:'reload'})));for(const p of PHOTOS){try{await c.add(p)}catch(_){}}self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('yt26-v')&&k!==V)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){
  if(r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')){ // network first: get updates, fall back offline
   // always ask the server for the newest page; after 8 s on a slow network use the saved one
   e.respondWith((async()=>{const c=await caches.open(V),key=u.origin+u.pathname;
    const saved=async()=>await c.match(key)||await c.match('index.html');
    const net=fetch(u.href,{cache:'no-cache',credentials:'same-origin'}).then(async res=>{if(res.ok)await c.put(key,res.clone());return res});
    e.waitUntil(net.catch(()=>{}));
    try{const res=await Promise.race([net,new Promise(k=>setTimeout(k,8000))]);if(res&&res.ok)return res;return await saved()||res||await net}catch(_){return await saved()||Response.error()}})());return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res})));return}
 if(/autonavi\.com|tile\.openstreetmap\.org/.test(u.hostname)){ // map tiles: cache what you've viewed
  e.respondWith(caches.open('yt26-tiles').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>m))));return}
 if(u.hostname==='api.open-meteo.com'){ // weather: live, else last forecast
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open('yt26-wx').then(c=>c.put('wx',cp));return res}).catch(()=>caches.open('yt26-wx').then(c=>c.match('wx'))));return}
});
