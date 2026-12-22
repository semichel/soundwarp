import {tone} from './audio.js'
import {clamp} from './config.js?v=5'

export const fleet=[
  {name:'Iris',color:'#53ffdc',width:58,range:850,targets:2,damage:2,delay:.39,dash:4,info:'Två mål · balanserad räckvidd'},
  {name:'Spjut',color:'#ffc16b',width:32,range:1220,targets:1,damage:5,delay:.52,dash:5,info:'En tung stråle · lång räckvidd'},
  {name:'Skimmer',color:'#da94ff',width:106,range:650,targets:4,damage:1.5,delay:.49,dash:2.8,info:'Fyra mål · kort räckvidd · snabb puls'}
]
export class Vector {
  constructor(index){
    this.ship=fleet[index]
    this.beams=[];this.wait=0;this.next=25;this.gate=0;this.route='';this.sector=1
  }
  dodge(game){
    if(this.wait>0||game.over||game.choices.length)return
    const {p,w,fx}=game
    this.wait=this.ship.dash
    const side=Math.abs(p.tx-p.x)>5?Math.sign(p.tx-p.x):p.x>w/2?-1:1
    const old=p.x
    p.tx=p.x=clamp(p.x+side*120,20,w-20)
    p.inv=Math.max(.5,p.inv)
    for(let i=0;i<11;i++)fx.burst(old+(p.x-old)*i/10,p.y,this.ship.color,8,90)
    game.danger=game.danger.filter(s=>Math.hypot(s.x-p.x,s.y-p.y)>105)
    fx.ring(p.x,p.y,this.ship.color,370,.3);tone(175,960,.18)
  }
  tick(game,dt){
    const {p,rank,fx,w}=game,s=this.ship
    this.wait=Math.max(0,this.wait-dt)
    this.beams=this.beams.filter(b=>(b.life-=dt)>0)
    if(game.time>=this.next){
      this.next=game.time+35;this.gate=6
      fx.say('VÄLJ SIDA',s.color)
    }
    if(this.gate>0){
      this.gate=Math.max(0,this.gate-dt)
      if(!this.gate){
        this.sector++
        this.route=p.x<w/2?'ice':'forge'
        fx.say(this.route==='ice'?'FROST · LÅNGSAMMA SKOTT':'SMEDJAN · +25 % XP',s.color)
        fx.ring(p.x,p.y,s.color,950,1);tone(120,870,.65)
      }
    }
    const candidates=[]
    for(const e of game.enemies){
      const dy=p.y-e.y
      const inside=dy>0&&dy<s.range&&Math.abs(e.x-p.x)<s.width+dy*.066+e.r
      e.lock=clamp((e.lock||0)+(inside?dt*5:-dt*9),0,1)
      if(inside&&e.lock>=1)candidates.push(e)
    }
    candidates.sort((a,b)=>b.y-a.y)
    for(const e of game.enemies)e.focused=false
    const primary=candidates.slice(0,s.targets+rank.pierce)
    for(const e of primary)e.focused=true
    game.fire-=dt
    if(game.fire>0||!candidates.length)return
    game.fire=s.delay/(1+rank.rate*.15+game.meta.fire*.05)
    const crit=++game.salvo%5===0&&rank.crit
    const damage=s.damage*(1+rank.damage*.5)*(crit?2+rank.crit:1)
    const hit=(e,amount,side)=>{
      this.beams.push({x:p.x+side*16,y:p.y-14,tx:e.x,ty:e.y,life:.17,crit})
      game.damage(e,amount)
    }
    primary.forEach((e,i)=>hit(e,damage,i%2?1:-1))
    for(const side of [-1,1]){
      const flank=game.enemies.filter(e=>!primary.includes(e)&&e.y<p.y&&p.y-e.y<s.range&&(e.x-p.x)*side>0)
      flank.sort((a,b)=>b.y-a.y)
      for(const e of flank.slice(0,rank.split))hit(e,damage*.4,side)
    }
    tone(crit?1250:690,120,.16,.03)
  }
  draw(g,game){
    const {w,h,p}=game,s=this.ship
    const top=p.y-s.range,wide=s.width+s.range*.066
    g.save()
    if(this.route){
      g.fillStyle=this.route==='ice'?'#217bcb20':'#d348271f'
      g.fillRect(0,0,w,h)
    }
    const field=g.createLinearGradient(0,p.y,0,top)
    field.addColorStop(0,s.color+'29');field.addColorStop(1,s.color+'08')
    g.fillStyle=field;g.strokeStyle=s.color+'75';g.lineWidth=1.6
    g.beginPath();g.moveTo(p.x-s.width,p.y);g.lineTo(p.x-wide,top)
    g.lineTo(p.x+wide,top);g.lineTo(p.x+s.width,p.y);g.closePath();g.fill();g.stroke()
    for(const e of game.enemies)if(e.lock>0&&(e.lock<1||e.focused)){
      g.strokeStyle=e.lock===1?'#ffffff':s.color;g.lineWidth=2.6
      g.beginPath();g.arc(e.x,e.y,e.r+11,-Math.PI/2,Math.PI*(2*e.lock-.5));g.stroke()
    }
    g.globalCompositeOperation='lighter'
    for(const b of this.beams){
      g.globalAlpha=b.life/.17
      for(const [size,color] of [[17,s.color+'33'],[6,s.color],[2.5,'white']]){
        g.lineWidth=size*(b.crit?1.7:1);g.strokeStyle=color
        g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.tx,b.ty);g.stroke()
      }
    }
    g.globalAlpha=1;g.globalCompositeOperation='source-over'
    for(const sign of [-1,1]){
      g.fillStyle=s.color;g.beginPath();g.moveTo(p.x+sign*20,p.y-17)
      g.lineTo(p.x+sign*27,p.y+11);g.lineTo(p.x+sign*18,p.y+3);g.fill()
    }
    if(this.gate){
      g.setLineDash([12,9]);g.strokeStyle='white';g.beginPath()
      g.moveTo(w/2,170);g.lineTo(w/2,h-120);g.stroke()
      g.font='bold 20px monospace';g.textAlign='center'
      for(let i=0;i<2;i++){
        const x=w*(.25+.5*i),y=h-202
        g.fillStyle='#05091bee';g.fillRect(x-w*.22,y-33,w*.44,63)
        g.fillStyle=i?'#ffa067':'#73eaff'
        g.fillText((i?'SMEDJAN':'FROST')+' · '+Math.ceil(this.gate),x,y-8)
        g.font='bold 16px monospace';g.fillText(i?'+25% XP • MER ELD':'−25% SKOTTFART',x,y+16)
        g.font='bold 20px monospace'
      }
    }
    g.restore()
  }
}
