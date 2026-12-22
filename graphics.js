import {particles} from './particles.js'
import {colors as C,powers,rules,clamp} from './config.js'
const canvas=document.querySelector('canvas'),g=canvas.getContext('2d',{alpha:false})
const tau=2*Math.PI,r=Math.random,tiles={},stars=Array.from({length:270},()=>[r(),r(),.25+r()*1.5])
import {masks} from './debris.js'
let w,h,time=0,sky
export function resize(){
  const d=Math.min(devicePixelRatio,2)
  w=canvas.clientWidth;h=canvas.clientHeight
  canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0)
  sky=document.createElement('canvas');sky.width=w;sky.height=h
  const q=sky.getContext('2d')
  q.fillStyle='#030614';q.fillRect(0,0,w,h)
  for(const [x,y,c] of [[.1,.2,'#192f69'],[.93,.48,'#42155a'],[.3,.92,'#092a45']]){
    const v=q.createRadialGradient(w*x,h*y,0,w*x,h*y,w*.85)
    v.addColorStop(0,c+'bb');v.addColorStop(1,c+'00');q.fillStyle=v;q.fillRect(0,0,w,h)
  }
}
function glow(x,y,size,c,a=1){
  if(!tiles[c]){
    const s=document.createElement('canvas');s.width=s.height=96
    const q=s.getContext('2d'),v=q.createRadialGradient(48,48,0,48,48,48)
    v.addColorStop(0,c);v.addColorStop(.24,c+'88');v.addColorStop(.6,c+'20');v.addColorStop(1,c+'00')
    q.fillStyle=v;q.fillRect(0,0,96,96);tiles[c]=s
  }
  g.globalAlpha=a;g.drawImage(tiles[c],x-size,y-size,size*2,size*2);g.globalAlpha=1
}
function circle(x,y,size,c,width=2){
  g.beginPath();g.arc(x,y,size,0,tau);g.strokeStyle=c;g.lineWidth=width;g.stroke()
}
function ship(x,y){
  g.save();g.translate(x,y);glow(0,8,36,C[0],.4)
  function poly(points,c){
    g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    g.closePath();g.fillStyle=c;g.fill()
  }
  poly([-5,11,0,25+r()*9,5,11],C[2])
  poly([-3,9,0,22+r()*5,3,9],'#e1ffff')
  for(const s of [-1,1]){
    poly([s*4,-5,s*17,13,s*8,10,s*3,14],s===1?'#399fff':'#9b69ff')
    poly([s*8,4,s*17,13,s*10,8],C[0])
  }
  poly([0,-21,-8,12,0,8,8,12],'#d5faff')
  poly([0,-21,0,8,8,12],'#64b7fa')
  poly([0,-12,-4,4,0,7,4,4],'#0b2452')
  poly([0,-8,-2,3,2,3],C[0]);g.restore()
}
function alien(e){
  const s=e.boss?8.3:Math.min(2.9,w/130),c=e.hit>0?'#ffffff':e.c
  g.save();g.translate(e.x,e.y);glow(0,0,e.boss?82:27,c,e.boss?.68:.4)
  masks[e.type].forEach((row,j)=>{
    for(let i=0;i<9;i++)if(row[i]==='1'){
      const offset=j>=6&&Math.sin(time*7+e.x*.05)>0?(i<4?-1:1):0
      g.fillStyle=j===2?'#fff5ff':c;g.fillRect((i-4.5+offset)*s,(j-4)*s,s*.91,s*.91)
    }
  })
  if(e.boss){
    g.setLineDash([35,16]);g.lineDashOffset=time*45;circle(0,0,49,c)
    g.fillStyle='#34172e';g.fillRect(-53,-59,106,5);g.fillStyle=c;g.fillRect(-53,-59,106*e.hp/e.max,5)
  }else if(e.hp>1){g.fillStyle='white';g.fillRect(-6,-16,12*e.hp/e.max,2)}
  g.restore()
}
function actors(game){
  const p=game.p
  for(const f of game.debris){
    g.save();g.translate(f.x,f.y)
    const alpha=Math.min(1,f.life*3)
    glow(0,0,f.size*4,f.c,.46*alpha)
    g.globalAlpha=alpha
    g.strokeStyle=f.c+'99';g.lineWidth=1.6;g.beginPath();g.moveTo(0,0)
    g.lineTo(-f.vx*.052,-f.vy*.052);g.stroke()
    g.rotate(f.angle);g.scale(f.size,f.size)
    for(const [x,y] of f.cells){
      g.fillStyle=f.c;g.fillRect(x,y,.94,.94)
      g.fillStyle='#ffffffaa';g.fillRect(x,y,.94,.26)
      g.fillStyle='#16073088';g.fillRect(x,y+.69,.94,.25)
    }
    g.restore()
  }
  game.enemies.forEach(alien)
  for(const d of game.items){
    const t=powers[d.type];glow(d.x,d.y,30,t.color,.6)
    g.save();g.translate(d.x,d.y);g.rotate(time*2);g.strokeStyle=t.color;g.lineWidth=2;g.beginPath()
    for(let i=0;i<6;i++)g.lineTo(Math.cos(i*tau/6)*15,Math.sin(i*tau/6)*15)
    g.closePath();g.fillStyle='#0c112d';g.fill();g.stroke();g.restore()
    g.font='bold 19px system-ui';g.textAlign='center';g.fillStyle=t.color;g.fillText(t.icon,d.x,d.y+6)
  }
  g.globalCompositeOperation='lighter'
  for(const b of game.shots){
    const c=b.laser?C[4]:C[0];glow(b.x,b.y,13,c,.74)
    g.strokeStyle=c;g.lineWidth=b.laser?5:3;g.beginPath();g.moveTo(b.x,b.y)
    g.lineTo(b.x-b.vx*.028,b.y+(b.laser?35:16));g.stroke()
    g.fillStyle='white';g.fillRect(b.x-1,b.y-3,2,10)
  }
  for(const b of game.danger){glow(b.x,b.y,16,b.c);circle(b.x,b.y,3,b.c,3);g.fillStyle='white';g.fillRect(b.x-1.5,b.y-1.5,3,3)}
  g.globalCompositeOperation='source-over'
  if(!game.over&&(p.inv<=0||Math.floor(time*15)%2))ship(p.x,p.y)
  if(p.buffs[2]){
    glow(p.x,p.y,45,C[2],.35);circle(p.x,p.y,30+Math.sin(time*6)*2,C[2])
    for(let i=0;i<9;i++){const a=time*2+i*tau/9;glow(p.x+Math.cos(a)*30,p.y+Math.sin(a)*30,7,C[0],.85)}
  }
}
export class Effects {
  constructor(){particles?.reset();this.gpuCount=0}
  parts=[]; rings=[]; labels=[]; quality=1; shake=0; notice=0
  say(s,c){
    const msg=document.querySelector('#msg');msg.textContent=s;msg.style.color=c;this.notice=1.5
  }
  label(x,y,s,c){this.labels.push({x,y,s,c,life:1})}
  ring(x,y,c,v,life){this.rings.push({x,y,c,v,life,max:life,size:1})}
  spark(x,y,c,v,life,a){
    if(this.parts.length>=rules.particleLimit*this.quality)return
    this.parts.push({x,y,c,vx:v*Math.cos(a),vy:v*Math.sin(a),life,max:life,size:1+r()*2})
  }
  jet(x,y){for(let i=0;i<3;i++)this.spark(x+r()*12-6,y+13,i?C[0]:C[2],r()*170,.26,1.32+r()*.5)}
  burst(x,y,c,n,v){
    particles?.burst(x,y,c,n,v)
    if(!particles)n*=2
    for(let i=0;i<n*this.quality;i++)this.spark(x,y,i%6?c:'#ffffff',(.2+r()*.8)*v,.18+r()*.67,r()*tau)
    this.ring(x,y,c,v,.36);this.shake=Math.max(this.shake,Math.min(13,n*.05))
  }
  draw(game,dt,active){
    this.gpuCount=particles?.render(game,w,h,time,dt,this.quality)??0
    time+=dt;g.drawImage(sky,0,0)
    for(const s of stars){
      s[1]=(s[1]+dt*s[2]*(game?42:17)/h)%1
      g.globalAlpha=.5+.3*Math.sin(time*2+s[0]*80)
      g.fillStyle=s[2]>1.3?'#bddeff':'#708dc7';g.fillRect(s[0]*w,s[1]*h,s[2],s[2]*1.6)
    }
    g.globalAlpha=1;g.save()
    if(game){
      g.translate((r()-.5)*this.shake,(r()-.5)*this.shake)
      actors(game)
    }else{
      for(let i=0;i<7;i++)alien({x:w*(i+1)/8,y:h*.17+Math.sin(time*2+i)*6,c:C[[0,2,3,1,3,2,0][i]],type:i%3})
      ship(w/2,h*.86);this.jet(w/2,h*.86)
      if(r()<dt*1.1)this.burst(r()*w,h*(.2+r()*.6),C[Math.floor(r()*5)],36,110)
    }
    g.globalCompositeOperation='lighter'
    const drag=Math.exp(-2*dt)
    for(let i=this.parts.length-1;i>=0;i--){
      const p=this.parts[i]
      if((p.life-=dt)<=0){this.parts[i]=this.parts.at(-1);this.parts.pop();continue}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=drag;p.vy*=drag
      const a=p.life/p.max
      g.globalAlpha=a;g.fillStyle=p.c;g.fillRect(p.x,p.y,p.size*a+.3,p.size*a+.3)
      if(p.size>2.2)glow(p.x,p.y,p.size*3,p.c,a*.55)
    }
    this.rings=this.rings.filter(o=>{
      if((o.life-=dt)<=0)return false
      o.size+=o.v*dt;g.globalAlpha=o.life/o.max;circle(o.x,o.y,o.size,o.c,2.5*o.life/o.max);return true
    })
    g.globalCompositeOperation='source-over'
    this.labels=this.labels.filter(l=>{
      if((l.life-=dt)<=0)return false
      l.y-=44*dt;g.globalAlpha=Math.min(1,l.life*2);g.fillStyle=l.c;g.textAlign='center'
      g.font='bold 13px monospace';g.fillText(l.s,clamp(l.x,45,w-45),l.y);return true
    })
    g.restore();this.shake=Math.max(0,this.shake-35*dt);this.notice=Math.max(0,this.notice-dt)
    document.querySelector('#msg').style.opacity=active?Math.min(1,this.notice*2):0
  }
}
