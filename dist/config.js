export const rules={lives:4,energyPerKill:2,particleLimit:3500,zoom:1.65}
export const colors=['#55faff','#ffd45c','#ca7aff','#ff498c','#63ffac']
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export const perks=[
 ['blast','✹','Sprängkärna',5,n=>'Fiender exploderar för '+(n+1)+' skada inom '+(96+n*12)+' px. Kan starta kedjor.'],
 ['split','⋔','Sidokanoner',3,n=>2*n+' extra skott per salva med 40 % skada.'],
 ['rate','ϟ','Överväxel',6,n=>'Skjuter '+n*15+' % snabbare.'],
 ['damage','◆','Plasmakärna',Infinity,n=>'Grundskada +'+(n*.5).toLocaleString('sv-SE')+' per skott.'],
 ['pierce','↟','Genomslag',4,n=>'Skott går igenom '+n+' extra fiender.'],
 ['shield','⬡','Pulssköld',4,n=>'Blockerar en träff. Laddas om på '+(24-4*n)+' sekunder.'],
 ['hull','♥','Pansarskrov',5,()=>'+1 maxliv och återställ upp till två liv.'],
 ['nova','✧','Novareaktor',Infinity,n=>'NOVA gör '+(2+n)+' skada. Upp till 50 % snabbare laddning.'],
 ['crit','⌖','Precision',Infinity,n=>'Var femte salva gör '+(2+n)+' gånger skadan.'],
 ['shards','✣','Splitter',3,n=>'Vrakdelar ger '+n+' skada vid träff.']
].map(([key,icon,name,max,describe])=>({key,icon,name,max,describe}))

// Gradual acceleration in the cost of each level. Normal enemies give 10 XP.
export function xpCost(level){
  const n=level-1
  return 180+60*n+5*n*n
}
