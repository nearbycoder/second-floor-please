// Compare the decoded body for every public asset and test random access.
import {readFile,readdir} from 'node:fs/promises'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {serve} from './serve.mjs'

const server=process.argv.includes('--local')?serve(0):null
if(server)await once(server,'listening')
const base=server?'http://127.0.0.1:'+server.address().port+'/second-floor-please/':
  process.env.MUSEUM_URL||'https://nearbycoder.github.io/second-floor-please/'
const root=new URL('../site/',import.meta.url)
async function files(dir=''){
  const paths=[]
  for(const file of await readdir(new URL(dir,root),{withFileTypes:true})){
    if(file.name.startsWith('.'))continue
    const pathname=dir+file.name
    if(file.isDirectory())paths.push(...await files(pathname+'/'))
    else if(file.isFile())paths.push(pathname)
  }
  return paths
}
const expected={html:/^text\/html/,js:/javascript/,css:/^text\/css/,mp4:/^video\/mp4/,mp3:/^audio\/(mpeg|mp3)/,vtt:/^text\/vtt/,wasm:/^application\/wasm/,webp:/^image\/webp/,svg:/^image\/svg\+xml/}
let total=0,checked=0
async function check(path){
  const ref=await readFile(new URL(path,root))
  const url=new URL(path.replace(/index\.html$/,''),base)
  const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(90000)})
  assert.equal(res.status,200,path+' failed with HTTP '+res.status)
  const mime=expected[path.split('.').pop()]
  if(mime)assert.match(res.headers.get('content-type')||'',mime,path)
  const content=Buffer.from(await res.arrayBuffer())
  assert.ok(content.equals(ref),path+' is different from the local release')
  if(path.endsWith('.mp4')){
    assert.ok(content.indexOf('moov')>0&&content.indexOf('moov')<content.indexOf('mdat'))
    const start=Math.floor(ref.length*.71),end=start+8191
    const range=await fetch(url,{headers:{Range:'bytes='+start+'-'+end},signal:AbortSignal.timeout(20000)})
    assert.equal(range.status,206)
    assert.equal(range.headers.get('content-range'),'bytes '+start+'-'+end+'/'+ref.length)
    assert.ok(Buffer.from(await range.arrayBuffer()).equals(ref.subarray(start,end+1)))
  }
  if(path.endsWith('.html')||path.endsWith('.wasm')||path.endsWith('.mp4')||path.endsWith('.zip'))console.log('✓',path,ref.length)
  checked++
  total+=ref.length
}
try{
  const queue=await files()
  const errors=[]
  async function worker(){
    while(queue.length){
      const path=queue.shift()
      try{await check(path)}catch(error){errors.push(path+' · '+error.message)}
    }
  }
  await Promise.all(Array.from({length:4},worker))
  if(errors.length)throw Error(errors.join('\n'))
  console.log('✓',base,checked+' files, '+total+' bytes, both MP4 range requests')
}finally{server?.close()}
