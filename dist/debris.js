import {clamp} from './config.js'
export const masks=[
 ['001000100','000101000','001111100','011111110','110111011','111111111','101000101','000101000'],
 ['100000001','010000010','001111100','011111110','111010111','011111110','001101100','011000110'],
 ['000010000','001111100','011111110','110010011','111111111','001111100','010101010','100000001']
]
// Split the actual sprite into small clusters, each with a separate collider.
export function shatter(game,e,depth){
  const blocks=new Map(), size=e.boss?8.3:Math.min(2.9,game.w/130)
  masks[e.type].forEach((row,j)=>{
    for(let i=0;i<9;i++)if(row[i]==='1'){
      const id=Math.floor(i/2)+5*Math.floor(j/2)
      if(!blocks.has(id))blocks.set(id,[])
      blocks.get(id).push([i,j])
    }
  })
  for(const pixels of blocks.values()){
    const x=pixels.reduce((s,p)=>s+p[0],0)/pixels.length
    const y=pixels.reduce((s,p)=>s+p[1],0)/pixels.length
    const cells=pixels.map(([i,j])=>[i-x-.5,j-y-.5])
    const a=Math.atan2(y-3.5,x-4)+(Math.random()-.5)*.62
    const v=(160+Math.random()*245)*(e.boss?1.35:1)
    game.debris.push({x:e.x+(x-4)*size,y:e.y+(y-3.5)*size,c:e.c,cells,
      vx:Math.cos(a)*v,vy:Math.sin(a)*v,angle:0,spin:(Math.random()-.5)*18,
      life:1.55+Math.random()*.55,size:size*1.25,depth,bounces:0})
  }
  if(game.debris.length>480)game.debris.splice(0,game.debris.length-480)
}
export function moveDebris(game,dt){
  const {p,w,h,fx}=game
  // Newly broken pieces enter the next physics step.
  const flying=game.debris
  game.debris=[]
  for(const f of flying){
    if((f.life-=dt)<=0)continue
    f.angle+=f.spin*dt
    const drag=Math.exp(-.95*dt)
    f.vx*=drag;f.vy=f.vy*drag+120*dt
    f.x+=f.vx*dt;f.y+=f.vy*dt
    if(f.x<4||f.x>w-4){
      f.vx*=-.75;f.x=clamp(f.x,4,w-4);f.spin*=-1
    }
    if(f.y<0||f.y>h)continue
    const near=o=>(o.x-f.x)**2+(o.y-f.y)**2
    if(near(p)<(p.buffs[2]?38:20)**2){
      game.energy=Math.min(100,game.energy+1)
      fx.spark(f.x,f.y,'#55faff',90,.28,Math.random()*6.28)
      continue
    }
    const bullet=game.danger.findIndex(o=>near(o)<(f.size+5)**2)
    if(bullet>=0){
      game.danger.splice(bullet,1);fx.burst(f.x,f.y,f.c,10,80);continue
    }
    const item=game.items.find(o=>near(o)<(f.size+15)**2&&o!==f.lastItem)
    if(item){
      item.x=clamp(item.x+f.vx*.028,16,w-16)
      item.y+=f.vy*.02;f.lastItem=item;f.spin*=-1
    }
    const target=game.enemies.find(o=>near(o)<(o.r+f.size*.6)**2)
    if(target&&f.bounces===0){
      fx.burst(f.x,f.y,f.c,8,90)
      target.stress=(target.stress||0)+1
      if(target.stress>=2&&f.depth<4){
        target.stress=0
        game.damage(target,1,f.depth+1)
      }else target.hit=.08
      f.bounces++;f.vx*=-.56;f.vy*=-.56;f.spin*=-1;f.life=Math.min(f.life,.65)
    }
    game.debris.push(f)
  }
}
