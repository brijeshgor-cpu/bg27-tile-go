// Offline support. On the first visit every file the game needs is saved, including the help screenshots and fonts.
// The game itself runs entirely on the device (the AI included), so it plays fully offline.
// Files of this site: network first (updates show at once), saved copy when offline. Fonts: saved copy first.
const CACHE='bg27-tile-go-v4';
// Every BG Studios app shares the brijeshgor-cpu.github.io origin and so one Cache Storage. This worker deletes only
// its own older caches (names starting 'bg27-tile-go-v') and reads only from its own named cache, never the global
// caches.match(), so updating it never removes another app's offline copy.
const fromCache = (req, opts) => caches.open(CACHE).then((c) => c.match(req, opts));
const FILES=["./", "index.html", "manifest.webmanifest", "help/aim-dark.webp", "help/aim-light.webp", "help/block-dark.webp", "help/block-light.webp", "help/buttons-dark.webp", "help/buttons-light.webp", "help/move-dark.webp", "help/move-light.webp", "help/place-dark.webp", "help/place-light.webp", "help/players-dark.webp", "help/players-light.webp", "help/settings-dark.webp", "help/settings-light.webp", "help/threat-dark.webp", "help/threat-light.webp", "help/win-dark.webp", "help/win-light.webp", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/icon.svg"];
const FONT_CSS='https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800&display=swap';
// Fonts are saved too (best effort): without them the game still works offline, in the device's own font.
async function saveFonts(c){
  try{const res=await fetch(FONT_CSS);if(!res.ok)return;await c.put(FONT_CSS,res.clone());
    const urls=[...(await res.text()).matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]);
    await Promise.all(urls.map(u=>fetch(u).then(r=>r.ok&&c.put(u,r))));}catch(e){}
}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all([c.addAll(FILES),saveFonts(c)])));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter((k) => k.startsWith('bg27-tile-go-v') && k !== CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const FONT=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const url=new URL(r.url);
  if(FONT.test(r.url)){
    e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))));
    return;
  }
  if(url.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})
    .catch(()=>fromCache(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?fromCache('./'):undefined)).then(m=>m||Response.error())));
});
