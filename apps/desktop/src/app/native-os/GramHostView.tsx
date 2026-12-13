import {useEffect,useRef,useState} from "react";

// The existing Messages/Unigram route hosts the real WinUI child, not a chat clone.
export function GramHostView(){
  const ref=useRef<HTMLDivElement>(null);
  const [status,setStatus]=useState("Abrindo Unigram nativo...");
  useEffect(()=>{
    const el=ref.current,api=window.hermesDesktop?.gramHost;
    if(!el || !api){setStatus("Unigram nativo indisponivel nesta instancia.");return}
    let disposed=false,attached=false,frame=0;
    const rect=()=>{const r=el.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height)}};
    const report=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(attached&&!disposed){const r=rect();if(r.width>0&&r.height>0)void api.rect(r).catch(()=>{})}})};
    const ro=new ResizeObserver(report);
    ro.observe(el);
    frame=requestAnimationFrame(async()=>{
      try{
        const res=await api.attach({rect:rect()});
        if(disposed)return;
        attached=res.ok;
        setStatus(res.ok?"":"Unigram: "+(res.error||"janela nativa nao confirmada"));
        if(attached)report();
      }catch(e){if(!disposed)setStatus("Unigram: falha na integracao nativa.")}
    });
    return()=>{disposed=true;cancelAnimationFrame(frame);ro.disconnect();void api.detach().catch(()=>{})};
  },[]);
  return <div ref={ref} className="cdos-gram-host" style={{position:"relative",width:"100%",height:"100%",minHeight:0,display:"flex",alignItems:"center",justifyContent:"center"}}>{status&&<span className="cdos-muted" role="status">{status}</span>}</div>;
}
