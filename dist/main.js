import {powers} from './config.js'
import {Game} from './game.js?v=2'
import {Effects,resize} from './graphics.js?v=2'
import {toggle,unlock} from './audio.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),keys=new Set()
let game,fx=new Effects(),state='menu',best=0,drag,last=performance.now(),sample=last,frames=0
try{best=Number(localStorage.getItem('neonswarmBest'))||0}catch{}
const pad=n=>String(n).padStart(6,'0')
$('best').textContent='REKORD '+pad(best)
$('legend').innerHTML=powers.map(t=>'<div><b style="color:'+t.color+'">'+t.icon+'</b>'+t.name+'</div>').join('')
function layout(){
  resize()
  if(!game)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  for(const a of [game.p,...game.debris,...game.enemies,...game.items,...game.shots,...game.danger]){
    a.x*=w/game.w;a.y*=h/game.h
    if(a.x0){a.x0*=w/game.w;a.y0=125+(a.y0-125)*Math.min(40,h*.059)/Math.min(40,game.h*.059)}
  }
  game.p.tx=game.p.x;game.p.ty=game.p.y;game.w=w;game.h=h;drag=null
}
layout();new ResizeObserver(layout).observe(canvas)
function play(){
  unlock()
  if(state!=='paused'){fx=new Effects();game=new Game(canvas.clientWidth,canvas.clientHeight,fx)}
  state='play';$('menu').hidden=true;$('pause').textContent='Ⅱ';last=performance.now()
}
function menu(over){
  drag=null;keys.clear();state=over?'over':'paused'
  if(over){
    best=Math.max(best,game.score)
    try{localStorage.setItem('neonswarmBest',best)}catch{}
  }
  $('best').textContent='REKORD '+pad(best)
  $('menu').hidden=false;$('pause').textContent='▶'
  $('title').innerHTML=over?'GAME<br><em>OVER</em>':'<em>PAUS</em>'
  $('info').textContent='Våg '+game.wave+' • '+game.score+' poäng'
  $('start').textContent=over?'↻ SPELA IGEN':'▶ FORTSÄTT'
}
function pause(){if(state==='play')menu(false);else if(state==='paused')play()}
$('start').onclick=play;$('pause').onclick=pause
$('sound').onclick=()=>{$('sound').textContent=toggle()}
$('nova').onclick=()=>{if(state==='play')game.nova()}
canvas.onpointerdown=e=>{
  if(state!=='play')return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:game.p.tx,py:game.p.ty}
}
canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  game.p.tx=drag.px+(e.clientX-drag.x)*1.18
  game.p.ty=drag.py+(e.clientY-drag.y)*1.05
}
canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
document.onkeydown=e=>{
  if(e.code==='Space'||e.key.startsWith('Arrow'))e.preventDefault()
  keys.add(e.key.toLowerCase())
  if(e.repeat)return
  if(e.code==='Space'&&state==='play')game.nova()
  if(e.key==='Escape'||e.key==='p')pause()
}
document.onkeyup=e=>keys.delete(e.key.toLowerCase())
document.onvisibilitychange=()=>{if(document.hidden&&state==='play')pause()}
function hud(){
  const {p,score,wave,combo,energy}=game
  $('score').textContent=pad(score);$('wave').textContent=String(wave).padStart(2,'0')
  $('life').textContent='♥ '.repeat(p.hp)
  $('combo').textContent=combo>1?'×'+combo+' KOMBO':''
  $('energy').textContent='NOVAENERGI '+energy+'%';$('fill').style.width=energy+'%'
  $('nova').classList.toggle('ready',energy>=100)
  $('powers').textContent=powers.map((t,i)=>p.buffs[i]?t.icon+' '+t.name+' '+Math.ceil(p.buffs[i])+'s':'').filter(Boolean).join('  ')
}
function loop(now){
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now
  if(state==='play'){
    const p=game.p
    if(keys.has('arrowleft')||keys.has('a'))p.tx-=350*dt
    if(keys.has('arrowright')||keys.has('d'))p.tx+=350*dt
    if(keys.has('arrowup')||keys.has('w'))p.ty-=300*dt
    if(keys.has('arrowdown')||keys.has('s'))p.ty+=300*dt
    const steps=Math.ceil(dt/.012)
    for(let i=0;i<steps;i++)game.update(dt/steps)
    hud();if(game.over)menu(true)
  }
  if(state!=='paused')fx.draw(game,dt,state==='play')
  frames++
  if(now-sample>=500){
    const fps=Math.round(frames*1000/(now-sample))
    $('fps').textContent=state==='paused'?'PAUS':fps+' FPS'
    $('count').textContent=(fx.parts.length+fx.gpuCount+(game?.debris.length||0)).toLocaleString('sv-SE')+' partiklar'
    fx.quality=fps<28?.28:fps<45?.65:1;frames=0;sample=now
  }
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
