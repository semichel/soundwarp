import {fleet} from './vector.js'
import {Workshop,upgrades} from './workshop.js'
import {perks,rules} from './config.js?v=5'
import {Game} from './game.js?v=6'
import {Effects,resize} from './graphics.js?v=6'
import {toggle,unlock} from './audio.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),keys=new Set()
const vector=new URLSearchParams(location.search).get('mode')==='vector'
const recordKey=vector?'neonswarmVector':'neonswarmEndless'
let ship=0
$('mode').href=vector?'?v=6':'?mode=vector&v=6'
$('mode').textContent=vector?'Byt till klassiskt läge':'Testa Vektor • mållåsning'
if(vector){
  document.title='Neon Swarm • Vektor'
  $('title').innerHTML='NEON<br><em>VEKTOR</em>'
  $('info').innerHTML='Dra skeppet så att fiender hamnar i ljuskäglan.<br>Håll kvar för mållåsning och automatisk eld.'
  $('fleet').hidden=false
  $('legend').textContent='Puls flyttar skeppet åt sidan och rensar skott.'
  fleet.forEach((s,i)=>{
    const button=document.createElement('button')
    button.textContent=s.name;button.style.setProperty('--ship',s.color)
    button.onclick=()=>{
      ship=i
      for(const b of $('fleet').children)b.setAttribute('aria-pressed',String(b===button))
      $('fleet').dataset.info=s.info
    }
    $('fleet').appendChild(button)
    if(!i)button.click()
  })
}
let game,fx=new Effects(),state='menu',best=0,drag,last=performance.now(),sample=last,frames=0
try{best=Number(localStorage.getItem(recordKey))||0}catch{}
const pad=n=>String(n).padStart(6,'0')
$('best').textContent='REKORD '+pad(best)
const z=rules.zoom
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let storage
try{storage=window.localStorage}catch{}
const workshop=new Workshop(storage)
function refresh(){
  $('shop').textContent='⚙  VERKSTAD  ·  '+workshop.scrap+' ◈'
  $('balance').textContent=workshop.scrap+' ◈ SKROT'
  $('save').textContent=workshop.saved?'Sparas i den här webbläsaren':'Lagring spärrad • gäller bara tills sidan stängs'
  $('options').replaceChildren()
  for(const t of upgrades){
    const n=workshop.levels[t.key],price=workshop.cost(t),max=n===t.max
    const btn=document.createElement('button')
    btn.innerHTML='<div><b>'+t.title+' · '+n+'/'+t.max+'</b><span>'+t.bonus+' per nivå</span></div><strong>'+(max?'MAX':price+' ◈')+'</strong>'
    btn.disabled=max||workshop.scrap<price
    btn.onclick=()=>{if(workshop.buy(t))refresh()}
    $('options').appendChild(btn)
  }
}
refresh()
$('shop').onclick=()=>{refresh();$('workshop').hidden=false}
$('back').onclick=()=>{$('workshop').hidden=true}
function draft(){
  state='draft';drag=null;keys.clear();$('draft').hidden=false
  $('up').textContent='NIVÅ '+game.level+'  /  '+clock(game.time)
  $('cards').replaceChildren()
  game.choices.forEach((t,i)=>{
    const card=document.createElement('button'),n=game.rank[t.key]+1
    const desc=vector&&t.key==='pierce'?'Lås ytterligare '+n+' mål i siktfältet.':vector&&t.key==='split'?'Träffa upp till '+n+' extra mål per flank med 40 % skada.':vector&&t.key==='damage'?'Strålskada +'+n*50+' %.':t.describe(n)
    card.innerHTML='<i>'+t.icon+'</i><div><b>'+t.name+'</b> · '+n+'<span>'+desc+'</span></div>'
    card.onclick=()=>{
      if(state!=='draft')return
      game.choose(i);hud()
      if(game.choices.length)return draft()
      $('draft').hidden=true;state='play';last=performance.now()
    }
    $('cards').appendChild(card)
  })
}
function layout(){
  resize()
  if(!game)return
  const w=canvas.clientWidth*z,h=canvas.clientHeight*z
  for(const a of [game.p,...game.debris,...game.enemies,...game.shots,...game.danger]){
    a.x*=w/game.w;a.y*=h/game.h
    if(a.x0)a.x0*=w/game.w
  }
  game.p.tx=game.p.x;game.p.ty=game.p.y;game.w=w;game.h=h;drag=null
}
layout();new ResizeObserver(layout).observe(canvas)
function play(){
  unlock()
  if(state!=='paused'){fx=new Effects();game=new Game(canvas.clientWidth*z,canvas.clientHeight*z,fx,workshop,vector?ship:-1)}
  $('dash').hidden=!vector
  state='play';$('menu').hidden=true;$('pause').textContent='Ⅱ';last=performance.now()
}
function menu(over){
  $('fleet').hidden=!vector||!over;$('mode').hidden=!over;$('dash').hidden=true
  drag=null;keys.clear();state=over?'over':'paused'
  if(over){
    best=Math.max(best,game.score)
    try{localStorage.setItem(recordKey,best)}catch{}
  }
  $('best').textContent='REKORD '+pad(best)
  $('legend').textContent=perks.filter(t=>game.rank[t.key]).map(t=>t.name+' '+game.rank[t.key]).join(' · ')
  refresh();$('menu').hidden=false;$('pause').textContent='▶'
  $('title').innerHTML=over?'GAME<br><em>OVER</em>':'<em>PAUS</em>'
  $('info').textContent=clock(game.time)+' • Nivå '+game.level+' • '+game.score+' poäng • +'+game.earned+' ◈'
  $('start').textContent=over?'↻ SPELA IGEN':'▶ FORTSÄTT'
}
function pause(){if(!$('workshop').hidden)return;if(state==='play')menu(false);else if(state==='paused')play()}
$('start').onclick=play;$('pause').onclick=pause
$('sound').onclick=()=>{$('sound').textContent=toggle()}
$('dash').onclick=()=>{
  if(state!=='play'||!game.vector)return
  game.vector.dodge(game)
  if(drag)Object.assign(drag,{x:drag.lastX,y:drag.lastY,px:game.p.tx,py:game.p.ty})
}
$('nova').onclick=()=>{if(state==='play')game.nova()}
canvas.onpointerdown=e=>{
  if(state!=='play')return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:game.p.tx,py:game.p.ty,lastX:e.clientX,lastY:e.clientY}
}
canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  drag.lastX=e.clientX;drag.lastY=e.clientY
  game.p.tx=drag.px+(e.clientX-drag.x)*1.18*z
  game.p.ty=drag.py+(e.clientY-drag.y)*1.05*z
}
canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
document.onkeydown=e=>{
  if(e.code==='Space'||e.key.startsWith('Arrow'))e.preventDefault()
  keys.add(e.key.toLowerCase())
  if(e.repeat)return
  if(state==='draft'&&['1','2','3'].includes(e.key))$('cards').children[Number(e.key)-1].click()
  if(e.code==='ShiftLeft'||e.code==='ShiftRight')$('dash').click()
  if(e.code==='Space'&&state==='play')game.nova()
  if(e.key==='Escape'||e.key==='p')pause()
}
document.onkeyup=e=>keys.delete(e.key.toLowerCase())
document.onvisibilitychange=()=>{if(document.hidden&&state==='play')pause()}
function hud(){
  const {p,score,time,combo,energy}=game
  if(vector){
    const v=game.vector
    $('dash').textContent=v.wait>0?v.wait.toFixed(1)+' s':'PULS'
    $('dash').disabled=v.wait>0
    $('energy').textContent='NOVA '+Math.floor(energy)+'%'
  }
  $('score').textContent=pad(score);$('clock').textContent=clock(time)
  $('life').textContent='♥ '.repeat(p.hp)
  $('combo').textContent=combo>1?'×'+combo+' KOMBO':''
  if(!vector)$('energy').textContent='NOVAENERGI '+Math.floor(energy)+'%';$('fill').style.width=energy+'%'
  $('nova').classList.toggle('ready',energy>=100)
  $('level').textContent='NIVÅ '+game.level+'  ·  '+workshop.scrap+' ◈'
  $('progress').style.width=Math.min(100,game.xp/game.need*100)+'%'
  $('amount').textContent=game.xp+' / '+game.need+' XP'
}
function loop(now){
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now
  if(state==='play'){
    const p=game.p
    if(keys.has('arrowleft')||keys.has('a'))p.tx-=550*dt
    if(keys.has('arrowright')||keys.has('d'))p.tx+=550*dt
    if(keys.has('arrowup')||keys.has('w'))p.ty-=500*dt
    if(keys.has('arrowdown')||keys.has('s'))p.ty+=500*dt
    const steps=Math.ceil(dt/.012)
    for(let i=0;i<steps;i++)game.update(dt/steps)
    hud();if(game.over)menu(true);else if(game.choices.length)draft()
  }
  if(state!=='paused'&&state!=='draft')fx.draw(game,dt,state==='play')
  frames++
  if(now-sample>=500){
    const fps=Math.round(frames*1000/(now-sample))
    $('fps').textContent=['paused','draft'].includes(state)?'PAUS':fps+' FPS'
    $('count').textContent=(fx.parts.length+fx.gpuCount+(game?.debris.length||0)).toLocaleString('sv-SE')+' partiklar'
    fx.quality=fps<28?.28:fps<45?.65:1;frames=0;sample=now
  }
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
