import {stages,mint,red,gold} from './art.js'
import {tone} from './audio.js'
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
export const mods=[
 ['wing','Dubbelfena','Två extra sneda skott per salva.',2],
 ['power','Fusionsladdning','Öka kanonens skada med 35 %. ',5],
 ['arc','Bågspole','Lås ytterligare ett mål i siktfältet.',3],
 ['hp','Titanplåt','Ett extra maxliv och två liv tillbaka.',3],
 ['haste','Pulsdrift','20 % snabbare kanoneld.',4],
 ['burst','Tryckvåg','Explosioner skadar närliggande fiender.',3],
 ['ward','Fasskärm','Kortare väntetid mellan rusningar.',3]
]
export function initial(){return {stage:0,points:0,build:Object.fromEntries(mods.map(m=>[m[0],0]))}}
export class Flight{
 constructor(save){
   this.stage=save.stage;this.build={...save.build};this.points=save.points
   this.p={x:120,y:363,tx:120,ty:363,hp:6+this.build.hp,inv:1,dash:0,v:1}
   this.time=0;this.next=.6;this.group=0;this.fire=0;this.scanner=0;this.boss=null
   this.p.hp=Math.min(this.max,this.p.hp+2);this.hazards=[];this.foes=[];this.bolts=[];this.shots=[];this.fx=[];this.rays=[];this.state='fly';this.pick=0;this.notice=2;this.hazards=[];this.hazardAt=6
 }
 get max(){return 6+this.build.hp}
 get distance(){return Math.min(1,this.time/50)}
 save(){return {stage:this.stage+1,points:this.points,build:{...this.build}}}
 choose(i){
   if(this.state!=='draft'||!this.cards[i])return
   const key=this.cards[i][0];this.build[key]++
   if(key==='hp')this.p.hp=Math.min(this.max,this.p.hp+2)
   this.state='fly';this.p.inv=1;this.pick++;tone(400,1100,.22)
 }
 draft(){
   const pool=mods.filter(([key,,,max])=>this.build[key]<max)
   this.cards=[]
   while(this.cards.length<3)this.cards.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
   this.state='draft';tone(320,990,.38)
 }
 burst(x,y,c,n=18){
   for(let i=0;i<n;i++){
     const a=Math.random()*6.28,v=15+Math.random()*110
     this.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:i%4?c:gold,life:.16+Math.random()*.42})
   }
 }
 dash(){
   const p=this.p
   if(p.dash>0||this.state!=='fly')return
   p.dash=3.8-.65*this.build.ward;p.inv=Math.max(.56,p.inv)
   let v=p.v
   if(p.x<48)v=1
   if(p.x>192)v=-1
   for(let i=0;i<8;i++)this.burst(p.x+v*6*i,p.y,mint,5)
   p.tx=p.x=clamp(p.x+v*48,10,230)
   this.bolts=this.bolts.filter(b=>Math.hypot(b.x-p.x,b.y-p.y)>42)
   tone(210,1190,.15)
 }
 hurt(){
   if(this.p.inv>0||this.state!=='fly')return
   this.p.inv=1.6;this.burst(this.p.x,this.p.y,red,33);tone(175,32,.34,.1)
   if(--this.p.hp<=0)this.state='lost'
 }
 spawn(){
   const k=this.stage,id=this.group++,side=id%2?1:-1
   const pattern=(id+2*k)%6
   const type=pattern===3||pattern===5?'turret':pattern%2?'wing':'bug'
   const count=type==='turret'?2:pattern===4?6:4
   for(let i=0;i<count;i++){
     const x=type==='turret'?52+136*i:26+i*188/(count-1)
     const delay=pattern===0?Math.abs(i-1.5)*15:pattern===1?i*14:pattern===4?i%2*22:0
     this.foes.push({type,x,x0:x,y:-12-delay,r:type==='turret'?11:7,hp:(type==='turret'?10:type==='wing'?4:3)+k,
       age:0,side,pattern,i,cd:1.55+i*.24,lock:0})
   }
   this.next=type==='turret'?4:3.05-.21*k
 }
 shoot(e,angle,v,color=red){
   this.bolts.push({x:e.x,y:e.y+4,vx:v*Math.cos(angle),vy:v*Math.sin(angle),c:color})
 }
 hit(e,d){
   if(e.hp<=0)return
   e.hp-=d;e.flash=.065
   if(e.hp>0)return
   this.points+=e.boss?2500:e.type==='turret'?180:75
   this.burst(e.x,e.y,stages[this.stage][6],e.boss?170:26)
   tone(e.boss?210:120,34,e.boss?.8:.14,.055)
   if(e.boss){
     this.state='clear';this.finish=1.5;this.bolts=[];this.foes=[];return
   }
   if(this.build.burst)for(const other of this.foes)
     if(other!==e&&other.hp>0&&Math.hypot(other.x-e.x,other.y-e.y)<44)this.hit(other,this.build.burst*2)
 }
 enterBoss(){
   this.p.hp=Math.min(this.max,this.p.hp+2);this.hazards=[];this.foes=[];this.bolts=[];this.shots=[]
   const hp=[165,226,320,425][this.stage]
   this.boss={boss:true,hp,max:hp,x:120,y:-35,r:21,cd:2.6,age:0,cycle:0,lock:0,warning:0,laser:0}
   this.foes.push(this.boss);this.notice=2;tone(160,48,.85,.09)
 }
 bossTick(e,dt){
   const k=this.stage,t=e.age,hot=e.hp<e.max*.5
   e.x=120+Math.sin(t*(.9+.12*k))*[59,77,64,70][k]
   e.y=Math.min(126,-35+t*82)+Math.sin(t*1.6)*[5,22,32,14][k]
   if(e.warning>0){
     e.warning-=dt
     if(e.warning<=0){e.laser=.42;tone(530,65,.4,.06)}
   }
   if(e.laser>0){
     e.laser-=dt
     if(Math.abs(this.p.x-e.aim)<8&&this.p.y>e.y)this.hurt()
   }
   if((e.cd-=dt)>0)return
   const a=Math.atan2(this.p.y-e.y,this.p.x-e.x),n=e.cycle++,speed=77+k*9+(hot?16:0)
   const attack=k===3?n%3:k
   if(attack===0){
     const count=hot?3:2
     for(let i=-count;i<=count;i++)this.shoot(e,a+i*.27,speed)
     if(hot)for(const sign of [-1,1])this.shoot({...e,x:e.x+sign*32},1.57,speed*.78,gold)
     e.cd=hot?.97:1.32
   }else if(attack===1){
     const count=hot?16:12
     for(let i=0;i<count;i++)this.shoot(e,i*6.283/count+t*.72,speed*.76,gold)
     if(hot)this.shoot(e,a,speed*1.18)
     e.cd=hot?.67:.89
   }else{
     e.aim=this.p.x;e.warning=.98
     for(let i=-3;i<=3;i++)if(i)this.shoot(e,a+.34*i,speed)
     e.cd=hot?1.67:2.12
   }
 }
 update(dt){
   for(const a of this.fx){a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt}
   this.fx=this.fx.filter(a=>a.life>0)
   this.rays=this.rays.filter(a=>(a.life-=dt)>0)
   if(this.state==='clear'){
     this.finish-=dt
     if(this.finish<=0)this.state=this.stage===3?'won':'next'
     return
   }
   if(this.state!=='fly')return
   this.time+=dt;this.notice-=dt
   if(this.pick<2&&this.time>=[15,34][this.pick]){this.draft();return}
   const {p,build:b,stage:k}=this
   p.inv-=dt;p.dash=Math.max(0,p.dash-dt)
   p.tx=clamp(p.tx,10,230);p.ty=clamp(p.ty,75,388)
   if(Math.abs(p.tx-p.x)>1)p.v=Math.sign(p.tx-p.x)
   p.x+=(p.tx-p.x)*(1-Math.exp(-22*dt));p.y+=(p.ty-p.y)*(1-Math.exp(-22*dt))
   if(!this.boss&&this.time>=50)this.enterBoss()
   if(!this.boss&&k&&this.time>=this.hazardAt&&this.time<46){
     this.hazardAt+=k===1?10:7
     const x=clamp(p.x,24,216)
     this.hazards.push({x,y:31,age:0})
   }
   this.hazards=this.hazards.filter(a=>{
     a.age+=dt
     if(k===1){
       if(a.age>1.3&&Math.abs(a.x-p.x)<11)this.hurt()
       return a.age<1.6
     }
     if(k===2){
       a.y+=dt*97
       if(Math.hypot(a.x-p.x,a.y-p.y)<14){this.hurt();this.burst(a.x,a.y,gold);return false}
       return a.y<425
     }
     if(a.age>1.65){
       for(let i=0;i<12;i++)this.shoot({x:a.x,y:195},i*Math.PI/6,83,gold)
       this.burst(a.x,195,red)
       return false
     }
     return true
   })
   if(!this.boss&&this.time<46&&(this.next-=dt)<=0)this.spawn()
   if((this.fire-=dt)<=0){
     this.fire=.155/(1+.2*b.haste)
     for(let i=-b.wing;i<=b.wing;i++)this.shots.push({x:p.x,y:p.y-8,vx:i*59,d:(1+.35*b.power)*(i?.44:1)})
     tone(720,230,.055,.009)
   }
   for(const e of this.foes){
     e.age+=dt;e.flash=(e.flash||0)-dt
     if(e.boss)this.bossTick(e,dt)
     else{
       const heavy=e.type==='turret'
       e.y+=dt*(heavy?33:e.type==='wing'?78+k*4:55+k*5)
       if(e.pattern===1)e.x=120+e.side*95*Math.sin(e.age*1.6-e.i*.51)
       else if(e.pattern===2)e.x=120+(e.x0-120)*Math.cos(e.age*.83)
       else e.x=e.x0+Math.sin(e.age*(heavy?1.1:2.2)+e.i)*18
       if((e.cd-=dt)<=0&&e.y>24&&e.y<p.y-20){
         const a=Math.atan2(p.y-e.y,p.x-e.x)
         this.shoot(e,a,75+k*10)
         if(heavy)for(const dir of [-1,1])this.shoot(e,a+dir*.32,68+k*8,gold)
         e.cd=(heavy?1.65:2.9)-k*.18
       }
     }
     if(Math.hypot(p.x-e.x,p.y-e.y)<e.r+3)this.hurt()
     const dy=p.y-e.y
     e.lock=clamp(e.lock+(dy>0&&e.y>22&&Math.abs(p.x-e.x)<18+dy*.14+e.r?dt*3.4:-dt*6),0,1)
   }
   if(this.state==='lost')return
   const targets=this.foes.filter(e=>e.lock>=1).sort((a,b)=>b.y-a.y)
   if((this.scanner-=dt)<=0&&targets.length){
     this.scanner=.69
     for(const e of targets.slice(0,2+b.arc)){
       this.rays.push({x:p.x,y:p.y,tx:e.x,ty:e.y,life:.13})
       this.hit(e,3+b.arc*.8)
     }
     tone(970,190,.13,.022)
   }
   this.shots=this.shots.filter(s=>{
     s.y-=285*dt;s.x+=s.vx*dt
     const e=this.foes.find(a=>a.hp>0&&a.y>10&&Math.abs(a.x-s.x)<a.r+1&&Math.abs(a.y-s.y)<a.r+2)
     if(e){this.hit(e,s.d);return false}
     return s.y>0&&s.x>0&&s.x<240
   })
   this.foes=this.foes.filter(e=>e.hp>0&&e.y<460)
   this.bolts=this.bolts.filter(s=>{
     s.x+=s.vx*dt;s.y+=s.vy*dt
     if(Math.hypot(p.x-s.x,p.y-s.y)<5){this.hurt();return false}
     return s.x>-4&&s.x<244&&s.y>0&&s.y<445
   })
 }
}
