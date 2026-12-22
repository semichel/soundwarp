import {Flight,initial} from './campaign.js'
import {draw} from './render.js'
import {stages} from './art.js'
import {unlock,toggle} from './audio.js'
const $=id=>document.getElementById(id),cv=document.querySelector('canvas')
let run,save=initial(),mode,drag,now=0,last=performance.now(),keys=new Set()
const slot='solrift-1'
try{const data=JSON.parse(localStorage.getItem(slot));if(data&&stages[data.stage]&&data.build)save=data}catch{}
function panel(id,tag,title,copy,actions){
  mode=id;drag=null;keys.clear()
  $('controls').hidden=true;$('panel').hidden=false
  $('panel').className=id==='home'?'home':''
  $('tag').textContent=tag;document.querySelector('h1').textContent=title
  document.querySelector('p').textContent=copy
  $('actions').replaceChildren()
  for(const [text,fn,sub] of actions){
    const btn=document.createElement('button');btn.textContent=text
    if(sub){const span=document.createElement('span');span.textContent=sub;btn.appendChild(span)}
    btn.onclick=()=>{unlock();fn()};$('actions').appendChild(btn)
  }
}
function home(){
  run=null
  panel('home','','','Dra för att styra. Håll fiender i ljuskäglan för att låsa strålvapnet.',[
    [save.stage?'FORTSÄTT • '+stages[save.stage][0].toUpperCase():'▶  STARTA KAMPANJ',start],
    ['STJÄRNKARTA',map]])
}
function map(){
  panel('map','FLYGRUTT  /  04 SEKTORER','Stjärnkarta',stages.map((s,i)=>(i<save.stage?'✓ ':i===save.stage?'▶ ':'· ')+'0'+(i+1)+' '+s[0]+'  /  '+s[1]).join('\n\n'),[
    ['TILLBAKA',home],...(save.stage?[['BÖRJA OM FRÅN BANA 1',()=>{save=initial();persist();start()}]]:[])])
}
function persist(){try{localStorage.setItem(slot,JSON.stringify(save))}catch{}}
function start(){run=new Flight(save);resume()}
function resume(){mode='play';$('panel').hidden=true;$('controls').hidden=false;last=performance.now()}
function pause(){
  if(mode==='pause')return resume()
  if(mode!=='play'||run.state!=='fly')return
  panel('pause','BANA '+(run.stage+1),'Paus',stages[run.stage][0]+' • '+run.points+' poäng',[['FORTSÄTT',resume],['TILL MENYN',home,'Pågående bana börjar om.']])
}
function step(){
  const k=run.stage
  if(run.state==='draft'){
    panel('draft','MODUL '+(run.pick+1)+' / 2   •   BANA '+(k+1),'Bygg om','Välj en modul för resten av kampanjen.',run.cards.map(([key,title,desc],i)=>[title.toUpperCase()+'  +'+(1+run.build[key]),()=>{run.choose(i);resume()},desc]))
  }else if(run.state==='lost'){
    panel('lost','SIGNAL FÖRLORAD','Skeppet föll',stages[k][0]+' • '+run.points+' poäng',[['FÖRSÖK IGEN',start,'Starta från början av bana '+(k+1)],['TILL MENYN',home]])
  }else if(run.state==='next'){
    save=run.save();persist()
    panel('next','BANA '+(k+1)+' KLAR','Seger',stages[k][1]+' besegrad!\n'+run.points+' poäng',[['NÄSTA BANA',start,stages[k+1][0]],['TILL MENYN',home]])
  }else if(run.state==='won'){
    panel('won','04 / 04  •  SOLPORTEN ÖPPEN','Solen är fri','Du besegrade alla fyra bossar.\nSlutpoäng '+run.points,[['NY KAMPANJ',()=>{save=initial();persist();start()}],['TILL MENYN',home]])
  }
}
$('pause').onclick=pause;$('sound').onclick=()=>{$('sound').textContent=toggle()}
$('dash').onclick=()=>{if(mode==='play'){run.dash();if(drag){drag.x=drag.last;drag.px=run.p.x}}}
cv.onpointerdown=e=>{
 if(mode!=='play')return
 cv.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,last:e.clientX,y:e.clientY,px:run.p.tx,py:run.p.ty}
}
cv.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 drag.last=e.clientX
 run.p.tx=drag.px+(e.clientX-drag.x)*280/cv.clientWidth
 run.p.ty=drag.py+(e.clientY-drag.y)*500/cv.clientHeight
}
cv.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null}
document.onkeydown=e=>{
 const key=e.key.toLowerCase()
 if(e.repeat)return
 if(key==='p'||key==='escape')pause()
 if(mode==='play'&&key===' '){e.preventDefault();$('dash').click()}
 if(mode==='draft'&&'123'.includes(key))$('actions').children[+key-1]?.click()
 keys.add(key)
}
document.onkeyup=e=>keys.delete(e.key.toLowerCase())
document.onvisibilitychange=()=>{if(document.hidden&&mode==='play')pause()}
function frame(t){
 const dt=Math.max(0,Math.min(.06,(t-last)/1000));last=t
 if(!run||mode==='play')now+=dt
 if(mode==='play'){
   const p=run.p
   for(const [a,b,x,y] of [['a','arrowleft',-1,0],['d','arrowright',1,0],['w','arrowup',0,-1],['s','arrowdown',0,1]])
     if(keys.has(a)||keys.has(b)){p.tx+=x*dt*186;p.ty+=y*dt*186}
   const n=Math.ceil(dt*120)
   for(let i=0;i<n;i++)run.update(dt/n)
   $('dash').disabled=p.dash>0;$('dash').textContent=p.dash>0?p.dash.toFixed(1)+' S':'RUSNING'
   step()
 }
 draw(run,now,save.stage)
 requestAnimationFrame(frame)
}
home();requestAnimationFrame(frame)
