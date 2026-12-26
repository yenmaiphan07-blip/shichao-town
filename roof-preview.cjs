// Render a silent, scripted preview of actual saved route playback. No external assets.
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),{spawn}=require('node:child_process'),{once}=require('node:events')
const setup=fs.readFileSync('verify.cjs','utf8').split(';(async()=>')[0]
const q=Function('require','process',setup+';shelf=screen(0).ctx.shelf;return screen(16,384,470)')(require,process)
const out=process.argv[3]||'roofs.mp4'
if(fs.existsSync(out))throw Error('Choose a new output')
const canvas=createCanvas(768,1120),a=canvas.getContext('2d'),fps=24
a.scale(2,2);a.lineJoin=a.lineCap='round'
const {text,rect,grad,star,cat}=q.ctx
;(async()=>{
 const ff=spawn('ffmpeg',['-v','error','-n','-f','rawvideo','-pixel_format','rgba','-video_size','768x1120','-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-threads','3','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']})
 const exit=once(ff,'exit')
 q.stage.width=768;q.stage.height=940;q.ctx.devicePixelRatio=2;q.ctx.done();let ms=0
 for(let j=0;j<3;j++){
  q.ctx.choose(j);let path=q.js('R.solve(s.page,r,1)')
  for(let n of path)q.ctx.take(n)
  q.ctx.playBack(2*j)
  const total=Math.ceil((path.length*.88+1.75)*fps)
  for(let i=0;i<total;i++){
   q.ctx.frame(ms+=1000/fps)
   rect(a,0,0,384,560,grad(a,0,560,'#071b2c','#103946'))
   a.save();a.translate(0,9);a.scale(.5,.5);a.drawImage(q.stage,0,0);a.restore()
   text(a,18,31,'拾潮镇　/　屋脊邮差',14,'#ffdf99','left')
   text(a,366,31,'0'+(j+1)+'　'+q.js('pages[s.page][0]'),14,'#fff3cf','right')
   const desc=q.js('[r.tide,r.at,demo.at,r.delivered,r.used]')
   text(a,19,505,q.nodes.story.textContent,18,'#fff1bf','left')
   text(a,19,533,q.js('cats[job()[4]]')+'　·　'+(desc[0]?'涨潮':'退潮')+'　·　'+desc[2]+' / '+path.length+' 步',13,'#a2e8d9','left')
   cat(a,329,540,.87,1,0,0,false,[false,true,'gray'][j],false,ms*.001)
   rect(a,0,557,384*(i+1)/total,3,'#f6c374')
   if(i<7||total-i<9){a.save();a.globalAlpha=1-Math.min(i/7,(total-i)/9);rect(a,0,0,384,560,'#081c2d');a.restore()}
   if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain')
  }
  q.ctx.endShow()
 }
 ff.stdin.end()
 if((await exit)[0]!==0)throw Error('ffmpeg failed')
})().catch(e=>{console.error(e);process.exit(1)})
