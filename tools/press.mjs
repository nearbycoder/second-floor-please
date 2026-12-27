// Produce release artwork, film cards and transparent supers with the same
// local type and painted source used by the museum entrance.
import {mkdir} from 'node:fs/promises'
import {setup} from './playback.mjs'
const env=await setup()
const root='build/cards/'
await mkdir(root,{recursive:true})
const p=await env.page(1920,1080)
await p.goto(env.base+'shared.css')
const render=async(path,w,h,mode,content,transparent=false)=>{
  await p.setViewportSize({width:w,height:h})
  await p.setContent(`<!doctype html><html lang="en"><head><base href="${env.base}"><link rel="stylesheet" href="shared.css"><style>
  html,body{width:100%;height:100%;margin:0;overflow:hidden}
  body{position:relative;color:var(--ivory);background:linear-gradient(90deg,#061b25ed,#081c2777 25%,transparent 51%),url(assets/key-art.webp) center right/cover}
  body:after{content:'';position:absolute;inset:1.25vw;border:.118vw solid #fdd283bd;box-shadow:0 0 0 .28vw #061b2566,0 0 0 .352vw #fdd2839a;pointer-events:none}
  article{position:absolute;top:14.6%;left:5.38%;width:32%}
  .kicker{color:var(--gold);font:700 1.425vw/1 Barlow;letter-spacing:.186em;text-transform:uppercase;display:flex;gap:1.25vw;align-items:center}
  .kicker:before,.kicker:after{content:'';display:block;height:.32vw;flex:1;border-block:.072vw solid}
  h1{font:900 7.56vw/.872 Fraunces;letter-spacing:-.072em;margin:1.55vw 0;text-shadow:0 .39vw #5b1920,0 .62vw 1.5vw #071a2291}
  em{font-style:normal;color:#ffbc63}
  footer{position:absolute;bottom:6.7%;left:5.38%;right:5.38%;display:flex;align-items:center;gap:1.8vw}
  footer:after{content:'';position:absolute;inset:-4vw -6vw -7vw;z-index:0;background:linear-gradient(0deg,#071f2b 25%,#071f2bda 55%,transparent)}
  footer span{position:relative;z-index:1;font:700 1.65vw Barlow;letter-spacing:.125em;text-transform:uppercase;color:var(--ivory)}
  footer span:last-child{text-transform:none;font-family:DM;letter-spacing:0;font-size:1.57vw}
  footer img{height:3.5vw;z-index:2}
  footer i{position:relative;z-index:1;height:.32vw;flex:1;border-block:.095vw solid var(--gold)}
  .card{background:radial-gradient(ellipse at center,#17464a,#09232e 73%);text-align:center;display:grid;place-items:center}
  .card img{width:9vw;display:block;margin:0 auto 2vw}
  .card h1{margin:2.24vw 0;font-size:9.3vw}
  .card article{position:static;width:67%}
  .card .kicker{width:61%;margin:auto;font-size:2vw}
  .super{background:transparent!important}
  .super:after{display:none}
  .super section{position:absolute;left:4.1%;top:38.9%;padding:1.1vw 1.56vw 1.51vw;text-align:center;background:#102c36f7;border:.18vw solid #ffc76c;outline:.075vw solid #ecb364;outline-offset:-.522vw;box-shadow:.24vw .36vw .34vw #110b1363;transform:rotate(-4deg);width:25vw}
  .super h1{font-size:6.41vw;margin:0 0 .86vw}
  .super .kicker{font-size:2.07vw;letter-spacing:.084em}
  </style></head><body class="${mode}">${content}</body></html>`,{waitUntil:'load'})
  await p.evaluate(async()=>{
    await document.fonts.ready
    for(const face of document.images)await face.decode()
    const image=new Image();image.src='assets/key-art.webp';await image.decode()
  })
  await p.screenshot({path,omitBackground:transparent,...(path.endsWith('.jpg')?{quality:94}:{})})
}
try{
  const artwork=(tag,url)=>`<article><div class="kicker">Museum of Upstairs</div><h1>Second<br>Floor,<br><em>Please</em></h1></article><footer><img src="assets/mark.svg"><span>${tag}</span><i></i><span>${url}</span></footer>`
  await render('site/media/cover.jpg',1200,630,'poster',artwork('A free 3D climbing comedy','nearbycoder'))
  await render('site/media/trailer-poster.jpg',1600,900,'poster',artwork('Official gameplay trailer','nearbycoder'))
  await render('site/media/cover.png',1920,1080,'poster',artwork('A free 3D climbing comedy','nearbycoder'))
  await render(root+'outro.png',1920,1080,'poster',artwork('Play free in your browser','nearbycoder.github.io/second-floor-please/'))
  await render(root+'card.png',1920,1080,'card','<article><img src="assets/mark.svg"><div class="kicker">Mezzanine 1.9999</div><h1>Nearly <em>there.</em></h1><div class="kicker">Please stand clear</div></article>')
  for(const [key,value,label] of [['one','One','passenger'],['two','Two','plungers'],['rise','258','metres']])
    await render(root+key+'.png',1920,1080,'super','<section><h1>'+value+'</h1><div class="kicker">'+label+'</div></section>',true)
}finally{await env.close()}
