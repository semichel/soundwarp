// One procedural draw per emitter. Particle trajectories run on the GPU.
const vertex=`#version 300 es
precision highp float;
precision highp int;
uniform vec3 screenSize;
uniform vec2 origin,velocity;
uniform vec3 tint;
uniform float time,seed;
uniform int mode;
out vec3 light;
out vec2 rotation;
flat out int cube;
float hash(uint x){
 x^=x>>16u;x*=0x7feb352du;x^=x>>15u;x*=0x846ca68bu;x^=x>>16u;
 return float(x)/4294967296.;
}
void main(){
 uint id=uint(gl_VertexID)*5u+uint(seed);
 float a=hash(id),b=hash(id+1u),d=hash(id+2u),k=hash(id+3u);
 float theta=a*6.283185, size=1.,lum=1.;
 vec2 p=origin;
 cube=0;
 vec3 col=mix(tint,vec3(1.),k*k*.55);
 if(mode==0){
   // Toroidal dust field with counter-rotating spiral arms.
   float radius=.07+.65*sqrt(b);
   theta=6.283185*floor(a*5.)/5.+radius*6.+d*.47+time*(.05+.025/radius);
   p+=vec2(cos(theta),sin(theta)*.48)*radius*screenSize.x;
   p.y+=screenSize.x*(k-.5)*.11+.18*(p.x-origin.x);
   col=mix(vec3(.11,.55,1.),vec3(.85,.15,1.),b);
   size=.65+1.35*k;lum=.075+.18*d*d;
 }else if(mode==1 || mode==5){
   float t=time, f=max(0.,1.-t/(.58+1.12*k));
   float speed=velocity.x;
   float radius=speed*(1.-exp(-2.9*t))*(.09+.91*b*b);
   if(d<.32){
     theta=floor(a*24.)*.261799+seed*.0001+(k-.5)*.028;
     radius*=1.33;
   }else theta+=t*(d-.55)*1.7;
   if(mode==5){
     radius=speed*(1.-exp(-1.85*t))*(.15+.85*sqrt(b));
     theta+=t*(1.-b)*1.7;
     col=mix(vec3(.08,.98,1.),vec3(1.,.12,.8),a);
     if(d<.27){radius=speed*t*(.83+.04*k);col=vec3(.4,.85,1.);}
   }
   p+=vec2(cos(theta),sin(theta))*radius;
   p.y+=45.*t*t;
   cube=d>.925?1:0;
   size=(cube==1?4.+6.*k:1.+2.*k)*(.3+.7*f);
   lum=f*f*(cube==1?.94:.42)*smoothstep(0.,.09,t+.013);
   theta+=time*(b-.5)*13.;
 }else if(mode==2){
   float t=fract(a+time*(1.3+b));
   float side=d>.5?1.:-1.;
   p+=vec2(side*(5.+t*11.*sin(t*6.+time*9.))+(b-.5)*(3.+t*14.),14.+t*(36.+54.*k));
   col=mix(vec3(.12,.95,1.),vec3(.7,.12,1.),t);
   size=1.+2.*d;lum=.36*(1.-t);
 }else if(mode==3){
   float t=fract(a+time*3.);
   p-=velocity*t;
   p+=vec2(sin(t*10.+time*14.)*(k-.5),b-.5)*(4.+t*19.);
   size=.8+2.*d;lum=.83*(1.-t);
 }else{
   theta+=time*(1.+d);
   float radius=velocity.x+(k-.5)*4.+2.*sin(theta*5.+time*4.);
   p+=vec2(cos(theta),sin(theta))*radius;
   size=.9+2.*b;lum=.21+.36*k;
 }
 rotation=vec2(cos(theta),sin(theta));
 light=col*lum;
 gl_Position=vec4((p/screenSize.xy*2.-1.)*vec2(1.,-1.),0.,1.);
 gl_PointSize=max(1.,screenSize.z*size);
}`
const fragment=`#version 300 es
precision highp float;
precision highp int;
in vec3 light;
in vec2 rotation;
flat in int cube;
out vec4 outColor;
void main(){
 vec2 uv=gl_PointCoord*2.-1.;
 float shade;
 if(cube==1){
   vec2 p=mat2(rotation.x,rotation.y,-rotation.y,rotation.x)*uv;
   if(abs(p.x)>.84 || abs(p.y)+.56*abs(p.x)>.96)discard;
   shade=p.y<-.46+.56*abs(p.x)?1.6:(p.x<0.?.48:1.);
 }else shade=max(0.,1.-dot(uv,uv)*.85);
 outColor=vec4(light*shade,1.);
}`
function create(){
 const layer=document.querySelector('#particles')
 const gl=layer.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'})
 if(!gl)return null
 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
 const u={}
 for(const key of ['screenSize','mode','origin','time','velocity','seed','tint'])u[key]=gl.getUniformLocation(program,key)
 const events=[]
 let count=0,limit=0,scale=1
 function draw(mode,x,y,t,n,color='#ffffff',vx=0,vy=0,seed=0){
   const amount=Math.min(Math.round(n*scale),limit-count)
   if(amount<=0)return
   const c=parseInt(color.slice(1),16)
   gl.uniform3f(u.tint,(c>>16)/255,((c>>8)&255)/255,(c&255)/255)
   gl.uniform1i(u.mode,mode);gl.uniform2f(u.origin,x,y);gl.uniform1f(u.time,t)
   gl.uniform2f(u.velocity,vx,vy);gl.uniform1f(u.seed,seed)
   gl.drawArrays(gl.POINTS,0,amount);count+=amount
 }
 return {
   reset(){events.length=0},
   burst(x,y,c,n,v){
     events.unshift({x,y,c,n,v,t:0,seed:Math.floor(Math.random()*1e6)})
     if(events.length>64)events.pop()
   },
   render(game,w,h,t,dt,quality){
     if(gl.isContextLost())return 0
     const d=Math.min(devicePixelRatio,1.75)
     if(layer.width!==Math.floor(w*d)||layer.height!==Math.floor(h*d)){
       layer.width=Math.floor(w*d);layer.height=Math.floor(h*d)
       gl.viewport(0,0,layer.width,layer.height)
     }
     gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform3f(u.screenSize,w,h,d)
     scale=quality;limit=Math.round(150000*scale);count=0
     draw(0,w*.5,h*.39,t,game?7200:14500)
     const p=game?.p
     if(!game)draw(2,w/2,h*.86,t,1100)
     else if(!game.over){
       draw(2,p.x,p.y,t,2600)
       if(p.buffs[2])draw(4,p.x,p.y,t,1100,'#ba65ff',32)
       if(game.energy>=100)draw(4,p.x,p.y,t,450,'#f349ff',23)
       for(const s of game.shots)draw(3,s.x,s.y,t,s.laser?1200:440,s.laser?'#43ff96':'#26ccff',s.vx*.12,s.laser?-125:-72)
       for(const s of game.danger)draw(3,s.x,s.y,t,280,s.c,s.vx*.15,s.vy*.15)
       for(const i of game.items)draw(4,i.x,i.y,t,280,'#69faff',19)
       for(const e of game.enemies){
         if(e.boss)draw(4,e.x,e.y,t,1600,e.c,54)
         else draw(3,e.x,e.y-8,t,90,e.c,0,24)
       }
     }
     for(let i=events.length-1;i>=0;i--)if((events[i].t+=dt)>1.7)events.splice(i,1)
     for(const e of events){
       const nova=e.n>=450
       draw(nova?5:1,e.x,e.y,e.t,nova?55000:e.n*55,e.c,nova?h*1.12:e.v*.87,0,e.seed)
     }
     return count
   }
 }
}
export let particles=null
try{particles=create()}catch(err){console.warn(err)}
if(!particles)document.querySelector('#particles').hidden=true
