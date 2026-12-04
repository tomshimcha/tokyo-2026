const APP = 'tokyo-app-a5b41ef4', TILES = 'tokyo-tiles'
const FILES = ["./","./MapScreen-BiMhPduQ.js","./MapScreen-qvkd0SPb.css","./heebo-hebrew-wght-normal-BPH8bhzJ.woff2","./heebo-latin-ext-wght-normal-D5vEfs3i.woff2","./heebo-latin-wght-normal-CXdlclQD.woff2","./heebo-math-wght-normal-9gsQVfT-.woff2","./heebo-symbols-wght-normal-CDk8D5aH.woff2","./icon-180.png","./icon-512.png","./index-CZqMTtiJ.js","./index-DiJwKuPt.css","./index.html","./manifest.webmanifest","./maplibre-gl-worker-Cki2Sq8D.js","./playpen-sans-hebrew-hebrew-300-normal-B1XIyAxG.woff2","./playpen-sans-hebrew-latin-300-normal-CBOEZBCp.woff2"]
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && k !== TILES).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET') return
  if (u.hostname === 'tiles.openfreemap.org') {
    // map areas that were already viewed stay available offline
    const fixed = /\.(pbf|png)$/.test(u.pathname)
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(e.request)
      if (hit && fixed) return hit
      try {
        const res = await fetch(e.request)
        if (res.ok) { c.put(e.request, res.clone()); c.keys().then(k => { if (k.length > 1500) k.slice(0, 200).forEach(r => c.delete(r)) }) }
        return res
      } catch (err) { if (hit) return hit; throw err }
    }))
    return
  }
  if (u.origin !== location.origin) return
  if (e.request.mode === 'navigate') {
    // fresh page when the network answers quickly (so updates arrive), saved copy otherwise
    const saved = () => caches.match('./index.html')
    e.respondWith(Promise.race([fetch(e.request).then(r => r.ok ? r : saved()), new Promise((_, no) => setTimeout(no, 2500))]).catch(saved))
    return
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)))
})
