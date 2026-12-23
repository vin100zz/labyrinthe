// Incrémenter à chaque publication. Une nouvelle version attend la fermeture des anciennes fenêtres.
const prefix='labyrinthe:'+self.registration.scope+':'
const cacheName=prefix+'v1.6.0'
const files=[
  'assets/realms.webp',
  ...['music0','music1','music2','music3','music4','rush','stone','foot','clack','loot'].map(key=>'assets/'+key+'.mp3'),
  'index.html','manifest.webmanifest','style.css','game.mjs','engine.mjs','board.mjs','storage.mjs','feedback.mjs',
  'assets/lilita.ttf','assets/valley.webp','assets/icon-180.png','assets/icon-192.png','assets/icon-512.png',
  ...Array.from({length:24},(_,i)=>'assets/item'+i+'.webp'),
  ...Array.from({length:4},(_,i)=>'assets/hero'+i+'.webp')
].map(path=>new URL(path,self.registration.scope).href)
async function populate(){
  const cache=await caches.open(cacheName)
  await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
}
self.addEventListener('install',event=>event.waitUntil(populate()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const url=event.request.mode==='navigate'?new URL('index.html',self.registration.scope).href:event.request.url
  if(!files.includes(url))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    const existing=await cache.match(url)
    if(existing)return existing
    const response=await fetch(url)
    if(response.ok)await cache.put(url,response.clone())
    return response
  })())
})
self.addEventListener('message',e=>{
  if(e.data!=='check')return
  e.waitUntil((async()=>{
    try{
      const cached=new Set((await (await caches.open(cacheName)).keys()).map(r=>r.url))
      if(files.some(f=>!cached.has(f)))await populate()
      e.ports[0].postMessage(true)
    }catch{e.ports[0].postMessage(false)}
  })())
})
