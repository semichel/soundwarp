// Fixed seeds and a simple pilot for reproducible comparisons, not human play data.
let seed
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const {Game}=await import('./dist/game.js')
const fx=new Proxy({},{get:()=>()=>{}})
const runs=Number(process.argv[2]||12)
for(const mode of ['fresh','max']){
 const results=[]
 for(let n=0;n<runs;n++){
  seed=1234567+n
  const levels=mode==='max'?{xp:5,hp:3,charge:5,fire:6}:{}
  const a=new Game(644,1393,fx,{levels,credit(){}})
  const levelsAt=[],times=[]
  let dodge=0
  for(let i=0;i<120*180&&!a.over;i++){
    if(i%12===0){
      const p=a.p
      const threat=a.danger.find(s=>s.vy>0&&s.y<p.y&&p.y-s.y<125&&Math.abs(s.x+s.vx*(p.y-s.y)/s.vy-p.x)<30)
      if(threat){dodge=i+36;p.tx=p.x+(p.x>322?-75:75)}
      if(i>=dodge){
        const target=a.enemies.reduce((t,e)=>!t||e.y>t.y?e:t,null)
        if(target)p.tx+=Math.max(-55,Math.min(55,target.x0-p.tx))
      }
      if(a.energy>=100)a.nova()
    }
    a.update(1/120)
    while(a.choices.length){
      times.push(a.time)
      const priority=['split','damage','pierce','blast','rate','shield','shards','hull','crit','nova']
      const pick=[...a.choices].sort((x,y)=>priority.indexOf(x.key)-priority.indexOf(y.key))[0]
      a.choose(a.choices.indexOf(pick))
    }
    if(i%7200===7199)levelsAt.push(a.level)
  }
  results.push([times[0],...Array.from({length:3},(_,i)=>levelsAt[i]),a.time,a.kills])
 }
 const typical=results[0].map((_,i)=>{
   const sorted=results.map(r=>r[i]).filter(Number.isFinite).sort((a,b)=>a-b)
   return [sorted.length,sorted.length?+sorted[Math.floor(sorted.length/2)].toFixed(1):null]
 })
 console.log(mode,'[count, upper median] first(s), level at 60/120/180s, survival(s), kills',JSON.stringify(typical))
}
