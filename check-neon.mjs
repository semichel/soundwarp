import assert from 'node:assert/strict'
import {Game} from './dist/game.js'
const fx=new Proxy({},{get:()=>()=>{}})
const create=()=>new Game(644,1393,fx)
const a=create()
assert.ok(a.enemies.length>30)
const ally=a.enemies.find(e=>e.cover)
assert.ok(ally)
const guard=ally.cover
a.damage(ally,99)
assert.equal(ally.hp,ally.max)
assert.equal(guard.armor,3)
a.damage(guard,99)
assert.equal(a.blasts.length,0)
a.damage(ally,99)
assert.ok(!a.enemies.includes(ally))
a.xp=40;a.offer()
assert.equal(a.choices.length,3)
assert.equal(a.xp,10)
a.update(1)
assert.equal(a.time,0)
a.choose(0)
assert.equal(a.rank.blast,1)
a.enemies=[];a.add(1,270);a.add(2,270)
const [left,right]=a.enemies
a.damage(left,99)
a.detonate(.12)
assert.equal(right.hp,right.max-2)
const b=create()
b.xp=10000;b.offer()
while(b.choices.length){assert.equal(new Set(b.choices).size,3);b.choose(0)}
assert.ok(b.rank.blast>=1&&b.rank.blast<=5)
assert.equal(Object.values(b.rank).reduce((a,c)=>a+c,0),b.level-1)
assert.equal(create().rank.blast,0)
const c=create()
for(let i=0;i<120*90;i++){
  c.p.inv=2
  c.update(1/120)
  while(c.choices.length)c.choose(0)
  if(i===120*80)assert.ok(c.bossAt>60)
}
assert.ok(c.level>1&&c.kills>0&&c.time>89)
console.log('90 s',c.kills,c.level,c.enemies.length)
