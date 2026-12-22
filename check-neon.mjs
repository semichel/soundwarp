import assert from 'node:assert/strict'
import {Game} from './dist/game.js'
const fx=new Proxy({},{get:()=>()=>{}})
const a=new Game(390,844,fx)
assert.equal(a.enemies.length,21)
for(let i=0;i<300;i++)a.update(1/120)
assert.ok(a.score>0)
a.energy=100
a.nova()
assert.equal(a.enemies.length,0)
a.wave=4
a.next()
assert.ok(a.enemies[0].boss)
a.p.hp=2
for(let type=0;type<5;type++){
  a.items.push({...a.p,type})
  a.update(.01)
}
assert.equal(a.p.hp,3)
for(const i of [0,1,2,4])assert.ok(a.p.buffs[i]>0)
a.p.inv=0
a.hurt()
assert.equal(a.p.hp,3)
a.p.buffs[2]=0
for(let i=0;i<3;i++){a.p.inv=0;a.hurt()}
assert.ok(a.over)
console.log('Neon Swarm OK')
