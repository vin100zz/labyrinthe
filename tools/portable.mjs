import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const root=new URL('../app/',import.meta.url)
const read=file=>readFileSync(new URL(file,root),'utf8')
const media=readdirSync(new URL('assets/',root))
const embed=(file,type)=>'data:'+type+';base64,'+readFileSync(new URL('assets/'+file,root)).toString('base64')
const assets=Object.fromEntries(readdirSync(new URL('assets/',root)).filter(f=>/^(hero|item).*webp$/.test(f)).map(f=>[f.slice(0,-5),embed(f,'image/webp')]))
let css=read('style.css').replaceAll('assets/lilita.ttf',embed('lilita.ttf','font/ttf'))
for(const name of ['valley','realms']){
  css=css.replaceAll('url(assets/'+name+'.webp)','var(--'+name+')')
  css+='\n:root{--'+name+':url('+embed(name+'.webp','image/webp')+')}'
}
const source=['engine','storage','feedback','board','game'].map(file=>read(file+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
const js=source.replace("im.src='assets/'+(i<24?'item'+i:'hero'+(i-24))+'.webp'", "im.src=art[i<24?'item'+i:'hero'+(i-24)]")
  .replace("'assets/'+key+'.mp3'","art[key]")
  .replace('assets/${id}.webp','${art[id]}')
for(const f of media.filter(f=>f.endsWith('.mp3')))assets[f.slice(0,-4)]=embed(f,'audio/mpeg')
const html=read('index.html').replace(/^<link .*$/gm,'')
  .replace('</head>',()=>'<link rel="icon" href="'+embed('icon-192.png','image/png')+'"><style>'+css+'</style></head>')
  .replace(/src="assets\/(hero\d)\.webp"/g,'data-hero="$1"')
  .replace('<script type="module" src="game.mjs"></script>',()=>'<script type="module">\nconst art='+JSON.stringify(assets)+';\ndocument.querySelectorAll("[data-hero]").forEach(im=>im.src=art[im.dataset.hero]);\n'+js+'\n</script>')
  .replace('</body>',()=>'<!-- '+read('assets/OFL.txt')+' -->\n</body>')
writeFileSync(new URL('../Labyrinthe.html',import.meta.url),html)
