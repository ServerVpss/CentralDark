type Box={position:{x:number;y:number};width?:number;height?:number;measured?:{width?:number;height?:number}}
export function observedPorts(source:Box,target:Box){
 const w=source.width??source.measured?.width??252,h=source.height??source.measured?.height??158
 const tw=target.width??target.measured?.width??252,th=target.height??target.measured?.height??158
 const dx=target.position.x+tw/2-source.position.x-w/2, dy=target.position.y+th/2-source.position.y-h/2
 if(target.position.y>=source.position.y+h+20)return {sourceHandle:'out-bottom',targetHandle:'in-top'}
 if(source.position.y>=target.position.y+th+20)return {sourceHandle:'out-top',targetHandle:'in-bottom'}
 if(dx<0||Math.abs(dx)>(w+tw)/2+170)return {sourceHandle:'out-top',targetHandle:'in-top'}
 return {sourceHandle:'out',targetHandle:'in'}
}
export function topArc(sx:number,sy:number,tx:number,ty:number){
 const lift=Math.max(58,Math.min(300,Math.abs(tx-sx)*.24+36)), y=Math.min(sy,ty)-lift
 return [`M ${sx},${sy} C ${sx},${y} ${tx},${y} ${tx},${ty}`,(sx+tx)/2,(sy+ty+6*y)/8] as const
}

/** Keep confirmed traffic legible in screen pixels; idle/historical ropes retain native scale. */
export function wireScreenMetrics(zoom:number,observed:boolean,live:boolean){
 const z=Number.isFinite(zoom)&&zoom>0?Math.min(1,Math.max(.08,zoom)):1
 const scale=observed?z:1
 const stroke=Math.max(live?2.7:2, (live?1.8:1.2)/scale)
 return {stroke,shadow:Math.max(live?5:3.6,stroke+(live?1.2:.8)/scale),packet:Math.max(4.2,2.8/scale),label:z>=.38}
}
