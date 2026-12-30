// Mono halftone. A classic script on purpose: it needs no build step
{
const $=i=>document.getElementById(i), calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const GLSL=$('glsl').textContent.trim()
const D={cell:8,angle:45,shape:0,bri:0,con:1,shade:0,rough:.3,model:0,ink:'#000000',paper:'#ffffff',invert:false,spin:!calm,own:true,play:!calm,speed:20,turn:18,dir:1,start:0,axis:1,bob:0,aspeed:1,gain:1,soft:0,az:0,power:1,metal:.1,size:1,tilt:0,fov:50,mode:0,frame:0,res:1080,fps:60,len:6,x:0,y:0,zoom:1,margin:12,auto:false,cols:6,rows:6,guide:'#00a2ff',gthird:false,ggold:false,gmid:false,gdiag:false,gsafe:false,gmargin:false,ggrid:false,bgop:1,bgfit:0,tl:false,lock:false,at:0,cut:0,buf:0,out:0,kind:1,seq:0,tab:0,codeFile:0,v:0,rulers:false,rlock:false,rl:'[]',axshow:false,pivx:0,pivy:0,pivz:0,vin:0,vout:0,chop:0,chunk:60,edge:0,boil:false,pt:false,pfps:12,efps:12,rate:60,uniq:0,bufc:'',chk:true,pclear:false}
const S={...D},G=Object.keys(D).filter(k=>/^g[a-z]+$/.test(k)&&typeof D[k]==='boolean')
const pc=v=>+(v*100).toFixed(1)+'%',fx=v=>v.toFixed(2),dg=v=>v+'°'
const sec=v=>+v.toFixed(2)+' s'
const sl=[
  ['chunk','Size of the cuts',10,300,1,v=>+v.toFixed(1)+' px','chunk'],['efps','Edge changes per second',1,30,1,v=>+v.toFixed(1)+'×','edge'],['rate','Frames per second',1,60,1,v=>+v.toFixed(1)+' fps','post'],
  ['vin','Start at',0,1,.01,sec,'trim'],['vout','End at',0,1,.01,sec,'trim'],
  ['pivx','Left or right',-100,100,.5,v=>+v.toFixed(1)+'%','pivot'],['pivy','Up or down',-100,100,.5,v=>+v.toFixed(1)+'%','pivot'],['pivz','Forward or back',-100,100,.5,v=>+v.toFixed(1)+'%','pivot'],
  ['buf','Buffer',0,200,1,v=>+v.toFixed(1)+' px','cut'],['chop','Roughness',0,1,.01,pc,'cut'],
  ['start','Start position',-180,180,1,v=>+v.toFixed(1)+'°','start'],
  ['bgop','Opacity',0,1,.01,pc,'bg'],
  ['margin','Margin',0,40,1,v=>v+'%','comp'],['zoom','Scale in frame',.2,4,.01,pc,'comp'],['x','Position X',-50,50,.1,v=>v.toFixed(1)+'%','comp'],['y','Position Y',-50,50,.1,v=>v.toFixed(1)+'%','comp'],
  ['cols','Columns',1,24,1,String,'grid'],['rows','Rows',1,24,1,String,'grid'],
  ['len','Loop length',2,20,1,v=>v+' s','rec'],
  ['turn','Duration of one turn',1,60,.5,v=>+v.toFixed(2)+' s','motion'],['bob','Float',0,.5,.01,pc,'extra'],['aspeed','Animation speed',0,3,.05,v=>v.toFixed(2)+'×','extra'],
  ['cell','Cell size',3,32,1,v=>v+' px','dots'],['angle','Screen angle',0,90,1,dg,'dots'],['gain','Dot gain',.4,1.8,.01,pc,'dots'],['soft','Edge softness',0,1,.01,pc,'dots'],['bri','Brightness',-1.5,1.5,.01,fx,'tone'],['con','Contrast',.3,3,.05,fx,'tone'],
  ['az','Light direction',-180,180,1,dg,'light'],['power','Light strength',0,3,.05,pc,'light'],['shade','Model shade',0,1,.01,pc,'surface'],['rough','Roughness',.05,1,.01,fx,'surface'],['metal','Metalness',0,1,.01,fx,'surface'],
  ['size','Model size',.3,1.8,.01,pc,'model'],['tilt','Tilt',-90,90,1,dg,'model'],['fov','Field of view',15,90,1,dg,'view']]
const M=[['Torus knot (sample)','TorusKnot',[.8,.3,100,16]],['Sphere (sample)','Sphere',[1.2,64,48]],['Torus (sample)','Torus',[.95,.42,48,96]],['Cube (sample)','Box',[1.6,1.6,1.6]],['Icosahedron (sample)','Icosahedron',[1.35,0]],['No model',null,[]]]
const NONE=M.length-1,empty=()=>S.model===NONE
for(const g of document.querySelectorAll('[data-g]'))g.innerHTML=sl.filter(x=>x[6]===g.dataset.g).map(([k,n,a,b,s])=>`<div class="r" id="${k}-r"><div class="rl"><label for="${k}">${n}</label><input class="num" id="${k}-o" inputmode="${a<0?'text':'decimal'}" autocomplete="off" spellcheck="false" aria-label="${n}, type a value"></div><input type="range" id="${k}" min="${a}" max="${b}" step="${s}"></div>`).join('')
const mine=()=>M[S.model]?.up
const list=()=>{$('model').replaceChildren(...M.map((m,i)=>new Option(m[0],i)))}
list()
let apply=()=>{},zoomBy=()=>{},thumb=()=>'',preOpen=()=>{},preMark=()=>{}
let booted=false,playing=false,sheet=false
// A spinning loop lasts exactly one turn at the on-screen speed. Bobs and clips are
// rounded to whole cycles so the last frame meets the first
const LEAST=.1
// Animation styles: how many new poses a second. Below film speed, each pose is held
const STYLES=[['Smooth',[[60,'Ultra smooth',''],[30,'Smooth','video'],[24,'Film','on ones']]],['Choppy',[[12,'Hand-drawn','on twos'],[8,'Anime','on threes'],[6,'Stop motion','on fours']]],['Very choppy',[[4,'Jerky','on sixes'],[2,'Slideshow','on twelves']]]]
$('styles').innerHTML=STYLES.map(([g,l])=>`<div role="radiogroup" aria-label="${g}">`+l.map(([f,n,t])=>`<label><input type="radio" name="rate" id="style${f}" value="${f}"><strong>${f}</strong><span>${n}</span><small>${t}</small><i style="--s:${f>=30?'linear':`steps(${f*1.5})`}"></i></label>`).join('')+'</div>').join('')
$('styletabs').innerHTML=[...STYLES.map(x=>x[0]),'Custom'].map((n,i)=>`<button role="tab" id="sg${i}" aria-controls="styles">${n}</button>`).join('')
const groupOf=r=>{const i=STYLES.findIndex(([,l])=>l.some(x=>x[0]===r));return i<0?3:i}
let styleTab=-1,lastRate=0
// The file normally runs at 24 or more, repeating held poses, so it drops into a normal comp
const heldRate=()=>[24,30,60].find(f=>f%S.rate===0)||S.rate*Math.ceil(24/S.rate)
const styleName=()=>{for(const[,l]of STYLES)for(const x of l)if(x[0]===S.rate)return x[1];return'Custom'}
// MP4 has no transparency, so video falls back to the paper color
const seeThrough=()=>S.pclear&&!(S.out===0&&(sheet||busyNow()))
const stepRate=()=>S.efps,boils=()=>S.cut!==2&&S.boil&&S.buf>0&&S.chop>0
const loop=()=>{const up=mine();if(up?.video){const len=Math.max(LEAST,S.vout-S.vin),near=x=>Math.max(1,Math.round(x)),turns=S.spin&&S.speed?Math.sign(S.speed)*near(len/S.turn):0
    return{turns,bobs:S.bob?near(1.5*len/(2*Math.PI)):0,clips:0,dur:0,len,any:true,text:'The clip from '+sec(S.vin)+' to '+sec(S.vout)+', '+sec(len)+' long. Sound is not included.'}}
  const c=up?.clips.length&&S.play&&S.aspeed?up.clips[0].duration:0,one=x=>Math.max(1,Math.round(x))
  const v=S.spin&&!empty()?S.speed:0,len=v?S.turn:S.len
  const turns=Math.sign(v),bobs=S.bob&&!empty()?one(1.5*len/(2*Math.PI)):0,clips=c?one(len*S.aspeed/c):0
  return{turns,bobs,clips,dur:c,len,any:turns||bobs||clips||boils(),text:v?'One full turn, '+ +len.toFixed(2)+' s, beginning at the start position.':'Loops seamlessly in '+S.len+' s.'}}
const show=()=>{
  if(!M[S.model])S.model=0
  {const u=mine(),v=u?.video;if(v)for(const r of sl)if(r[0]==='vin'||r[0]==='vout'){r[3]=u.dur;$(r[0]).max=u.dur}
    $('flatset').hidden=!u?.flat;$('vin-r').hidden=$('vout-r').hidden=!v;$('tip').hidden=!!u?.flat;$('own').closest('label').hidden=!!u?.flat;$('playt').textContent=v?'Play the video':'Play its animation';$('sizeh').textContent=u?.flat?'Size and tilt':'Size and lean'
    $('mode0').nextSibling.textContent=v?'Whole clip':'Perfect loop'
    $('surfnote').textContent=u?.flat?'Lighting only affects 3D models, not videos or images.':"This model is using its own textures. Turn them off in Source to set the surface here."}
  const up=mine();$('mine').hidden=!up;$('playl').hidden=!up?.clips.length&&!up?.video
  S.cut=sheet?S.out===1?S.kind:0:S.chk&&S.buf&&!S.pclear&&!busyNow()?1:0
  S.pfps=S.rate;S.pt=S.rate<60;S.fps=S.rate>=24||S.uniq?S.rate:heldRate()
  for(const [k,,min,max,,f] of sl){$(k).value=S[k];$(k).style.setProperty('--p',(S[k]-min)/(max-min)*100+'%');const o=$(k+'-o');if(o!==document.activeElement||o.dataset.set)o.value=f(S[k])}
  $('s'+S.shape).checked=$('a'+S.axis).checked=true;for(const k of['mode','frame','res','bgfit','kind','seq','codeFile','dir','edge','uniq'])document.querySelector(`[name=${k}][value="${S[k]}"]`).checked=true
  for(let i=0;i<6;i++){$('tab'+i).setAttribute('aria-selected',S.tab===i);$('tab'+i).tabIndex=S.tab===i?0:-1;$('pane'+i).hidden=S.tab!==i}
  for(let i=0;i<4;i++){$('out'+i).setAttribute('aria-selected',S.out===i);$('out'+i).tabIndex=S.out===i?0:-1}
  $('sheet').hidden=$('back').hidden=$('go').hidden=!sheet;$('tabs').hidden=$('panes').hidden=$('exp').hidden=$('preb').hidden=sheet;if(sheet)preOpen(false);else if(!$('presets').hidden)preMark()
  // Only the options that matter for this export
  const L=loop(),video=S.out===0,cutout=S.out===1,image=S.out===2,react=S.out===3,moving=video&&!S.mode||cutout&&!S.seq
  $('kind-f').hidden=$('seq-f').hidden=!cutout;$('editborder').hidden=!cutout||S.kind!==1;$('editborder').textContent=S.buf?'Border: '+px(S.buf)+'. Change it':'Add a border';$('chop-r').hidden=$('borderset').hidden=!S.buf;$('roughset').hidden=!S.chop;$('efps-r').hidden=!S.boil;$('mode-f').hidden=!video;$('res-f').hidden=react||video&&!!S.mode;$('uniq-f').hidden=!moving||S.rate>=24;$('codebox').hidden=!react
  $('len-r').hidden=!moving||!!(S.spin&&S.speed)
  $('about').textContent=['An MP4 of the whole scene, ready to post or edit.','A transparent background, ready to drop into After Effects. No keying or rotoscoping.',S.pclear?'A PNG with a transparent background, without the guides.':'A PNG of exactly what you see, without the guides.','Two files for a React Three Fiber project. Put both in components/.'][S.out]
  $('plan').textContent=video&&S.mode?'Orbit, zoom and change settings while it records at 1080p. Press Stop when you are done.':moving?(L.any?L.text+' '+styleName()+' style, '+S.rate+' poses a second'+(S.fps!==S.rate?' in a '+S.fps+' fps file.':'.')+(video&&S.pclear?' MP4 can’t be transparent, so the paper color is used. For transparency, use Cut-out.':'')+(cutout?' Saves '+Math.round(L.len*S.fps)+' PNG frames in a ZIP.':''):'Nothing is moving yet. Turn on Spin in the Motion tab first.'):''
  $('go').textContent=video?S.mode?'Start recording':'Make video':cutout&&!S.seq?'Make cut-out':react?'Copy '+['effect.tsx','effect-scene.tsx'][S.codeFile]:'Save PNG';$('go').disabled=moving&&!L.any||cutout&&empty()
  {const [a,b]=$('uniq-f').querySelectorAll('span');a.textContent=heldRate()+' fps, held';b.textContent=S.rate+' fps, no repeats'}
  if(empty()&&(moving||cutout))$('plan').textContent=cutout?'There is no model to cut out. Background images are left out of cut-outs.':'There is no model to animate. Use Image to save this picture, or choose a model first.'
  if(sheet&&react)$('src').textContent=files[S.codeFile]()
  $('spinset').hidden=!S.spin&&!S.tl;$('surfnote').hidden=!(up&&(S.own||up.flat))
  $('paper').classList.toggle('clear',S.pclear);$('clearnote').textContent=S.pclear?'Only the '+['dots',...(S.buf?['border']:[]),...(bgImage?['background image']:[])].join(', ').replace(/, ([^,]+)$/,' and $1')+' will show. Images and cut-outs export see-through. MP4 video can’t, so it uses the paper color.':''
  const others=[...(up?.video&&S.play?['the video']:[]),...(up?.clips.length&&S.play&&S.aspeed?["the model's own animation"]:[]),...(S.bob?['Float']:[])],spins=S.spin&&S.speed
  $('cols-r').hidden=$('rows-r').hidden=!S.ggrid;$('guide-r').hidden=!G.some(k=>S[k])&&!S.rulers;showRulers()
  $('here').disabled=S.axis!==1;$('here').title=S.axis!==1?'Works with Turntable':'Use the angle on screen as the start'
  $('pivreset').disabled=!S.pivx&&!S.pivy&&!S.pivz
  for(const r of document.querySelectorAll('[name=rate]'))r.checked=+r.value===S.rate
  // Follow the chosen style, but stay on Custom while its slider moves
  if(S.rate!==lastRate){lastRate=S.rate;if(styleTab!==3)styleTab=groupOf(S.rate)}
  for(let i=0;i<4;i++){const b=$('sg'+i);b.setAttribute('aria-selected',i===styleTab);b.tabIndex=i===styleTab?0:-1;b.classList.toggle('now',i===groupOf(S.rate)&&i!==styleTab);if(i<3)$('styles').children[i].hidden=i!==styleTab}
  $('rate-r').hidden=styleTab!==3
  $('stylenote').textContent=styleName()+', '+S.rate+' fps. '+(S.rate>=24?S.rate===24?'A new pose on every film frame.':'A new pose '+S.rate+' times a second.':'Each pose is held for '+ +(24/S.rate).toFixed(1)+' film frames, or '+ +(1/S.rate).toFixed(2)+' s.')
  {const auto=S.invert?S.ink:S.paper,c=S.bufc||auto;$('bufc').value=c;$('bufauto').disabled=!S.bufc;$('bordernote').textContent=!S.chk&&c===auto&&!bgImage?'The border is the same color as the background, so it only shows in cut-outs. Pick another color to see it here.':''}
  $('calc').textContent=+(360/S.turn).toFixed(1)+'° per second, '+Math.max(1,Math.round(S.turn*S.rate))+' poses in a turn.'
  $('moving').textContent=!spins&&others.length&&(!S.tl||playing)?'Spin is off. Still moving: '+others.join(' and ')+'.':'';$('moving').hidden=!$('moving').textContent;$('halt').hidden=!spins&&!others.length
  $('tlbar').hidden=!S.tl;$('tlicon').setAttribute('d',playing?'M4 3h4v14H4zM12 3h4v14h-4z':'M5 3l12 7-12 7z');$('tlplay').setAttribute('aria-label',playing?'Pause':'Play')
  $('stage').classList.toggle('locked',S.lock)
  $('tlplay').title=L.any?'':'Play turns Spin on'
  {const o=$('tldur');$('tltimebox').hidden=!L.any;if(o!==document.activeElement||o.dataset.set)o.value=+L.len.toFixed(2)+' s';o.style.setProperty('--w',(+L.len.toFixed(2)+'').replace('.','').length*9.6+(L.len.toFixed(2).endsWith('00')?0:4)+16+'px')};tlShow()
  $('aspeed-r').hidden=!up?.clips.length;for(const k of['shade','rough','metal'])$(k+'-r').hidden=!!up&&(S.own||!!up.flat);$('model').value=S.model;$('modelname').textContent=M[S.model][0].replace(' (sample)','')
  for(const k of['ink','paper','guide'])$(k).value=S[k]
  for(const k of['invert','spin','own','play','auto','tl','lock','rulers','rlock','axshow','boil','chk','pclear',...G])$(k).checked=S[k]
  showParts()
  apply()
  if(booted)try{localStorage.setItem('halftone-settings',JSON.stringify({...S,upload:up?.id||0}))}catch{}
}
for(const box of[document.querySelector('aside'),$('topbar')])box.addEventListener('input',e=>{const t=e.target
  if(t.type==='file'||t.classList.contains('num'))return
  change(t.name||t.id,t.type==='checkbox'?t.checked:t.type==='color'?t.value:+t.value)})
// Typed values: 19, 19%, 19.5 and 19,5 all work. Enter or leaving the field applies, arrows step, Escape undoes
for(const row_ of sl){const [k,,min,,step,f]=row_,o=$(k+'-o'),by=f===pc?100:1,whole=k==='rate'||k==='cols'||k==='rows'||k==='len'
  const put=v=>{o.dataset.set=1;v=Math.max(min,Math.min(row_[3],v));change(k,+(whole?Math.round(v):v).toFixed(4));delete o.dataset.set;o.removeAttribute('aria-invalid')}
  const parse=()=>{const m=o.value.replace(/[\u2212\u2013]/g,'-').replace(',','.').match(/-?\s*(\d+\.?\d*|\.\d+)/);return m?parseFloat(m[0].replace(/\s/g,''))/by:NaN}
  const undo=()=>{o.value=f(S[k]);o.removeAttribute('aria-invalid')}
  const commit=()=>{if(o.value===f(S[k]))return;const v=parse();isNaN(v)?undo():put(v)}
  o.addEventListener('focus',()=>o.select())
  // Clicking a value again selects it all, until you start typing
  o.addEventListener('click',()=>setTimeout(()=>{if(o===document.activeElement&&!o.hasAttribute('aria-invalid'))o.select()}))
  o.addEventListener('blur',commit)
  o.addEventListener('input',()=>o.setAttribute('aria-invalid',isNaN(parse())))
  o.addEventListener('keydown',e=>{
    if(e.key==='Enter'){commit();o.select()}
    else if(e.key==='Escape'){undo();o.select()}
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();const v=parse();put((isNaN(v)?S[k]:v)+(e.key==='ArrowUp'?1:-1)*step*(e.shiftKey?10:1));o.select()}})}
function change(k,value){
  if(S[k]===value)return
  if(!SKIP.includes(k))record(k)
  const fov=S.fov
  S[k]=value
  if(k==='vin'){S.vin=Math.max(0,Math.min(value,mine()?.dur-LEAST||0));S.vout=Math.max(S.vout,S.vin+LEAST);S.at=0}
  if(k==='vout'){S.vout=Math.max(LEAST,value);S.vin=Math.max(0,Math.min(S.vin,S.vout-LEAST));S.at=0}
  if(k==='paper')S.pclear=false
  if(k==='turn'||k==='dir')S.speed=S.dir*360/S.turn
  if(k==='model'){if(mine()){S.own=mine().tinted;if(S.shade<.3)S.shade=.6}else Object.assign(S,{bri:D.bri,con:D.con,shade:D.shade,rough:D.rough})}
  if(k==='axis')unspin()
  // Show the pose the turn begins from
  if(/^piv/.test(k))S.axshow=true
  if(k==='start'||/^piv/.test(k)){unspin();if(S.tl){playing=false;S.at=0}}
  if(k==='tl'){playing=false;if(S.tl)enterTl()}
  if(k==='spin'&&S.tl&&!value)playing=playing&&loop().any
  if(k==='fov')zoomBy(Math.tan(fov*Math.PI/360)/Math.tan(S.fov*Math.PI/360))
  if(k==='model')Object.assign(S,{x:0,y:0,zoom:1,start:0,...MID})
  // Placing it by hand takes over from Keep centered
  if(k==='x'||k==='y'||k==='zoom')S.auto=false
  if(k==='model'){S.lock=!!mine()?.flat;if(mine()?.flat)asFlat(mine())}
  show();if((k==='model'||k==='own')&&mine()&&!mine().flat)level()
  if(k==='model'&&mine()?.flat){home();fitFlat(false)}
  else if(k==='model'&&(mine()||S.auto)||k==='margin')centre()
  else if(S.auto&&['auto','buf','cut','frame','start','pivx','pivy','pivz','spin','axis','bob','play','tilt','size','fov'].includes(k))soon()}
$('reset').onclick=()=>{record('reset');const model=S.model,{spin,play}=S,kept=Object.fromEntries(SKIP.map(k=>[k,S[k]]));Object.assign(S,D,kept,{spin,play},mine()?{model,shade:.6,own:mine().tinted}:{});if(mine()?.flat)asFlat(mine());show();home();if(mine()?.flat)fitFlat(false);else if(mine()){level();centre()}}
const dist=()=>5*Math.tan(25*Math.PI/180)/Math.tan(S.fov*Math.PI/360)
let turnedBy=()=>0,enterTl=()=>{},stopDrag=()=>{},fitK=()=>1,centre=()=>{},soon=()=>{},home=()=>{},unspin=()=>{}, add=async()=>{}, level=()=>{}, restore=async()=>{}
const say=t=>{$('note').textContent=t}
const fname=(w,h,x)=>'mono-halftone-'+(M[S.model][0].replace(/\.[^.]+$| \(sample\)$/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'model')+'-'+w+'x'+h+'.'+x
const save=async(filename,data)=>{const a=document.createElement('a'),url=URL.createObjectURL(data);a.href=url;a.download=filename;document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000);return'Saved '+filename+' to your downloads.'}
let take=null
const review=(blob,w,h,x,first,n)=>{take={blob,name:fname(w,h,x),url:URL.createObjectURL(first||blob)};$('pic').hidden=!first;$('vid').hidden=!!first;$('keep').textContent=first?'Save ZIP':'Save video'
  if(first){$('pic').src=take.url;$('takenote').textContent=n+' transparent frames, '+w+' × '+h+', '+S.fps+' fps, '+(blob.size/1048576).toFixed(1)+' MB ZIP. Unzip, then import the first PNG as a sequence at '+S.fps+' fps.';$('take').showModal();return}
  $('vid').src=take.url
  $('takenote').textContent=w+' × '+h+', '+(blob.size/1048576).toFixed(1)+' MB '+x.toUpperCase();$('take').showModal();$('vid').play().catch(()=>{})}
$('keep').onclick=async()=>{if(take)$('takenote').textContent=await save(take.name,take.blob)}
$('toss').onclick=()=>$('take').close()
$('take').addEventListener('close',()=>{$('pic').removeAttribute('src');$('vid').removeAttribute('src');$('vid').load();if(take)URL.revokeObjectURL(take.url);take=null})
const wrap=d=>{d=((d+180)%360+360)%360-180;return +d.toFixed(2)}
$('flip').onclick=()=>change('start',S.start===0?180:wrap(S.start+180))
$('here').onclick=()=>change('start',wrap(S.start+turnedBy()))
$('halt').onclick=()=>{record('halt');S.spin=S.play=false;S.bob=0;playing=false;stopDrag();show()}
// Timeline: one loop from 0 to 360 degrees
$('tlbar').querySelector('.ticks').innerHTML=[0,90,180,270,360].map(d=>`<button data-d="${d}" style="left:${d/3.6}%"></button>`).join('')
const unit=()=>mine()?.video?[loop().len,' s',2]:[360,'°',1],mark=x=>{const [n,u,k]=unit();return +(x*n).toFixed(k)+u}
let tickKey=''
// Turning models read in degrees and seconds. A video is already in seconds, and a still model has no time
const clocked=()=>!mine()?.video&&!!loop().any,secs=x=>(x*loop().len).toFixed(2)+' s'
const tlShow=()=>{const n=$('tlnum'),timed=clocked(),key=unit().join()+(timed?loop().len:'');$('tlnow').textContent=timed?(S.at*loop().len).toFixed(2)+' /':'/'
  if(key!==tickKey){tickKey=key;for(const b of $('tlbar').querySelectorAll('.ticks button')){b.textContent=mark(b.dataset.d/360);b.setAttribute('aria-label','Go to '+b.textContent)}}
  $('scrub').style.setProperty('--p',S.at*100+'%');$('scrub').value=S.at*360;if(n!==document.activeElement)n.value=mark(S.at)}
const seek=d=>{playing=false;S.at=Math.max(0,Math.min(360,d))/360;show();$('tlnum').value=mark(S.at)}
$('scrub').oninput=()=>{const was=playing;playing=false;S.at=+$('scrub').value/360;tlShow();if(was)show()}
$('scrub').onchange=()=>show()
$('tlbar').querySelector('.ticks').onclick=e=>{const d=e.target.closest('button')?.dataset.d;if(d)seek(+d)}
const tlType=()=>{const m=$('tlnum').value.replace(',','.').match(/\d+\.?\d*|\.\d+/);m?seek(+m[0]/unit()[0]*360):tlShow()}
// Hovering or dragging the bar shows the angle and time under the pointer
{const bar=$('scrub'),tip=$('tltip'),move=e=>{const r=bar.getBoundingClientRect(),x=Math.max(10,Math.min(r.width-10,e.clientX-r.left)),at=Math.round((x-10)/(r.width-20)*360)/360
    tip.hidden=false;tip.textContent=mark(at)+(clocked()?', '+secs(at):'');const half=tip.offsetWidth/2;tip.style.left=Math.max(half-8,Math.min(r.width+8-half,x))+'px'}
  bar.addEventListener('pointermove',move);bar.addEventListener('pointerdown',move);for(const t of['pointerleave','pointercancel'])bar.addEventListener(t,()=>{tip.hidden=true});bar.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')tip.hidden=true})}
// The duration beside the bar edits whatever sets it: the turn, the clip's end, or the loop length
{const o=$('tldur'),text=()=>+loop().len.toFixed(2)+' s',put=v=>{const u=mine();o.dataset.set=1
    if(u?.video)change('vout',+Math.min(u.dur,S.vin+Math.max(LEAST,v)).toFixed(4));else if(S.spin&&S.speed)change('turn',+Math.max(1,Math.min(60,v)).toFixed(4));else change('len',Math.round(Math.max(2,Math.min(20,v))))
    delete o.dataset.set;o.removeAttribute('aria-invalid');o.value=text()}
  const parse=()=>{const m=o.value.replace(',','.').match(/\d+\.?\d*|\.\d+/);return m?+m[0]:NaN},commit=()=>{if(!o.hasAttribute('aria-invalid'))return;const v=parse();if(isNaN(v)){o.removeAttribute('aria-invalid');o.value=text()}else put(v)}
  o.onfocus=()=>o.select();o.onclick=()=>setTimeout(()=>{if(o===document.activeElement&&!o.hasAttribute('aria-invalid'))o.select()})
  o.oninput=()=>o.setAttribute('aria-invalid',isNaN(parse()));o.onblur=commit
  o.onkeydown=e=>{if(e.key==='Enter'){commit();o.select()}else if(e.key==='Escape'){e.stopPropagation();o.removeAttribute('aria-invalid');o.value=text();o.select()}
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();const v=parse();put((isNaN(v)?loop().len:v)+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:1));o.select()}}}
$('tlnum').onfocus=()=>{playing=false;show();$('tlnum').select()}
$('tlnum').onblur=()=>{tlType();tlShow()}
$('tlnum').onkeydown=e=>{if(e.key==='Enter'){tlType();$('tlnum').select()}
  else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();seek(S.at*360+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:1)*(mine()?.video?360/(unit()[0]*S.fps):1));$('tlnum').select()}}
$('tlplay').onclick=()=>{playing=!playing;if(playing&&!loop().any){record('play');S.spin=true;if(!S.speed)S.speed=S.dir*360/S.turn}if(playing&&S.at>=1)S.at=0;show()}
addEventListener('keydown',e=>{if(e.key===' '&&S.tl&&!document.querySelector('dialog[open]')&&!e.target.closest?.('input,button,select,summary,a')){e.preventDefault();$('tlplay').click()}})
$('recentre').onclick=()=>{record('recentre');Object.assign(S,{x:0,y:0,zoom:1});home();show()}
$('centre').onclick=()=>{record('centre');centre()}
$('pick').onclick=()=>$('file').click()
$('file').onchange=()=>{const f=[...$('file').files];$('file').value='';if(f.length)add(f,true)}

// Undo and redo. Each step holds the settings, camera, model list and background from before a change.
// The timeline, view lock and playhead are left alone
const undos=[],redos=[],SKIP=['tl','lock','at','cut','out','kind','seq','mode','res','fps','len','tab','codeFile','v','rulers','rlock','axshow','pt','pfps','uniq','chk'];let lastKey='',lastAt=0,press=0,down=false,lastPress=0
let camGet=()=>null,camSet=()=>{},settle=()=>{}
addEventListener('pointerdown',()=>{press++;down=true},true);for(const t of['pointerup','pointercancel','blur'])addEventListener(t,e=>{if(t!=='blur'||e.target===window)down=false},true)
const snap=()=>({s:{...S},models:M.map(m=>[m,m.up?.look()]),bg:bgImage,cam:camGet()})
const same=(a,b)=>Object.keys(D).every(k=>SKIP.includes(k)||a.s[k]===b.s[k])&&a.bg===b.bg&&a.models.length===b.models.length&&a.models.every((m,i)=>m[0]===b.models[i][0]&&m[1]===b.models[i][1])&&(!a.cam||!b.cam||a.cam.every((v,i)=>Math.abs(v-b.cam[i])<.002))
const histUI=()=>{$('undo').disabled=!undos.length;$('redo').disabled=!redos.length}
// One drag, or quick repeats of the same control, count as one step
const record=key=>{if(!booted)return;const t=performance.now(),joined=key===lastKey&&((down&&press===lastPress)||t-lastAt<(key==='rl'&&press!==lastPress?0:key==='ink'||key==='paper'||key==='guide'||key==='bufc'?2500:600))
  lastKey=key;lastAt=t;lastPress=press;if(joined)return
  undos.push(snap());if(undos.length>200)undos.shift();redos.length=0;histUI()}
const row=look=>{const [tip,off]=JSON.parse(look);return{tip,off}}
const keep=async(before,after)=>{const a=new Map(before.models.filter(m=>m[0].up).map(m=>[m[0],m[1]])),b=new Map(after.models.filter(m=>m[0].up).map(m=>[m[0],m[1]]))
  try{for(const [m] of a)if(!b.has(m)&&m.up.id)await db('readwrite',s=>s.delete(m.up.id))
    for(const [m,tip] of b)if(m.up.id&&(!a.has(m)||a.get(m)!==tip))await db('readwrite',s=>s.put({id:m.up.id,name:m.up.name,files:m.up.files,...row(tip)}))
    if(before.bg!==after.bg)await db('readwrite',s=>after.bg?s.put({id:'bg',name:after.bg.name,blob:after.bg.blob}):s.delete('bg'))}catch(e){console.error(e)}}
const go=(from,to)=>{if(busyNow())return;const now=snap();let st
  do st=from.pop();while(st&&same(st,now));if(!st)return histUI()
  to.push(now);lastKey='';settle();stopDrag()
  const redraw=st.models.length!==M.length||st.models.some((m,i)=>m[0]!==M[i]),turnReset=st.s.axis!==S.axis||st.s.start!==S.start
  for(const k in D)if(!SKIP.includes(k))S[k]=st.s[k]
  M.splice(0,M.length,...st.models.map(m=>m[0]));for(const [m,tip] of st.models)if(m.up&&m.up.look()!==tip)m.up.setLook(tip)
  if(redraw)list();if(turnReset)unspin();if(!loop().any)playing=false
  const o=document.activeElement,num=o?.classList.contains('num');if(num)o.dataset.set=1
  if(bgImage!==st.bg){bgImage=st.bg;bgSay(bgImage?bgImage.name:'No image.');bgShow()}else show()
  if(num)delete o.dataset.set
  camSet(st.cam);histUI();keep(now,st)}
let busyNow=()=>false
$('undo').onclick=()=>go(undos,redos)
$('redo').onclick=()=>go(redos,undos)
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return
  const k=e.key.toLowerCase(),redo=k==='y'||k==='z'&&e.shiftKey;if(k!=='z'&&k!=='y')return
  // While a value is half typed, leave the browser's own text undo alone
  if(document.querySelector('dialog[open]')||e.target.id==='tlnum'||e.target.id==='pname'||e.target.hasAttribute?.('aria-invalid'))return
  e.preventDefault();redo?go(redos,undos):go(undos,redos)})

// Presets: named looks. They hold the style only, never the model, its placement or the layout
{const LOOK=['cell','angle','shape','gain','soft','bri','con','ink','paper','invert','pclear','buf','chop','chunk','edge','boil','efps','bufc','rate','az','power','shade','rough','metal'],MOVE=['spin','turn','dir','axis','bob','aspeed'],KEY='halftone-presets'
  const range=Object.fromEntries(sl.map(r=>[r[0],[r[2],r[3]]]));Object.assign(range,{shape:[0,3],edge:[0,1],axis:[0,2]})
  const clean=look=>{const o={};for(const k of[...LOOK,...MOVE]){let v=look?.[k];if(typeof v!==typeof D[k])continue
      if(typeof v==='number'){if(!isFinite(v))continue;if(k==='dir')v=v<0?-1:1;else if(range[k])v=Math.max(range[k][0],Math.min(range[k][1],v));if(['shape','edge','axis','rate'].includes(k))v=Math.round(v)}
      if(typeof v==='string'&&!/^#[0-9a-f]{6}$/i.test(v)&&!(k==='bufc'&&v===''))continue
      o[k]=v}return o}
  const tidy=a=>(Array.isArray(a)?a:[]).filter(p=>p&&typeof p.name==='string'&&p.name.trim()&&p.look&&typeof p.look==='object').map(p=>({name:p.name.trim().slice(0,40),look:clean(p.look),pic:/^data:image\/png;base64,[\w+/=]+$/.test(p.pic)&&p.pic.length<2e5?p.pic:''}))
  let all=[],kept=true
  const load=()=>{if(!kept)return;try{all=tidy(JSON.parse(localStorage.getItem(KEY)))}catch{}}
  const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(all));kept=true}catch(e){console.error(e);kept=false}}
  const LOST=' This browser is not keeping it, so save it to a file before you leave.'
  const tell=(t,undo)=>{$('psay').textContent=t;if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=undo;$('psay').append(b)}}
  const at=n=>all.findIndex(p=>p.name.toLowerCase()===n.trim().toLowerCase())
  // Pictures and videos stay flat and still, so a preset's spin is left out for them
  const keys=()=>mine()?.flat?LOOK:[...LOOK,...MOVE],isNow=p=>keys().every(k=>p.look[k]===undefined||p.look[k]===S[k])
  const label=()=>{$('padd').textContent=at($('pname').value)<0?'Save':'Replace'}
  preMark=()=>{[...$('plist').children].forEach((d,i)=>{const on=!!all[i]&&isNow(all[i]);d.classList.toggle('on',on);d.firstChild.setAttribute('aria-pressed',on);d.querySelector('small').textContent=on?'In use':''})}
  const fill=()=>{$('plist').replaceChildren(...all.map((p,i)=>{const d=document.createElement('div'),b=document.createElement('button'),x=document.createElement('button'),n=document.createElement('span'),m=document.createElement('small'),pic=document.createElement(p.pic?'img':'i')
      if(p.pic){pic.src=p.pic;pic.alt=''}else{pic.className='nopic';pic.style.background=p.look.paper||'#fff'}
      b.className='use';n.textContent=p.name;b.append(pic,n,m);b.onclick=()=>use(p)
      x.className='x';x.title='Delete';x.setAttribute('aria-label','Delete '+p.name);x.innerHTML='<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>'
      x.onclick=()=>{load();const i=at(p.name);if(i<0)return fill();const [gone]=all.splice(i,1);store();fill();$('pname').focus({preventScroll:true})
        tell('Deleted '+p.name+'.',()=>{load();if(at(gone.name)<0)all.splice(i,0,gone);store();fill();tell('');$('pname').focus({preventScroll:true})})}
      d.append(b,x);return d}));$('pout').hidden=!all.length;label();preMark()}
  const use=p=>{if(busyNow())return;record('preset'+p.name+press);const axis=S.axis
    for(const k of keys())if(p.look[k]!==undefined)S[k]=p.look[k]
    S.speed=S.dir*360/S.turn;if(S.axis!==axis)unspin();if(!loop().any)playing=false
    tell('');show();if(S.auto)soon()}
  preOpen=on=>{if($('presets').hidden!==on)return;$('presets').hidden=!on;$('preb').setAttribute('aria-expanded',on);if(on){load();tell('');fill()}}
  $('preb').onclick=()=>{preOpen($('presets').hidden);if(!$('presets').hidden&&matchMedia('(pointer:fine)').matches)$('pname').focus()}
  // Fields in here are not scene settings
  $('presets').addEventListener('input',e=>{e.stopPropagation();label()})
  $('prow').onsubmit=e=>{e.preventDefault();load();let name=$('pname').value.trim();if(!name){let n=1;while(at('Preset '+n)>=0)n++;name='Preset '+n}
    const i=at(name),p={name:i<0?name:all[i].name,look:clean(S),pic:thumb()};i<0?all.unshift(p):all[i]=p
    store();$('pname').value='';fill();$('plist').scrollTop=0;tell((i<0?'Saved ':'Replaced ')+p.name+'.'+(kept?'':LOST))}
  $('pout').onclick=async()=>{load();tell(await save('mono-halftone-presets.json',new Blob([JSON.stringify({app:'mono-halftone',presets:all})],{type:'application/json'})))}
  $('pin').onclick=()=>$('pfile').click()
  $('pfile').onchange=async()=>{const f=$('pfile').files[0];$('pfile').value='';if(!f)return;let got=[]
    try{const j=JSON.parse(await f.text());got=tidy(j?.presets)}catch{}
    if(!got.length)return tell('No presets found in that file. Choose one saved from here.')
    // Never overwrite: a name already taken gets a number
    load();let n=0;for(const p of got.reverse()){const same=all[at(p.name)];if(same&&JSON.stringify(same.look)===JSON.stringify(p.look))continue
      let name=p.name,k=2;while(at(name)>=0)name=p.name.slice(0,35)+' '+k++;all.unshift({...p,name});n++}
    store();fill();tell(n?'Added '+n+(n>1?' presets.':' preset.')+(kept?'':LOST):'You already have everything in that file.')}
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('presets').hidden&&!document.querySelector('dialog[open]')){e.stopPropagation();preOpen(false);$('preb').focus()}},true)
  addEventListener('pointerdown',e=>{if(!$('presets').hidden&&e.target.closest?.('#tabs,#panes'))preOpen(false)},true)}

// Custom guides: [axis, position], in pixels of the 1080p frame from its top left
let frameNow=()=>null
const rules=()=>{try{const a=JSON.parse(S.rl);return Array.isArray(a)?a.filter(r=>/^[xy]$/.test(r[0])&&isFinite(r[1])):[]}catch{return[]}}
const setRules=a=>change('rl',JSON.stringify(a))
const px=v=>+v.toFixed(1)+' px',limit=(axis,v)=>{const f=frameNow();return Math.max(0,f?Math.min(axis==='x'?f.fw:f.fh,v):v)}
const moveRule=(i,v,whole)=>{const a=rules();if(!a[i])return;v=limit(a[i][0],v);a[i]=[a[i][0],whole?Math.round(v):+v.toFixed(1)];setRules(a)}
const dropRule=i=>{const a=rules();a.splice(i,1);setRules(a)}
const typeRule=i=>{const o=$('rlist').children[i]?.querySelector('input');if(o){o.focus();o.select()}}
const newRule=axis=>{const f=frameNow();if(!f)return;setRules([...rules(),[axis,Math.round((axis==='x'?f.fw:f.fh)/2)]]);typeRule(rules().length-1)}
$('addx').onclick=()=>newRule('x');$('addy').onclick=()=>newRule('y');$('rclear').onclick=()=>setRules([])
let ruleKey=''
const showRulers=()=>{const a=S.rulers?rules():[],key=a.map(r=>r[0]).join('');$('rulerset').hidden=!S.rulers;for(const k of['rtop','rleft','rcorner'])$(k).hidden=!S.rulers
  $('rlock-l').hidden=$('rclear').hidden=!a.length;$('stage').classList.toggle('locked-g',S.rlock)
  if(key!==ruleKey){ruleKey=key
    $('rlist').replaceChildren(...a.map(([axis],i)=>{const d=document.createElement('div'),t=document.createElement('span'),o=document.createElement('input'),x=document.createElement('button')
      t.textContent=axis==='x'?'Vertical, X':'Horizontal, Y';o.className='num';o.id='rule-'+i;o.inputMode='decimal';o.autocomplete='off';o.setAttribute('aria-label',t.textContent+' position in pixels')
      const put=()=>{const m=o.value.replace(',','.').match(/\d+\.?\d*|\.\d+/);o.removeAttribute('aria-invalid');if(m){o.dataset.set=1;moveRule(i,+m[0]);delete o.dataset.set}const r=rules()[i];if(r)o.value=px(r[1])}
      o.onfocus=()=>o.select();o.onblur=()=>{if(o.hasAttribute('aria-invalid'))put()};o.oninput=()=>o.setAttribute('aria-invalid',!/\d/.test(o.value))
      o.onkeydown=e=>{if(e.key==='Enter'){put();o.select()}else if(e.key==='Escape'){e.stopPropagation();o.removeAttribute('aria-invalid');o.value=px(rules()[i][1]);o.select()}
        else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();if(o.hasAttribute('aria-invalid'))put();moveRule(i,rules()[i][1]+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:1));o.value=px(rules()[i][1]);o.select()}}
      x.textContent='×';x.setAttribute('aria-label','Remove this guide');x.onclick=()=>dropRule(i);d.append(t,o,x);return d}))
    $('rlayer').replaceChildren(...a.map(([axis],i)=>{const h=document.createElement('div');h.className='hit '+axis;h.tabIndex=0;h.setAttribute('role','slider')
      h.onpointerdown=e=>{if(e.button||busyNow())return;e.preventDefault();h.focus();dragRule(i,axis,e)}
      h.ondblclick=()=>{sheet=false;S.tab=3;show();typeRule(i)}
      h.onkeydown=e=>{const d={ArrowLeft:axis==='x'?-1:0,ArrowRight:axis==='x'?1:0,ArrowUp:axis==='y'?-1:0,ArrowDown:axis==='y'?1:0}[e.key]
        if(d){e.preventDefault();moveRule(i,rules()[i][1]+d*(e.shiftKey?10:1))}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();dropRule(i)}}
      return h}))}
  a.forEach((r,i)=>{const o=$('rule-'+i);if(o&&(o!==document.activeElement||!o.hasAttribute('aria-invalid')))o.value=px(r[1])})}
// Drag a guide, or pull a new one out of a ruler (i is null until it reaches the scene)
const dragRule=(i,axis,e0)=>{const st=$('stage').getBoundingClientRect(),tip=$('rtip');let gone=false,moved=false,offset=0
  const f0=frameNow(),at=e=>axis==='x'?(e.clientX-st.left-f0.left)/f0.w*f0.fw:(e.clientY-st.top-f0.top)/f0.h*f0.fh
  if(i!==null)offset=rules()[i][1]-at(e0)
  // Keep hearing the pointer after it leaves the page
  try{e0.target.setPointerCapture(e0.pointerId)}catch{}
  const move=e=>{if(e.pointerType==='mouse'&&!e.buttons)return end({type:'pointerup'})
    if(!moved&&Math.hypot(e.clientX-e0.clientX,e.clientY-e0.clientY)<3)return;moved=true
    const x=e.clientX-st.left,y=e.clientY-st.top;let v=at(e)+offset
    // At any edge of the frame the guide goes. Coming back before letting go brings it back
    gone=v<=0||v>=(axis==='x'?f0.fw:f0.fh);v=limit(axis,e.shiftKey?Math.round(v/10)*10:Math.round(v))
    if(i===null&&!gone){i=rules().length;setRules([...rules(),[axis,v]])}else if(i!==null&&!gone)moveRule(i,v,true)
    const el=$('rlayer').children[i];el?.classList.add('on');el?.classList.toggle('away',gone)
    tip.hidden=i===null;tip.textContent=gone?'Guide removed':(axis==='x'?'X ':'Y ')+px(rules()[i]?.[1]??0);tip.style.left=Math.max(28,Math.min(st.width-130,x+14))+'px';tip.style.top=Math.max(80,Math.min(st.height-34,y+14))+'px'}
  const end=e=>{removeEventListener('pointermove',move,true);removeEventListener('pointerup',end,true);removeEventListener('pointercancel',end,true);tip.hidden=true
    if(i!==null){$('rlayer').children[i]?.classList.remove('on','away');if(moved&&gone&&e.type==='pointerup'){down=true;dropRule(i);down=false}}}
  addEventListener('pointermove',move,true);addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true)}
$('rtop').onpointerdown=e=>{if(!e.button&&!busyNow()&&frameNow()){e.preventDefault();dragRule(null,'y',e)}}
$('rleft').onpointerdown=e=>{if(!e.button&&!busyNow()&&frameNow()){e.preventDefault();dragRule(null,'x',e)}}
$('stage').addEventListener('pointermove',e=>{if(!S.rulers)return;const st=$('stage').getBoundingClientRect();$('rtop').querySelector('i').style.transform=`translateX(${e.clientX-st.left-24}px)`;$('rleft').querySelector('i').style.transform=`translateY(${e.clientY-st.top-76}px)`})
addEventListener('keydown',e=>{if(e.key==='R'&&e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!document.querySelector('dialog[open]')&&!e.target.closest?.('input,select')){e.preventDefault();change('rulers',!S.rulers)}})

for(let i=0;i<4;i++){const b=$('sg'+i);b.onclick=()=>{styleTab=i;show()};b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const t=$('sg'+(i+d+4)%4);t.click();t.focus()}}}
// The Show menu. The hidden select underneath keeps the list and passes the choice on
let menuAt=0
const menuOpts=()=>[...$('modelmenu').querySelectorAll('[role=option]')]
const menuMark=i=>{const o=menuOpts();menuAt=(i+o.length)%o.length;o.forEach((e,k)=>e.classList.toggle('at',k===menuAt));o[menuAt].scrollIntoView({block:'nearest'});$('modelbtn').setAttribute('aria-activedescendant',o[menuAt].id)}
const menuOpen=on=>{const m=$('modelmenu');if(m.hidden!==on)return;m.hidden=!on;$('modelbtn').setAttribute('aria-expanded',on);if(!on)return $('modelbtn').removeAttribute('aria-activedescendant')
  const all=M.map((x,i)=>({i,name:x[0].replace(' (sample)',''),up:x.up})),mineOnes=all.filter(x=>x.up),kind=u=>u?u.flat==='video'?'Video':u.flat?'Image':'3D':''
  const add=(title,l)=>{if(!l.length)return;const g=document.createElement('div'),b=document.createElement('b');g.setAttribute('role','group');g.setAttribute('aria-label',title||'Other');if(title){b.textContent=title;g.append(b)}
    for(const x of l){const d=document.createElement('div'),t=document.createElement('span'),k=document.createElement('small');d.setAttribute('role','option');d.id='opt'+x.i;d.dataset.i=x.i;d.setAttribute('aria-selected',x.i===S.model);t.textContent=x.name;k.textContent=kind(x.up);d.append(t,k);d.insertAdjacentHTML('beforeend','<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.5 3.5L13 4.5"/></svg>');g.append(d)}m.append(g)}
  m.replaceChildren();add('Your files',mineOnes);add('Samples',all.filter(x=>!x.up&&x.i!==NONE));add('Nothing',all.filter(x=>x.i===NONE));menuMark(Math.max(0,menuOpts().findIndex(e=>+e.dataset.i===S.model)))}
const menuPick=e=>{if(!e)return;menuOpen(false);$('modelbtn').focus();const v=+e.dataset.i;if(v!==S.model)change('model',v)}
$('modelbtn').onclick=()=>menuOpen($('modelmenu').hidden)
$('modelbtn').onkeydown=e=>{const open=!$('modelmenu').hidden
  if(!open){if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();menuOpen(true)}return}
  const go={ArrowDown:menuAt+1,ArrowUp:menuAt-1,Home:0,End:-1}[e.key]
  if(go!==undefined){e.preventDefault();menuMark(go)}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();menuPick(menuOpts()[menuAt])}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();menuOpen(false)}
  else if(e.key==='Tab')menuOpen(false)
  else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey){const o=menuOpts(),n=o.length;for(let k=1;k<=n;k++){const c=(menuAt+k)%n;if(o[c].textContent.toLowerCase().startsWith(e.key.toLowerCase())){menuMark(c);break}}}}
$('modelmenu').onmousedown=e=>e.preventDefault()
$('modelmenu').onmousemove=e=>{const o=e.target.closest('[role=option]');if(o){const i=menuOpts().indexOf(o);if(i!==menuAt)menuMark(i)}}
$('modelmenu').onclick=e=>menuPick(e.target.closest('[role=option]'))
addEventListener('pointerdown',e=>{if(!e.target.closest?.('.dd'))menuOpen(false)},true)
$('modelbtn').onblur=()=>setTimeout(()=>{if(document.activeElement!==$('modelbtn'))menuOpen(false)})

$('bufauto').onclick=()=>change('bufc','')

// Turning axis: where the model turns around, in percent of its longest side
const MID={pivx:0,pivy:0,pivz:0}
let holdStill=false,pivotAt=()=>null
const setPivot=p=>{record('pivot'+press);const c=v=>Math.max(-100,Math.min(100,+v.toFixed(1)));S.pivx=c(p[0]);S.pivy=c(p[1]);S.pivz=c(p[2]);show()}
$('pivreset').onclick=()=>{setPivot([0,0,0]);if(S.auto)soon()}
$('pivot').onpointerdown=e0=>{if(e0.button||busyNow())return;e0.preventDefault();$('pivot').focus();try{$('pivot').setPointerCapture(e0.pointerId)}catch{}
  // Adjust it on the starting pose, so the model stays put under the dot
  holdStill=true;playing=false;if(S.tl)S.at=0;unspin();show();let off=null
  const move=e=>{const p=pivotAt(e.clientX,e.clientY,off??(off=pivotAt(e0.clientX,e0.clientY,[0,0],true)));if(p)setPivot(p)}
  const end=()=>{removeEventListener('pointermove',move,true);for(const t of['pointerup','pointercancel'])removeEventListener(t,end,true);holdStill=false;if(S.auto)soon()}
  addEventListener('pointermove',move,true);for(const t of['pointerup','pointercancel'])addEventListener(t,end,true)}
$('pivot').onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d||busyNow())return;e.preventDefault();const n=e.shiftKey?10:1;setPivot([S.pivx+d[0]*n,S.pivy+d[1]*n,S.pivz])}

// Videos and images: a flat picture facing the camera, with neutral tone and no spin
let fitFlat=()=>{}
const asFlat=up=>{Object.assign(S,{spin:false,bri:0,con:1,vin:0,vout:up.dur||0,at:0,play:true,own:false});playing=false}
$('fill').onclick=()=>{record('fill'+press);fitFlat(true)}
$('whole').onclick=()=>{record('whole'+press);fitFlat(false)}

// Parts: switch the separate objects in a file on and off
const setParts=off=>{const up=mine();if(!up||off.size>=up.parts.length)return show();record('parts'+press);up.off=off;up.fit();show();centre()
  if(up.id)db('readwrite',s=>s.put({id:up.id,name:up.name,files:up.files,...row(up.look())})).catch(e=>console.error(e))}
let partsFor=null
const showParts=()=>{const up=mine(),n=up?.parts.length||0;$('partbox').hidden=n<2;if(n<2)return
  if(partsFor!==up){partsFor=up;$('parts').replaceChildren(...up.names.map((name,i)=>{const d=document.createElement('div'),l=document.createElement('label'),t=document.createElement('span'),c=document.createElement('input'),o=document.createElement('button')
    l.className='ck';l.title=t.textContent=name;c.type='checkbox';c.setAttribute('role','switch');l.append(t,c);o.textContent='Only';o.setAttribute('aria-label','Show only '+name)
    c.oninput=e=>{e.stopPropagation();const off=new Set(up.off);c.checked?off.delete(i):off.add(i);setParts(off)}
    o.onclick=()=>setParts(new Set(up.names.map((_,j)=>j).filter(j=>j!==i)));d.append(l,o);return d}))}
  ;[...$('parts').querySelectorAll('input')].forEach((c,i)=>{c.checked=!up.off.has(i);c.disabled=c.checked&&up.off.size===n-1})
  $('allparts').hidden=!up.off.size}
$('allparts').onclick=()=>setParts(new Set())

// Background image: {name, blob, source}
let bgImage=null
const bgSay=t=>{$('bgnote').textContent=t}
const loadBg=async(name,blob)=>{const url=URL.createObjectURL(blob),im=new Image()
  try{im.src=url;await im.decode();const w=im.naturalWidth||1920,h=im.naturalHeight||1080,k=Math.min(1,4096/Math.max(w,h)),c=document.createElement('canvas')
    c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);bgImage={name,blob,source:c}}
  finally{URL.revokeObjectURL(url)}}
const bgShow=()=>{$('bgset').hidden=!bgImage;$('bgpick').textContent=bgImage?'Replace image':'Add background image';show()}
const setBg=async f=>{record('bg'+f.name+Math.random());bgSay('Loading '+f.name)
  try{await loadBg(f.name,f)}catch(e){console.error(e);return bgSay('Could not open '+f.name+'. Try a JPG, PNG or WebP.')}
  if(S.bgop<.05)S.bgop=1
  const aside=S.model===0;if(aside){S.model=NONE;say('A picture was added as the background, so the sample shape is hidden. Choose it above to bring it back.')}
  bgShow();let kept=true;try{await db('readwrite',s=>s.put({id:'bg',name:f.name,blob:f}))}catch(e){console.error(e);kept=false}
  bgSay(f.name+(aside?'. The sample shape is hidden.':'.')+(kept?' It stays in this browser only.':' It could not be saved, so it will be gone after a reload.'))}
$('bgpick').onclick=()=>$('bgfile').click()
$('bgfile').onchange=()=>{const f=$('bgfile').files[0];$('bgfile').value='';if(f)setBg(f)}
$('bgdel').onclick=async()=>{record('bgdel');bgImage=null;bgShow();bgSay('Image removed.');try{await db('readwrite',s=>s.delete('bg'))}catch(e){console.error(e)}}

// Added models are kept in this browser only
const db=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('halftone-models',1)
  o.onupgradeneeded=()=>o.result.createObjectStore('m',{keyPath:'id',autoIncrement:true});o.onerror=()=>no(o.error)
  o.onsuccess=()=>{const t=o.result.transaction('m',mode),q=fn(t.objectStore('m'));t.oncomplete=()=>{o.result.close();ok(q.result)};t.onerror=t.onabort=()=>{o.result.close();no(t.error)}}})
$('del').onclick=async()=>{const up=mine();if(!up)return;record('del'+press);M.splice(S.model,1);S.model=0;list();show();say('Removed '+up.name+'.')
  if(up.id)try{await db('readwrite',s=>s.delete(up.id))}catch(e){console.error(e)}}
$('tip').onclick=async()=>{const up=mine();record('tip'+press);up.tip=(up.tip+1)%4;up.fit();centre();if(up.id)try{await db('readwrite',s=>{const q=s.get(up.id);q.onsuccess=()=>q.result&&s.put({...q.result,tip:up.tip});return q})}catch(e){console.error(e)}}

// React export
const hex=v=>{const h=Math.round(v*255).toString(16).padStart(2,'0');return '#'+h+h+h}
const tailCode=()=>`        <OrbitControls enableDamping />

        <EffectComposer>
          <HalftoneEffect
            cellSize={${S.cell}}
            angle={${S.angle}}
            shape="${['circle','diamond','square','line'][S.shape]}"
            brightness={${S.bri}}
            contrast={${S.con}}
            invert={${S.invert}}
            ink="${S.ink}"
            paper="${S.paper}"
            gain={${S.gain}}
            softness={${S.soft}}
${bgImage?`            image={${JSON.stringify('/'+bgImage.name)}} // put this file in public/
            imageOpacity={${S.bgop}}
            imageFit="${S.bgfit?'whole':'fill'}"
`:''}          />
        </EffectComposer>
      </Canvas>
    </div>
  )
}
`
let plainScene=false
const flatScene=up=>{const v=up.flat==='video',c=(plainScene=true,files[1]()),hook=v?'useVideoTexture':'useTexture';plainScene=false
  return c.replace(/<mesh>[\s\S]*?<\/mesh>/,'<Suspense fallback={null}>\n            <Picture />\n          </Suspense>').replace('import { OrbitControls }',`import { OrbitControls, ${hook} }`).replace('type ReactNode }','Suspense, type ReactNode }')
    .replace('function Rig(',`// Put your file in public/media/
function Picture() {
  const texture = ${hook}(${JSON.stringify('/media/'+up.name)}${v?', { muted: true, loop: true }':''})
  return (
    <mesh>
      <planeGeometry args={[${n4(up.w)}, ${n4(up.h)}]} />
      <meshBasicMaterial map={texture} side={2} toneMapped={false} transparent />
    </mesh>
  )
}

function Rig(`)}
const upScene=up=>{
  if(up.flat)return flatScene(up)
  const g=up.ext==='glb'||up.ext==='gltf',stl=up.ext==='stl',play=up.clips.length&&S.play
  const L={fbx:'FBXLoader',obj:'OBJLoader',stl:'STLLoader'}[up.ext],url=JSON.stringify('/models/'+up.name)
  const deg=up.tip?` rotation={[${up.tip} * Math.PI / 2, 0, 0]}`:'',sc=+up.scale.toPrecision(4)
  const drei=['Center','OrbitControls',...(play?['useAnimations']:[]),...(g?['useGLTF']:[])].join(', ')
  const plain=`<meshStandardMaterial color="${hex(S.shade)}" roughness={${S.rough}} metalness={${S.metal}} />`
  const model=stl?`function Model() {
  const geometry = useLoader(STLLoader, MODEL_URL)
  return (
    <Center>
      <mesh geometry={geometry} scale={${sc}}${deg}>
        ${plain}
      </mesh>
    </Center>
  )
}`:`function Model() {
  ${g?`const { scene${play?', animations':''} } = useGLTF(MODEL_URL)`:`const scene = useLoader(${L}, MODEL_URL)`}
${play?`  const { actions, names } = useAnimations(${g?'animations':'scene.animations'}, scene)

  useEffect(() => {
    actions[names[0]]?.reset().setEffectiveTimeScale(${S.aspeed}).play()
  }, [actions, names])
`:''}
  useLayoutEffect(() => {
${S.own?'':`    const plain = new MeshStandardMaterial({
      color: "${hex(S.shade)}",
      roughness: ${S.rough},
      metalness: ${S.metal},
      side: DoubleSide,
    })
`}${up.off.size?`    // Parts switched off in the tool, by their order in the file
    const hidden = new Set([${[...up.off].join(', ')}])
    let part = 0
`:''}    scene.traverse((o) => {
      if (!(o instanceof Mesh)) return
${up.off.size?'      if (hidden.has(part++)) o.layers.disableAll()\n':''}${S.own?`      // Metals render black without an environment map, so tone them down
      for (const m of [o.material].flat()) {
        if (m instanceof MeshStandardMaterial) m.metalness = Math.min(m.metalness, 0.1)
      }`:'      o.material = plain'}
    })
  }, [scene])

  return (
    <Center>
      <group scale={${sc}}${deg}>
        <primitive object={scene} />
      </group>
    </Center>
  )
}`
  return `"use client"

import { Suspense${moves()?', useRef':''}, type ReactNode${stl?'':(play?', useEffect':'')+', useLayoutEffect'} } from "react"
import { Canvas${g?'':', useLoader'}${moves()?', useFrame':''} } from "@react-three/fiber"
import { ${drei} } from "@react-three/drei"
import { EffectComposer } from "@react-three/postprocessing"
${stl?'':`import { ${S.own?'':'DoubleSide, '}Mesh, MeshStandardMaterial${moves()?', type Group':''} } from "three"
`}${stl&&moves()?`import type { Group } from "three"
`:''}${L?`import { ${L} } from "three/examples/jsm/loaders/${L}.js"
`:''}import { HalftoneEffect } from "./effect"

// Put your file in public/models/
const MODEL_URL = ${url}

${model}

${rig()}

export function EffectScene() {
  return (
    <div style={{ width: "100%", height: "100vh" }}>
      <Canvas ${canvasProps()}>
        <color attach="background" args={["#ffffff"]} />

${lights()}
        <Suspense fallback={null}>
          <Rig>
            <Model />
          </Rig>
        </Suspense>

${tailCode()}`}
const canvasProps=()=>{const z=S.zoom===1?'':', zoom: '+S.zoom,c=`camera={{ position: [0, 0, ${+(dist()/(S.frame||S.x||S.y||S.zoom!==1?fitK():1)).toFixed(3)}], fov: ${S.fov}${z} }}`
  return !S.x&&!S.y?c:`
        ${c}
        onCreated={({ camera }) => {
          // Place the model within the frame: fractions of its width and height
          if (!("aspect" in camera)) return
          const { aspect } = camera
          camera.setViewOffset(1, 1, ${n4(-S.x/100)}, ${n4(S.y/100)}, 1, 1)
          camera.aspect = aspect
          camera.updateProjectionMatrix()
        }}
      `}
const n4=v=>+v.toPrecision(4),rad=d=>n4(d*Math.PI/180)
const lights=()=>`        <hemisphereLight intensity={${n4(.5*S.power)}} />
        <group rotation={[0, ${rad(S.az)}, 0]}>
          <directionalLight position={[5, 5, 5]} intensity={${n4(2*S.power)}} />
          <directionalLight position={[-5, 3, -5]} intensity={${n4(1.2*S.power)}} />
        </group>
`
const turned=()=>{const a=S.tl?rad((Math.sign(S.speed)||1)*S.at*360):0;return a?` rotation={[${[0,1,2].map(i=>i===S.axis?a:0).join(', ')}]}`:''}
// The turning axis: move the group to the pivot, and the model back by the same amount
const pivotCode=()=>{if(!S.pivx&&!S.pivy&&!S.pivz)return['','']
  const u=.027,a=S.start*Math.PI/180,x=S.pivx*u,y=S.pivy*u,z=S.pivz*u,f=v=>` position={[${v.map(n=>n4(n)||0).join(', ')}]}`
  return[f([x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)]),f([-x,-y,-z])]}
const moves=()=>S.spin&&S.speed||S.bob
const rig=()=>{const sp=S.spin&&S.speed;return `function Rig({ children }: { children: ReactNode }) {
${moves()?`${S.bob?'  const float = useRef<Group>(null)\n':''}${sp?'  const spin = useRef<Group>(null)\n':''}
${S.pt?'  const held = useRef(0)\n\n':''}  useFrame((${S.bob?'{ clock }':'_'}${sp||S.pt?', delta':''}) => {
${S.pt?`    // Posterize time: move only ${S.pfps} times a second
    held.current += delta
    if (held.current < 1 / ${S.pfps}) return
    const step = Math.min(held.current, 1)
    held.current = 0
`:''}${sp?`    // One turn every ${+S.turn.toFixed(2)} seconds
    spin.current?.rotate${'XYZ'[S.axis]}(${rad(S.speed)} * ${S.pt?'step':'Math.min(delta, 0.1)'})
`:''}${S.bob?`    if (float.current) float.current.position.y = Math.sin(clock.elapsedTime * 1.5) * ${S.bob}
`:''}  })

`:''}  return (
    <group${S.bob?' ref={float}':''} rotation={[0, 0, ${rad(S.tilt)}]} scale={${S.size}}>
      <group${sp?' ref={spin}':''}${pivotCode()[0]}${turned()}>${S.start||pivotCode()[1]?`
        <group rotation={[0, ${rad(S.start)}, 0]}>${pivotCode()[1]?`
          <group${pivotCode()[1]}>{children}</group>
        `:'{children}'}</group>
      `:'{children}'}</group>
    </group>
  )
}`}
const files=[()=>`"use client"

import { useEffect, useLayoutEffect, useMemo } from "react"
import { Effect } from "postprocessing"
import { Color, SRGBColorSpace, TextureLoader, Uniform, type WebGLRenderer } from "three"

const fragmentShader = /* glsl */ \`
${GLSL.replace(/(paper|ink) = \1 \* \((.+?)\) \+ photo\.rgb \* (\w+);/g,'$1 = pow(pow($1, vec3(1.0 / 2.2)) * ($2) + pow(photo.rgb, vec3(1.0 / 2.2)) * $3, vec3(2.2));')}
\`

const SHAPES = { circle: 0, diamond: 1, square: 2, line: 3 } as const

export interface HalftoneProps {
  /** Dot spacing in CSS pixels */
  cellSize?: number
  /** Screen angle in degrees */
  angle?: number
  shape?: keyof typeof SHAPES
  brightness?: number
  contrast?: number
  invert?: boolean
  ink?: string
  paper?: string
  /** Ink spread, 1 = none */
  gain?: number
  /** Dot edge blur, 0 to 1 */
  softness?: number
  /** URL of a background image */
  image?: string
  imageOpacity?: number
  /** "fill" crops to the frame, "whole" shows all of it */
  imageFit?: "fill" | "whole"
}

class HalftoneEffectImpl extends Effect {
  cellSize = 8

  constructor() {
    super("HalftoneEffect", fragmentShader, {
      uniforms: new Map<string, Uniform>([
        ["uCell", new Uniform(8)],
        ["uAngle", new Uniform(0)],
        ["uShape", new Uniform(0)],
        ["uBrightness", new Uniform(0)],
        ["uContrast", new Uniform(1)],
        ["uInvert", new Uniform(0)],
        ["uGain", new Uniform(1)],
        ["uSoftness", new Uniform(0)],
        ["uImage", new Uniform(null)],
        ["uImageAspect", new Uniform(0)],
        ["uImageOpacity", new Uniform(1)],
        ["uImageWhole", new Uniform(0)],
        ["uInk", new Uniform(new Color("#000000"))],
        ["uPaper", new Uniform(new Color("#ffffff"))],
      ]),
    })
  }

  update(renderer: WebGLRenderer) {
    this.uniforms.get("uCell")!.value = this.cellSize * renderer.getPixelRatio()
  }
}

export function HalftoneEffect({
  cellSize = 8,
  angle = 45,
  shape = "circle",
  brightness = 0,
  contrast = 1,
  invert = false,
  ink = "#000000",
  paper = "#ffffff",
  gain = 1,
  softness = 0,
  image,
  imageOpacity = 1,
  imageFit = "fill",
}: HalftoneProps) {
  const effect = useMemo(() => new HalftoneEffectImpl(), [])

  useLayoutEffect(() => {
    const u = effect.uniforms
    effect.cellSize = cellSize
    u.get("uAngle")!.value = (angle * Math.PI) / 180
    u.get("uShape")!.value = SHAPES[shape]
    u.get("uBrightness")!.value = brightness
    u.get("uContrast")!.value = contrast
    u.get("uInvert")!.value = invert ? 1 : 0
    u.get("uGain")!.value = gain
    u.get("uSoftness")!.value = softness
    u.get("uImageOpacity")!.value = imageOpacity
    u.get("uImageWhole")!.value = imageFit === "whole" ? 1 : 0
    u.get("uInk")!.value.set(ink)
    u.get("uPaper")!.value.set(paper)
  }, [effect, cellSize, angle, shape, brightness, contrast, invert, ink, paper, gain, softness, imageOpacity, imageFit])

  useEffect(() => {
    if (!image) return
    const u = effect.uniforms
    const texture = new TextureLoader().load(image, (t) => {
      const { width, height } = t.image as HTMLImageElement
      t.colorSpace = SRGBColorSpace
      t.premultiplyAlpha = true
      u.get("uImage")!.value = t
      u.get("uImageAspect")!.value = width / height
    })
    return () => {
      u.get("uImage")!.value = null
      u.get("uImageAspect")!.value = 0
      texture.dispose()
    }
  }, [effect, image])

  return <primitive object={effect} dispose={null} />
}
`,()=>{const m=M[S.model];if(m.up&&!plainScene)return upScene(m.up);const code=`"use client"

import { ${moves()?"useRef, ":""}type ReactNode } from "react"
import { Canvas${moves()?", useFrame":""} } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { EffectComposer } from "@react-three/postprocessing"
${moves()?`import type { Group } from "three"
`:""}import { HalftoneEffect } from "./effect"

${rig()}

export function EffectScene() {
  return (
    <div style={{ width: "100%", height: "100vh" }}>
      <Canvas ${canvasProps()}>
        <color attach="background" args={["#ffffff"]} />

${lights()}
        <Rig>
          <mesh>
            <${(m[1]||'Box')[0].toLowerCase()+(m[1]||'Box').slice(1)}Geometry args={[${(m[2]||[]).join(', ')}]} />
            <meshStandardMaterial color="${hex(S.shade)}" roughness={${S.rough}} metalness={${S.metal}} />
          </mesh>
        </Rig>

${tailCode()}`;return m[1]||plainScene?code:code.replace(/<mesh>[\s\S]*?<\/mesh>/,'{null}')}]
const openSheet=on=>{sheet=on;$('recnote').textContent='';show();if(S.auto&&S.buf&&S.out===1)soon();(on?$('out'+S.out):$('exp')).focus({preventScroll:true})}
$('exp').onclick=()=>openSheet(true)
$('back').onclick=()=>openSheet(false)
for(const [name,key,order] of[['tab','tab',[0,1,5,2,3,4]],['out','out',[0,1,2,3]]])for(const i of order){const b=$(name+i)
  b.onclick=()=>{if(key==='out')$('recnote').textContent='';S[key]=i;show();(key==='tab'?$('panes'):$('sheetbody')).scrollTop=0}
  b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const n=order.length,t=$(name+order[(order.indexOf(i)+d+n)%n]);t.click();t.focus()}}}
$('editborder').onclick=()=>{S.tab=5;if(!S.buf)change('buf',30);openSheet(false);$('panes').scrollTop=0}
addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet&&!busyNow()&&!document.querySelector('dialog[open]')&&!e.target.classList?.contains('num'))openSheet(false)})
$('fitq').onclick=()=>$('centre').click()
$('swap').onclick=()=>{record('swap'+press);[S.ink,S.paper]=[S.paper,S.ink];show()}
let makeStill=()=>{},makeVideo=()=>{},goLiveNow=()=>{}
const copyCode=async()=>{const n=['effect.tsx','effect-scene.tsx'][S.codeFile];try{await navigator.clipboard.writeText($('src').textContent);$('recnote').textContent='Copied '+n+'.'}
  catch{getSelection().selectAllChildren($('src'));$('recnote').textContent='The code is selected. Press Ctrl or Cmd C to copy it.'}}
$('go').onclick=()=>{if(busyNow())return;S.out===3?copyCode():S.out===2||S.out===1&&S.seq?makeStill():S.out===0&&S.mode?goLiveNow():makeVideo()}

// Renderer
try{
  const T=THREE,stage=$('stage'),R=new T.WebGLRenderer({antialias:false})
  R.physicallyCorrectLights=true
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,100)
  const hemi=new T.HemisphereLight(0xffffff,0xffffff,.5),sun=new T.Group(),lean=new T.Group(),turn=new T.Group(),begin=new T.Group(),held3=new T.Group();lean.add(turn);turn.add(begin);begin.add(held3);scene.add(hemi,sun,lean)
  for(const [x,y,z,i] of[[5,5,5,2],[-5,3,-5,1.2]]){const l=new T.DirectionalLight(0xffffff,i);l.position.set(x,y,z);l.userData.i=i;sun.add(l)}
  const mat=new T.MeshStandardMaterial({metalness:.1}),mesh=new T.Mesh(new T.BufferGeometry(),mat);held3.add(mesh)
  const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType}),u={inputBuffer:{value:rt.texture},resolution:{value:new T.Vector2()}}
  for(const k of['uCell','uAngle','uShape','uBrightness','uContrast','uInvert','uGain','uSoftness'])u[k]={value:0}
  u.uImage={value:null};u.uImageAspect={value:0};u.uImageOpacity={value:1};u.uImageWhole={value:0};let bgUsed=null
  u.uInk={value:new T.Color()};u.uPaper={value:new T.Color()}
  // The page adds transparency to the shared shader: the scene is drawn on nothing, so its alpha is an exact mask
  const swap=(t,a,b)=>{if(!t.includes(a))throw Error('Shader patch missed: '+a);return t.replace(a,b)}
  let cutGLSL=swap(GLSL,'vec3 rgb = clamp(texture2D(inputBuffer, clamp(st, 0.0, 1.0)).rgb, 0.0, 1.0);','vec4 tx = texture2D(inputBuffer, clamp(st, 0.0, 1.0)); vec3 rgb = clamp(tx.rgb + 1.0 - tx.a, 0.0, 1.0);')
  cutGLSL=swap(cutGLSL,'return clamp(mix(1.0 - l, l, uInvert) * uGain, 0.0, 1.0);','return clamp(mix(1.0 - l, l, uInvert) * uGain, 0.0, 1.0) * (uCut > 0.5 || uBuf > 0.0 ? tx.a : 1.0);')
  cutGLSL=`uniform float uChop;
uniform float uChunk;
uniform float uEdge;
uniform float uSeed;
float spot(vec2 p) { p = fract((p + uSeed * vec2(17.0, 41.0)) * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
// Straight between random points on a triangle grid: reads as snips of scissors
float facets(vec2 p) {
  vec2 q = p + (p.x + p.y) * 0.366025404; vec2 i = floor(q); vec2 f = q - i;
  return f.x > f.y ? (1.0 - f.x) * spot(i) + (f.x - f.y) * spot(i + vec2(1.0, 0.0)) + f.y * spot(i + 1.0)
                   : (1.0 - f.y) * spot(i) + (f.y - f.x) * spot(i + vec2(0.0, 1.0)) + f.x * spot(i + 1.0);
}
float soft(vec2 p) { vec2 i = floor(p); vec2 f = p - i; f = f * f * (3.0 - 2.0 * f);
  return mix(mix(spot(i), spot(i + vec2(1.0, 0.0)), f.x), mix(spot(i + vec2(0.0, 1.0)), spot(i + 1.0), f.x), f.y); }
float ragged(vec2 p) { return soft(p) * 0.5 + soft(p * 2.7 + 9.0) * 0.27 + soft(p * 7.1 + 23.0) * 0.15 + soft(p * 17.0 + 51.0) * 0.08; }
`+'uniform float uClear;\nuniform vec3 uBorder;\nuniform float uCut;\nuniform float uChecker;\nuniform float uBuf;\nuniform sampler2D uNear;\nvec4 lay(vec4 under, vec3 c, float a) { return under * (1.0 - a) + vec4(c * a, a); }\n'+swap(swap(swap(cutGLSL,'  vec3 ink = uInk;\n','  vec3 ink = uInk;\n  vec4 pic = vec4(0.0);\n'),'inside.x * inside.y;\n','inside.x * inside.y;\n    pic = photo * amount * (1.0 - uInvert);\n'),'  outputColor = vec4(mix(paper, ink, cover), 1.0);',`  outputColor = vec4(mix(paper, ink, cover), 1.0);
  if (uCut > 0.5 || uBuf > 0.0 || uClear > 0.5) {
    float m = 0.0;
    if (uCut < 1.5) for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) m += texture2D(inputBuffer, uv + vec2(float(i), float(j)) * 0.7 / resolution).a / 9.0;
    // Border: every point within uBuf pixels of the model
    float ring = 0.0;
    if (uCut < 1.5 && uBuf > 0.0) { vec4 n = texture2D(uNear, uv); 
      float reach = uBuf;
      if (uChop > 0.0) reach *= 1.0 - uChop * clamp(((uEdge < 0.5 ? facets(gl_FragCoord.xy / max(uChunk, 1.9 * uChop * uBuf)) : ragged((gl_FragCoord.xy + n.xy) / uChunk)) - 0.5) * 1.35 + 0.5, 0.0, 1.0);
      float gap = reach - length(n.xy);
      ring = n.z > 0.5 ? clamp(gap / (uChop > 0.0 ? clamp(fwidth(gap), 1.0, 4.0) : 1.0) + 0.5, 0.0, 1.0) : 0.0; }
    // Stack the layers, bottom to top. Anything skipped stays see-through
    float solid = 1.0 - uClear;
    vec4 pile = vec4(0.0);
    if (uCut < 0.5) {
      pile = uInvert > 0.5 ? vec4(ink, 1.0) : lay(pile, uPaper, solid);
      pile = pile * (1.0 - pic.a) + pic;
    }
    // With clear paper the border is an outline, not a backing
    pile = lay(pile, uBorder, ring * (1.0 - m * uClear));
    if (uCut > 0.5 || uBuf > 0.0) pile = lay(pile, uPaper, m * solid);
    pile = lay(pile, uCut > 0.5 || uBuf > 0.0 ? uInk : ink, cover);
    vec3 col = pile.a > 0.0 ? pile.rgb / pile.a : (uCut > 1.5 || uClear > 0.5 ? uInk : uPaper);
    vec2 sq = floor(gl_FragCoord.xy / uChecker);
    outputColor = uChecker > 0.0 ? vec4(mix(vec3(mod(sq.x + sq.y, 2.0) > 0.5 ? 0.87 : 0.76), col, pile.a), 1.0) : vec4(col, pile.a);
  }`)
  u.uClear={value:0};u.uBorder={value:new T.Color()};u.uCut={value:0};u.uChecker={value:0}
  // Distance to the model by jump flooding: each pixel keeps the offset to its nearest model pixel
  const near=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false})
  let nearA=near(),nearB=near()
  const pass=(uniforms,body)=>{const sc=new T.Scene(),m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D src;uniform vec2 res;uniform float hop;varying vec2 vUv;void main(){'+body+'}'}));m.frustumCulled=false;sc.add(m);return sc}
  const nu={src:{value:null},res:u.resolution,hop:{value:1}}
  const seed=pass(nu,'gl_FragColor=vec4(0.,0.,step(.5,texture2D(src,vUv).a),1.);')
  const jump=pass(nu,'vec4 best=vec4(0.,0.,0.,1.);float far=1e9;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 o=vec2(float(i),float(j))*hop;vec2 st=vUv+o/res;if(st.x<0.||st.y<0.||st.x>1.||st.y>1.)continue;vec4 t=texture2D(src,st);if(t.z<.5)continue;vec2 d=t.xy+o;float l=dot(d,d);if(l<far){far=l;best=vec4(d,1.,1.);}}gl_FragColor=best;')
  for(const k of['uChop','uChunk','uEdge','uSeed'])u[k]={value:0}
  u.uBuf={value:0};u.uNear={value:null}
  const measure=()=>{const w=u.resolution.value.x,h=u.resolution.value.y,r=S.cut!==2&&!empty()?S.buf*Math.min(w,h)/1080:0;u.uBuf.value=r;u.uChop.value=S.chop;u.uChunk.value=S.chunk*Math.min(w,h)/1080;u.uEdge.value=S.edge;if(!r)return
    if(nearA.width!==w||nearA.height!==h){nearA.setSize(w,h);nearB.setSize(w,h)}
    const run=(sc,src,to)=>{nu.src.value=src.texture;R.setRenderTarget(to);R.render(sc,flat)}
    run(seed,rt,nearA)
    for(let k=2**Math.ceil(Math.log2(r+2));k>=1;k/=2){nu.hop.value=k;run(jump,nearA,nearB);[nearA,nearB]=[nearB,nearA]}
    nu.hop.value=1;run(jump,nearA,nearB);[nearA,nearB]=[nearB,nearA]
    u.uNear.value=nearA.texture}
  const post=new T.Scene(),flat=new T.Camera()
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,extensions:{derivatives:true},depthTest:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform sampler2D inputBuffer;uniform vec2 resolution;varying vec2 vUv;\n'+cutGLSL+'\nvoid main(){mainImage(vec4(0.),vUv,gl_FragColor);}'})))
  post.children[0].frustumCulled=false
  const orb=new T.OrbitControls(cam,R.domElement);orb.enableDamping=true;orb.minDistance=1;orb.maxDistance=50
  home=()=>{orb.target.set(0,0,0);cam.position.set(0,0,dist()/Math.min(1,cam.aspect*1.15));unspin()}
  turnedBy=()=>2*Math.atan2(turn.quaternion.y,turn.quaternion.w)*180/Math.PI
  unspin=()=>turn.quaternion.set(0,0,0,1)
  zoomBy=f=>cam.position.sub(orb.target).multiplyScalar(f).add(orb.target);
  const LIB='vendor/three/',got={}
  const lib=p=>got[p]??=new Promise((ok,no)=>{const e=document.createElement('script');e.src=LIB+p;e.onload=ok;e.onerror=()=>{delete got[p];no(Error('The file reader could not load. Check your connection and try again.'))};document.head.append(e)})
  const WHITE='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=='
  const base=p=>{try{p=decodeURIComponent(p)}catch{}return p.split(/[\\/]/).pop().toLowerCase()}
  const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)})
  let draco

  // files: [{name,blob}] holding one model plus any .bin or textures it uses
  const VID=/\.(mp4|m4v|mov|webm)$/i,PIC=/\.(jpe?g|png|webp|gif|avif|bmp|svg)$/i
  const readFlat=async(name,files)=>{
    const blob=files[0].blob,isVideo=VID.test(name),url=URL.createObjectURL(blob);let el,w,h,dur=0
    const wait=(on,ms,ok='loadeddata')=>new Promise((y,n)=>{const t=setTimeout(()=>n(Error('It took too long to open.')),ms);on.addEventListener(ok,()=>{clearTimeout(t);y()},{once:true});on.addEventListener('error',()=>{clearTimeout(t);n(Error(isVideo?'This browser cannot play that format. Convert it to an H.264 MP4 and try again.':'Try a JPG, PNG or WebP.'))},{once:true})})
    if(isVideo){el=document.createElement('video');el.muted=true;el.playsInline=true;el.preload='auto';const ready=wait(el,30000);el.src=url;await ready;w=el.videoWidth;h=el.videoHeight;dur=el.duration
      if(!isFinite(dur)){const d=wait(el,8000,'durationchange');el.currentTime=1e7;await d.catch(()=>{});dur=isFinite(el.duration)?el.duration:el.currentTime;el.currentTime=0}
      if(!w)throw Error('It has no picture this browser can show.')}
    else{el=new Image();const ready=wait(el,20000,'load');el.src=url;await ready;w=el.naturalWidth||1200;h=el.naturalHeight||1200
      const k=Math.min(1,4096/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(el,0,0,c.width,c.height);URL.revokeObjectURL(url);el=c}
    const t=new T.Texture(el);t.encoding=T.sRGBEncoding;t.premultiplyAlpha=false;t.generateMipmaps=!isVideo;t.minFilter=isVideo?T.LinearFilter:T.LinearMipmapLinearFilter;t.needsUpdate=true
    const k=2.7/Math.max(w,h),m=new T.MeshBasicMaterial({map:t,side:T.DoubleSide,transparent:!isVideo||/webm$/i.test(name)}),o=new T.Mesh(new T.PlaneGeometry(w*k,h*k),m),box=new T.Group();box.add(o)
    const up={name,ext:name.split('.').pop().toLowerCase(),flat:isVideo?'video':'image',clips:[],tinted:false,parts:[{o,own:m,plain:m}],names:[name],box,tip:0,off:new Set(),lost:0,scale:1,w:w*k,h:h*k,dur,fit(){},look:()=>'[0,[]]',setLook(){}}
    if(isVideo){up.video=el;up.tex=t;el.addEventListener('seeked',()=>{up.fresh=true});el.addEventListener('loadeddata',()=>{up.fresh=true})}
    return up}
  // Move a video to an exact moment and wait until that frame can be drawn
  const frameAt=async(up,t)=>{const v=up.video;t=Math.min(Math.max(0,t+.0005),Math.max(0,up.dur-.001))
    if(Math.abs(v.currentTime-t)>1e-4||v.readyState<2)await new Promise(ok=>{const d=()=>{clearTimeout(x);v.removeEventListener('seeked',d);ok()},x=setTimeout(d,5000);v.addEventListener('seeked',d);v.currentTime=t})
    up.tex.needsUpdate=true}
  const runVideo=up=>{const v=up.video,L=loop(),want=S.tl?playing:S.play
    if(want){if(v.currentTime>=S.vout-.015||v.currentTime<S.vin-.05||v.ended)v.currentTime=S.vin;if(v.paused)v.play().catch(()=>{})
      if(S.tl){S.at=Math.max(0,Math.min(1,(v.currentTime-S.vin)/L.len));tlShow()}}
    else{if(!v.paused)v.pause();const to=S.tl?Math.min(S.vin+S.at*L.len,up.dur-.001):Math.max(S.vin,Math.min(S.vout,v.currentTime));if(!v.seeking&&Math.abs(v.currentTime-to)>.004)v.currentTime=to}
    const held=S.pt,k=held&&!v.paused?Math.floor((v.currentTime-S.vin)*S.pfps+1e-6):-1
    if(v.readyState>=2&&(v.paused?up.fresh:!held||k!==up.step)){up.step=k;up.tex.needsUpdate=true;up.fresh=false}}
  fitFlat=full=>{const up=mine();if(!up?.flat)return;const d=cam.position.distanceTo(orb.target),vh=2*d*Math.tan(S.fov*Math.PI/360),vw=vh*cam.aspect,a=vh/(up.h*S.size),b=vw/(up.w*S.size)
    S.zoom=+Math.max(.2,Math.min(4,(full?Math.max(a,b):Math.min(a,b))*1.002)).toFixed(3);S.x=S.y=0;show()}
  const read=async(name,files)=>{
    if(VID.test(name)||PIC.test(name))return readFlat(name,files)
    const ext=name.split('.').pop().toLowerCase(),by=new Map(files.map(f=>[base(f.name),f.blob])),buf=await by.get(base(name)).arrayBuffer()
    const man=new T.LoadingManager(),urls=[];let lost=0
    const busy=new Promise(ok=>{let n=0;man.onStart=()=>{n=1};man.onLoad=ok;man.idle=()=>n||ok()})
    man.setURLModifier(u=>{if(/^(data|blob):/.test(u)||u.includes('draco/'))return u
      const f=by.get(base(u));if(!f){lost++;return WHITE}const o=URL.createObjectURL(f);urls.push(o);return o})
    let root,clips=[]
    if(ext==='glb'||ext==='gltf'){
      await lib('loaders/GLTFLoader.js');await lib('loaders/DRACOLoader.js')
      draco??=new T.DRACOLoader().setDecoderPath('draco/').setDecoderConfig({type:'js'})
      let data=buf
      if(ext==='gltf'){const j=JSON.parse(new TextDecoder().decode(buf))
        for(const b of j.buffers||[])if(b.uri&&!b.uri.startsWith('data:')){const f=by.get(base(b.uri));if(!f)throw Error('This GLTF also needs '+base(b.uri)+'. Select both files together, or export as GLB.');b.uri=await b64(new Blob([f],{type:'application/octet-stream'}))}
        data=JSON.stringify(j)}
      const g=await new Promise((ok,no)=>{const l=new T.GLTFLoader(man).setDRACOLoader(draco),c=window.createImageBitmap
        // plain <img> decoding: the bitmap path needs a fetch the page may not make
        window.createImageBitmap=undefined;try{l.parse(data,'',ok,no)}finally{window.createImageBitmap=c}})
      root=g.scene;clips=g.animations
    }else if(ext==='fbx'){
      await lib('libs/fflate.min.js');await lib('curves/NURBSUtils.js');await lib('curves/NURBSCurve.js');await lib('loaders/FBXLoader.js')
      root=new T.FBXLoader(man).parse(buf,'');clips=root.animations||[];man.idle();await Promise.race([busy,new Promise(r=>setTimeout(r,8000))])
    }else if(ext==='obj'){await lib('loaders/OBJLoader.js');root=new T.OBJLoader(man).parse(new TextDecoder().decode(buf))}
    else{await lib('loaders/STLLoader.js');root=new T.Mesh(new T.STLLoader(man).parse(buf))}
    urls.forEach(u=>URL.revokeObjectURL(u))
    const parts=[],drop=[];let tinted=false
    root.traverse(o=>{
      if(o.isLight||o.isLine||o.isPoints)return drop.push(o)
      if(!o.isMesh)return
      const g=o.geometry;if(!g.attributes.normal)g.computeVertexNormals()
      const flags={side:T.DoubleSide,skinning:!!o.isSkinnedMesh,morphTargets:!!g.morphAttributes.position,metalness:.1}
      const conv=m=>{const c=m.color||new T.Color(1,1,1);if(m.map||m.vertexColors||c.r+c.g+c.b<2.9)tinted=true
        return new T.MeshStandardMaterial({...flags,color:c,map:m.map||null,vertexColors:!!m.vertexColors,roughness:m.roughness??.5,opacity:m.opacity,transparent:m.transparent,alphaTest:m.alphaTest})}
      parts.push({o,own:Array.isArray(o.material)?o.material.map(conv):conv(o.material),plain:new T.MeshStandardMaterial(flags)})
    })
    drop.forEach(o=>o.parent?.remove(o))
    if(!parts.length)throw Error('No mesh found in '+name+'. Point clouds, splats and curves are not supported.')
    const inner=new T.Group(),box=new T.Group();inner.add(root);box.add(inner)
    const up={name,ext,clips,tinted:tinted&&(ext!=='obj'&&ext!=='stl'),parts,box,tip:ext==='stl'?3:0,lost,scale:1,off:new Set()}
    up.fit=()=>{inner.rotation.x=up.tip*Math.PI/2;inner.scale.setScalar(1);inner.position.set(0,0,0);box.updateMatrixWorld(true)
      const b=new T.Box3();parts.forEach((p,i)=>{const on=!up.off.has(i);p.o.layers.mask=on?1:0
        if(on){const g=p.o.geometry;if(!g.boundingBox)g.computeBoundingBox();b.union(g.boundingBox.clone().applyMatrix4(p.o.matrixWorld))}})
      const d=b.getSize(new T.Vector3()),m=Math.max(d.x,d.y,d.z)
      if(!(m>0&&isFinite(m)))throw Error(name+' has no visible size.')
      up.scale=2.7/m;inner.scale.setScalar(up.scale);inner.position.copy(b.getCenter(new T.Vector3())).multiplyScalar(-up.scale)}
    // Orientation and hidden parts together, as saved and as used by undo
    up.look=()=>JSON.stringify([up.tip,[...up.off].sort((a,b)=>a-b)])
    up.setLook=t=>{const [tip,off]=JSON.parse(t);up.tip=tip;up.off=new Set(off);up.fit()}
    up.names=parts.map((p,i)=>(p.o.name||p.o.parent?.name||'').replace(/_/g,' ').trim()||'Part '+(i+1))
    up.fit()
    if(clips.length){up.mixer=new T.AnimationMixer(root);up.action=up.mixer.clipAction(clips[0]);up.action.play()}
    return up
  }
  const KIND=/\.(glb|gltf|fbx|obj|stl)$/i
  add=async(list_,picked)=>{
    let heads=list_.filter(f=>KIND.test(f.name)||VID.test(f.name));if(!heads.length&&picked)heads=list_.filter(f=>PIC.test(f.name))
    if(!heads.length){const im=list_.find(f=>/^image\//.test(f.type));if(im)return setBg(im)}
    if(!heads.length)return say('That file type is not supported. Use a 3D model (GLB, GLTF, FBX, OBJ, STL), a video (MP4, MOV, WebM) or an image.')
    const side=list_.filter(f=>!KIND.test(f.name)&&!VID.test(f.name));let kept=true
    for(const f of heads){
      say('Loading '+f.name)
      try{
        const files=(KIND.test(f.name)?[f,...side]:[f]).map(x=>({name:x.name,blob:x})),up=await read(f.name,files)
        up.files=files;record('add'+Math.random());M.push(Object.assign([f.name],{up}));S.model=M.length-1;S.start=0;S.at=0;Object.assign(S,MID);unspin();S.own=up.tinted;if(S.shade<.3)S.shade=.6
        S.lock=!!up.flat
        if(up.flat){asFlat(up);S.kind=2;const a=up.w/up.h,near=[[1,1],[2,9/16],[3,16/9]].find(x=>Math.abs(a/x[1]-1)<.03);if(near)S.frame=near[0];list();show();home();fitFlat(!!near)}
        else{list();show();home();level();centre()}
        try{up.id=await db('readwrite',s=>s.add({name:f.name,files,...row(up.look())}));show()}catch(e){console.error(e);kept=false}
        say('Added '+f.name+'.'+(up.flat?' The view is locked so it stays flat.':'')+(up.lost?' Some textures were not included, so those parts are plain. Select the image files together with the model to use them.':'')+(kept?' It stays in this browser only.':' It could not be saved, so it will be gone after a reload.'))
      }catch(e){console.error(e);say('Could not open '+f.name+'. '+(/KTX2|meshopt/i.test(e.message)?'It uses a compression this page cannot read. Export it without KTX2 or Meshopt.':e.message||''));return}
    }
  }
  // Stretch the model's own tones across the full dot range
  const tiny=new T.WebGLRenderTarget(160,160)
  level=()=>{
    if(mine()?.flat)return
    const px=new Uint8Array(160*160*4),bg=scene.background,l=[]
    cam.lookAt(orb.target);scene.background=null;R.setClearColor(0,0);R.setRenderTarget(tiny);R.clear();R.render(scene,cam)
    R.readRenderTargetPixels(tiny,0,0,160,160,px);R.setRenderTarget(null);scene.background=bg
    for(let i=0;i<px.length;i+=4)if(px[i+3]>250)l.push(Math.pow((px[i]*.2126+px[i+1]*.7152+px[i+2]*.0722)/255,1/2.2))
    if(l.length<20)return
    l.sort((a,b)=>a-b);const lo=l[l.length*.04|0],hi=l[l.length*.95|0]
    S.con=+Math.min(3,Math.max(1,.82/Math.max(hi-lo,.01))).toFixed(2)
    S.bri=+Math.max(-1.5,Math.min(1.5,-(((lo+hi)/2-.5)*S.con))).toFixed(2);show()
  }
  let depth=0
  const drag=e=>[...(e.dataTransfer?.types||[])].includes('Files')
  addEventListener('dragenter',e=>{if(drag(e)){e.preventDefault();depth++;stage.classList.add('over')}})
  addEventListener('dragover',e=>{if(drag(e))e.preventDefault()})
  addEventListener('dragleave',e=>{if(drag(e)&&--depth<=0){depth=0;stage.classList.remove('over')}})
  addEventListener('drop',e=>{if(!drag(e))return;e.preventDefault();depth=0;stage.classList.remove('over');add([...e.dataTransfer.files])})
  restore=async()=>{let rows=[];try{rows=await db('readonly',s=>s.getAll())}catch(e){console.error(e)}
    const b=rows.find(r=>r.id==='bg');rows=rows.filter(r=>r.id!=='bg')
    if(b)try{await loadBg(b.name,b.blob);bgShow();bgSay(b.name)}catch(e){console.error(e)}
    for(const r of rows)try{const up=await read(r.name,r.files);up.id=r.id;up.files=r.files;up.setLook(JSON.stringify([r.tip,r.off||[]]));M.push(Object.assign([r.name],{up}))}catch(e){console.error(e)}
    if(rows.length)list()}
  // A release outside the page never arrives, which would leave the model stuck to the pointer
  let held=null
  R.domElement.addEventListener('pointerdown',e=>{held={pointerId:e.pointerId,pointerType:e.pointerType,button:e.button};try{R.domElement.setPointerCapture(e.pointerId)}catch{}})
  addEventListener('pointerup',()=>{held=null})
  stopDrag=()=>{if(held){const h=held;held=null;document.dispatchEvent(new PointerEvent('pointerup',h))}
    // drop leftover glide too
    orb.enableDamping=false;orb.update();orb.enableDamping=true}
  addEventListener('pointermove',e=>{if(held&&e.pointerType==='mouse'&&!e.buttons){e.stopImmediatePropagation();stopDrag()}},true)
  addEventListener('blur',()=>{if(held)stopDrag()})
  const UNIT=.027,UP=new T.Vector3(0,1,0)
  // Draw the axis over the scene, following the camera
  const paintAxis=()=>{const g=$('axis'),on=S.axshow&&!empty()&&!document.querySelector('aside').inert;if(g.hasAttribute('hidden')===on)g.toggleAttribute('hidden',!on);if(!on)return
    const c=R.domElement.style,w=parseFloat(c.width),h=parseFloat(c.height);if(!w)return;for(const k of['left','top','width','height'])if(g.style[k]!==c[k])g.style[k]=c[k]
    const to=v=>{const p=lean.localToWorld(v.clone());const front=p.clone().applyMatrix4(cam.matrixWorldInverse).z<-cam.near;p.project(cam);return[(p.x+1)/2*w,(1-p.y)/2*h,front]}
    const dir=new T.Vector3(+(S.axis===0),+(S.axis===1),+(S.axis===2)).multiplyScalar(2),a=to(turn.position.clone().add(dir)),b=to(turn.position.clone().sub(dir)),o=to(turn.position)
    const d=a[2]&&b[2]?`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`:'';for(const p of g.querySelectorAll('path'))p.setAttribute('d',d)
    $('pivot').setAttribute('transform',`translate(${o[0].toFixed(1)} ${o[1].toFixed(1)})`)}
  // Pointer to pivot, on the plane that faces the camera through the current pivot
  pivotAt=(cx,cy,off,first)=>{const r=R.domElement.getBoundingClientRect(),o=lean.localToWorld(turn.position.clone()).project(cam),x=(cx-r.left)/r.width*2-1,y=1-(cy-r.top)/r.height*2
    if(first)return[o.x-x,o.y-y]
    const p=lean.worldToLocal(new T.Vector3(x+off[0],y+off[1],o.z).unproject(cam)).applyAxisAngle(UP,-S.start*Math.PI/180).divideScalar(UNIT);return isFinite(p.x+p.y+p.z)?p.toArray():null}
  let cur=null,cellK=1,framed=0,tlOn=false,rulersOn=false,busy=null,first=true,view=[1,1]
  apply=()=>{
    const m=M[S.model]
    if(cur!==m){if(cur?.up){held3.remove(cur.up.box);cur.up.video?.pause()}if(m.up?.video)m.up.fresh=true;cur=m;mesh.visible=!m.up&&!!m[1]
      if(m.up)held3.add(m.up.box);else if(m[1]){mesh.geometry.dispose();mesh.geometry=new T[m[1]+'Geometry'](...m[2])}}
    if(m.up)for(const p of m.up.parts){p.o.material=S.own?p.own:p.plain;if(m.up.flat)continue;p.plain.color.set(hex(S.shade)).convertSRGBToLinear();p.plain.roughness=S.rough;p.plain.metalness=S.metal}
    mat.color.set(hex(S.shade)).convertSRGBToLinear();mat.roughness=S.rough;mat.metalness=S.metal
    hemi.intensity=.5*S.power;for(const l of sun.children)l.intensity=l.userData.i*S.power;sun.rotation.y=S.az*Math.PI/180
    lean.rotation.z=S.tilt*Math.PI/180;begin.rotation.y=S.start*Math.PI/180;held3.position.set(-S.pivx,-S.pivy,-S.pivz).multiplyScalar(UNIT);turn.position.set(S.pivx,S.pivy,S.pivz).multiplyScalar(UNIT).applyAxisAngle(UP,S.start*Math.PI/180);lean.scale.setScalar(S.size);u.uGain.value=S.gain;u.uSoftness.value=S.soft
    lens(S.zoom,S.x,S.y);guides()
    orb.enabled=!S.lock;if(S.lock&&held)stopDrag()
    if((framed!==S.frame||tlOn!==S.tl||rulersOn!==S.rulers)&&!first){framed=S.frame;tlOn=S.tl;rulersOn=S.rulers;size()}
    u.uCell.value=S.cell*cellK;u.uAngle.value=S.angle*Math.PI/180;u.uShape.value=S.shape
    u.uBrightness.value=S.bri;u.uContrast.value=S.con;u.uInvert.value=+S.invert
    if(bgUsed!==bgImage){bgUsed=bgImage;u.uImage.value?.dispose();u.uImage.value=null;u.uImageAspect.value=0
      if(bgImage){const t=new T.Texture(bgImage.source);t.minFilter=T.LinearMipmapLinearFilter;t.premultiplyAlpha=true;t.needsUpdate=true;u.uImage.value=t;u.uImageAspect.value=bgImage.source.width/bgImage.source.height}}
    u.uBorder.value.set(S.bufc||(S.invert?S.ink:S.paper));u.uCut.value=S.cut;u.uClear.value=+seeThrough();u.uChecker.value=12*cellK
    u.uImageOpacity.value=S.bgop;u.uImageWhole.value=S.bgfit
    u.uInk.value.set(S.ink);u.uPaper.value.set(S.paper);stage.style.background=S.paper
  }
  const draw=()=>{R.setClearColor(0,0);R.setRenderTarget(rt);R.render(scene,cam);measure();R.setRenderTarget(null);R.render(post,flat)}
  // A close crop, so the dots are still readable at thumbnail size
  thumb=()=>{const c=document.createElement('canvas'),e=R.domElement,k=Math.min(e.width,e.height)*.42;c.width=c.height=96;draw();c.getContext('2d').drawImage(e,(e.width-k)/2,(e.height-k)/2,k,k,0,0,96,96);return c.toDataURL('image/png')}
  // Scale and shift in the picture plane, so perspective and orbit stay as they are
  const lens=(zoom,x,y)=>{const a=cam.aspect;cam.fov=S.fov;cam.zoom=zoom
    if(x||y)cam.setViewOffset(1,1,-x/100,y/100,1,1);else cam.clearViewOffset();cam.aspect=a;cam.updateProjectionMatrix()}
  const paintRulers=()=>{const c=R.domElement.style,w=parseFloat(c.width)||0,h=parseFloat(c.height)||0;if(!S.rulers||!w)return
    const f=frameNow(),kx=w/f.fw,ky=h/f.fh,step=[5,10,20,50,100,200,500,1000].find(n=>n*kx>=52)||1000,sub=step/(step%4?5:4)
    const strip=(id,len,from,k,size,side)=>{const a=Math.ceil(-from/k/sub),b=Math.floor((len-from)/k/sub);let d='',t='';for(let n=a;n<=b;n++){const v=n*sub,p=from+v*k,big=Math.abs(v/step-Math.round(v/step))<1e-6,o=v<-.01||v>size+.01?.45:1
        d+=`<path opacity="${o}" stroke="currentColor" d="${side?`M${big?0:17} ${p.toFixed(1)}H24`:`M${p.toFixed(1)} ${big?0:17}V24`}"/>`
        if(big)t+=side?`<text opacity="${o}" transform="translate(11 ${(p-4).toFixed(1)}) rotate(-90)">${Math.round(v)}</text>`:`<text opacity="${o}" x="${(p+4).toFixed(1)}" y="11">${Math.round(v)}</text>`}
      $(id).firstElementChild.innerHTML=d+t}
    strip('rtop',stage.clientWidth-24,f.left-24,kx,f.fw,false);strip('rleft',$('rleft').clientHeight,f.top-76,ky,f.fh,true)
    rules().forEach(([axis,p],i)=>{const e=$('rlayer').children[i];if(!e)return;const size=axis==='x'?f.fw:f.fh;e.hidden=p>size;e.style.setProperty('--g',S.guide)
      Object.assign(e.style,axis==='x'?{left:f.left+p*kx+'px',top:f.top+'px',height:h+'px',width:''}:{top:f.top+p*ky+'px',left:f.left+'px',width:w+'px',height:''})
      e.setAttribute('aria-label',(axis==='x'?'Vertical':'Horizontal')+' guide');e.setAttribute('aria-valuemin',0);e.setAttribute('aria-valuemax',size);e.setAttribute('aria-valuenow',p);e.setAttribute('aria-valuetext',px(p))})
    $('rsize').textContent=`Positions are pixels from the top left of a ${f.fw} × ${f.fh} frame.`+(rules().some(([a,p])=>p>(a==='x'?f.fw:f.fh))?' Guides past the edge of this frame are hidden.':'')}
  const guides=()=>{paintRulers();const c=R.domElement.style,w=parseFloat(c.width)||0,h=parseFloat(c.height)||0,g=$('guides');if(!w)return
    Object.assign(g.style,{left:c.left,top:c.top,width:w+'px',height:h+'px',stroke:S.guide})
    const v=f=>`M${(w*f).toFixed(1)} 0V${h}`,l=f=>`M0 ${(h*f).toFixed(1)}H${w}`,box=(mx,my)=>`M${mx} ${my}H${w-mx}V${h-my}H${mx}Z`,out=[]
    const add=(d,o=.9,dash='')=>out.push(`<path d="${d}" opacity="${o}" stroke-dasharray="${dash}"/>`)
    if(S.ggrid)add([...Array(S.cols-1)].map((_,i)=>v((i+1)/S.cols)).join('')+[...Array(S.rows-1)].map((_,i)=>l((i+1)/S.rows)).join('')+box(0,0),.5)
    if(S.gthird)add([1/3,2/3].map(f=>v(f)+l(f)).join(''))
    if(S.ggold)add([.381966,.618034].map(f=>v(f)+l(f)).join(''),.9,'8 4')
    if(S.gmid)add(v(.5)+l(.5))
    if(S.gdiag)add(`M0 0L${w} ${h}M${w} 0L0 ${h}`,.7)
    if(S.gsafe){add(box(w*.05,h*.05));add(box(w*.1,h*.1),.9,'4 4')}
    if(S.gmargin){const m=Math.min(w,h)*S.margin/100;add(box(m,m),.9,'2 4')}
    g.innerHTML=out.join('')}
  // Outline of the model over its whole motion, as fractions of the frame from its middle
  const probe=new T.WebGLRenderTarget(256,256),pix=new Uint8Array(256*256*4)
  const outline=(zoom,x,y)=>{
    const q=turn.quaternion.clone(),py=lean.position.y,bg=scene.background,act=cur?.up?.action,clip=act&&S.play&&S.aspeed?act.getClip().duration:0,t0=act?.time||0
    const spin=S.spin&&S.speed,n=spin||clip||S.bob?24:1;let a=256,b=-1,c=256,d=-1
    lens(zoom,x,y);scene.background=null;R.setClearColor(0,0);R.setRenderTarget(probe)
    for(let i=0;i<n;i++){const p=i/n
      if(spin){turn.quaternion.copy(q);turn['rotate'+'XYZ'[S.axis]](2*Math.PI*p)}
      if(S.bob)lean.position.y=Math.sin(2*Math.PI*p*5)*S.bob
      if(clip)cur.up.mixer.setTime(t0+clip*(p*7%1))
      R.clear();R.render(scene,cam);R.readRenderTargetPixels(probe,0,0,256,256,pix)
      for(let k=3,j=0;j<256;j++)for(let i=0;i<256;i++,k+=4)if(pix[k]>127){if(i<a)a=i;if(i>b)b=i;if(j<c)c=j;if(j>d)d=j}}
    R.setRenderTarget(null);scene.background=bg;turn.quaternion.copy(q);lean.position.y=py;if(clip)cur.up.mixer.setTime(t0);lens(S.zoom,S.x,S.y)
    return b<0?null:{l:a/256-.5,r:(b+1)/256-.5,b:c/256-.5,t:(d+1)/256-.5}}
  centre=(resize=true)=>{
    if(busy&&document.querySelector('aside').inert)return
    orb.update();cam.updateMatrixWorld()
    const edge=Math.min(.45,S.margin/100+(S.cut!==2?S.buf/1080:0)),m=edge*Math.min(1,1/cam.aspect),k=edge*Math.min(1,cam.aspect),clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
    let z=resize?.2:S.zoom,x=0,y=0
    // Rough pass, then two at final size for accuracy
    for(let i=0;i<3;i++){const o=outline(z,x,y);if(!o)return
      const cx=((o.l+o.r)/2-x/100)/z,cy=((o.b+o.t)/2-y/100)/z
      if(resize)z=clamp(z*Math.min((1-2*m)/(o.r-o.l),(1-2*k)/(o.t-o.b)),.2,4)
      x=-cx*z*100;y=-cy*z*100}
    S.zoom=+z.toFixed(3);S.x=+clamp(x,-50,50).toFixed(1);S.y=+clamp(y,-50,50).toFixed(1);show()}
  settle=()=>clearTimeout(later)
  busyNow=()=>!!busy
  camGet=()=>[...cam.position.toArray(),...orb.target.toArray()]
  camSet=c=>{if(!c)return;cam.position.fromArray(c);orb.target.fromArray(c,3);orb.update()}
  orb.addEventListener('start',()=>record('camera'))
  let later;soon=(resize=true)=>{clearTimeout(later);later=setTimeout(()=>S.auto&&centre(resize),120)}
  orb.addEventListener('end',()=>{if(S.auto)soon(false)})
  // Pose at timeline position p. With nothing else moving, the timeline simply turns the model
  let held0=0,clipAt=-1
  const pose=p=>{const L=loop(),dir=Math.sign(S.speed)||1,spin=S.spin&&S.speed
    if(spin||!L.any)held0=dir*2*Math.PI*p
    turn.quaternion.set(0,0,0,1);turn['rotate'+'XYZ'[S.axis]](held0)
    lean.position.y=S.bob?Math.sin(2*Math.PI*L.bobs*p)*S.bob:0
    if(L.clips){const t=L.clips*L.dur*(p%1);if(Math.abs(t-clipAt)>1e-6||cur.up.action.time!==t%L.dur){cur.up.mixer.setTime(t);clipAt=t}}}
  // Pick up from the angle on screen
  enterTl=()=>{const v=cur?.up?.video;if(v){S.at=Math.max(0,Math.min(1,(v.currentTime-S.vin)/loop().len));held0=0;return}
    const q=turn.quaternion,a=2*Math.atan2([q.x,q.y,q.z][S.axis],q.w)*(Math.sign(S.speed)||1)/(2*Math.PI);S.at=((a%1)+1)%1;held0=(Math.sign(S.speed)||1)*2*Math.PI*S.at}
  const fit=()=>Math.min(1,cam.aspect*1.15)
  fitK=fit
  const size=()=>{const rs=S.rulers?24:0,W=stage.clientWidth-rs,bar=S.tl?$('tlbar').offsetHeight:0,top=$('topbar').offsetHeight,H=stage.clientHeight-bar-top-rs;if(!W||H<=0)return
    stage.style.setProperty('--tl',bar+'px')
    const c=R.domElement,a=[0,1,9/16,16/9][S.frame],pad=a?16:0;let w=W,h=H
    if(busy){w=view[0];h=view[1];const k=Math.min((W-pad*2)/w,(H-pad*2)/h);w=w*k|0;h=h*k|0}
    else if(a){w=Math.min(W-pad*2,(H-pad*2)*a);h=w/a|0;w|=0}
    Object.assign(c.style,{width:w+'px',height:h+'px',left:rs+(W-w)/2+'px',top:top+rs+(H-h)/2+'px',outline:a?'1px solid #8888':'0'})
    if(busy)return guides()
    view=[w,h];cellK=Math.min(devicePixelRatio||1,2);const f=fit();buffers(Math.round(w*cellK),Math.round(h*cellK));cam.aspect=w/h;cam.updateProjectionMatrix()
    if(first){first=false;framed=S.frame;tlOn=S.tl;rulersOn=S.rulers;home()}else zoomBy(f/fit())
    apply();draw()}
  const buffers=(w,h)=>{R.setSize(w,h,false);u.resolution.value.set(w,h);rt.setSize(w,h)}
  // Same framing and dot count as on screen, at output resolution
  const target=short=>{const a=[view[0]/view[1],1,9/16,16/9][S.frame],e=x=>Math.round(x/2)*2;return a>=1?[e(short*a),short]:[short,e(short/a)]}
  frameNow=()=>{const c=R.domElement.style;if(!parseFloat(c.width))return null;const [fw,fh]=target(1080);return{left:parseFloat(c.left),top:parseFloat(c.top),w:parseFloat(c.width),h:parseFloat(c.height),fw,fh}}
  const enlarge=short=>{const [w,h]=target(short);cellK=h/view[1];buffers(w,h);apply();return[w,h]}
  const start=text=>{$('live').hidden=false;$('clock').textContent=text;$('recnote').textContent=''}
  const finish=()=>{busy=null;$('live').hidden=true;document.querySelector('aside').inert=$('topbar').inert=$('tlbar').inert=false;for(const e of document.querySelectorAll('#exp,#reset,[name=frame]'))e.disabled=false;size();show()}
  makeStill=async()=>{if(busy)return
    if(S.cut||seeThrough()){const [w,h]=enlarge(S.res),g=cutter(w,h);let px;try{px=g.grab()}finally{g.done();size()}
      try{const b=await png(px,w,h);$('recnote').textContent=await save(fname(w,h,'png').replace('.png','-cutout.png'),b)}catch(e){console.error(e);$('recnote').textContent='The cut-out could not be made. '+(e.message||'')}
      return}
    const [w,h]=enlarge(S.res);draw();const p=new Promise(r=>R.domElement.toBlob(r,'image/png'));size()
    const b=await p;$('recnote').textContent=b?await save(fname(w,h,'png'),b):'The still could not be made at this size.'}

  // Standard video-range BT.709, so players and editors show the same black, white and colors as the page
  const toYUV=(w,h)=>{const g=R.getContext(),px=new Uint8Array(w*h*4),out=new Uint8Array(w*h*3/2),cw=w/2,U=w*h,V=U+U/4
    const cs={primaries:'bt709',transfer:'bt709',matrix:'bt709',fullRange:false}
    return(timestamp,duration)=>{
      g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,px)
      for(let y=0;y<h;y++){let i=(h-1-y)*w*4,o=y*w;for(let x=0;x<w;x++,i+=4)out[o++]=16.5+px[i]*.182586+px[i+1]*.614231+px[i+2]*.062007}
      for(let y=0;y<h/2;y++){let i=(h-1-y*2)*w*4,k=i-w*4,o=y*cw
        for(let x=0;x<cw;x++,i+=8,k+=8,o++){const r=(px[i]+px[i+4]+px[k]+px[k+4])/4,G=(px[i+1]+px[i+5]+px[k+1]+px[k+5])/4,b=(px[i+2]+px[i+6]+px[k+2]+px[k+6])/4
          out[U+o]=128.5-r*.100644-G*.338572+b*.439216;out[V+o]=128.5+r*.439216-G*.398942-b*.040274}}
      return new VideoFrame(out,{format:'I420',codedWidth:w,codedHeight:h,timestamp,duration,colorSpace:cs})}}

  // Transparent output. Colors are written straight (not premultiplied), so edges composite without a halo
  const CRC=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n})
  const crc=(b,c=-1)=>{for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^c>>>8;return c}
  const text=t=>new TextEncoder().encode(t)
  const png=async(raw,w,h)=>{
    const z=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())
    const chunk=(type,d)=>{const o=new Uint8Array(d.length+12),v=new DataView(o.buffer);v.setUint32(0,d.length);o.set(text(type),4);o.set(d,8);v.setUint32(d.length+8,~crc(o.subarray(4,d.length+8))>>>0);return o}
    const H=new Uint8Array(13),v=new DataView(H.buffer);v.setUint32(0,w);v.setUint32(4,h);H[8]=8;H[9]=6
    return new Blob([new Uint8Array([137,80,78,71,13,10,26,10]),chunk('IHDR',H),chunk('sRGB',new Uint8Array([0])),chunk('IDAT',z),chunk('IEND',new Uint8Array(0))],{type:'image/png'})}
  const cutter=(w,h)=>{const out=new T.WebGLRenderTarget(w,h),px=new Uint8Array(w*h*4)
    return{done:()=>out.dispose(),grab(){
      R.setClearColor(0,0);R.setRenderTarget(rt);R.render(scene,cam);measure();u.uChecker.value=0;R.setRenderTarget(out);R.render(post,flat);u.uChecker.value=12*cellK
      R.readRenderTargetPixels(out,0,0,w,h,px);R.setRenderTarget(null)
      const raw=new Uint8Array((w*4+1)*h);for(let y=0;y<h;y++)raw.set(px.subarray((h-1-y)*w*4,(h-y)*w*4),y*(w*4+1)+1)
      return raw}}}
  const zip=async files=>{const parts=[],dir=[];let at=0,dirLen=0
    for(const [name,blob] of files){const n=text(name),sum=~crc(new Uint8Array(await blob.arrayBuffer()))>>>0,z=blob.size
      const head=(c)=>{const o=new Uint8Array((c?46:30)+n.length),v=new DataView(o.buffer),k=c?2:0;v.setUint32(0,c?0x02014b50:0x04034b50,true);v.setUint16(4,20,true);if(c)v.setUint16(6,20,true)
        v.setUint16(6+k,0x800,true);v.setUint16(12+k,0x21,true);v.setUint32(14+k,sum,true);v.setUint32(18+k,z,true);v.setUint32(22+k,z,true);v.setUint16(26+k,n.length,true);if(c)v.setUint32(42,at,true);o.set(n,c?46:30);return o}
      const d=head(true),l=head(false);parts.push(l,blob);dir.push(d);dirLen+=d.length;at+=l.length+z}
    const e=new Uint8Array(22),v=new DataView(e.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,dirLen,true);v.setUint32(16,at,true)
    if(at>4e9)throw Error('It is over 4 GB. Use 1080p, 30 fps or a shorter loop.')
    return new Blob([...parts,...dir,e],{type:'application/zip'})}
  const makeCut=async L=>{
    if(!window.CompressionStream){$('recnote').textContent='This browser cannot write transparent frames. Update it, or use Chrome, Edge, Safari or Firefox.';return}
    let stop=false,g;busy={stop(){stop=true}};document.querySelector('aside').inert=$('topbar').inert=$('tlbar').inert=true;show();start('Cutting out 0%')
    const q=S.spin&&S.speed?new T.Quaternion():turn.quaternion.clone(),was=turn.quaternion.clone(),bob0=0,clip0=0
    try{
      const [w,h]=enlarge(S.res),N=Math.round(L.len*S.fps),stem=fname(w,h,'zip').slice(0,-4),files=[],jobs=new Set();let bad=null;g=cutter(w,h)
      let png0=null,p0=-1,seed0=-1
      for(let i=0;i<N&&!stop&&!bad;i++){const p=hold(i/N,L.len)
        turn.quaternion.copy(q);turn['rotate'+'XYZ'[S.axis]](2*Math.PI*L.turns*p)
        lean.position.y=Math.sin(bob0+2*Math.PI*L.bobs*p)*S.bob;if(L.clips)cur.up.mixer.setTime(clip0+L.clips*L.dur*p)
        if(cur?.up?.video)await frameAt(cur.up,S.vin+L.len*p)
        // A held pose is the same picture, so make it once
        if(p!==p0||seed0!==u.uSeed.value){p0=p;seed0=u.uSeed.value;png0=png(g.grab(),w,h);if(i%6===0)draw()}
        const job=png0.then(b=>{files[i]=[stem+'/'+stem+'_'+String(i).padStart(4,'0')+'.png',b]},e=>{bad=e}).finally(()=>jobs.delete(job));jobs.add(job)
        $('clock').textContent='Cutting out '+Math.round(i/N*100)+'%'
        await new Promise(r=>setTimeout(r));while(jobs.size>3)await Promise.race(jobs)}
      await Promise.all(jobs);if(bad)throw bad
      if(stop)$('recnote').textContent='Cancelled.'
      else{$('clock').textContent='Packing';review(await zip(files),w,h,'zip',files[0][1],N)}
    }catch(e){console.error(e);$('recnote').textContent='The cut-out could not be made. '+(e.message||'')}
    finally{g?.done();turn.quaternion.copy(was);finish()}
  }

  // Posterize time: hold each pose for a whole step. p runs 0 to 1 over len seconds
  const hold=(p,len)=>{const n=r=>Math.max(1,Math.round(len*r)),at=k=>Math.min(k-1,Math.floor(p*k+1e-6))
    u.uSeed.value=boils()?at(n(stepRate()))%997+1:0
    if(!S.pt)return p;const k=n(S.pfps);return at(k)/k}

  const makeLoop=async()=>{
    cur?.up?.video?.pause()
    const L=loop();if(!L.any)return
    playing=false;if(S.tl)pose(0)
    if(S.cut)return makeCut(L)
    if(!window.VideoEncoder){$('recnote').textContent='This browser cannot render loops. Use Live, or open the page in a current Chrome, Edge or Safari.';return}
    let stop=false;busy={stop(){stop=true}};document.querySelector('aside').inert=$('topbar').inert=$('tlbar').inert=true;show();start('Rendering 0%')
    const q=S.spin&&S.speed?new T.Quaternion():turn.quaternion.clone(),was=turn.quaternion.clone(),err=[],bob0=0,clip0=0;let enc
    try{
      await new Promise((ok,no)=>{if(window.Mp4Muxer)return ok();const e=document.createElement('script');e.src='vendor/mp4-muxer.js';e.onload=ok;e.onerror=()=>no(Error('The video writer could not load. Check your connection.'));document.head.append(e)})
      const [w,h]=enlarge(S.res),fps=S.fps,N=Math.round(L.len*fps),grab=toYUV(w,h)
      const base={width:w,height:h,framerate:fps,bitrate:Math.min(1.2e8,Math.max(2e7,Math.round(w*h*fps*.3))),latencyMode:'quality'}
      let conf,kind;for(const [k,c] of[['avc','avc1.640034'],['avc','avc1.640033'],['avc','avc1.64002a'],['avc','avc1.42e034'],['vp9','vp09.00.51.08']]){
        const x={...base,codec:c,...(k==='avc'?{avc:{format:'avc'}}:{})};if((await VideoEncoder.isConfigSupported(x).catch(()=>({}))).supported){conf=x;kind=k;break}}
      if(!conf)throw Error(S.res>1080?'This device cannot encode 4K. Try 1080p.':'This browser has no video encoder for this size. Use Live instead.')
      const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:kind,width:w,height:h,frameRate:fps},fastStart:'in-memory'})
      enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>err.push(e)});enc.configure(conf)
      for(let i=0;i<N&&!stop&&!err.length;i++){const p=hold(i/N,L.len)
        turn.quaternion.copy(q);turn['rotate'+'XYZ'[S.axis]](2*Math.PI*L.turns*p)
        lean.position.y=Math.sin(bob0+2*Math.PI*L.bobs*p)*S.bob;if(L.clips)cur.up.mixer.setTime(clip0+L.clips*L.dur*p)
        if(cur?.up?.video)await frameAt(cur.up,S.vin+L.len*p)
        draw();const f=grab(Math.round(i*1e6/fps),Math.round(1e6/fps));enc.encode(f,{keyFrame:i%(fps*2)===0});f.close()
        $('clock').textContent='Rendering '+Math.round(i/N*100)+'%'
        do await new Promise(r=>setTimeout(r));while(enc.encodeQueueSize>3&&!err.length)
      }
      if(err.length)throw err[0]
      if(stop)$('recnote').textContent='Cancelled.'
      else{$('clock').textContent='Finishing';await enc.flush();if(err.length)throw err[0];mux.finalize();review(new Blob([mux.target.buffer],{type:'video/mp4'}),w,h,'mp4')}
    }catch(e){console.error(e);$('recnote').textContent='The loop could not be made. '+(e.message||'')}
    finally{if(enc&&enc.state!=='closed')enc.close();turn.quaternion.copy(was);finish()}
  }
  const goLive=()=>{
    const type=window.MediaRecorder&&['video/mp4;codecs=avc1.640034','video/mp4;codecs=avc1.64002a','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
    if(!type||!R.domElement.captureStream){$('recnote').textContent='This browser cannot record the scene.';return}
    let rec,tick
    try{
      busy={stop(){if(rec.state!=='inactive')rec.stop()}};show()
      const [w,h]=enlarge(1080),parts=[],x=type.includes('mp4')?'mp4':'webm',stream=R.domElement.captureStream(Math.max(24,S.fps))
      rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:Math.min(8e7,Math.max(2e7,Math.round(w*h*S.fps*.3)))})
      let bad=false
      rec.ondataavailable=e=>e.data.size&&parts.push(e.data);rec.onerror=e=>{bad=true;console.error(e)}
      rec.onstop=()=>{clearInterval(tick);stream.getTracks().forEach(t=>t.stop());finish();openSheet(true)
        if(parts.length)review(new Blob(parts,{type:type.split(';')[0]}),w,h,x);if(bad||!parts.length)$('recnote').textContent='The recording stopped early.'}
      for(const e of document.querySelectorAll('#exp,#reset,[name=frame]'))e.disabled=true
      start('0:00');rec.start(1000);const t0=performance.now()
      tick=setInterval(()=>{const t=(performance.now()-t0)/1000|0;$('clock').textContent=(t/60|0)+':'+String(t%60).padStart(2,'0');if(t>=300)busy?.stop()},250)
    }catch(e){console.error(e);clearInterval(tick);finish();openSheet(true);$('recnote').textContent='The recording could not start. '+(e.message||'')}
  }
  makeVideo=()=>makeLoop();goLiveNow=()=>{sheet=false;show();goLive()}
  $('stop').onclick=()=>busy?.stop()
  $('msg').remove();stage.append(R.domElement)
  show();const ro=new ResizeObserver(size);ro.observe(stage)
  const clock=new T.Clock()
  let owed=0,moved=0,edgeT=0
  R.setAnimationLoop(()=>{const real=clock.getDelta();if(document.querySelector('aside').inert)return paintAxis();
    // Posterized time saves up real time and spends it in whole steps
    const tick=real,cap=S.pt?1.1:.1;let dt=tick;if(S.pt){owed=Math.min(owed+tick,1.1);const per=1/S.pfps;dt=Math.floor(owed/per+1e-6)*per;owed-=dt}else owed=0
    if(!S.tl||playing)edgeT+=Math.min(tick,.1);u.uSeed.value=boils()?Math.floor(edgeT*stepRate()+1e-6)%997+1:0
    if(cur?.up?.video)runVideo(cur.up)
    if(S.tl){const L=loop();if(playing&&!cur?.up?.video){S.at=(S.at+Math.min(tick,.1)/L.len)%1;tlShow()}
      const seed=u.uSeed.value;pose(playing?hold(S.at,L.len):S.at);u.uSeed.value=seed}
    else{if(S.play)cur?.up?.mixer?.update(dt*S.aspeed)
    if(S.spin&&!holdStill)turn['rotate'+'XYZ'[S.axis]](S.speed*Math.PI/180*Math.min(dt,cap))
    moved+=dt;lean.position.y=S.bob?Math.sin(moved*1.5)*S.bob:0}
    orb.update();draw();paintAxis()})
}catch(e){console.error(e);show();if($('msg'))$('msg').textContent='The 3D view needs WebGL, which this browser has turned off or could not load. The React code still works.'}
const back=d=>{if(d&&d.fps&&!d.rate)d={...d,rate:d.pt?d.pfps:d.fps};if(d&&d.speed&&!d.turn)d={...d,turn:Math.max(1,Math.min(60,360/Math.abs(d.speed))),dir:Math.sign(d.speed)};for(const k in D)if(d&&typeof d[k]===typeof D[k])S[k]=d[k];show()}
const boot=async d=>{let old=null;try{old=JSON.parse(localStorage.getItem('halftone-settings'))}catch{}
  d=d||old;const base=M.length,want=d?.model;back(d&&(want>=base||old?.upload)?{...d,model:0}:d);await restore()
  const i=old?.upload?M.findIndex(m=>m.up?.id===old.upload):-1
  if(want>=base||old?.upload){if(i>0)S.model=i;else if(M[want])S.model=want;else Object.assign(S,{bri:D.bri,con:D.con,shade:D.shade})}
  if(bgImage&&S.model===0&&!S.v)S.model=NONE
  S.v=1;booted=true;show()}
boot()
}
