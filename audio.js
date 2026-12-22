let ctx, muted=false
export function unlock(){
  if(!window.AudioContext)return
  ctx ??= new AudioContext()
  ctx.resume()
}
export function toggle(){unlock(); muted=!muted; return muted?'×':'♫'}
export function tone(from,to,duration,volume=.04){
  if(!ctx||muted)return
  const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime
  o.type='triangle'
  o.frequency.setValueAtTime(from,t)
  o.frequency.exponentialRampToValueAtTime(to,t+duration)
  v.gain.setValueAtTime(volume,t)
  v.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(v).connect(ctx.destination)
  o.start();o.stop(t+duration)
}
