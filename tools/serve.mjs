import {createServer} from 'node:http'
import {fileURLToPath} from 'node:url'
import {createReadStream,statSync} from 'node:fs'
import {extname,resolve,sep} from 'node:path'

export function serve(port=0,host='127.0.0.1'){
  const root=fileURLToPath(new URL('../site/',import.meta.url))
  const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.wasm':'application/wasm','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webmanifest':'application/manifest+json','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.mp4':'video/mp4','.wav':'audio/wav','.zip':'application/zip','.woff2':'font/woff2','.vtt':'text/vtt','.txt':'text/plain; charset=utf-8'}
  const server=createServer((req,res)=>{
    try{
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/second-floor-please(?=\/)/,'')
      let file=resolve(root,'.'+path)
      if(!(file+sep).startsWith(root)) throw Error()
      if(statSync(file).isDirectory()){
        if(!path.endsWith('/')){res.writeHead(301,{Location:path+'/'}).end();return}
        file=resolve(file,'index.html')
      }
      const {size}=statSync(file)
      const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
      const start=Number(range?.[1]||0),end=Math.min(size-1,Number(range?.[2]||size-1))
      if (start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return}
      res.writeHead(range?206:200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes','Content-Length':end-start+1,...(range?{'Content-Range':`bytes ${start}-${end}/${size}`}:{})})
      if (req.method==='HEAD')res.end()
      else createReadStream(file,{start,end}).pipe(res)
    }catch{res.writeHead(404).end('That floor does not exist.')}
  })
  server.listen(port,host)
  return server
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const server=serve(Number(process.env.PORT||4179))
  server.on('listening',()=>console.log(`Museum open at http://127.0.0.1:${server.address().port}/play/`))
}
