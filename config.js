export const rules = {
  bossEvery:5, fireDelay:.155, turboDelay:.065, dropChance:.14,
  lives:3, maxLives:5, energyPerKill:5, particleLimit:3500
}
export const colors=['#55faff','#ffd45c','#ca7aff','#ff498c','#63ffac']
export const powers=['Trippel','Turbo','Sköld','Liv','Laser'].map((name,i)=>({
  name, icon:['⋔','ϟ','⬡','✚','↟'][i], color:colors[i], duration:[9,9,7,0,9][i]
}))
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
