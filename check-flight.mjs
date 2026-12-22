import {Flight,initial} from './dist/campaign.js'
import assert from 'node:assert/strict'
let seed=7
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let save=initial()
for(let k=0;k<4;k++){
 const a=new Flight(save)
 assert.equal(a.stage,k)
 let patterns=0
 for(let i=0;i<120*180;i++){
   if(a.state==='draft'){
     assert.equal(a.cards.length,3)
     const priority=['power','haste','arc','wing','hp','ward','burst']
     const pick=a.cards.slice().sort((x,y)=>priority.indexOf(x[0])-priority.indexOf(y[0]))[0]
     a.choose(a.cards.indexOf(pick))
   }
   if(a.state==='next'||a.state==='won')break
   const target=a.boss||a.foes.filter(e=>e.y>20&&e.y<335).sort((a,b)=>b.y-a.y)[0]
   if(target){
     a.p.tx+=Math.max(-1.6,Math.min(1.6,target.x-a.p.tx))
   }
   const near=a.bolts.some(s=>s.vy>0&&s.y<a.p.y&&a.p.y-s.y<24&&Math.abs(s.x+s.vx*(a.p.y-s.y)/s.vy-a.p.x)<8)
   if(near&&a.p.inv<=0&&a.p.dash<=0)a.dash()
   for(const z of a.hazards)if((k===1&&z.age>1||k===2&&Math.abs(z.y-a.p.y)<50)&&Math.abs(a.p.x-z.x)<28)a.p.tx=z.x+(z.x<120?50:-50)
   if(a.boss?.warning>0&&a.boss.warning<.32&&a.p.dash<=0)a.dash()
   if(a.boss)patterns=a.boss.cycle
   a.update(1/120)
   if(a.state==='lost')break
 }
 console.log(k,a.state,a.time.toFixed(1),a.p.hp,patterns,a.points)
 assert.equal(a.state,k===3?'won':'next')
 assert.equal(a.pick,2)
 assert.ok(patterns>0)
 save=a.save()
}
const lost=new Flight(initial())
for(let i=0;i<6;i++){lost.p.inv=0;lost.hurt()}
assert.equal(lost.state,'lost')
