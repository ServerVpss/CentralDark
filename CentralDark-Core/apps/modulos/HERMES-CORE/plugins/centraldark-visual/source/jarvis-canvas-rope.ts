// Original, bounded Verlet rope for React Flow's existing SVG edges.
// Anchors are always exact. The obstacle-aware route is the rest shape.
// No physics loop when idle; no simulation of message traffic.
export type Pt={x:number;y:number}
export type Cord={points:Pt[];previous:Pt[]}
const clone=(p:Pt)=>({x:p.x,y:p.y})
const dist=(a:Pt,b:Pt)=>Math.hypot(a.x-b.x,a.y-b.y)
const mul=(a:Pt,k:number)=>({x:a.x*k,y:a.y*k})
const sub=(a:Pt,b:Pt)=>({x:a.x-b.x,y:a.y-b.y})
const add=(a:Pt,b:Pt)=>({x:a.x+b.x,y:a.y+b.y})
const clamp=(p:Pt,max:number)=>{const l=Math.hypot(p.x,p.y);return l>max?mul(p,max/l):p}
const num=(n:number)=>Number(n.toFixed(2))
export function cordRest(path:string,slack=false):string{
 const m=path.match(/-?(?:\d*\.)?\d+(?:e[+-]?\d+)?/gi)?.map(Number)
 if(!slack||m?.length!==8||!m.every(Number.isFinite))return path
 const [sx,sy,cx,cy,dx,dy,tx,ty]=m
 if(Math.abs(ty-sy)>18||Math.abs(tx-sx)<28)return path
 const sag=Math.min(30,Math.abs(tx-sx)*.14)
 return `M ${sx},${sy} C ${cx},${cy+sag} ${dx},${dy+sag} ${tx},${ty}`
}
export function sampleCord(path:string,segments=16):Pt[]|undefined{
 const m=path.match(/-?(?:\d*\.)?\d+(?:e[+-]?\d+)?/gi)?.map(Number)
 if(m?.length!==8||!m.every(Number.isFinite)||segments<4||segments>32)return
 const [x0,y0,x1,y1,x2,y2,x3,y3]=m
 return Array.from({length:segments+1},(_,i)=>{const t=i/segments,u=1-t;return {x:u*u*u*x0+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x3,y:u*u*u*y0+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3}})
}
export function createCord(rest:Pt[]):Cord{return {points:rest.map(clone),previous:rest.map(clone)}}
export function stepCord(cord:Cord,rest:Pt[],dt=1,loose=false):{error:number;speed:number}{
 const n=rest.length-1;dt=Math.max(.5,Math.min(1.5,dt))
 const a=cord.points,b=cord.previous,limit=loose?cordSlackLimit(rest):38
 for(let i=1;i<n;i++){
   const current=a[i],velocity=clamp(mul(sub(current,b[i]),loose?.9:.79),loose?Math.max(18,limit*.22):18),force=mul(sub(rest[i],current),(loose?.085:.16)*dt)
   b[i]=clone(current);a[i]=add(rest[i],clamp(sub(add(add(current,mul(velocity,dt)),force),rest[i]),limit))
 }
 a[0]=clone(rest[0]);a[n]=clone(rest[n]);b[0]=clone(rest[0]);b[n]=clone(rest[n])
 // Solve distance constraints against each segment's target rest length.
 for(let pass=0;pass<(loose?3:4);pass++)for(let i=0;i<n;i++){
   const delta=sub(a[i+1],a[i]),length=Math.hypot(delta.x,delta.y),target=dist(rest[i],rest[i+1])
   if(length<1e-6)continue
   const correction=mul(delta,(length-target)/length*(loose?.48:.66))
   if(i>0)a[i]=add(a[i],mul(correction,i+1===n?1:.5))
   if(i+1<n)a[i+1]=sub(a[i+1],mul(correction,i===0?1:.5))
 }
 let error=0,speed=0
 for(let i=1;i<n;i++){a[i]=add(rest[i],clamp(sub(a[i],rest[i]),limit));error=Math.max(error,dist(a[i],rest[i]));speed=Math.max(speed,dist(a[i],b[i]))}
 return {error,speed}
}
export function cordPath(points:Pt[]):string{
 if(!points.length)return ''
 const xy=(p:Pt)=>`${num(p.x)},${num(p.y)}`
 let path='M '+xy(points[0])
 for(let i=0;i<points.length-1;i++){
   const prev=points[Math.max(0,i-1)],a=points[i],b=points[i+1],next=points[Math.min(points.length-1,i+2)]
   const c1=add(a,mul(sub(b,prev),1/6)),c2=sub(b,mul(sub(next,a),1/6))
   path+=' C '+xy(c1)+' '+xy(c2)+' '+xy(b)
 }
 return path
}

/** A braided textile finish following the same cubic path; no extra physics or animation. */
export function cordFinish(path:string,zoom:number,highlighted=false){
 const z=Number.isFinite(zoom)&&zoom>0?Math.max(.08,Math.min(1.8,zoom)):1
 const width=Math.max(highlighted?5.6:4.8,(highlighted?5.2:4.2)/z)
 const values=path.match(/-?(?:\d*\.)?\d+(?:e[+-]?\d+)?/gi)?.map(Number)
 const result={width,outline:width+1.8/z,thread:Math.max(.55,.7/z),dark:'',light:'',count:0}
 if(!values||values.length<8||(values.length-2)%6!==0||values.length>194||!values.every(Number.isFinite))return result
 const points:Pt[]=[{x:values[0],y:values[1]}]
 // Approximate only the existing cubic segments, bounded, without DOM layout queries.
 for(let i=2;i<values.length;i+=6){
   const a=points[points.length-1],b={x:values[i],y:values[i+1]},c={x:values[i+2],y:values[i+3]},d={x:values[i+4],y:values[i+5]}
   const n=Math.max(3,Math.min(28,Math.ceil((dist(a,b)+dist(b,c)+dist(c,d))*z/4)))
   for(let j=1;j<=n;j++){const t=j/n,u=1-t;points.push({x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,y:u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y})}
 }
 const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+dist(points[i-1],points[i]))
 const total=lengths[lengths.length-1],spacing=Math.max(width*.94,total/160),margin=width*.65
 if(total<=margin*2)return result
 const xy=(p:Pt)=>num(p.x)+','+num(p.y)
 let k=1
 for(let off=margin;off<total-margin&&result.count<160;off+=spacing){
   while(k<points.length-1&&lengths[k]<off)k++
   const a=points[k-1],b=points[k],len=lengths[k]-lengths[k-1];if(len<1e-6)continue
   const t=(off-lengths[k-1])/len,mid=add(a,mul(sub(b,a),t)),dir=mul(sub(b,a),1/len),normal={x:-dir.y,y:dir.x}
   const start=add(add(mid,mul(normal,-width*.43)),mul(dir,-width*.28))
   const end=add(add(mid,mul(normal,width*.43)),mul(dir,width*.28))
   const shift=mul(dir,width*.16)
   result.dark+='M '+xy(start)+' L '+xy(end)+' '
   result.light+='M '+xy(add(start,shift))+' L '+xy(add(end,shift))+' '
   result.count++
 }
 return result
}

/** Relaxed hanging rope rest shape, keeping the original sockets and safe upper arc. */
export function relaxedCordRest(path:string,upperArc=false):string{
 const m=path.match(/-?(?:\d*\.)?\d+(?:e[+-]?\d+)?/gi)?.map(Number)
 if(m?.length!==8||!m.every(Number.isFinite))return path
 const [sx,sy,cx,cy,dx,dy,tx,ty]=m
 const w=Math.abs(tx-sx),h=Math.abs(ty-sy),distance=Math.hypot(w,h)
 if(distance<30)return path
 if(upperArc)return path // preserve the overhead obstacle avoidance path
 const sag=Math.min(220,Math.max(20,w*.22+distance*.025))
 if(h<35)return `M ${sx},${sy} C ${cx},${cy+sag} ${dx},${dy+sag} ${tx},${ty}`
 const bow=(tx>=sx?1:-1)*Math.min(100,Math.max(15,distance*.05))
 if(w<h*.25)return `M ${sx},${sy} C ${cx+bow},${cy} ${dx+bow},${dy} ${tx},${ty}`
 if(ty>sy)return `M ${sx},${sy} C ${cx},${Math.min(ty-10,cy+sag)} ${dx},${Math.min(ty-10,dy+sag*.65)} ${tx},${ty}`
 return `M ${sx},${sy} C ${cx+bow},${cy} ${dx+bow},${dy} ${tx},${ty}`
}
export function cordSlackLimit(rest:Pt[]){
 const span=dist(rest[0],rest[rest.length-1])
 return Math.min(210,Math.max(44,span*.23))
}
