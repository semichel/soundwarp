export const stages=[
 ['Korallhamnen','Krabbvakten','#0b1839','#234580','#2c95a6','#a2ffde','#ffa762'],
 ['Glasklyftan','Prismavingen','#100f34','#46337c','#946de6','#e4c4ff','#67f6f7'],
 ['Askbältet','Slaggormen','#210f27','#692745','#c34b3f','#ffd48c','#ff7047'],
 ['Solporten','Kronhjärtat','#120e32','#392566','#b74986','#ffb9b1','#ffd45a']
]
export const ink='#070b22', white='#fff4d8',mint='#6bffed',gold='#ffd46c',red='#ff5261'
export const pixels={
 pilot:[
 '.......3.......','......343......','......343......','.....23432.....','..3..23432..3..','..3.2355532.3..','.13.2356532.31.','.1322356532231.','143334555433341','143243333342341','132214222412231','12.116646611.21','1...15...51...1'],
 bug:['.2.......2.','.32..2..23.','14323332341','13433333431','12315551321','.216666612.','..2333332..','.31.222.13.','2.........2'],
 wing:['4...........4','32.........23','133..333..331','.34323532343.','.23335653332.','..123444321..','....21.12....','...1.....1...'],
 turret:['..233332..','.34433443.','2342222432','3423553243','3225665223','3423553243','2342222432','.34433443.','..23..32..','..13..31..'],
 core:['....33333....','..334444433..','.34332223343.','.43235553234.','3423566653243','3425664665243','3425644465243','3425664665243','3423566653243','.43235553234.','.34332223343.','..334444433..','....33333....'],
 claw:['...22333','..234444','.2343332','134322..','343215..','343215..','234321..','.243322.','..23443.','....233.'],
 blade:['...4....','..34....','.343...3','13432.34','23433243','12344332','.123332.','..1232..','...12...']
}
const fonts={
 S:'11111/10000/10000/11111/00001/00001/11111',O:'01110/11011/11011/11011/11011/11011/01110',L:'11000/11000/11000/11000/11000/11000/11111',R:'11110/11011/11011/11110/11100/11010/11011',I:'111/010/010/010/010/010/111',F:'11111/11000/11000/11110/11000/11000/11000',T:'11111/11111/00100/00100/00100/00100/00100'
}
export function artist(g){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function sprite(key,x,y,pal,s=1,flip=false){
   const rows=pixels[key],w=rows[0].length
   rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')
     rect(x+((flip?w-1-i:i)-w/2)*s,y+(j-rows.length/2)*s,s,s,pal[+row[i]-1])})
 }
 function label(t,x,y,c=white,size=7,align='center'){
   g.font='bold '+size+'px monospace';g.fillStyle=c;g.textAlign=align;g.fillText(t,Math.round(x),Math.round(y))
 }
 function logo(){
   let x=22
   for(const letter of 'SOLRIFT'){
     const rows=fonts[letter].split('/')
     for(const offset of [5,2,0])rows.forEach((row,j)=>{
       for(let i=0;i<row.length;i++)if(+row[i])rect(x+i*5+Math.floor((7-j)*.8),52+j*5+offset,5,5,offset===5?ink:offset?'#a64250':[white,white,'#ffe690',gold,'#ffb853','#ff985b','#fc7057'][j])
     })
     x+=5*(rows[0].length+1)
   }
 }
 const terrains=stages.map((s,k)=>{
   const tile=document.createElement('canvas');tile.width=240;tile.height=512
   const q=tile.getContext('2d')
   const block=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(x,y,w,h)}
   let n=k+85
   const rnd=()=>((n=Math.imul(n,16807)>>>0)/4294967296)
   for(let j=0;j<2;j++)for(let y=0;y<512;y+=4){
     const x=j?239:0,sig=j?-1:1
     const w=10+Math.floor(10*Math.sin(y*Math.PI/128+k)+10*rnd())
     if(k===0){
       block(x,y,sig*(w+6),4,s[3]);block(x,y,sig*w,4,s[4]);block(x,y,sig*(w-4),4,'#102e4c')
       if(y%64===0){block(x,y,sig*30,14,ink);block(x,y,sig*27,2,s[4]);for(let a=0;a<5;a++)block(x+sig*a*5,y+5,2,2,s[6])}
     }else if(k===1){
       if(y%16===0)for(let l=0;l<25;l++){block(x,y+l,sig*(w+l*.6),1,s[3]);block(x+sig*l*.6,y+l,sig*3,1,s[4])}
     }else if(k===2){
       if(y%28===0)for(let l=0;l<17;l++){
         const r=Math.floor(Math.sqrt(81-(l-8)**2))
         block(x+sig*w-r,y+l,2*r,1,s[3]);block(x+sig*w-r,y+l,3,1,s[4])
       }
     }else{
       block(x,y,sig*16,4,s[3]);block(x+sig*15,y,sig*2,4,s[6])
       if(y%48===0)for(let l=0;l<33;l++)block(x,y+l,sig*(36-Math.abs(16-l)),1,l%6===0?s[4]:ink)
     }
   }
   return tile
 })
 function sky(k,t,home){
   const s=stages[k]
   rect(0,0,240,440,s[2])
   for(let i=0;i<160;i++){
     const y=(i*89+t*(6+i%4*13))%440
     rect(i*137%240,y,1,i%12===0?3:1,i%6?s[3]:s[5])
   }
   const cy=home?184:100+Math.sin(t*.15)*34,r=home?81:44,cx=home?120:151
   g.globalAlpha=home?1:.5
   for(let y=-r;y<=r;y++){
     const w=Math.round(Math.sqrt(r*r-y*y))
     rect(cx-w,cy+y,w*2,1,s[3])
     const z=Math.floor(w*(1.3+.36*Math.sin(y*.055)+.09*Math.sin(y*.51+t*.2)))
     rect(cx-w,cy+y,z,1,s[4])
     rect(cx-w,cy+y,Math.max(1,w*.15),1,s[5])
     if(y%8===0)rect(cx-w+4,cy+y,z*.65,1,s[5])
   }
   for(let i=-r*1.35;i<r*1.35;i++)rect(cx+i,cy-i*.21+13,1,2+Math.floor(3*Math.cos(i*.025)),s[6])
   g.globalAlpha=home?.5:.8
   const offset=Math.floor(t*28)%512
   g.drawImage(terrains[k],0,offset);g.drawImage(terrains[k],0,offset-512)
   g.globalAlpha=1
 }
 return {rect,sprite,label,sky,logo}
}
