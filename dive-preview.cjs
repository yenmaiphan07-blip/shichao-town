/* Scripted cut of the new chapter. Uses the in-game art, navigation and sonar clip.
   node dive-preview.cjs index.html demo.mp4. Requires ffmpeg. */
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),{spawn}=require('node:child_process'),{once}=require('node:events')
const setup=fs.readFileSync('verify.cjs','utf8').split(';(async()=>')[0]
const q=Function('require','process',setup+';shelf=screen(0).ctx.shelf;return screen(15,360,450)')(require,process)
const out=process.argv[3]||'dive-preview.mp4'
const canvas=createCanvas(720,1080),g=canvas.getContext('2d'),fps=24,frames=108
const words=[
 ['一封没写门牌的信','面包房 → 放映室','「给能把昨天放映到墙上的人。」'],
 ['月伞水母','薄荷浅湾','伞下一滴雨也没有。'],
 ['蓝翼鳐','蓝灯长街','小鱼从袖口出来，已经长大了一点。'],
 ['星背鲸','星屑海沟','嘘，码头上还有人睡午觉。']
]
const text=(x,y,s,size,ink,align='left')=>{g.fillStyle=ink;g.font=size+'px "Noto Serif CJK SC",serif';g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y)}
;(async()=>{
 if(fs.existsSync(out))throw Error('Use a new filename')
 const filters='[1:a]asplit=3[a][b][c];[a]adelay=6708:all=1[x];[b]adelay=11208:all=1[y];[c]adelay=15708:all=1[z];[x][y][z]amix=inputs=3:normalize=0,apad=whole_dur=18[aout]'
 const enc=spawn('ffmpeg',['-v','error','-n','-f','rawvideo','-pixel_format','rgba','-video_size','720x1080','-framerate',String(fps),'-i','pipe:0','-f','mp3','-i','pipe:3','-filter_complex',filters,'-map','0:v','-map','[aout]','-t','18','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit','pipe']})
 const closed=once(enc,'close')
 enc.stdio[3].end(Buffer.from(q.js("pingUrl.split(',')[1]"),'base64'))
 q.stage.width=720;q.stage.height=900;q.ctx.devicePixelRatio=2;q.ctx.done()
 let ms=0
 for(let scene=0;scene<4;scene++){
  const [title,where,line]=words[scene]
  if(scene){
   q.js('pause();trace=[];scan=null;done();s.cat='+(scene%3)+';s.pos='+JSON.stringify([[0,0],[781,403],[890,722],[470,714]][scene])+';cx=s.pos[0];cy=s.pos[1];face='+(scene===1?1:-1))
  }
  for(let f=0;f<frames;f++){
   if(!scene&&f===23){q.ctx.pickup(0);q.ctx.sail(3)}
   if(!scene&&f===78){q.ctx.deliver(3);q.ctx.done()}
   if(scene&&f===10)q.ctx.sail(scene+5)
   if(scene&&f===53){q.ctx.sonar();q.ctx.done()}
   q.ctx.frame(ms+=1000/fps)
   g.drawImage(q.stage,0,0,720,900)
   let grad=g.createLinearGradient(0,0,0,160);grad.addColorStop(0,'#021625ef');grad.addColorStop(1,'#02162500')
   g.fillStyle=grad;g.fillRect(0,0,720,160)
   text(33,53,'拾 潮 镇   /   潮 下 夜 邮',25,'#ffda99')
   text(683,53,'0'+(scene+1)+'    /    04',23,'#a0e1de','right')
   g.fillStyle='#061b29';g.fillRect(0,900,720,180)
   text(34,955,title,37,'#fff0c9')
   text(685,958,where,23,'#86d6d1','right')
   text(34,1017,line,27,'#cee3dd')
   g.fillStyle='#eeb46c';g.fillRect(0,1073,720*(scene*frames+f+1)/(frames*4),7)
   let a=Math.max(0,1-Math.min(f,frames-1-f)/6)
   g.fillStyle='rgba(2,16,29,'+a+')';g.fillRect(0,0,720,1080)
   if(!enc.stdin.write(canvas.data()))await once(enc.stdin,'drain')
  }
 }
 enc.stdin.end()
 let [exit]=await closed;if(exit)throw Error('ffmpeg exited '+exit)
})().catch(e=>{console.error(e);process.exit(1)})
