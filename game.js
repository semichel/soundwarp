import {Vector} from './vector.js'
import {shatter,moveDebris} from './debris.js?v=3'
import {rules as R,colors as C,perks,clamp,xpCost} from './config.js?v=5'
import {tone} from './audio.js'
const random=Math.random
export class Game {
  constructor(w,h,fx,workshop,ship=-1){
    if(ship>=0)this.vector=new Vector(ship)
    this.workshop=workshop
    this.meta={xp:0,fire:0,hp:0,charge:0,salvage:0,...workshop?.levels}
    this.earned=0
    Object.assign(this,{w,h,fx,score:0,combo:0,energy:10*this.meta.charge,chain:0,fire:0,
      time:0,debris:[],enemies:[],shots:[],danger:[],over:false,
      xp:0,level:1,need:xpCost(1),choices:[],rank:Object.fromEntries(perks.map(t=>[t.key,0])),
      cooldown:0,cool:1.3,spawn:1,bossAt:60,kills:0,spawned:0,salvo:0,blasts:[]})
    this.p={x:w/2,y:h-190,tx:w/2,ty:h-190,hp:R.lives+this.meta.hp,shield:false,inv:1}
    const rows=clamp(Math.floor((h*.51-170)/77)+1,2,7)
    for(let j=0;j<rows;j++)for(let i=0;i<this.cols;i++){
      if((j*3+i)%6!==0)this.add(i,185+j*77+12*(i%2))
    }
    this.links()
  }
  get cols(){return clamp(Math.floor(this.w/70),5,14)}
  add(i,y,boss=false){
    const type=Math.floor(random()*3),guard=!boss&&(this.spawned++%8===3||random()<.065)
    const hp=boss?60+Math.floor(this.time*.45):(guard?6:3+type)+Math.floor(this.time/42)
    const x=(i+.5)*this.w/this.cols
    this.enemies.push({x,y,x0:x,boss,guard,armor:guard?4:0,r:boss?38:14,
      c:boss?C[3]:guard?C[1]:[C[0],C[2],C[3]][type],hp,max:hp,type,phase:random()*6.28})
  }
  links(){
    const guards=this.enemies.filter(e=>e.armor>0)
    for(const e of this.enemies)e.cover=e.guard||e.boss?null:
      guards.find(a=>(a.x-e.x)**2+(a.y-e.y)**2<109**2)
  }
  reinforce(){
    const boss=this.time>=this.bossAt&&!this.enemies.some(e=>e.boss)
    const lanes=[]
    for(let i=0;i<this.cols;i++){
      const x=(i+.5)*this.w/this.cols
      if(this.enemies.every(e=>Math.abs(e.x0-x)>(boss?90:42)||e.y>(boss||e.boss?281:245)))lanes.push(i)
    }
    if(!lanes.length)return
    this.add(lanes[Math.floor(random()*lanes.length)],185,boss)
    if(boss){this.bossAt=this.time+60;this.fx.say('TITAN',C[3])}
  }
  offer(){
    if(this.xp<this.need||this.choices.length||this.over)return
    this.xp-=this.need;this.level++;this.need=xpCost(this.level)
    const pool=perks.filter(t=>this.rank[t.key]<t.max)
    if(this.level===2)this.choices.push(pool.shift())
    while(this.choices.length<3)this.choices.push(pool.splice(Math.floor(random()*pool.length),1)[0])
    tone(420,1220,.38)
  }
  choose(i){
    const t=this.choices[i]
    if(!t)return
    this.rank[t.key]++
    if(t.key==='shield')this.p.shield=true
    if(t.key==='hull')this.p.hp=Math.min(R.lives+this.meta.hp+this.rank.hull,this.p.hp+2)
    this.choices=[];this.p.inv=Math.max(this.p.inv,.9)
    this.fx.say(t.name,C[4]);this.offer()
  }
  damage(e,amount,depth=0){
    if(e.hp<=0)return
    if(e.cover?.armor>0&&e.cover.hp>0){
      const a=e.cover
      a.armor--;a.hit=.08
      this.fx.ring(e.x,e.y,C[1],80,.27)
      return
    }
    e.hp-=amount;e.hit=.07
    if(e.hp>0){this.fx.burst(e.x,e.y+e.r,e.c,12,105);return}
    this.enemies.splice(this.enemies.indexOf(e),1)
    shatter(this,e,depth)
    if(depth>0)this.fx.label(e.x,e.y+19,"KEDJA ×"+depth,C[1])
    this.combo=Math.min(15,this.combo+1);this.chain=2.1
    const points=(e.boss?1500:100)*this.combo
    this.score+=points
    if(!(this.novaLock>0))this.energy=Math.min(100,this.energy+(depth?1:e.boss?20:R.energyPerKill+Math.min(1,this.rank.nova*.25)))
    this.fx.burst(e.x,e.y,e.c,e.boss?420:55,e.boss?440:190)
    this.fx.label(e.x,e.y,'+'+points,e.c)
    tone(e.boss?110:130+random()*120,38,e.boss?.8:.16)
    this.kills++
    this.xp+=Math.round((e.boss?50:e.guard?15:10)*(1+this.meta.xp*.1)*(this.vector?.route==='forge'?1.25:1))
    const loot=(e.boss?20:e.guard?2:1)+(this.kills%5===0?this.meta.salvage:0)
    this.earned+=loot
    this.workshop?.credit(loot)
    if(this.rank.blast&&depth<4)this.blasts.push({x:e.x,y:e.y,depth,delay:.1})
  }
  detonate(dt){
    const pending=this.blasts
    this.blasts=[]
    for(const a of pending){
      if((a.delay-=dt)>0){this.blasts.push(a);continue}
      const radius=96+this.rank.blast*12
      this.fx.ring(a.x,a.y,C[1],radius/.32,.32)
      this.fx.burst(a.x,a.y,C[3],75,260)
      for(const e of [...this.enemies])if(Math.hypot(e.x-a.x,e.y-a.y)<=radius)
        this.damage(e,this.rank.blast+1,a.depth+1)
    }
  }
  nova(){
    if(this.energy<100||this.over||this.choices.length)return
    this.energy=0;this.danger=[];this.novaLock=5
    this.fx.burst(this.p.x,this.p.y,C[2],450,640)
    C.forEach((c,i)=>this.fx.ring(this.p.x,this.p.y,c,700+130*i,1))
    for(const e of [...this.enemies])this.damage(e,2+this.rank.nova)
    this.offer();this.fx.say('SUPERNOVA',C[2]);tone(80,1400,.65,.1)
  }
  hurt(){
    const p=this.p
    if(p.inv>0||this.over)return
    if(p.shield){p.shield=false;p.inv=1;this.cooldown=24-this.rank.shield*4;return}
    p.inv=1.45;this.combo=0
    this.fx.burst(p.x,p.y,C[3],120,260);tone(170,30,.4,.1)
    if(--p.hp<=0)this.over=true
  }
  update(dt){
    if(this.over||this.choices.length)return
    this.time+=dt;this.novaLock=Math.max(0,(this.novaLock||0)-dt)
    const {p,w,h,fx,rank:b}=this
    p.inv-=dt
    if(b.shield&&!p.shield&&(this.cooldown-=dt)<=0)p.shield=true
    p.tx=clamp(p.tx,19,w-19);p.ty=clamp(p.ty,this.vector?Math.min(190,h*.52):h*.52,h-135)
    const f=1-Math.exp(-22*dt)
    p.x+=(p.tx-p.x)*f;p.y+=(p.ty-p.y)*f
    if((this.chain-=dt)<=0)this.combo=0
    if(random()<dt*100)fx.jet(p.x,p.y)
    if((this.spawn-=dt)<=0){
      this.spawn=this.enemies.length<8?.23:Math.max(.24,1.05-this.time*.004)
      this.reinforce()
    }
    if(this.vector)this.vector.tick(this,dt)
    else if((this.fire-=dt)<=0){
      this.fire=.14/(1+b.rate*.15+this.meta.fire*.05)
      const crit=++this.salvo%5===0&&b.crit
      for(let i=-b.split;i<=b.split;i++){
        this.shots.push({x:p.x,y:p.y-18,vx:i*105,laser:b.pierce>0,hits:new Set(),
          damage:(1+b.damage*.5)*(i?.4:1)*(crit?2+b.crit:1)})
      }
      tone(820,270,.075,.012)
    }
    for(const e of [...this.enemies]){
      e.hit=(e.hit||0)-dt
      e.x=e.x0+10*Math.sin(this.time*1.35+e.phase)
      e.y+=dt*(e.boss?10:17+Math.min(60,this.time*.14))
      if(e.y>h-116||Math.hypot(e.x-p.x,e.y-p.y)<e.r+10){
        this.hurt();this.enemies.splice(this.enemies.indexOf(e),1)
        fx.burst(e.x,e.y,e.c,36,160)
      }
    }
    this.links()
    this.detonate(dt)
    if((this.cool-=dt)<=0&&this.enemies.length){
      const e=(random()<.42&&this.enemies.find(a=>a.boss))||this.enemies[Math.floor(random()*this.enemies.length)],spread=e.boss?3:0
      this.cool=e.boss?.57:Math.max(.17,.61-this.time*.003)
      if(this.vector?.route==='forge')this.cool*=.76
      const aim=Math.atan2(p.y-e.y,p.x-e.x),speed=Math.min(570,290+this.time*1.35)*(this.vector?.route==='ice'?.75:1)
      for(let i=-spread;i<=spread;i++){
        const a=aim+i*.24+random()*.12-.06
        this.danger.push({x:e.x,y:e.y+10,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,c:e.boss?C[1]:C[3]})
      }
    }
    this.shots=this.shots.filter(s=>{
      s.x+=s.vx*dt;s.y-=1050*dt
      for(const e of [...this.enemies]){
        if(s.hits.has(e)||Math.abs(s.x-e.x)>e.r+3||Math.abs(s.y-e.y)>e.r+9)continue
        s.hits.add(e);this.damage(e,s.damage)
        if(s.hits.size>b.pierce)return false
      }
      return s.y>-35&&s.x>0&&s.x<w
    })
    moveDebris(this,dt)
    this.danger=this.danger.filter(s=>{
      s.x+=s.vx*dt;s.y+=s.vy*dt
      if(Math.hypot(s.x-p.x,s.y-p.y)<(p.shield?32:13)){
        fx.burst(s.x,s.y,p.shield?C[2]:C[3],14,90);this.hurt();return false
      }
      return s.y<h+20&&s.y>0&&s.x>-12&&s.x<w+12
    })
    this.offer()
  }
}
