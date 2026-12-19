(()=>{
const stars=document.querySelector('#stars'),planet=document.querySelector('#planet')
const ctx=planet.getContext('2d'),space=stars.getContext('2d')
const {sin,cos,PI,sqrt,atan2,asin}=Math
let seed=381
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
let dx=0,dy=0
const points=Array.from({length:1800},()=>[rand(),rand(),rand()**5,rand()*6])
function sky(time){
  const w=stars.clientWidth,h=stars.clientHeight,d=Math.min(devicePixelRatio,2)
  if(stars.width!==Math.round(w*d)||stars.height!==Math.round(h*d)){
    stars.width=w*d;stars.height=h*d;space.setTransform(d,0,0,d,0,0)
  }
  space.clearRect(0,0,w,h)
  space.fillStyle=root.classList.contains('light')?'#85602a':'#fff2d8'
  for(let i=0;i<Math.min(points.length,w*h/740);i++){
    const [a,b,r,k]=points[i],x=a*w+dx*r,y=b*h+dy*r
    space.globalAlpha=(.32+.52*r+.13*sin(time+k))*(a<.52?.62:1)
    space.beginPath();space.arc(x,y,.44+r*.86,0,2*PI);space.fill()
    if(r>.96){space.fillRect(x-.35,y-4,.7,8);space.fillRect(x-4,y-.35,8,.7)}
  }
}
// A periodic cloud map sampled by longitude and latitude on a tilted sphere.
const n=innerWidth<761?380:800,W=2048,H=1024
planet.width=planet.height=n*1.6
const noise=Float32Array.from({length:65536},rand)
function field(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v
  const i=(v&255)*256,j=((v+1)&255)*256,l=u&255,r=(u+1)&255
  return (noise[i+l]*(1-a)+noise[i+r]*a)*(1-b)+(noise[j+l]*(1-a)+noise[j+r]*a)*b
}
const clouds=new Uint8Array(W*H)
for(let j=0;j<H;j++){
  for(let i=0;i<W;i++){
    const x=i/8,y=j/12
    const v=y+field(x/8,y/4)*1.4+field(x/2,y)*.45+field(x,y*3)*.16
    clouds[j*W+i]=Math.min(255,55+field(x/16,v)*87+field(x/4,v*4)*66+field(x,v*13)*34+22*sin(v*.83)+rand()*14)
  }
}
const img=ctx.createImageData(n,n),pixels=img.data
const uv=new Uint32Array(n*n),light=new Float32Array(n*n)
for(let k=0;k<n*n;k++){
  const x=(k%n+.5)*2/n-1,y=(Math.floor(k/n)+.5)*2/n-1
  const z=sqrt(1-x*x-y*y)
  if(!(z>=0))continue
  const lon=atan2(.94*x-.341*y,z),lat=asin(.341*x+.94*y)
  uv[k]=Math.floor((lat/PI+.5)*(H-1))*W+Math.floor((lon/(2*PI)+.5)*W)
  light[k]=Math.max(0,-.77*x-.57*y-.29*z)**1.15
  pixels[k*4+3]=255
  pixels[k*4]=Math.min(255,9+180*(1-z)**12*(.14+light[k]))
}
const globe=document.createElement('canvas')
globe.width=globe.height=n
const g=globe.getContext('2d'),rim=pixels.slice()
function ring(front,phase){
  ctx.save();ctx.rotate(-.35)
  for(const r of [.65,.745]){
    ctx.beginPath();ctx.ellipse(0,0,n*r,n*r*.27,0,front?0:PI,front?PI:2*PI)
    ctx.strokeStyle=r>.7?'#c7954c99':'#ebc68cbb';ctx.lineWidth=n/900;ctx.stroke()
    if(front){
      const angle=PI/3+(r>.7?1:-1)*.85*sin(phase/50)
      ctx.shadowColor='#ffca75';ctx.shadowBlur=n*.012
      ctx.beginPath();ctx.arc(n*r*cos(angle),n*r*.27*sin(angle),n*.006,0,PI*2)
      ctx.fillStyle='#ffda94';ctx.fill()
    }
  }
  ctx.restore()
}
function render(offset){
  for(let k=0;k<uv.length;k++){
    const p=k*4
    if(!pixels[p+3])continue
    const m=uv[k],a=clouds[(m&~2047)|((m+offset)&2047)]
    const l=light[k],v=a*(l*1.28+.038),base=rim[p]
    pixels[p]=base+v
    pixels[p+1]=base*.88+v*(.52+a*.00165)
    pixels[p+2]=base*.78+5+v*(.23+a*.0022)
  }
  g.putImageData(img,0,0)
  ctx.setTransform(1,0,0,1,n*.8,n*.8)
  ctx.clearRect(-n,-n,2*n,2*n)
  ring(false)
  ctx.drawImage(globe,-n/2,-n/2)
  ring(true,offset)
}
let last=-1,paused=false
const pause=document.querySelector('#pause')
pause.onclick=()=>{
  paused=!paused
  pause.textContent=paused?'▷':'Ⅱ'
  pause.setAttribute('aria-pressed',paused)
}
function tick(){
  if(last!==-1&&(document.hidden||scrollY>stars.clientHeight))return
  const t=reduced.matches?0:performance.now()/1000
  sky(t)
  const phase=paused?last:Math.floor(t*6)
  if(last!==phase){render(phase);last=phase}
}
addEventListener('pointermove',e=>{
  if(!reduced.matches){dx=9*(e.clientX/innerWidth-.5);dy=9*(e.clientY/innerHeight-.5)}
})
addEventListener('resize',tick)
toggle.addEventListener('click',tick)
reduced.addEventListener('change',tick)
tick()
setInterval(()=>{if(!paused&&!reduced.matches)tick()},140)
})()
