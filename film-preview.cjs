// Render the 24-second in-game silent film. Seat 0, 1, 2 changes the last four seconds.
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),{spawn}=require('node:child_process'),{once}=require('node:events')
const setup=fs.readFileSync('verify.cjs','utf8').split(';(async()=>')[0]
const q=Function('require','process',setup+';shelf=screen(0).ctx.shelf;return screen(15,360,450)')(require,process)
const out=process.argv[3]||'screening.mp4',seat=Number(process.argv[4]??2)
if(![0,1,2].includes(seat)||fs.existsSync(out))throw Error('Provide an unused output path and a seat from 0 to 2')
const canvas=createCanvas(1080,1080),g=canvas.getContext('2d'),fps=24
g.scale(3,3);g.lineJoin=g.lineCap='round'
;(async()=>{
 const ff=spawn('ffmpeg',['-v','error','-n','-f','rawvideo','-pixel_format','rgba','-video_size','1080x1080','-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-threads','3','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']})
 const exit=once(ff,'exit')
 for(let j=0;j<fps*q.js('runningTime');j++){
  q.ctx.project(g,j/fps,seat)
  if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain')
 }
 ff.stdin.end()
 if((await exit)[0]!==0)throw Error('ffmpeg failed')
})().catch(e=>{console.error(e);process.exit(1)})
