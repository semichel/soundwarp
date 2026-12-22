export const upgrades=[
  ['xp','Datakärna',5,5,'+10 % XP'],
  ['fire','Kylsystem',6,8,'+5 % eldhastighet'],
  ['hp','Förstärkt skrov',3,15,'+1 startliv och maxliv'],
  ['charge','Kondensator',5,6,'+10 % NOVA vid start'],
  ['salvage','Återvinning',4,10,'+1 skrot per 5 fiender']
].map(([key,title,max,base,bonus])=>({key,title,max,base,bonus}))
const slot='neonSwarmWorkshop1'
export class Workshop {
  constructor(storage){
    this.storage=storage
    this.saved=!!storage
    let data={}
    try{data=JSON.parse(storage?.getItem(slot)||'{}')||{}}catch{this.saved=false}
    this.scrap=Number.isSafeInteger(data.scrap)&&data.scrap>=0?data.scrap:0
    this.levels={}
    for(const t of upgrades){
      const n=data.levels?.[t.key]
      this.levels[t.key]=Number.isInteger(n)&&n>=0&&n<=t.max?n:0
    }
  }
  save(){
    try{
      this.storage.setItem(slot,JSON.stringify({scrap:this.scrap,levels:this.levels}))
      this.saved=true
    }catch{this.saved=false}
  }
  credit(amount){this.scrap+=amount;this.save()}
  cost(t){return Math.ceil(t.base*1.65**this.levels[t.key])}
  buy(t){
    const price=this.cost(t)
    if(this.scrap<price||this.levels[t.key]>=t.max)return false
    this.scrap-=price;this.levels[t.key]++;this.save();return true
  }
}
