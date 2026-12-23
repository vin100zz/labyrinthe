let db,revision=0
export function load(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('labyrinthe-solo',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('session')
    req.onerror=()=>reject(req.error)
    req.onblocked=()=>reject(Error('blocked'))
    req.onsuccess=()=>{
      db=req.result
      db.onversionchange=()=>db.close()
      const read=db.transaction('session').objectStore('session').get('current')
      read.onerror=()=>reject(read.error)
      read.onsuccess=()=>{
        revision=read.result?.revision??0
        resolve(read.result?.game??null)
      }
    }
  })
}
let writes=Promise.resolve()
export function save(game){
  const writing=writes.then(()=>write(game))
  writes=writing.catch(()=>{})
  return writing
}
function write(game){
  return new Promise((resolve,reject)=>{
    if(!db)return reject(Error('unavailable'))
    const tx=db.transaction('session','readwrite')
    const store=tx.objectStore('session')
    const read=store.get('current')
    let stale=false
    read.onsuccess=()=>{
      if((read.result?.revision??0)!==revision){
        stale=true
        tx.abort()
        return
      }
      store.put({revision:revision+1,game},'current')
    }
    tx.oncomplete=()=>{revision++;resolve()}
    tx.onabort=()=>reject(stale?Error('conflict'):tx.error)
  })
}
