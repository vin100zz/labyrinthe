import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const root=new URL('./app/',import.meta.url)
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.ttf':'font/ttf','.txt':'text/plain','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'}
const port=Number(process.env.PORT||4173)
types['.mp3']='audio/mpeg'
const base=process.env.TEST_GITHUB_PAGES==='1'?'/labyrinthe/':'/'
const server=createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname
    if(!path.startsWith(base))throw Error()
    const file=path.slice(base.length)||'index.html'
    if(!/^(assets\/)?[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(file)||!types[extname(file)])throw Error()
    const content=await readFile(new URL(file,root))
    res.writeHead(200,{'Content-Type':types[extname(file)],'Content-Length':content.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
    res.end(content)
  }catch{res.writeHead(404);res.end()}
})
const url='http://127.0.0.1:'+port+base
async function openGame(){
  console.log('Labyrinthe · '+url)
  if(process.argv.includes('--open')&&process.platform==='win32'){
    const {execFile}=await import('node:child_process')
    execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true})
  }
}
server.on('error',async error=>{
  if(error.code==='EADDRINUSE'){
    try{
      const page=await fetch(url,{signal:AbortSignal.timeout(2000)})
      if((await page.text()).includes('Labyrinthe • Chasse aux trésors'))return openGame()
    }catch{}
  }
  console.error(error.message)
  process.exitCode=1
})
server.listen(port,'127.0.0.1',openGame)
