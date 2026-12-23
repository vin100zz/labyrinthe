// Publication initiale du projet vers son dépôt GitHub dédié.
import {execFileSync} from 'node:child_process'
import {existsSync, readFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const repo='vin100zz/labyrinthe'
const remote='https://github.com/'+repo+'.git'
const endpoint='repos/'+repo
const site=endpoint+'/pages'
const run=(bin,...args)=>execFileSync(bin,args,{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim()
const git=(...args)=>run('git',...args)
const gh=(...args)=>run('gh',...args)
const api=(...args)=>JSON.parse(gh('api',...args))
const paths=['.gitignore','.github/workflows/pages.yml','app','apercus','tests/browser.cjs',
  'tests/engine.test.mjs','tests/layout.cjs','tests/modes.cjs','tools/portable.mjs','tools/publish.mjs','Jouer.cmd','Publier.cmd',
  'package.json','server.mjs','README.md','ILLUSTRATIONS.md','ANALYSE.md','maquettes.html','Labyrinthe.html','labyrinthe-v1.zip']

async function publish(){
  console.log(run(process.execPath,'--test','tests/engine.test.mjs'))
  const info=api(endpoint)
  if(info.full_name.toLowerCase()!==repo||!info.permissions.push)throw Error('Dépôt ou droits GitHub incorrects.')
  if(info.default_branch!=='main' && info.size!==0)throw Error('La branche principale distante doit être vérifiée.')
  if(!existsSync('.git'))git('init','-b','main')
  if(git('branch','--show-current')!=='main')throw Error('Branche locale inattendue.')
  if(!git('remote').split(/\s+/).includes('origin'))git('remote','add','origin',remote)
  if(git('remote','get-url','--push','origin')!==remote||git('remote','get-url','origin')!==remote)
    throw Error('Destination différente de '+remote)
  git('fetch','origin')
  const hasMain=git('branch','-r','--list','origin/main')!==''
  if(!git('branch','--list','main')&&hasMain){
    const files=git('ls-tree','-r','--name-only','origin/main').split('\n')
    if(files.some(f=>!['README.md','LICENSE','.gitignore'].includes(f)))throw Error('Le dépôt contient déjà des sources. Fusion manuelle requise.')
    if(files.includes('README.md')&&git('show','origin/main:README.md').toLowerCase()!=='# labyrinthe')
      throw Error('Le README existant doit être comparé avant publication.')
    if(files.includes('.gitignore'))throw Error('Un .gitignore existe déjà sur GitHub.')
    git('branch','main','origin/main')
    git('restore','--staged','--source=origin/main','.')
    if(files.includes('LICENSE')&&!existsSync('LICENSE'))git('restore','--worktree','LICENSE')
  }
  if(hasMain)git('merge-base','--is-ancestor','origin/main','HEAD')
  if(!readFileSync('app/index.html','utf8').includes('Labyrinthe • Chasse aux trésors'))throw Error('Projet inattendu.')
  git('add','--',...paths)
  const staged=git('diff','--cached','--name-only')
  if(staged){
    for(const f of staged.split('\n')){
      if(!paths.includes(f)&&!/^app\/(?:assets\/)?[a-zA-Z0-9_-]+\.(?:png|webp|mp3|ttf|txt|css|html|js|mjs|webmanifest)$/.test(f)&&!/^apercus\/[a-z0-9-]+\.(png|gif)$/.test(f))throw Error('Fichier inattendu dans le commit : '+f)
    }
    const who=api('user')
    const version=JSON.parse(readFileSync('package.json','utf8')).version
    console.log(git('-c','user.name='+who.login,'-c','user.email='+who.id+'+'+who.login+'@users.noreply.github.com','commit','-m','Publier Labyrinthe '+version+' solo hors ligne'))
  }
  const sha=git('rev-parse','HEAD')
  git('push','-u','origin','main')
  if(!git('ls-remote','origin','refs/heads/main').startsWith(sha))throw Error('Envoi non confirmé.')
  console.log('Commit vérifié sur GitHub : '+sha)
  if(!api(endpoint).has_pages)api('--method','POST',site,'-f','build_type=workflow')
  else if(api(site).build_type!=='workflow')gh('api','--method','PUT',site,'-f','build_type=workflow')
  const url=api(site).html_url
  console.log('GitHub Pages : '+url)
  for(let n=0;n<48;n++){
    await wait(5000)
    const runs=api(endpoint+'/actions/workflows/pages.yml/runs?branch=main&head_sha='+sha).workflow_runs
    const latest=runs[0]
    if(!latest&&n===2)gh('workflow','run','pages.yml','--repo',repo,'--ref','main')
    if(latest?.status!=='completed')continue
    if(latest.conclusion!=='success')throw Error('Vérifier le déploiement : '+latest.html_url)
    const opts={signal:AbortSignal.timeout(15000)}
    const index=await fetch(url,opts)
    if(!index.ok||!(await index.text()).includes('Labyrinthe • Chasse aux trésors'))continue
    const sw=await fetch(new URL('sw.js',url),opts)
    if(sw.ok&&(await sw.text()).includes(sha)){
      console.log('Publication vérifiée : '+url)
      return
    }
  }
  throw Error('Publication à vérifier sur https://github.com/'+repo+'/actions')
}
publish().catch(error=>{console.error(error.message);process.exitCode=1})
