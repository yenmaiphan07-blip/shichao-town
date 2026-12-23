/* Uses only the verified game's canvas code + PCM for a staged four-loop demo.
   node preview.cjs <html> <new.mp4> (ffmpeg on PATH). */
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),{spawn}=require('child_process'),{once}=require('events')
const code=fs.readFileSync('verify.cjs','utf8').split(';(async()=>')[0]
const q=Function('require','process',code+';shelf=screen(0).ctx.shelf;return screen(14,360,480)')(require,process)
const out=process.argv[3]||'radio.mp4'
const board=[[181,0,0],[181,17,0],[181,17,68],[181,17,68]]
const captions=['白猫敲响八只玻璃杯','黑猫拨动屋顶的晾衣绳','灰猫拿来了空饼干盒','屋顶以下，听得见吗？']
const surface=createCanvas(720,1280),g=surface.getContext('2d')
g.scale(2,2)
function title(y,txt,size,color){
 g.fillStyle=color;g.font=size+'px "Noto Serif CJK SC",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,180,y)
}
;(async()=>{
 let joined=Buffer.alloc(44+32*24000)
 for(let b=0;b<4;b++){
 q.js('s.patterns[0]='+JSON.stringify(board[b]))
 let raw=Buffer.from(await q.ctx.encode().arrayBuffer())
 if(!b)raw.copy(joined,0,0,44)
 let pos=44+b*192000
 raw.copy(joined,pos,pos,pos+192000)
 for(let j=0;j<160;j++){
 let x=pos+j*2,y=pos+192000-2-j*2
 joined.writeInt16LE(Math.round(joined.readInt16LE(x)*j/160),x)
 joined.writeInt16LE(Math.round(joined.readInt16LE(y)*j/160),y)
 }
 }
 fs.writeFileSync('preview.wav',joined)
 const enc=spawn('ffmpeg',['-n','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','720x1280','-framerate','24','-i','pipe:0','-i','preview.wav','-c:v','libx264','-threads','3','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']})
 q.stage.width=720;q.stage.height=960
 q.js('done();W=360;H=480;g.setTransform(2,0,0,2,0,0);g.lineCap=g.lineJoin="round";playing=true;audio={currentTime:0}')
 for(let frame=0;frame<384;frame++){
 let b=Math.floor(frame/96),time=frame/24
 if(frame%96===0)q.js('s.patterns[0]='+JSON.stringify(board[b]))
 q.js('t=audio.currentTime='+time+';phaseBeat=Math.floor(t*2)%8;draw(1/24)')
 g.fillStyle='#09172b';g.fillRect(0,0,360,640)
 g.drawImage(q.stage,0,76,360,480)
 title(21,'拾 潮 镇    /    九 夜 全 书     1.5',11,'#8dd4cd')
 title(51,'潮 间 电 台',25,'#ffe6b4')
 title(582,captions[b],17,'#ffe6b4')
 title(613,'盐花巷屋顶    ·    第 '+(b+1)+' 遍    /    120 BPM',11,'#84c9cb')
 if(frame===230)fs.writeFileSync('cover.png',surface.toBuffer('image/png'))
 if(!enc.stdin.write(Buffer.from(surface.data())))await once(enc.stdin,'drain')
 }
 enc.stdin.end();let [ret]=await once(enc,'close');if(ret)throw Error('encode failed')
})().catch(e=>{console.error(e);process.exit(1)})
