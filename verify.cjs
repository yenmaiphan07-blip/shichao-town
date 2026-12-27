const fs=require('fs'),vm=require('vm'),assert=require('assert'),{createCanvas}=require('@napi-rs/canvas')
const read=f=>fs.readFileSync(f,'utf8'),out=process.argv[2]||'index.html',src=expandMedia(read(out))
function expandMedia(html){
 const path=require('path')
 return html.replace(/<!-- media:start -->[\s\S]*?<!-- media:end -->/,area=>{
  let contents=[]
  const document={createElement:()=>({}),body:{append:n=>contents.push('<script type="'+n.type+'" id="'+n.id+'">'+n.textContent+'</script>')}}
  const sandbox=vm.createContext({document})
  vm.runInContext(area.split('id="offline-media">')[1].split('</script>')[0],sandbox)
  for(const [,name] of area.matchAll(/src="(media\/part-\d+\.js)"/g))vm.runInContext(read(path.resolve(path.dirname(out),name)),sandbox)
  assert.equal(contents.length,269)
  return contents.join('\n')
 })
}
const data=JSON.parse(src.split('id="library" type="application/json">')[1].split('</script>')[0])
assert(data.docs.length===16&&data.thumbs.length===9)
if(fs.existsSync('media')&&fs.statSync('media').isFile())assert(src.includes(read('media')))
if(fs.existsSync('source/book.html'))data.docs.forEach((d,i)=>assert(d===read('source/'+(i+1)+'.html'),'Stale chapter '+(i+1)))
const store={twinbay:JSON.stringify({level:0,routes:['','','','','',''],lit:[],bottles:[],seen:false,best:[0,0,0,0,0,0]})},noop=()=>{},db={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v}
let shelf,studioAtlas,birdAtlas
function screen(n,w=390,h=485){
 const stage=createCanvas(w,h),nodes={},assets={},queue=[]
 class E{
 constructor(name){this.classList={add:noop,remove:noop};this.tag=name;this.style={};this.children=[];this.hidden=false;this.value='';this.textContent='';this.clientWidth=w;this.clientHeight=h}
 append(...args){this.children.push(...args)}
 replaceChildren(...x){this.children=x}
 querySelector(name){return this.children.find(o=>o.tag===name)||(name==='article'?new E('article'):null)}
 setPointerCapture(){} focus(){} setAttribute(){} addEventListener(){} remove(){} click(){this.onclick?.()}
 getBoundingClientRect(){return {top:0,left:0,width:w,height:h}}
 getContext(){return stage.getContext('2d')}
 }
 let html=n?data.docs[n-1]:src.slice(0,src.indexOf('<script type="application/octet-stream"'))
 for(let [_,id] of html.matchAll(/\bid=["']?([a-zA-Z0-9_-]+)/g))nodes[id]=new E(id)
 if(!n){nodes.library={textContent:JSON.stringify(data)};for(let i=0;i<18;i++)nodes['asset'+i+'-0']={textContent:'dummy'}}
 if(nodes.veil)nodes.veil.hidden=true
 const ctx={window:null,document:{getElementById:id=>nodes[id],createElement:tag=>(n===1||n===5||n===7||n===15||n===16)&&tag==='canvas'?Object.assign(createCanvas(w,h),{style:{}}):new E(tag),addEventListener:noop},Image:class{set src(a){this.complete=true;this.onload?.()}},devicePixelRatio:1,parent:{shelf},localStorage:db,addEventListener:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,setTimeout:noop,Blob,URL:{createObjectURL:b=>{ctx.saved=b;return 'local'}},console}
 const atlas=n===5?studioAtlas:n===7?birdAtlas:null
 if(atlas)ctx.Image=class{
  constructor(){
   let image=createCanvas(atlas.width,atlas.height)
   image.getContext('2d').drawImage(atlas,0,0)
   Object.defineProperty(image,'src',{set(){this.onload?.()}})
   return image
  }
 }
 ctx.window=ctx;vm.createContext(ctx)
 const js=code=>vm.runInContext(code,ctx)
 js((n?html:src).split('<script>')[1].split('</script>')[0])
 let tap=(x,y,end)=>{let ev=([a,b])=>({clientX:a,clientY:b,pointerId:1});nodes.world.onpointerdown(ev([x,y]));if(end)nodes.world.onpointermove?.(ev(end));nodes.world.onpointerup?.(ev(end||[x,y]))}
 return {ctx,js,nodes,tap,stage}
}
;(async()=>{
 let box=screen(0);shelf=box.ctx.shelf
 for(let i=0;i<16;i++){box.ctx.openChapter(i);assert(box.nodes.page.children.at(-1).srcdoc.includes('<script>'));box.ctx.guide();box.ctx.home()}
 console.log('All 16 opened')
 let a=screen(10),run=a.js
 run('done();frame(32)')
 let xy=i=>run('center('+i+')')
 a.tap(...xy(0),xy(3));assert.equal(run('cur()[0]'),0)
 run('undo()');assert.equal(run('cur()[0]'),3)
 a.tap(...xy(0));a.tap(...xy(3));assert.equal(run('cur()[0]'),0)
 a.tap(...xy(2),xy(5));assert.equal(run('which()'),0)
 run('receipt(0);switchTo(1);frame(800)')
 fs.writeFileSync('scene.png',a.stage.toBuffer('image/png'))
 const result=run(`(()=>{
 let wins=[0,0,0],count=0,worst=0
 const permutations=a=>a.length?a.flatMap((v,i)=>permutations(a.filter((_,j)=>i!==j)).map(p=>[v,...p])):[[]]
 const items=permutations([0,1,2,3,4,5])
 for(let n=0;n<3;n++)for(let z of items){
 let j=targets[n].findIndex(q=>q.join()===z.join())
 if(check(z,n).every(Boolean)!==(j>=0))throw Error('unexpected solution')
 if(j>=0)wins[n]++
 for(let stamps of n===2?[[],[2],[3],[2,3]]:[[]]){
 s.level=n;s.stamps=stamps;s.boards[n]=z.slice();hint=null
 let k=0
 while(which()<0){coach();coach();glints=[];if(++k>6)throw Error('hint loop '+z)}
 worst=max(worst,k);count++
 }
 }
 return {wins,count,worst}
 })()`)
 console.log(result)
 run("s.stamps=[];for(let i=0;i<3;i++){switchTo(i);s.boards[i]=targets[i][0].slice();receipt(i)}flip();coach();coach();receipt(which());done();frame(4000)")
 assert.equal(run('s.stamps.length'),4)
 run('flip();coach();coach()');assert.equal(run('which()'),2)
 run('flip();coach();coach()');assert.equal(run('which()'),3)
 for(let [w,h]of [[320,290],[390,490],[620,640]]){
 let q=screen(10,w,h);q.js("done();frame(32);frame(900)");assert.equal(q.js('s.stamps.length'),4)
 }
 let rain=screen(8);rain.js('done();W=390;H=485;grid={x:30,y:250,dx:42,dy:36};')
 let before=rain.js('s.score.join()')
 rain.tap(46,262,[101,312]);assert.notEqual(before,rain.js('s.score.join()'))
 rain.js('revert()');assert.equal(before,rain.js('s.score.join()'))
 rain.ctx.journal()
 let songs=rain.nodes.extra.children.filter(el=>el.textContent.startsWith('夜班收据'))
 assert.equal(songs.length,2)
 songs[0].click();let outNotes=rain.js('s.score.slice(0,7)');rain.ctx.stopRain()
 songs[1].click();assert.equal(rain.js('s.score.slice(0,7).join()'),outNotes.reverse().join())
 let town=screen(9);town.js('done();visit(4)');assert(town.nodes.prose.textContent.includes('回程票'))
 town.js('visit(1)');assert(town.nodes.prose.textContent.includes('身高'))
 town.js('visit(7)');assert(town.nodes.prose.textContent.includes('同一天'))
 let restore=async o=>{box.ctx.transfer();let f=box.nodes.insert.children[0];f.files=[new Blob([JSON.stringify(o)])];await f.onchange();assert.equal(box.nodes.title.textContent,'替换当前记录？');box.nodes.buttons.children[1].click()}
 box.ctx.backup();let backup=JSON.parse(await box.ctx.saved.text())
 assert(backup.chapters.nightshift)
 for(let v of ['six','nine']){
 await restore({version:'shichao.'+v+'.1',last:0,chapters:{dawn:JSON.stringify({key:true,read:[0,1,2]})}})
 assert(box.ctx.progress()[0]);assert.equal(box.ctx.memory().receipts.length,4)
 }
 shelf.setItem('nightshift','{}');await restore(backup);assert.equal(box.ctx.memory().receipts.length,4)
 box.ctx.transfer();let f=box.nodes.insert.children[0];backup.chapters.nightshift='{"level":0,"boards":[],"stamps":[]}';f.files=[new Blob([JSON.stringify(backup)])];await f.onchange();assert(box.nodes.insert.children.at(-1).textContent.includes('未能辨认'))
 console.log('tap, drag, undo, multi-width canvas, rain undo, 3 story links, six/nine/v1.1 import, invalid rejection OK')
 const bay=screen(11)
 bay.js("done();frame(40);frame(500)")
 console.log(bay.js(`(()=>{
 let results=[]
 for(let n=0;n<6;n++){
 let start=reconstruct(n,''),Q=[start],seen=new Set([start.join()]),dead=0,miss=0
 for(let v of Q){
 if(reached(v))continue
 if(plan(n,v)==null)dead++
 if(plan(n,v,true)==null)miss++
 for(let k=0;k<(n>=3?5:4);k++){
 let q=step(maps[n],v,k)
 if(!q||seen.has(q.join()))continue
 Q.push(q);seen.add(q.join())
 }}
 let paths=[plan(n,start),plan(n,start,true)]
 if(!paths.every((p,i)=>p&&reached(reconstruct(n,p))&&(!i||reconstruct(n,p)[3])))throw Error('map '+n)
 results.push([n+1,Q.length,dead,miss,...paths])
 }
 return results
 })()`))
 bay.tap(65,375,[65,290]);assert.equal(bay.js('route()'),'2')
 bay.ctx.back();assert.equal(bay.js('route()'),'')
 bay.js("load(5);frame(1510);frame(2140)")
 fs.writeFileSync('bay.png',bay.stage.toBuffer('image/png'))
 for(let i=0;i<6;i++){
 bay.ctx.load(i);bay.ctx.restart(true)
 let steps=0
 while(!bay.js('reached(state)')){
 bay.ctx.coach();bay.ctx.coach();bay.ctx.frame(2200+steps*450)
 assert(++steps<=25)
 }
 assert.equal(bay.js('s.best[s.level]'),steps)
 bay.ctx.report();bay.ctx.done();bay.ctx.frame(10000)
 }
 assert.equal(bay.js('s.bottles.length'),6)
 bay.ctx.epilogue();bay.ctx.done();bay.ctx.frame(11000);bay.ctx.frame(11100);fs.writeFileSync('end.png',bay.stage.toBuffer('image/png'))
 assert.equal(box.ctx.memory().bayLetters.length,6)
 let b=screen(11,320,278);b.ctx.done();b.ctx.load(4);b.ctx.frame(70);b.ctx.frame(500)
 fs.writeFileSync('mobile.png',b.stage.toBuffer('image/png'))
 assert.equal(b.js('s.bottles.length'),6)
 b.ctx.holdStory(true);let clock=b.js('t');b.ctx.frame(1300);assert.equal(b.js('t'),clock)
 b.ctx.holdStory(false);b.ctx.frame(1400);assert(b.js('t')>clock)
 b.ctx.restart();b.ctx.move(4);assert.equal(b.js('state[2]'),1)
 let saved=screen(11);saved.ctx.done();assert.equal(saved.js('route()'),'4')
 const show=JSON.parse(shelf.getItem("windmail")||'{"cargo":[],"fish":[],"pos":[0.49,0.89]}');show.printShown=true;shelf.setItem("windmail",JSON.stringify(show));const seventh=screen(7);seventh.ctx.done();seventh.ctx.journal()
 assert(seventh.nodes.extra.children.some(x=>x.textContent.includes('保存合照')))
 let ninth=screen(9);ninth.ctx.done();ninth.ctx.visit(4);assert(ninth.nodes.prose.textContent.includes('不用凳子'))
 box.ctx.backup();let complete=JSON.parse(await box.ctx.saved.text())
 shelf.setItem('twinbay','{}');await restore(complete);assert.equal(box.ctx.memory().bayLetters.length,6)
 let prev={...complete,chapters:{...complete.chapters}};delete prev.chapters.twinbay;await restore(prev);assert.equal(box.ctx.memory().bayLetters.length,6)
 box.ctx.transfer();let inv=box.nodes.insert.children[0],broken=JSON.parse(complete.chapters.twinbay);broken.routes[4]='4444x'
 complete.chapters.twinbay=JSON.stringify(broken);inv.files=[new Blob([JSON.stringify(complete)])];await inv.onchange();assert(box.nodes.insert.children.at(-1).textContent.includes('未能辨认'))
 console.log('Six maps, 6 bottles, hold, restore, legacy no-bay save, bad routes, chapter links passed')
{
 for(const html of data.docs)new Function(html.split('<script>')[1].split('</script>')[0])
 const original=box.ctx.document.createElement
 box.ctx.atob=atob;box.ctx.URL.revokeObjectURL=noop
 box.ctx.document.createElement=t=>Object.assign(original(t),{pause:noop,load:noop,removeAttribute:noop,play:async()=>{}})
 const assets=[]
 for(let [,id,index,v] of src.matchAll(/id="asset(\d+)-(\d+)">([^<]+)/g)){
 box.nodes['asset'+id+'-'+index]={textContent:v};assets[id]=(assets[id]||'')+v
 }
 assert.equal(assets.length,18)
 for(let i=0;i<7;i++){
 box.ctx.show(i)
 assert(Buffer.from(await box.ctx.saved.arrayBuffer()).equals(Buffer.from(assets[i+11].split(',')[1],'base64')))
 box.ctx.closePop()
 }
 console.log('Seven film blobs match')
 const photos=await Promise.all([5,7,9,10].map(i=>require('@napi-rs/canvas').loadImage(Buffer.from(assets[i].split(',')[1],'base64'))))
 function createMoon(w,h){
 let q=screen(12,w,h),el=q.ctx.document.createElement;q.ctx.navigator={}
 q.ctx.document.createElement=t=>t==='canvas'?Object.assign(createCanvas(10,10),{style:{},setAttribute:noop,getBoundingClientRect:()=>({width:1080,height:1360,left:0,top:0})}):el(t)
 q.ctx.photos=photos;q.js('done();photo=photos[s.scene];frame(32)')
 return q
 }
 let moon=createMoon(390,510),ms=80
 moon.js('cycle();hint();hint();frame(75)')
 for(let j of [0,2,1,3]){
 moon.js('load('+j+');photo=photos[s.scene]');moon.ctx.frame(ms+=55)
 for(let d of [1,0,2]){
 let i=j*3+d,[x,y]=moon.js('place('+i+')')
 let e={clientX:x,clientY:y,pointerId:1}
 moon.nodes.world.onpointerdown(e);moon.ctx.frame(ms+=80)
 assert.equal(moon.js('hover'),i)
 if(!i)fs.writeFileSync('magnifier.png',moon.stage.toBuffer('image/png'))
 moon.nodes.world.onpointerup(e);assert(moon.js('has('+i+')'));moon.ctx.done();moon.ctx.frame(ms+=55)
 }
 if(j===0){moon=createMoon(320,245);assert.equal(moon.js('s.order.length'),3)}
 }
 moon.ctx.ticket();let pass=moon.nodes.extra.children[0]
 fs.writeFileSync('ticket.jpg',pass.toBuffer('image/jpeg',95))
 pass.onclick({detail:1,clientX:300,clientY:520});for(let j=0;j<70;j++)moon.ctx.frame(ms+=80);assert(moon.js('miniDraw===null'));assert(moon.nodes.prose.textContent.includes('最后一拍'))
 pass.onclick({detail:1,clientX:722,clientY:170})
 assert(box.ctx.memory().moonSecret)
 let rain=screen(8);rain.ctx.journal();rain.nodes.extra.children.find(x=>x.textContent.includes('星孔车票')).click()
 assert.equal(rain.js('s.score.join()'),box.ctx.memory().moonScore.join())
 box.ctx.openChapter(11);box.ctx.home();box.ctx.backup();let full=JSON.parse(await box.ctx.saved.text())
 shelf.setItem('moonticket','{}');await restore(full);assert(box.ctx.memory().moonSecret);assert.equal(createMoon(420,570).js('s.order.length'),12)
 console.log('Four pictures, 12 punches, lens, reload, ticket, secret, music and backup OK')

 assert.equal(full.resume,11)
 box.ctx.home();assert(box.nodes.read.textContent.includes('月光验票员'));box.nodes.read.click();assert.equal(box.js('active'),11);box.nodes.next.click();assert.equal(box.js('active'),7);box.ctx.home()
 const rail=screen(3);rail.ctx.journal();rail.nodes.extra.children.find(x=>x.textContent.includes('第十三个孔')).click();assert(rail.nodes.prose.textContent.includes('帽檐'))
 const studio=screen(5);studio.ctx.journal();studio.nodes.extra.children.find(x=>x.textContent.includes('星孔车票')).click();assert.equal(box.js('active'),11);box.ctx.home()
 const old12=JSON.parse(JSON.stringify(full));delete old12.resume;delete old12.chapters.moonticket
 await restore(old12);assert(box.ctx.memory().moonSecret)
 const bad13=JSON.parse(JSON.stringify(full)),mt=JSON.parse(bad13.chapters.moonticket);mt.order[1]=mt.order[0];bad13.chapters.moonticket=JSON.stringify(mt)
 box.ctx.transfer();const inp=box.nodes.insert.children[0];inp.files=[new Blob([JSON.stringify(bad13)])];await inp.onchange()
 assert(box.nodes.insert.children.at(-1).textContent.includes('未能辨认'));assert.equal(shelf.getItem('moonticket'),full.chapters.moonticket)
 moon.ctx.journal();moon.nodes.extra.children.find(x=>x.textContent.includes('再走一趟')).click();moon.nodes.opts.children[0].click()
 assert.equal(moon.js('s.order.length'),0);assert.equal(moon.js('s.saved.length'),12);assert(box.ctx.memory().moonSecret)
 let trial=createMoon(360,510);trial.nodes.world.onpointerdown({pointerId:1,clientX:180,clientY:250});trial.nodes.world.onpointermove({pointerId:1,clientX:185,clientY:256});trial.nodes.world.onpointercancel();assert.equal(trial.js('hand'),null)
 trial.nodes.world.onkeydown({key:'ArrowDown',preventDefault:noop});assert(trial.js('focus'));trial.tap(175,230,trial.js('place(2)'));assert(trial.js('has(2)'))
 console.log('Railway, studio, home, backup 1.2, duplicate rejection, replay, cancel, keys, drag OK')

}
{
 box.nodes.press.click();assert.equal(box.js('active'),12)
 let q=screen(13,380,490),tick=80
 q.js('done();frame(40)')
 let xy=k=>q.js('point('+k+')')
 q.tap(...xy(6));assert.equal(q.js('B()[0]'),6)
 q.js('undo()');assert.equal(q.js('B()[0]'),-1)
 q.tap(...xy(24));assert.equal(q.js('B()[0]'),-1)
 q.tap(...xy(12),xy(6));q.ctx.frame(tick+=60)
 fs.writeFileSync('press.png',q.stage.toBuffer('image/png'))
 q=screen(13,320,250);q.ctx.frame(tick+=60);assert.equal(q.js('B()[0]'),6)
 q.tap(...xy(13));assert(q.js('complete()'))
 q.nodes.acts.children[0].click();assert(q.nodes.prose.textContent.includes('脚印'))
 q.ctx.done()
 let plans=box.ctx.shelf.plates()
 assert.equal(plans.map(p=>p.ways.length).join(),'1,1,1,1,1,2')
 for(let i=1;i<6;i++){
 q.ctx.enter(i);q.ctx.frame(tick+=60)
 if(i===3){
 q.tap(...xy(6));q.ctx.frame(tick+=60)
 fs.writeFileSync('short.png',q.stage.toBuffer('image/png'))
 }
 for(let j=0;j<4&&!q.js('complete()');j++){
 q.ctx.hint();let k=q.js('tip');assert(k>=0)
 if(j%2)q.ctx.hint();else q.tap(...xy(k))
 q.ctx.frame(tick+=100)
 }
 assert(q.js('complete()'))
 }
 q.ctx.reset();q.ctx.hint();q.ctx.hint();q.ctx.hint();q.ctx.hint();q.ctx.hint();q.ctx.hint()
 assert(q.js('complete()'));assert.equal(box.ctx.memory().ferries.length,2)
 assert.equal(box.ctx.memory().prints.length,6)
 let el=q.ctx.document.createElement
 q.ctx.document.createElement=t=>t==='canvas'?Object.assign(createCanvas(10,10),{style:{}}):el(t)
 q.ctx.postcard();let post=q.nodes.extra.children[0]
 let night=post.toBuffer('image/jpeg',96);fs.writeFileSync('night.jpg',night);post.onclick()
 let dawn=post.toBuffer('image/jpeg',96);assert(!night.equals(dawn));fs.writeFileSync('dawn.jpg',dawn)
 q.nodes.opts.children[1].click();assert(post.hidden);q.ctx.done()
 for(let i of [5,9]){
 let test=screen(i);test.ctx.journal()
 test.nodes.extra.children.find(b=>b.textContent.includes(i===5?'合照的背面':'两班渡船')).click()
 assert(test.nodes.prose.textContent.includes(i===5?'爪印':'船票'))
 }
 box.ctx.home();assert(box.nodes.read.textContent.includes('潮印铺'));box.ctx.backup()
 let pack=JSON.parse(await box.ctx.saved.text()),legacy=JSON.parse(JSON.stringify(pack));delete legacy.chapters.tidepress;legacy.resume=11
 shelf.setItem('tidepress','{}')
 await restore(pack);assert.equal(box.ctx.memory().prints.length,6)
 await restore(legacy);assert.equal(box.ctx.memory().prints.length,6)
 box.ctx.transfer();box.nodes.insert.children.find(b=>b.textContent.includes('找回')).click();box.nodes.buttons.children[1].click();assert.equal(box.js('vault.resume'),12)
 let bad=JSON.parse(pack.chapters.tidepress);bad.boards[0][0]=24;pack.chapters.tidepress=JSON.stringify(bad)
 box.ctx.transfer();let f=box.nodes.insert.children[0];f.files=[new Blob([JSON.stringify(pack)])];await f.onchange();assert(box.nodes.insert.children.at(-1).textContent.includes('未能辨认'))
 let total=0
 for(let i=0;i<6;i++){
 let p=plans[i],seen=0
 function walk(a){
 let j=a.length
 if(j<p.masks.length){walk(a.concat(-1));p.masks[j].forEach((v,k)=>{if(v)walk(a.concat(k))});return}
 total++
 let v=0
 a.forEach((k,d)=>{if(k!==-1)p.parts[d].forEach(([dx,dy])=>{v^=1<<(k+dx+dy*5)})})
 assert.equal(v,p.ink(a))
 if(!a.includes(-1)&&v===p.target){seen++;assert(p.ways.some(w=>w.join()===a.join()));return}
 }
 walk([]);assert.equal(seen,p.ways.length)
 }
 console.log('Enumerated legal boards including partial layouts',total)
 let desktop=screen(13,480,740)
 desktop.js('done();enter(3);frame(40);reset();stamp(7);frame(120)')
 fs.writeFileSync('tall.png',desktop.stage.toBuffer('image/png'))
 desktop.nodes.world.onkeydown({key:'3',preventDefault:noop});assert.equal(desktop.js('sel'),2)
 desktop.nodes.world.onkeydown({key:'ArrowRight',preventDefault:noop});assert.equal(desktop.js('pin'),13)
 const pointer={pointerId:2,clientX:205,clientY:290}
 desktop.nodes.world.onpointerdown(pointer);desktop.ctx.holdStory(true);desktop.nodes.world.onpointerup(pointer)
 assert.equal(desktop.js('B()[2]'),-1);desktop.ctx.holdStory(false)
 desktop.nodes.world.onpointerdown(pointer);desktop.nodes.world.onpointercancel();assert.equal(desktop.js('hand'),null)
 console.log('Six prints, seven solutions, tap, drag, undo, recovery, two journals, v1.3, v1.4, rollback and invalid anchor OK')
}
{
 box.ctx.home();box.nodes.radio.click();assert.equal(box.js('active'),13)
 const q=screen(14,390,490),rx=q.js
 q.ctx.URL.revokeObjectURL=noop
 rx('done();frame(50)')
 const hit=(n,k)=>q.js('(()=>{let {x,y,dx,h}=measure();return [x+27+dx*('+k+'+.5),y+h*('+n+'+.5)]})()')
 q.ctx.record();const audioFile=Buffer.from(await q.ctx.saved.arrayBuffer())
 fs.writeFileSync('demo.wav',audioFile);assert.equal(audioFile.length,44+16000*48)
 assert.equal(audioFile.toString('ascii',0,4),'RIFF')
 rx('done()')
 let sounds=[],nStop=0
 class Sound{
 constructor(){this.currentTime=0;this.state='suspended'}
 resume(){this.state='running';return Promise.resolve()}
 suspend(){this.state='suspended';return Promise.resolve()}
 createBuffer(c,n,r){return{getChannelData:()=>new Float32Array(n)}}
 createBufferSource(){return{start:u=>sounds.push(u),connect:noop,stop:()=>nStop++}}
 close(){this.state='closed'}
 }
 q.ctx.AudioContext=Sound
 q.nodes.sound.click();assert(sounds.length>=2);rx('audio.currentTime=.17;frame(100)')
 fs.writeFileSync('radio.png',q.stage.toBuffer('image/png'))
 q.ctx.holdStory(true);assert.equal(rx('audio.state'),'suspended')
 q.ctx.holdStory(false);assert.equal(rx('audio.state'),'running')
 rx('audio.currentTime=1.01;frame(150)');assert(sounds.some(v=>Math.abs(v-1.055)<.001))
 q.nodes.sound.click();assert(nStop>0)
 rx('selectChannel(1)')
 q.tap(...hit(0,0),hit(0,7));assert.equal(rx('lanes()[0]'),255)
 q.ctx.undo();assert.equal(rx('lanes()[0]'),0)
 q.tap(...hit(0,0));let p=screen(14,310,215);p.ctx.frame(90);assert.equal(p.js('lanes()[0]'),1)
 fs.writeFileSync('mini.png',p.stage.toBuffer('image/png'))
 for(let j=1;j<8;j++)q.tap(...hit(j%2,j))
 assert(rx('ready()'));q.nodes.acts.children[2].click();assert(q.nodes.prose.textContent.includes('守灯人'))
 rx('selectChannel(2)')
 for(let j of [0,1,2,4,5,6])q.tap(...hit(j%4,j))
 assert(rx('ready()'));rx('selectChannel(3)')
 for(let j=0;j<12&&!rx('ready()');j++)rx('hint();hint()')
 assert(rx('ready()'));assert.equal(shelf.memory().radioLetters.length,3)
 rx('frame(220);record()');q.nodes.opts.children[0].click()
 assert.equal(shelf.memory().radioScore.length,8);assert.equal(box.ctx.connections().length,16)
 box.ctx.exchange();box.nodes.insert.children.find(b=>b.textContent.includes('潮间电台')).click()
 box.nodes.buttons.children[0].click();assert.equal(box.js('active'),7)
 let rain15=screen(8);rain15.ctx.journal()
 rain15.nodes.extra.children.find(b=>b.textContent.includes('寄来的八拍')).click();assert.equal(rain15.js('s.score.join()'),shelf.memory().radioScore.join())
 let bird15=screen(7);bird15.ctx.journal();bird15.nodes.extra.children.find(b=>b.textContent.includes('电台回邮')).click();assert(bird15.nodes.prose.textContent.includes('晚安'))
 rx('done();selectChannel(0);chooseSong()')
 q.nodes.extra.children[0].click()
 let kb=q.nodes.extra.children[0]
 assert.equal(kb.children.length,48)
 kb.children[0].click();kb.children[1].click()
 q.nodes.opts.children[0].click()
 assert.equal(rx('s.source'),6);assert.equal(rx('s.notes[0]'),5)
 assert.equal(rx('s.notes[1]'),5);assert(rx('lanes()[0]&2'))
 rx('chooseSong()')
 q.nodes.extra.children.find(b=>b.textContent.includes('海港调')).click()
 assert.equal(rx('s.source'),0);rx('chooseSong()')
 q.nodes.extra.children.find(b=>b.textContent.includes('取回我的铃声')).click()
 assert.equal(rx('s.source'),6)
 for(let speed of [96,150,120]){
 rx('chooseSong()');q.nodes.extra.children.find(b=>b.textContent.startsWith(speed+' BPM')).click()
 let file=Buffer.from(await q.ctx.encode().arrayBuffer());assert.equal(file.length,44+32*(60000/speed)*48)
 }
 rx('selectChannel(2);frame(260)')
 q.nodes.world.onkeydown({key:'2',preventDefault:noop});q.nodes.world.onkeydown({key:' ',preventDefault:noop})
 assert.equal(rx('lanes()[1]'),35)
 q.ctx.undo();assert(rx('ready()'))
 rx('selectChannel(0);frame(320)')
 let keepBit=rx('lanes()[1]')
 const [x1,y1]=hit(0,0),[x2,y2]=hit(1,7)
 q.tap(x1,y1,[x2,y2]);assert.equal(rx('lanes()[1]'),keepBit)
 q.ctx.undo()
 console.log('Pitch editor, 3 tempos, saved melody, keyboard and locked row OK')
 box.ctx.home();box.nodes.radio.click();box.ctx.home();assert(box.nodes.read.textContent.includes('潮间电台'))
 box.ctx.backup();let keep=JSON.parse(await box.ctx.saved.text())
 await restore(keep);assert.equal(shelf.memory().radioLetters.length,3)
 let old=JSON.parse(JSON.stringify(keep));delete old.chapters.tidalradio;old.resume=12
 await restore(old);assert.equal(shelf.memory().radioLetters.length,3)
 let a=JSON.parse(keep.chapters.tidalradio);a.patterns[0][1]=256;keep.chapters.tidalradio=JSON.stringify(a)
 box.ctx.transfer();let f=box.nodes.insert.children[0];f.files=[new Blob([JSON.stringify(keep)])];await f.onchange();assert(box.nodes.insert.children.at(-1).textContent.includes('未能辨认'))
 assert.equal(shelf.memory().radioLetters.length,3)
 console.log('Radio: three puzzles, 16 lines, letters, simulated audio scheduling, WAV, navigation, legacy save + bad mask OK')
}

{
 const bak=JSON.parse(read('backup14.json'));await restore(bak)
 assert.equal(box.ctx.memory().prints.length,2);assert.equal(box.ctx.memory().ferries.length,1);assert.equal(box.ctx.memory().radioLetters.length,3)
 assert.equal(box.js('vault.resume'),12)
 let current07=store['shichao.complete.12'];delete store['shichao.complete.12'];delete store['shichao.complete.11'];delete store['shichao.complete.10'];delete store['shichao.complete.09'];delete store['shichao.complete.08'];delete store['shichao.complete.07'];store['shichao.complete.06']=read('local14.json')
 let boot=screen(0);assert.equal(boot.ctx.memory().prints.join(),'0,5');assert.equal(boot.js('vault.resume'),12)
 assert.equal(store['shichao.complete.06'],read('local14.json'));store['shichao.complete.12']=current07
 const routes=boot.ctx.connections()
 for(let r of routes){
 boot.ctx.wire(r,true);assert.equal(boot.nodes.text.textContent,r.done?r.found:r.how)
 let n=r.done?r.to:r.from
 boot.nodes.buttons.children[0].click();assert.equal(boot.js('active'),n);boot.ctx.home()
 }
 console.log('v1.4 original exporter, old local key, 16 source routes, no loss of broadcast progress OK')
}
{
 shelf.setItem('dawn',JSON.stringify({read:[0,1,2],key:true}))
 let snapshot=read('local15.json')
 store['shichao.complete.07']=snapshot;delete store['shichao.complete.12'];delete store['shichao.complete.11']
 let migrated=screen(0);assert(JSON.parse(migrated.ctx.shelf.getItem('dawn')).key)
 assert.equal(store['shichao.complete.07'],snapshot);delete store['shichao.complete.07']
 assert.equal(migrated.ctx.memory().radioLetters.length,3)
 let old=screen(1);old.ctx.frame(40);assert.equal(old.js('q'),.18)
 await restore(JSON.parse(read('backup15.json')))
 assert.equal(box.js('vault.resume'),13);assert.equal(shelf.memory().radioLetters.length,3)
 let tower=screen(1);tower.ctx.frame(40);tower.ctx.journal()
 tower.nodes.extra.children.find(x=>x.textContent.includes('登回声灯塔')).click()
 assert(tower.js('echo.on&&s.key'));tower.ctx.beach()
 tower.tap(...tower.js('moon()'),[120,45]);assert(tower.js('s.q===100&&drag===null'))
 assert.equal(JSON.parse(shelf.getItem('dawn')).q,100)
 console.log('v1.5 real exporter and local migration, journal shortcut and moon release OK')
 shelf.setItem('dawn',JSON.stringify({read:[],q:18,night:1}))
 let p=screen(1),ms=0,tick=(n=1)=>{while(n--)p.ctx.frame(ms+=80)},action=i=>p.nodes.acts.children[i].click()
 tick();action(0);p.ctx.done();action(0);tick(10);p.tap(...p.js('letter()'));p.ctx.done()
 assert.equal(p.js('s.read.length'),2)
 action(0);tick(10);action(0);p.ctx.done();action(0);tick(12);assert(p.js('s.landed'))
 action(0);p.nodes.opts.children[1].click();tick()
 assert(p.js('s.key&&echo.on'))
 fs.writeFileSync('tower.png',p.stage.toBuffer('image/png'))
 const signal=i=>p.tap(...p.js('lampSpot('+i+')'))
 signal(0);signal(2);assert(p.js("wrong&&echo.line==='0'"))
 action(1);assert.equal(p.js('echo.line'),'')
 action(2);action(2);assert.equal(p.js('echo.line'),'0')
 p=screen(1,320,238);tick();assert.equal(p.js('echo.line'),'0')
 fs.writeFileSync('small.png',p.stage.toBuffer('image/png'))
 let answers=['012','2012','10021','021200','210201','10120021']
 for(let [i,seq] of answers.entries()){
  if(i===2||i===3){
   p.ctx.beamBook();assert.equal(p.nodes.extra.children.some(x=>x.textContent.includes('自由发报')),i===3)
   p.ctx.done()
  }
  assert.equal(p.js('answer()'),seq)
  for(let k of seq.slice(i?0:1))signal(k)
  tick();assert(p.js('won()'));action(0);assert(!p.nodes.veil.hidden);p.ctx.done();action(1)
 }
 for(let k of '01221001')signal(k)
 action(0);tick();assert(p.js('shown&&beat===0'));action(2);assert.equal(p.js('echo.song.join()'),'5,3,1,1,3,5,5,3')
 let radio=screen(14);radio.ctx.chooseSong();radio.nodes.extra.children.find(o=>o.textContent.includes('灯塔回声')).click()
 assert(radio.js('s.source===7&&lanes()[0]===255'));assert.equal(radio.js('s.notes.join()'),p.js('echo.song.join()'))
 let whale=screen(6);whale.ctx.journal();whale.nodes.extra.children.find(o=>o.textContent.includes('第七张回执')).click()
 assert.equal(whale.nodes.title.textContent,'最后一艘是谁？')
 box.ctx.backup();let valid=JSON.parse(await box.ctx.saved.text());await restore(valid)
 let again=screen(1);assert(again.js('echo.win.length===6&&free()&&echo.on'));again.ctx.beach();assert(again.js('s.key&&!echo.on&&s.landed'))
 let bad=JSON.parse(valid.chapters.dawn);bad.beacon.win=[];bad.beacon.page=0;bad.beacon.song=[];bad.beacon.draft='';bad.beacon.line='2'
 valid.chapters.dawn=JSON.stringify(bad)
 box.ctx.transfer();let file=box.nodes.insert.children[0];file.files=[new Blob([JSON.stringify(valid)])];await file.onchange()
 assert(box.nodes.insert.children.at(-1).textContent.includes('未能辨认'));assert.equal(shelf.memory().ships.length,6)
 let orig=shelf.memory;shelf.memory=()=>({...orig(),marks:Array(9).fill(true),rain:[1,2,3,4,5,4,3,2],flower:'灯花'})
 let post=screen(1);shelf.memory=orig;post.ctx.frame(40);assert(post.js('spring'))
 post.nodes.acts.children.at(-1).click();assert(post.js('s.lastFlower'));assert(post.nodes.title.textContent.includes('灯花'))
 console.log('Tide, cat, six lamp rules, wrong tap, undo, hint, resume, radio, seventh receipt and roundtrip OK')
}
{
 studioAtlas=await require('@napi-rs/canvas').loadImage(Buffer.from(shelf.art(6).split(',')[1],'base64'))
 shelf.setItem('negatives',JSON.stringify({photos:[0]}))
 let old=screen(5);old.ctx.frame(40);assert(old.js("s.hour.join()==='6,12,3'&&!$('sub').hidden"))
 delete store['shichao.complete.12'];delete store['shichao.complete.11'];delete store['shichao.complete.10'];delete store['shichao.complete.09'];store['shichao.complete.08']=read('local16.json')
 let migrated=screen(0);assert.equal(migrated.js('vault.resume'),4);assert.equal(migrated.ctx.memory().ships.length,6)
 assert.equal(store['shichao.complete.08'],read('local16.json'))
 await restore(JSON.parse(read('backup16.json')))
 assert.equal(shelf.memory().ships.length,6)
 let q=screen(5),ms=0,tick=(n=1)=>{while(n--)q.ctx.frame(ms+=72)}
 let btn=(n,i)=>q.nodes[n].children[i].click(),act=i=>btn('acts',i)
 tick();assert(q.js('s.room===2&&s.photos.length===2'))
 q.ctx.assist();tick();q.tap(...q.js('[frameBox[0]+frameBox[2]*info().u,frameBox[1]+frameBox[3]*info().v]'))
 act(0);assert.equal(q.nodes.title.textContent,'让相纸见光')
 for(let n=0;n<3;n++)btn('opts',0)
 assert.equal(q.js('count()'),3)
 btn('opts',0);btn('opts',0);act(0);act(0);tick(16)
 assert(q.js("s.choice==='左'&&s.done"));assert.equal(q.nodes.title.textContent,'致下一位客人')
 btn('opts',1);tick()
 assert(!q.js('lens.sent.length'))
 q.ctx.glassEnter(3);assert.equal(q.js('lens.page'),0)
 for(let i=0;i<4;i++){
  let a=q.js('aim('+i+')'),m=q.js('panes['+i+'].mesh'),b=q.js('starts['+i+']')
  let distances=new Map()
  for(let x=-4;x<=3;x++)for(let y=-4;y<=3;y++)for(let z=-4;z<=3;z++){
   let r=[b[0]+x,b[1]+y+x*m[0],b[2]+z+y*m[1]].map(v=>(v+24)%8)
   distances.set(r.join(),Math.abs(x)+Math.abs(y)+Math.abs(z))
  }
  // Check every possible position against the forward-only hint algorithm.
  for(let pos of distances.keys()){
   let row=pos.split(',').map(Number)
   for(let j=0;j<3;j++){
    let d=a[j]-row[j];row[j]+=d
    if(j<2)row[j+1]=(row[j+1]+d*m[j]+16)%8
   }
   assert.equal(row.join(),a.slice(0,3).join())
  }
  assert.equal(distances.size,512);assert.equal(distances.get(a.slice(0,3).join()),q.ctx.par(i))
 }
 let ev={pointerId:7,clientX:190,clientY:190}
 q.nodes.world.onpointerdown(ev);q.nodes.world.onpointercancel({...ev,type:'pointercancel'});assert(q.js('lens.moves[0]===0&&prismDrag===null'))
 q.ctx.holdStory(true);q.tap(198,220);assert(q.js('lens.moves[0]===0'));q.ctx.holdStory(false)
 fs.writeFileSync('prism.png',q.stage.toBuffer('image/png'))
 assert.equal(q.js('mode'),'glass')
 const tapAt=(j,n,m)=>{let [x,y,r]=q.js('dialBox()'),d=r*(.31+j*.25),xy=a=>[x+d*Math.sin(a*Math.PI/4),y-d*Math.cos(a*Math.PI/4)]
 q.tap(...xy(n),m==null?undefined:xy(m))}
 tapAt(0,0);tapAt(0,0,7);assert.equal(q.js('lens.turns[0][0]'),6)
 tapAt(0,0,2);assert.equal(q.js('connected()'),1)
 q=screen(5,320,238);tick();assert(q.js("lens.on&&connected()===1"))
 q.ctx.glassBook();btn('extra',0);assert.equal(q.nodes.title.textContent,'鱼的屋檐');btn('opts',0)
 assert.equal(q.js('connected()'),1)
 fs.writeFileSync('prismsmall.png',q.stage.toBuffer('image/png'))
 act(1);act(2);act(2);act(2);act(2);act(2);act(2)
 assert(q.js('lens.best[0]>par(0)'));act(3);btn('extra',0)
 tapAt(0,0,2);act(1);tapAt(2,2,0);assert(q.js('lens.best[0]===5'))

 for(let i=0;i<4;i++){
  if(i){for(let n=0;n<3&&q.js('connected()<3');n++){act(3);act(3)}}
  tick(9);assert.equal(q.js('connected()'),3);assert.equal(q.js('lens.sent.length'),i+1)
  act(0);assert(!q.nodes.veil.hidden)
  if(i===2)assert(q.nodes.prose.textContent.includes('六艘船'))
  if(i===3)assert(q.nodes.prose.textContent.includes('左边'))
  q.ctx.done()
  act(1);assert(q.nodes.extra.children[0].src.startsWith('data:image/png'))
  let c=q.ctx.makeCard();assert.equal(c.width,1080);assert.equal(c.height,1440)
  fs.writeFileSync('print'+i+'.png',c.toBuffer('image/png'));q.ctx.done()
  if(i!==3)act(2)
 }
 assert(q.js('lens.best.every((v,j)=>v===par(j))'))
 q.ctx.glassBook();q.nodes.extra.children.find(x=>x.textContent.includes('轮换邮戳')).click()
 assert.equal(shelf.memory().catSeal,1);q.ctx.done();act(2);assert.equal(box.js('active'),5)
 let whale=screen(6);whale.ctx.journal();whale.nodes.extra.children.find(x=>x.textContent.includes('镜头外')).click()
 assert(whale.nodes.prose.textContent.includes('白猫邮戳')&&whale.nodes.prose.textContent.includes('六艘船'))
 box.ctx.home();box.ctx.backup();let safe=JSON.parse(await box.ctx.saved.text());await restore(safe)
 assert.equal(shelf.memory().postcards.length,4)
 let again=screen(5,320,238);again.ctx.frame(40);assert(again.js('lens.on&&lens.page===3&&s.done'))
 again.ctx.glassBook();again.nodes.opts.children[0].click();again.ctx.frame(80)
 assert(again.js("!lens.on&&mode==='camera'&&!$('sub').hidden"))
 again.ctx.countdown();again.ctx.frame(120);again.ctx.seat('右');again.js('auto=7.98;frame(200)')
 assert(again.js("s.choice==='右'&&s.done"))
 let bad=JSON.parse(safe.chapters.negatives);bad.glass.turns[1][0]=8;safe.chapters.negatives=JSON.stringify(bad)
 box.ctx.transfer();let file=box.nodes.insert.children[0];file.files=[new Blob([JSON.stringify(safe)])];await file.onchange()
 assert(box.nodes.insert.children.at(-1).textContent.includes('未能辨认'));assert.equal(shelf.memory().postcards.length,4)
 console.log('v1.6 import and storage, real atlas, focus, development, both seats, 2048 glass states, cancel, hints, replay, 4 PNGs, whale and import rejection OK')
}
{
 delete store['shichao.complete.12'];delete store['shichao.complete.11'];delete store['shichao.complete.10'];store['shichao.complete.09']=read('local17.json')
 let m=screen(0)
 assert.equal(m.ctx.memory().postcards.length,4)
 assert.equal(store['shichao.complete.09'],read('local17.json'))
 await restore(JSON.parse(read('backup17.json')))
 assert.equal(shelf.memory().postcards.length,4)
 assert.equal(box.ctx.connections().length,16)
 box.ctx.home();assert(box.nodes.wires.textContent.endsWith('/16'))
 // Every exposure retains its own focus, including the paired print.
 let studio=screen(5)
 studio.ctx.choose(0);studio.ctx.frame(40)
 studio.tap(...studio.js('[frameBox[0]+frameBox[2]*.21,frameBox[1]+frameBox[3]*.62]'))
 studio.ctx.choose(3);assert.equal(studio.js('u'),.5)
 studio=screen(5);studio.ctx.choose(0);assert(studio.js('abs(u-.21)<.001&&abs(v-.62)<.001'))
 box.nodes.dive.click();assert.equal(box.js('active'),14);box.ctx.guide();box.ctx.closePop()
 let p=screen(15),ms=0,tick=(n=1)=>{while(n--)p.ctx.frame(ms+=64)}
 const click=(id,i)=>p.nodes[id].children[i].click(),act=i=>click('acts',i),opt=i=>click('opts',i)
 const arrive=i=>{
  for(let n=0;n<230&&p.js('!!way');n++)p.ctx.advance(.05)
  tick(4);assert(!p.js('way'));assert.equal(p.js('around()'),i)
 }
 const pickMap=i=>{
  act(3);assert.equal(p.nodes.extra.children[0].width,720)
  p.nodes.extra.children[1].children[i].click();arrive(i)
 }
 const snap=file=>fs.writeFileSync(file+'.png',p.stage.toBuffer('image/png'))
 opt(0);tick(6);snap('submarine');assert.equal(p.js('around()'),0)
 let pingCount=0
 p.ctx.Audio=class{constructor(url){assert(url.startsWith('data:audio/mpeg;base64,'))}play(){pingCount++;return Promise.resolve()}pause(){}}
 p.nodes.sound.click();act(1);assert.equal(pingCount,2)
 act(0);assert.equal(p.js('s.bag'),0);opt(1)
 pickMap(1);act(0);assert.equal(p.js('s.bag'),0);assert.equal(p.js('s.lit.length'),0);opt(2)
 box.ctx.home();assert(box.nodes.read.textContent.includes('潮下夜邮'));box.nodes.read.click()
 box.ctx.backup();let mid=JSON.parse(await box.ctx.saved.text());assert.equal(mid.resume,14)
 await restore(mid);box.nodes.read.click();assert.equal(box.js('active'),14)
 p=screen(15,320,238);tick();assert.equal(p.js('s.bag'),0)
 let [x,y]=p.js('xy(s.pos)')
 p.tap(x-48,y+38);assert(p.js('way.id===-1'))
 let before=p.js('s.pos.join()')
 p.ctx.holdStory(true);tick(4);assert.equal(p.js('s.pos.join()'),before)
 p.ctx.holdStory(false);tick(3);assert.notEqual(p.js('s.pos.join()'),before)
 let ev={pointerId:1,clientX:100,clientY:170},can=p.nodes.world
 can.onpointerdown(ev);can.onpointerdown({...ev,pointerId:2});can.onpointermove({...ev,clientX:210})
 assert(p.js('hand.drag&&hand.id===1'));can.onpointercancel(ev);assert(p.js('!hand&&!way'))
 for(let [n,i] of [3,2,1,4,5,0].entries()){
  act(2);arrive(i);act(0)
  assert.equal(p.js('s.lit.length'),n+1);assert.equal(p.js('s.bag'),-1)
  assert(!p.nodes.veil.hidden);opt(0)
  if(n<5){assert.equal(p.js('s.bag'),i);opt(1)}
 }
 assert.equal(p.nodes.title.textContent,'第四份给谁？');opt(0);assert.equal(shelf.memory().breakfast,0)
 for(let i=1;i<=2;i++){opt(1);opt(i);assert.equal(shelf.memory().breakfast,i)}
 opt(2);tick(7);snap('harbour')
 assert.equal(shelf.memory().deepMail.length,6)
 for(let [n,i] of [6,7,8].entries()){
  pickMap(i);act(1);assert.equal(shelf.memory().echoes.length,n+1)
  if(n===2)assert(p.nodes.prose.textContent.includes('明信片'))
  opt(0)
 }
 p.nodes.book.click()
 const findExtra=text=>p.nodes.extra.children.find(x=>x.textContent.includes(text))
 findExtra('换驾驶员').click();assert.equal(p.js('s.cat'),1)
 findExtra('海底合照').click();assert(p.nodes.extra.children[0].src.startsWith('data:image/png'))
 const picture=p.ctx.souvenirCanvas();assert.equal(picture.width,1200);assert.equal(picture.height,1500)
 fs.writeFileSync('dive-photo.png',picture.toBuffer('image/png'));opt(1)
 box.nodes.next.click();assert.equal(box.js('active'),6)
 birdAtlas=await require('@napi-rs/canvas').loadImage(Buffer.from(shelf.art(8).split(',')[1],'base64'))
 let q=screen(7);q.ctx.done();q.ctx.frame(40);q.ctx.journal()
 q.nodes.extra.children.find(b=>b.textContent.includes('第四份早餐')).click()
 assert(q.nodes.prose.textContent.includes('三只猫')&&q.nodes.prose.textContent.includes('海盐'))
 box.ctx.home();box.ctx.backup();let all=JSON.parse(await box.ctx.saved.text())
 await restore(all);assert.equal(shelf.memory().breakfast,2)
 for(let extra of [{lit:[1,1]},{bag:0},{pos:[-1,400]},{cat:3},{echo:[4]},{lit:[],end:2}]){
  const bad=structuredClone(all)
  bad.chapters.nightdive=JSON.stringify({...JSON.parse(bad.chapters.nightdive),...extra})
  box.ctx.transfer();let f=box.nodes.insert.children[0];f.files=[new Blob([JSON.stringify(bad)])];await f.onchange()
  assert(box.nodes.insert.children.at(-1).textContent.includes('未能辨认'));assert.equal(shelf.memory().deepMail.length,6)
 }
 console.log('v1.7 import, .09 migration, focus, 6 drops, wrong port, manual travel, pause, auto, sound trigger, 3 scans, 3 endings, poster, 7th night and 6 bad saves OK')
}
{
 delete store['shichao.complete.12'];delete store['shichao.complete.11'];store['shichao.complete.10']=read('local18.json')
 let migrated=screen(0)
 assert.equal(migrated.js('state(14).bag'),0);assert.equal(migrated.js('vault.resume'),14)
 assert.equal(store['shichao.complete.10'],read('local18.json'))
 await restore(JSON.parse(read('backup18.json')))
 box.nodes.dive.click()
 let q=screen(15),ms=0,frame=(n=1)=>{while(n--)q.ctx.frame(ms+=64)}
 let act=i=>q.nodes.acts.children[i].click(),opt=i=>q.nodes.opts.children[i].click()
 q.ctx.sail(3);frame(5);q.ctx.beforeLeave()
 q=screen(15);assert(q.js('way.id===3&&s.bag===0'));q.ctx.beforeLeave()
 box.ctx.home();box.nodes.reels.click()
 q=screen(15);frame();assert(q.js('roll.active'));box.ctx.guide();box.ctx.closePop()
 q.nodes.book.click();assert(q.nodes.extra.children[3].disabled);q.ctx.done()
 q.tap(50,200,[50+390*17/70,200]);assert.equal(q.js('cut()[0]'),17)
 act(0);frame();assert.equal(q.js('cut()[1]'),0)
 fs.writeFileSync('crank.png',q.stage.toBuffer('image/png'))
 q.ctx.beforeLeave();box.ctx.home();assert(box.nodes.read.textContent.includes('放映室'))
 box.nodes.read.click();q=screen(15,320,238);frame();assert.equal(q.js('cut()[1]'),0)
 q.ctx.leaveCinema();assert(q.js('way.id===3&&s.bag===0'));frame(2)
 q.ctx.enterCinema();q.js('slider.value=45;slider.oninput()');q.nodes.controls.children[2].click()
 assert.equal(q.js('cut()[0]'),46);act(0);frame(14);assert.equal(shelf.memory().reels.length,1)
 act(0);opt(0);assert.equal(q.js('roll.page'),1)
 act(2);act(2);assert.equal(q.js('cut()[0]'),44);act(0);act(1);assert.equal(q.js('cut()[1]'),-1)
 for(let i=1;i<4;i++){
  q.ctx.enterCinema(i)
  let [a,b]=[[17,46],[44,12],[25,52],[49,22]][i]
  q.ctx.seek(b+2);act(0);frame();assert.equal(q.js('cut()[1]'),1)
  fs.writeFileSync('reel'+i+'.png',q.stage.toBuffer('image/png'))
  q.ctx.seek(a-2);act(0);frame(12);assert.equal(q.js('cut()[1]'),2)
 }
 assert.equal(shelf.memory().reels.length,4)
 act(1);opt(0);assert.equal(shelf.memory().cinemaSeat,0)
 for(let i=0;i<3;i++){
  q.ctx.seatChoice();opt(i);assert.equal(shelf.memory().cinemaSeat,i)
  let f=screen(5);f.ctx.journal()
  f.nodes.extra.children.find(x=>x.textContent.includes('票根')).click()
  assert(f.nodes.prose.textContent.includes(['黑猫','早班','灰猫'][i]))
  assert(!f.nodes.prose.textContent.includes("\\n"));f.ctx.glassBook();f.nodes.extra.children.find(x=>x.textContent.includes("票根")).click()
  f.nodes.opts.children[0].click();assert.equal(box.js('active'),14)
 }
 opt(0);frame(5);assert(q.js("movie.playing"));act(0);let stamp=q.js("movie.elapsed");frame(4);assert.equal(q.js("movie.elapsed"),stamp)
 act(2);assert.equal(q.js("movie.elapsed"),5);act(1);assert.equal(q.js("movie.elapsed"),0)
 act(0);q.js("movie.elapsed=23.98");frame(2);assert(q.js("movie.elapsed===24&&!movie.playing"));act(0);assert.equal(q.js("movie.elapsed"),0)
 act(3);assert(q.js("movie===null&&roll.shots.length===4"))
 let strip=q.ctx.filmStrip();assert.equal(strip.width,1350);assert.equal(strip.height,2160)
 fs.writeFileSync('film.png',strip.toBuffer('image/png'))
 q.ctx.printFilm();assert(q.nodes.extra.children[0].src.startsWith('data:image/png'))
 q.ctx.done();act(2);assert.equal(shelf.memory().reels.length,4)
 q.ctx.seek(49);act(0);q.ctx.seek(22);act(0);assert.equal(shelf.memory().reels.length,4)
 box.nodes.next.click();assert.equal(box.js('active'),4)
 box.ctx.home();box.ctx.backup();let full=JSON.parse(await box.ctx.saved.text())
 await restore(full);assert.equal(shelf.memory().cinemaSeat,2)
 for(let delta of [{seat:3},{shots:[3]},{page:4},{active:1},{cuts:[[0,0]]},{cuts:[[61,-1],[0,0],[0,0],[0,0]]},{shots:[0,1,2,2]},null]){
  let bad=structuredClone(full),v=JSON.parse(bad.chapters.nightdive)
  if(delta)Object.assign(v.cinema,delta);else v.course=9
  bad.chapters.nightdive=JSON.stringify(v)
  box.ctx.transfer();let f=box.nodes.insert.children[0];f.files=[new Blob([JSON.stringify(bad)])];await f.onchange()
  assert(box.nodes.insert.children.at(-1).textContent.includes('未能辨认'));assert.equal(shelf.memory().cinemaSeat,2)
 }
 console.log('v1.8 import + .10 migration, course + pinned resume, drag, slider, unlock, 4 reels, 3 tickets, screening controls, replay, poster and 8 invalid saves OK')
}
{
 // Cross-check original ending gates with synthetic chapter flags only.
 const ends=[{key:true},{end:[1]},{ends:[1]},{free:true},{done:true},{ends:[0]},{read:true},{flower:'月',tune:Array(8).fill(1)},{ends:[1]}]
 for(let i=0;i<9;i++){
  box.js('vault.chapters[keys['+i+']]='+JSON.stringify(JSON.stringify(ends[i])))
  box.ctx.trunk()
  const has=title=>box.nodes.insert.children.some(b=>b.textContent.includes(title))
  assert.equal(has('第七封信'),i>=5);assert.equal(has('第零封信'),i===8)
 }
 box.ctx.zero();assert.equal(box.nodes.title.textContent,'第零封信')
 await restore(JSON.parse(read('backup18.json')))
 box.nodes.dive.click()
 let v=screen(15,375,430)
 v.ctx.sail(3);v.ctx.chart();v.nodes.extra.children[2].click()
 assert(v.js('roll.active&&s.course===3'))
 v.ctx.leaveCinema();v.ctx.journal();v.ctx.done()
 for(let i=0;i<90;i++)v.ctx.advance(.05)
 assert.equal(v.js('around()'),3);v.ctx.dock()
 v.nodes.extra.children.find(x=>x.textContent.includes('进放映室')).click()
 assert(v.js('roll.active&&s.lit.includes(0)'));v.ctx.seek(17);v.ctx.freeze();v.ctx.seek(46);v.ctx.freeze()
 v.ctx.watchLetter();assert(v.nodes.prose.textContent.includes('铁盒'))
 v.ctx.done();v.ctx.beforeLeave()
 shelf.go(14);let under=screen(15);assert(!under.js('roll.active'));under.ctx.beforeLeave()
 box.ctx.home();box.nodes.reels.click();v=screen(15)
 assert(v.js('roll.active&&roll.shots.includes(0)'))
 for(let i=0;i<4;i++){
  v.ctx.enterCinema(i);v.ctx.rewind()
  for(let target of v.js('reel().marks')){
   for(let n=0;n<=60;n++){
    v.ctx.seek(n)
    const marks=v.js('reel().marks')
    assert.equal(v.js('nearMark()'),marks.findIndex((x,k)=>Math.abs(n-x)<=2&&k!==v.js('cut()[1]')))
   }
   v.ctx.seek(target);v.ctx.freeze()
  }
 }
 assert.equal(v.js('roll.shots.length'),4)
 console.log('Six/nine ending gates, zero letter, chart and mail routes, seventh night return, 488 frame checks OK')
}
{
 delete store['shichao.complete.12'];store['shichao.complete.11']=read('local19.json')
 let m=screen(0)
 assert.equal(m.js('state(14).cinema.cuts[0].join()'),'35,0')
 assert.equal(store['shichao.complete.11'],read('local19.json'))
 await restore(JSON.parse(read('backup19.json')))
 box.nodes.read.click();let cinema=screen(15)
 assert(cinema.js('roll.active&&cut()[0]===35&&cut()[1]===0'));box.ctx.home()
 let link=box.ctx.connections().find(r=>r.from===15)
 box.ctx.wire(link,true);box.nodes.buttons.children.at(-1).click()
 assert(box.nodes.pin.textContent.includes('追踪中'))
 box.nodes.pin.click();box.nodes.buttons.children[0].click()
 assert.equal(box.js('active'),15);box.ctx.guide();assert(box.nodes.insert.children.some(x=>x.textContent.includes('屋脊邮差')));box.ctx.closePop()
 let p=screen(16),ms=0,R=shelf.roof
 const tick=(n=1)=>{while(n--)p.ctx.frame(ms+=72)}
 const xy=i=>p.js('((x,y,b)=>point('+i+').map((v,j)=>v*b+(j?y:x)))(...view)')
 const tap=i=>p.tap(...xy(i)),act=i=>p.nodes.acts.children[i].click()
 p.nodes.opts.children[0].click();tick(2)
 fs.writeFileSync('roofs.png',p.stage.toBuffer('image/png'))
 let pings=0
 p.ctx.Audio=class{constructor(url){assert(url.startsWith('data:audio/mpeg;base64,'))}play(){pings++;return Promise.resolve()}pause(){}}
 p.nodes.sound.click()
 p.nodes.where.click();assert.equal(p.nodes.title.textContent,'黑猫在邮局')
 p.nodes.extra.children.find(n=>n.textContent.includes('本领')).click();assert(p.js('r.used'));act(1)
 p.nodes.atlas.click();p.nodes.where.click();assert.equal(p.nodes.extra.children.length,16);p.ctx.done();p.nodes.atlas.click()
 tap(15);assert.equal(p.js('trail().length'),0)
 p.tap(...xy(1),xy(3));assert.equal(p.js('trail().length'),0)
 tap(9);assert(p.js('r.used'));act(1);assert(!p.js('r.used'))
 act(0);assert.equal(p.js('r.tide'),1);act(1)
 act(2);assert.equal(p.js('hint'),1);act(2);tick(6);assert.equal(p.js('r.first'),1)
 assert(pings>=3)
 p.ctx.holdStory(true);tap(5);assert.equal(p.js('trail().length'),1);p.ctx.holdStory(false)
 p.ctx.beforeLeave();box.ctx.home();assert(box.nodes.read.textContent.includes('屋脊邮差'))
 box.nodes.read.click();p=screen(16,320,345);tick(1);assert.equal(p.js('r.at'),1)
 p.nodes.atlas.click();tick(1);tap(15);assert(p.nodes.title.textContent.includes('放映室'));p.nodes.opts.children[0].click()
 assert.equal(box.js('active'),14);assert.equal(shelf.diveMode(),'cinema')
 box.ctx.home();box.nodes.roof.click();p=screen(16,450,300);tick();assert.equal(p.js('r.at'),1)
 p.nodes.atlas.click();tick();tap(14);p.nodes.opts.children[0].click()
 assert.equal(shelf.diveMode(),'sea')
 box.ctx.home();box.nodes.roof.click();p=screen(16,390,495);tick()
 let lengths=[],states=0,transitions=0
 for(let i=0;i<5;i++){
  // Enumerate the whole finite state graph, independently check distance to either ending.
  const q=[[R.begin(i),[]]],seen=new Set(),dist=[Infinity,Infinity]
  for(let k=0;k<q.length;k++){
   let [u,t]=q[k],key=JSON.stringify(u)
   if(seen.has(key))continue
   states++;seen.add(key);assert.deepEqual(R.replay(i,t),u)
   if(u.delivered){dist[u.first-1]=Math.min(dist[u.first-1],t.length);continue}
   for(let n=16;n>=0;n--){
    let v=R.move(i,u,n)
    if(!v)continue
    transitions++;assert.equal(v.tide,1-u.tide);assert(v.used||!u.used)
    q.push([v,t.concat(n)])
   }
  }
  for(let f=1;f<=2;f++){
   const path=R.solve(i,R.begin(i),f);assert.equal(dist[f-1],path.length)
   lengths.push(path.length)
   p.ctx.choose(i);p.ctx.restart();tick()
   if(f===2){act(2);assert.equal(p.js('hint'),path[0])}
   for(const n of path){if(n===16)act(0);else tap(n);tick(9)}
   assert(p.js('r.delivered'));assert.equal(p.js('r.first'),f)
   assert(!p.nodes.veil.hidden);assert(p.nodes.prose.textContent.length>30)
   assert.equal(p.js('s.best['+(2*i+f-1)+'].length'),path.length)
   p.ctx.done()
  }
 }
 assert.equal(shelf.memory().roofs,5);assert.equal(shelf.memory().versions,10)
 assert.equal(p.js('echo(1)'),"")
 let example=JSON.parse(shelf.getItem('nightdive'));example.cinema={active:true,page:3,seat:2,cuts:[[46,2],[12,2],[52,2],[22,2]],shots:[0,1,2,3]}
 shelf.setItem('nightdive',JSON.stringify(example));let changed=screen(16)
 assert(changed.js('echo(1)').includes('灰猫'))
 shelf.setItem('nightdive',JSON.parse(read('backup19.json')).chapters.nightdive)
 let before=p.js('JSON.stringify(s)')
 for(let i=0;i<10;i++){
  p.ctx.showRoute(i);p.nodes.opts.children[0].click()
  tick(4);act(0);tick(16);assert(p.js('demo.pause&&demo.at===0'))
  act(2);assert(p.js('demo.at===1'));act(1);assert(p.js('demo.at===0'))
  p.js('while(demo.at<demo.path.length)stepShow(1,true)')
  tick(10);assert(p.js('r.delivered'));act(0);tick(14);assert.equal(p.js('demo.at'),1)
  act(3);assert.equal(p.js('JSON.stringify(s)'),before);assert(p.js('!demo&&r.delivered'))
 }
 let png=p.ctx.poster(9);fs.writeFileSync('atlas.png',png.toBuffer('image/png'));assert.equal(png.width,1440)
 p.ctx.printMap(8);assert(p.nodes.extra.children[0].src.startsWith('data:image/png'));p.ctx.done()
 p.nodes.atlas.click();tick(2)
 for(let i=0;i<16;i++){tap(i);assert(p.nodes.title.textContent===p.js('stories['+i+']'));p.ctx.done()}
 p.ctx.beforeLeave();box.ctx.home();assert(box.nodes.pin.textContent.includes('可收信'))
 box.ctx.backup();let saved=JSON.parse(await box.ctx.saved.text())
 await restore(saved);assert.equal(shelf.memory().versions,10);assert.equal(saved.pin,'15-8');assert.equal(box.js('vault.resume'),15)
 box.nodes.pin.click();box.nodes.buttons.children[0].click();assert.equal(box.js('active'),8)
 let last=screen(9);last.ctx.journal();last.nodes.extra.children.find(x=>x.textContent.includes('第十七间屋')).click()
 assert(last.nodes.prose.textContent.includes('第四双'))
 last.nodes.opts.children[0].click();assert.equal(box.js('active'),15);box.ctx.home()
 box.nodes.pin.click();box.nodes.buttons.children.at(-1).click();assert(box.nodes.pin.hidden)
 await restore(saved)
 let malformed=[
  o=>o.trails[0].push(5),o=>o.trails[2]=[0],o=>o.trails[4]=[99],o=>o.page=-1,
  o=>o.best[0]=[1],o=>o.best[0]=o.best[1],o=>o.best.pop(),o=>o.seen=3,
  o=>o.trails[0]=Array(129).fill(16),o=>o.trails[0]=[9,5,9],
  (o,b)=>b.pin='22-8'
 ]
 for(let change of malformed){
  let bad=structuredClone(saved),o=JSON.parse(bad.chapters.roofpost);change(o,bad);bad.chapters.roofpost=JSON.stringify(o)
  box.ctx.transfer();let f=box.nodes.insert.children[0];f.files=[new Blob([JSON.stringify(bad)])];await f.onchange()
  assert(box.nodes.insert.children.at(-1)?.textContent.includes('未能辨认'),String(change));assert.equal(shelf.memory().versions,10)
 }
 await restore(JSON.parse(read('backup19.json')));assert.equal(shelf.memory().versions,10)
 console.log('v1.9 pinned-film migration, track/unpin, atlas, 3 powers, wait/undo, hint, cancel, save/load, 10 deliveries + replays, poster, hidden house, invalid imports OK',states,transitions,lengths)
}
{
 await restore(JSON.parse(read('backup110.json')))
 box.nodes.nightcar.click()
 let p=screen(16),ms=0,tick=()=>{for(let i=0;i<8;i++)p.ctx.frame(ms+=70)}
 p.ctx.done();tick();assert(p.js('train.active&&r.first===1'))
 fs.writeFileSync('train.png',p.stage.toBuffer('image/png'))
 p.ctx.ride(16);p.ctx.backTrack();assert.equal(p.js('route().length'),0)
 let lengths=[]
 for(let j=0;j<3;j++){
  p.ctx.board(j);tick()
  const path=p.js('R.dispatch(train.line,rider)');lengths.push(path.length)
  for(let n of path){
   p.ctx.signal();assert.equal(p.js('advice'),n)
   if(n===16)p.nodes.acts.children[0].click()
   else p.tap(...p.js('((x,y,b)=>point('+n+').map((v,i)=>v*b+(i?y:x)))(...view)'))
   tick()
  }
  assert(p.js('rider.delivered'));assert(!p.nodes.veil.hidden);p.ctx.done()
 }
 box.ctx.home();box.ctx.backup();let o=JSON.parse(await box.ctx.saved.text())
 await restore(o);box.nodes.read.click();p=screen(16,320,346);tick()
 assert(p.js('train.active&&rider.delivered&&r.first===1'))
 p.nodes.book.click();assert(p.js('!train.active&&r.first===1'))
 let q=screen(3);q.ctx.journal();assert(q.nodes.extra.children.some(x=>x.textContent.includes('第四张月票')))
 for(let change of [d=>d.line=3,d=>d.best[0]=[3],d=>d.paths[1].push(16),d=>d.active=1]){
  let bad=structuredClone(o),v=JSON.parse(bad.chapters.roofpost);change(v.train);bad.chapters.roofpost=JSON.stringify(v)
  box.ctx.transfer();let f=box.nodes.insert.children[0];f.files=[new Blob([JSON.stringify(bad)])];await f.onchange()
  assert(box.nodes.insert.children.at(-1)?.textContent.includes('未能辨认'))
 }
 console.log('Night tram, 1.10 import, dual progress, hints, third night, bad saves OK',lengths)
}
})().catch(e=>{console.error(e);process.exit(1)})
