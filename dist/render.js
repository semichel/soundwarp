import {artist,stages,white,mint,red,gold,ink} from './art.js'
const g=document.querySelector('canvas').getContext('2d',{alpha:false})
const {rect,sprite,label,sky,logo}=artist(g)
const hull=[ink,'#284582','#769ddb',white,'#00a4c7',mint]
const line=(x,y,a,b,c,w=1)=>{
  const n=Math.max(Math.abs(x-a),Math.abs(y-b),1)
  for(let i=0;i<=n;i++)rect(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)
}
function pilot(x,y,t,z=1){
  for(const s of [-1,1]){
    rect(x+2*s*z-z,y+5*z,2*z,(5+Math.sin(t*35)*2)*z,'#318ced')
    rect(x+2*s*z-z,y+5*z,2*z,4*z,mint)
  }
  sprite('pilot',x,y,hull,z)
}
function boss(e,k,t,pal){
  const {x,y}=e,a=Math.sin(t*4)
  if(e.warning>0||e.laser>0){
    const l=e.laser>0
    rect(e.aim-(l?8:1),y,l?16:2,440,l?red:'#fd883d')
    if(l)rect(e.aim-4,y,8,440,white)
    else label('!',e.aim,295,white,13)
  }
  if(k===2)for(let i=6;i>=1;i--)sprite('core',x+Math.sin(i*.65+t*3)*i*7,y-i*12,pal,i<4?2:1)
  for(const sign of [-1,1]){
    const f=sign===1
    if(k===0){
      rect(x-32,y-6,64,10,pal[1])
      sprite('claw',x+sign*35,y+7+a*5,pal,3,f)
    }else if(k===1){
      for(let j=0;j<3;j++)sprite('blade',x+sign*(18+10*j),y-13*j+a*6,pal,3,f)
    }else if(k===2){
      sprite('claw',x+sign*19,y+13+a*6,pal,2,f)
    }else{
      for(let i=0;i<5;i++){
        const angle=i*Math.PI/5+t
        sprite('turret',x+Math.cos(angle)*sign*42,y+Math.sin(angle)*sign*32,pal)
      }
      sprite('blade',x+sign*21,y-21+a*5,pal,3,f)
    }
  }
  sprite('core',x,y,pal,3)
  if(e.hp<e.max*.5)rect(x-5,y-5,10,10,a>0?red:gold)
}
export function draw(run,t,idx){
  const k=run?.stage??idx,s=stages[k]
  sky(k,t,!run)
  if(!run){
    logo();label('S T J Ä R N P I L O T E N',120,104,white,7)
    line(45,248,195,248,ink)
   for(let i=0;i<4;i++){
      const x=45+i*50

      rect(x-5,243,11,11,i===idx?gold:ink);label(i+1,x,251,i===idx?ink:white)
    }
    pilot(120,179+Math.sin(t*3)*3,t,4)
    for(let j=0;j<2;j++)sprite('wing',42+j*156,141+Math.cos(t*2+j)*6,[ink,s[3],s[4],s[5],red,gold],2)
    return
  }
  const {p,foes}=run
  g.globalAlpha=.095
  g.fillStyle=mint;g.beginPath();g.moveTo(p.x-18,p.y);g.lineTo(p.x-18-p.y*.14,25);g.lineTo(p.x+18+p.y*.14,25);g.lineTo(p.x+18,p.y);g.fill()
  g.globalAlpha=1
  for(const a of run.hazards){
    if(k===1){
      rect(a.x-10,32,20,370,a.age<1.3?'#ac96ff36':red)
      for(const i of [-1,1])rect(a.x+i*10,32,1,370,s[5])
      label('!',a.x,70,white,12)
    }else if(k===2)sprite('core',a.x,a.y,[ink,s[3],s[4],s[5],red,gold],2)
    else{
      for(let j=0;j<12;j++){
        const d=23-a.age*12
        rect(a.x+Math.cos(j*.524)*d,195+Math.sin(j*.524)*d,2,2,gold)
      }
      label('!',a.x,200,red,13)
    }
  }
  for(const e of foes){
    const pal=e.flash>0?[ink,s[4],s[5],white,gold,white]:[ink,s[3],s[4],s[5],s[6],red]
    if(e.boss)boss(e,k,t,pal)
    else sprite(e.type,e.x,e.y,pal,e.type==='turret'?2:1)
    if(e.lock>0)for(const d of [-1,1])for(const v of [-1,1]){
      const r=e.r+3+(1-e.lock)*6,x=e.x+d*r,y=e.y+v*r
      rect(x,y,-4*d,1,mint);rect(x,y,1,-4*v,mint)
    }
  }
  for(const b of run.shots){rect(b.x-1,b.y,3,7,'#387dde');rect(b.x,b.y,1,6,white)}
  for(const a of run.rays){line(a.x,a.y,a.tx,a.ty,'#2fb6d3',2);line(a.x,a.y,a.tx,a.ty,white)}
  for(const f of run.fx)rect(f.x,f.y,f.life>.2?2:1,2,f.c)
  if(p.inv<=0||Math.floor(t*14)%2)pilot(p.x,p.y,t)
  rect(p.x-1,p.y-1,3,3,white)
  for(const b of run.bolts){
    rect(b.x-3,b.y-3,7,7,ink);rect(b.x-2,b.y-2,5,5,b.c);rect(b.x-1,b.y-1,3,3,white)
  }
  rect(0,0,240,32,'#080d23');rect(0,31,240,1,s[4])
  label('0'+(k+1)+' / 04',7,11,gold,8,'left');label(s[0].toUpperCase(),54,11,white,8,'left')
  for(let i=0;i<run.max;i++)rect(7+i*8,17,6,6,i<p.hp?mint:'#3e415b')
  label(String(run.points).padStart(7,'0'),174,23,white,9,'right')
  rect(0,30,240*run.distance,2,mint)
  if(run.boss&&run.boss.hp>0){
    rect(38,36,164,15,ink);label(s[1].toUpperCase(),120,44,white,7)
    rect(40,46,160*run.boss.hp/run.boss.max,3,red)
  }
  if(run.notice>0){
    rect(48,193,144,26,ink);label(run.boss?'⚠  '+s[1].toUpperCase():s[0].toUpperCase(),120,210,gold,11)
  }
  rect(0,402,240,38,'#080d23')
  label('BÅGSPOLE  ×'+(2+run.build.arc),8,416,mint,8,'left')
  label(run.boss?'BOSSSTRID':'TILL BOSS   '+Math.ceil(50-run.time)+' S',8,430,white,8,'left')
  if(run.state==='fly')label(run.build.wing?'SALVA ×'+(1+run.build.wing*2):'SALVA ×1',143,424,gold,7,'right')
}
