import {shatter,moveDebris} from './debris.js'
import {rules as R,colors as C,powers,clamp} from './config.js'
import {tone} from './audio.js'
const random=Math.random
export class Game {
  constructor(w,h,fx){
    Object.assign(this,{w,h,fx,score:0,wave:0,combo:0,energy:0,chain:0,fire:0,
      time:0,debris:[],enemies:[],shots:[],danger:[],items:[],over:false})
    this.p={x:w/2,y:h-120,tx:w/2,ty:h-120,hp:R.lives,buffs:[0,0,0,0,0],inv:1}
    this.next()
  }
  next(){
    const n=++this.wave,w=this.w
    this.delay=2;this.age=0;this.cool=1.1
    const boss=n%R.bossEvery===0
    if(boss){
      const hp=55+n*5
      this.enemies.push({x:w/2,y:170,boss:true,hp,max:hp,r:42,c:C[3],type:1})
    }else{
      const cols=w<340?6:7, rows=Math.min(5,3+Math.floor(n/3))
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const x=38+i*(w-76)/(cols-1),y=125+j*Math.min(40,this.h*.059)
        const hp=1+Math.floor((n-1)/5)+(j===0&&n>1?1:0)
        this.enemies.push({x,y,x0:x,y0:y,r:14,hp,max:hp,c:C[[3,2,0,1,4][j]],type:(j+n)%3})
      }
    }
    this.fx.say((boss?'BOSS • ':'VÅG ')+n,boss?C[3]:C[0])
    tone(boss?120:330,boss?30:880,.45)
  }
  damage(e,amount,depth=0){
    e.hp-=amount;e.hit=.07
    if(e.hp>0){this.fx.burst(e.x,e.y+e.r,e.c,12,105);return}
    this.enemies.splice(this.enemies.indexOf(e),1)
    shatter(this,e,depth)
    if(depth>0)this.fx.label(e.x,e.y+19,"KEDJA ×"+depth,C[1])
    this.combo=Math.min(15,this.combo+1);this.chain=2.1
    const points=(e.boss?1500:100)*this.combo
    this.score+=points
    this.energy=Math.min(100,this.energy+(e.boss?40:R.energyPerKill))
    this.fx.burst(e.x,e.y,e.c,e.boss?420:55,e.boss?440:190)
    this.fx.label(e.x,e.y,'+'+points,e.c)
    tone(e.boss?110:130+random()*120,38,e.boss?.8:.16)
    if(e.boss||random()<R.dropChance||this.enemies.length===16){
      let type=Math.floor(random()*powers.length)
      if(type===3&&this.p.hp>=R.maxLives)type=1
      this.items.push({x:e.x,y:e.y,type})
    }
    if(!this.enemies.length)this.danger=[]
  }
  nova(){
    if(this.energy<100||this.over)return
    this.energy=0;this.danger=[]
    this.fx.burst(this.p.x,this.p.y,C[2],450,640)
    C.forEach((c,i)=>this.fx.ring(this.p.x,this.p.y,c,700+130*i,1))
    for(const e of [...this.enemies])this.damage(e,e.boss?20:99)
    this.fx.say('SUPERNOVA',C[2]);tone(80,1400,.65,.1)
  }
  hurt(){
    const p=this.p
    if(p.inv>0||p.buffs[2]>0)return
    p.inv=1.8;this.combo=0
    this.fx.burst(p.x,p.y,C[3],120,260);tone(170,30,.4,.1)
    if(--p.hp<=0)this.over=true
  }
  update(dt){
    if(this.over)return
    this.time+=dt;this.age+=dt
    const {p,w,h,fx}=this,b=p.buffs
    p.inv-=dt
    for(let i=0;i<b.length;i++)b[i]=Math.max(0,b[i]-dt)
    p.tx=clamp(p.tx,19,w-19);p.ty=clamp(p.ty,h*.52,h-85)
    const f=1-Math.exp(-22*dt)
    p.x+=(p.tx-p.x)*f;p.y+=(p.ty-p.y)*f
    if((this.chain-=dt)<=0)this.combo=0
    if(random()<dt*100)fx.jet(p.x,p.y)
    if(!this.enemies.length&&(this.delay-=dt)<=0)this.next()
    if((this.fire-=dt)<=0&&this.enemies.length){
      this.fire=b[1]?R.turboDelay:R.fireDelay
      for(const vx of b[0]?[-145,0,145]:[0]){
        this.shots.push({x:p.x,y:p.y-18,vx,laser:b[4]>0,hits:new Set()})
      }
      tone(820,270,.075,.012)
    }
    for(const e of [...this.enemies]){
      e.hit=(e.hit||0)-dt
      if(e.boss){
        e.x=w/2+Math.sin(this.age*1.35)*w*.32;e.y=175+Math.sin(this.age*2.7)*25
      }else{
        e.x=e.x0+22*Math.sin(this.age*(1.4+this.wave*.12))
        e.y=e.y0+this.age*(3+this.wave*.65)+3*Math.sin(this.time*3+e.x0*.03)
      }
      if(e.y>h-75||Math.hypot(e.x-p.x,e.y-p.y)<e.r+10){
        this.hurt()
        if(!e.boss)this.damage(e,Infinity)
      }
    }
    if((this.cool-=dt)<=0&&this.enemies.length){
      const e=this.enemies[Math.floor(random()*this.enemies.length)],spread=e.boss?3:0
      this.cool=e.boss?.57:Math.max(.26,1.06-this.wave*.075)
      const aim=Math.atan2(p.y-e.y,p.x-e.x),speed=Math.min(330,155+this.wave*12)
      for(let i=-spread;i<=spread;i++){
        const a=aim+i*.24+random()*.12-.06
        this.danger.push({x:e.x,y:e.y+10,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,c:e.boss?C[1]:C[3]})
      }
    }
    this.shots=this.shots.filter(s=>{
      s.x+=s.vx*dt;s.y-=640*dt
      for(const e of [...this.enemies]){
        if(s.hits.has(e)||Math.abs(s.x-e.x)>e.r+3||Math.abs(s.y-e.y)>e.r+9)continue
        s.hits.add(e);this.damage(e,s.laser?2:1)
        if(!s.laser)return false
      }
      return s.y>-35&&s.x>0&&s.x<w
    })
    moveDebris(this,dt)
    this.danger=this.danger.filter(s=>{
      s.x+=s.vx*dt;s.y+=s.vy*dt
      if(Math.hypot(s.x-p.x,s.y-p.y)<(b[2]?32:13)){
        fx.burst(s.x,s.y,b[2]?C[2]:C[3],14,90);this.hurt();return false
      }
      return s.y<h+20&&s.y>0&&s.x>-12&&s.x<w+12
    })
    this.items=this.items.filter(d=>{
      d.y+=100*dt;d.x=clamp(d.x+Math.sin(this.time*4)*32*dt,16,w-16)
      const dist=Math.hypot(d.x-p.x,d.y-p.y)
      if(dist<90){d.x+=(p.x-d.x)*dt*6;d.y+=(p.y-d.y)*dt*6}
      if(dist>=29)return d.y<h+15
      const t=powers[d.type]
      if(d.type===3)p.hp=Math.min(R.maxLives,p.hp+1)
      else b[d.type]=Math.min(18,b[d.type]+t.duration)
      fx.burst(d.x,d.y,t.color,80,170);fx.label(p.x,p.y-28,t.name,t.color)
      tone(520,1550,.24,.065);this.score+=250;return false
    })
  }
}
