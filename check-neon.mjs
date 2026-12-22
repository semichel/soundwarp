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
a.xp=a.need+10;a.offer()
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
assert.ok(c.kills>0&&c.time>89)
console.log('90 s',c.kills,c.level,c.enemies.length)
const {Workshop,upgrades}=await import('./dist/workshop.js')
const store=new Map()
const memory={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
const shop=new Workshop(memory)
assert.equal(shop.buy(upgrades[0]),false)
const run=new Game(644,1393,fx,shop)
run.damage(run.enemies.find(e=>e.guard),99)
assert.equal(shop.scrap,2)
shop.credit(100)
for(const t of upgrades)assert.ok(shop.buy(t))
const reload=new Workshop(memory)
assert.equal(reload.scrap,58)
const next=new Game(644,1393,fx,reload)
assert.equal(next.p.hp,5)
assert.equal(next.energy,10)
assert.equal(next.rank.blast,0)
assert.equal(run.p.hp,4)
next.damage(next.enemies.find(e=>!e.guard&&!e.cover)||Object.assign(next.enemies[0],{guard:false,cover:null}),99)
assert.equal(next.xp,11)
console.log('Workshop OK')
const pace=create()
for(let i=1;i<=18;i++){
  const e=pace.enemies[0]
  e.guard=false;e.cover=null
  pace.damage(e,999);pace.offer()
  assert.equal(pace.level,i<18?1:2)
}
assert.equal(pace.need,245)
assert.equal(pace.xp,0)
pace.choose(0)
pace.xp=245+320+7;pace.offer()
assert.equal(pace.need,320)
pace.choose(0)
assert.equal(pace.xp,7)
assert.equal(pace.level,4)
const empty=create()
empty.enemies=[];empty.spawn=.1
empty.update(.01)
assert.equal(empty.enemies.length,0)
empty.update(.1)
assert.equal(empty.enemies.length,1)
console.log('Pacing OK')
for(const index of [0,1,2]){
  const v=new Game(644,1393,fx,null,index)
  v.enemies=[]
  v.add(4,900)
  v.add(0,900)
  const [inside,outside]=v.enemies
  v.update(.01)
  assert.equal(inside.hp,inside.max)
  for(let i=0;i<25;i++)v.update(.01)
  assert.ok(inside.hp<inside.max)
  assert.equal(outside.hp,outside.max)
  assert.equal(v.shots.length,0)
  const start=v.p.x
  v.vector.dodge(v)
  const moved=v.p.x
  assert.notEqual(start,moved)
  v.vector.dodge(v)
  assert.equal(moved,v.p.x)
  for(const [x,route] of [[100,'ice'],[500,'forge']]){
    v.p.x=x;v.vector.gate=.01;v.vector.tick(v,.02)
    assert.equal(v.vector.route,route)
  }
}
console.log('Vector OK')
