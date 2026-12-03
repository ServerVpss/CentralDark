// #OBSERVACOES# Owner: Commander Web; doc_ref: ../README.md.
// VISUAL_ONLY for devices, usage and billing until the account-scoped backend is wired.
// Reuse the existing account session, eye and visual tokens; no additional login or token store.
import React from "react";
import type { User } from "@supabase/supabase-js";
import { Activity, ArrowLeft, ArrowUpRight, BarChart3, Check, ChevronDown, CircleHelp, Copy, CreditCard, KeyRound, LogOut, Monitor, Moon, Plus, RefreshCw, Settings, ShieldCheck, Sun } from "lucide-react";
import { CentralDarkEyeFrame } from "@/components/centraldark-eye";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const ENDPOINT = "https://mcp.centralldark.com/api/mcp";
const items = [
  { id: "dispositivos", label: "Dispositivos", icon: Monitor },
  { id: "uso", label: "Uso", icon: BarChart3 },
  { id: "planos", label: "Planos e cobrança", icon: CreditCard },
  { id: "configuracoes", label: "Configurações", icon: Settings },
  { id: "ajuda", label: "Central de ajuda", icon: CircleHelp },
] as const;
type Section = typeof items[number]["id"];
type Appearance = "dark" | "light";
const sectionTitles: Record<Section, [string, string]> = {
  dispositivos: ["Dispositivos", "Gerencie os computadores que seus agentes de IA podem acessar pelo MCP CentralDark."],
  uso: ["Uso", "Acompanhe as chamadas de ferramentas da sua conta."],
  planos: ["Planos e cobrança", "Gerencie seu plano, os limites de uso e a cobrança da sua conta."],
  configuracoes: ["Configurações", "Conta, segurança e aparência."],
  ajuda: ["Central de ajuda", "Encontre respostas sobre sua conta, dispositivos e conexão MCP."],
};
function currentSection(): Section {
  const value = window.location.hash.slice(1);
  return items.some((item) => item.id === value) ? value as Section : "dispositivos";
}
function readAppearance(): Appearance {
  try { return localStorage.getItem("centraldark.commander.account.appearance") === "light" ? "light" : "dark"; }
  catch { return "dark"; }
}
function Card({children, className = ""}: {children: React.ReactNode; className?: string}) {
  return <section className={"cd-account-card " + className}>{children}</section>;
}
function AccountButton({children, onClick, disabled, primary = false}: {children: React.ReactNode; onClick?: () => void; disabled?: boolean; primary?: boolean}) {
  return <Button type="button" variant={primary ? "default" : "outline"} disabled={disabled} onClick={onClick} className={"cd-account-btn " + (primary ? "cd-account-btn-primary" : "cd-account-btn-outline")}>{children}</Button>;
}
function Endpoint() {
  const [copied, setCopied] = React.useState(false);
  return <div className="cd-account-endpoint"><code>{ENDPOINT}</code><AccountButton onClick={() => {
    void navigator.clipboard?.writeText(ENDPOINT).then(() => setCopied(true)).catch(() => setCopied(false));
  }}>{copied ? <Check/> : <Copy/>}{copied ? "Copiado" : "Copiar"}</AccountButton></div>;
}
function Devices() {
  const [adding, setAdding] = React.useState(false);
  return <>
    <Card>
      <div className="cd-account-card-heading"><div><h2>Seus dispositivos</h2><p>Dispositivos vinculados à sua conta CentralDark.</p></div><AccountButton primary onClick={() => setAdding(v => !v)}><Plus/> Adicionar dispositivo</AccountButton></div>
      {adding && <div className="cd-account-instructions" role="region" aria-label="Adicionar dispositivo">
        <h3>Conectar um dispositivo</h3>
        <ol><li>Abra o Segredo GSM Server — Agente Remoto no computador.</li><li>Entre com a sua conta CentralDark.</li><li>Inicie o pareamento e confirme a solicitação apresentada pelo cliente.</li></ol>
        <p>O pareamento não substitui a autorização de execução remota.</p>
        <AccountButton onClick={() => setAdding(false)}>Fechar</AccountButton>
      </div>}
      <div className="cd-account-empty"><div className="cd-account-empty-icon"><Monitor size={27}/></div><h3>Dispositivos da conta</h3><p>A consulta de dispositivos vinculados ainda não está disponível neste painel local. Nenhum dispositivo foi marcado como online ou offline sem confirmação do servidor.</p><span className="cd-account-pending"><span/> Consulta pendente</span></div>
    </Card>
    <Card><div className="cd-account-card-heading"><div><h2>Onde você usa</h2><p>Conecte seus clientes ao mesmo endpoint MCP CentralDark.</p></div></div>
      {[
        ["ChatGPT","openai","Conecte o MCP CentralDark no ChatGPT."],
        ["Hermes","hermesagent","Configure o MCP CentralDark no Gateway do Hermes."],
        ["Claude","claude-color","Use o endpoint no conector MCP do Claude."],
        ["Codex","codex-color","Configure o servidor MCP no Codex."],
        ["Qualquer cliente MCP","mcp","Use clientes compatíveis com MCP remoto e autorização OAuth."],
      ].map(([name, icon, desc]) => <details className="cd-account-client" key={name}><summary><span className="cd-account-client-icon"><img src={"/icons/clients/"+icon+".svg"} className={icon.endsWith("-color") ? "cd-account-brand-color" : "cd-account-brand-mono"} alt="" aria-hidden="true" width="25" height="25" /></span><span className="cd-account-client-text"><strong>{name}</strong><small>{desc}</small></span><span className="cd-account-client-action">Configurar <ChevronDown size={15}/></span></summary><div className="cd-account-client-details"><p>Use o endereço abaixo e conclua a autorização no cliente. A conexão depende das permissões da sua conta.</p><Endpoint/></div></details>)}
    </Card>
  </>;
}
function Usage() {
  const months = React.useMemo(() => Array.from({length: 6}, (_, i) => {
    const now = new Date(); return new Intl.DateTimeFormat("pt-BR", {month: "short"}).format(new Date(now.getFullYear(), now.getMonth() - (5 - i), 1));
  }), []);
  return <>
    <div className="cd-account-notice"><Activity size={18}/><div><strong>Dados de consumo ainda não integrados</strong><p>O painel apresentará o consumo real quando a consulta por conta estiver disponível.</p></div></div>
    <div className="cd-account-stats"><Card><p>Chamadas de ferramentas neste mês</p><div className="cd-account-number">—</div><small>Limite mensal não consultado</small></Card><Card><p>Média diária</p><div className="cd-account-number">—</div><small>Chamadas por dia</small></Card></div>
    <Card><div className="cd-account-card-heading"><div><h2>Chamadas ao longo do tempo</h2><p>Últimos 6 meses, agrupados por mês.</p></div></div><div className="cd-account-chart" role="img" aria-label="Gráfico sem dados de consumo disponíveis"><div className="cd-account-chart-grid"><span/><span/><span/><span/><div className="cd-account-chart-empty">Aguardando dados de uso</div></div><div className="cd-account-months">{months.map((m,i)=><span key={i}>{m}</span>)}</div></div></Card>
  </>;
}
function Billing() {
  return <>
    <div className="cd-account-notice"><CreditCard size={18}/><div><strong>Planos da CentralDark</strong><p>O plano vigente, preços e limites de consumo serão exibidos após a integração da cobrança. Nenhuma contratação está habilitada nesta etapa.</p></div></div>
    <div className="cd-account-plans">
      <Card className="cd-account-plan"><h2>Gratuito</h2><div className="cd-account-number">—</div><small>Preço e limite em definição</small><ul><li><Check/> Acesso conforme permissões da conta</li><li><Check/> Clientes compatíveis com MCP</li><li><Check/> Gerenciamento de dispositivos</li></ul><AccountButton disabled>Indisponível nesta etapa</AccountButton></Card>
      <Card className="cd-account-plan cd-account-plan-pro"><h2 className="text-gold">Pro</h2><div className="cd-account-number">—</div><small>Preço e limite em definição</small><ul><li><Check/> Capacidades conforme assinatura</li><li><Check/> Gerenciamento de dispositivos</li><li><Check/> Recursos adicionais a definir</li></ul><AccountButton primary disabled>Assinatura em preparação</AccountButton></Card>
    </div>
    <Card><h2>Contas administrativas</h2><p className="cd-account-muted">Acesso administrativo é determinado pelo servidor, não por um plano exibido neste painel.</p></Card>
    <Card><h2>Perguntas sobre cobrança</h2>{[
      ["Quando meu limite mensal é renovado?","O ciclo de renovação será informado quando os planos estiverem definidos."],
      ["O que acontece quando atinjo o limite?","O servidor deverá aplicar as regras do plano da conta."],
      ["Como usar a mesma conta em vários clientes?","Entre com a conta CentralDark e autorize cada cliente e dispositivo conforme as permissões disponíveis."],
    ].map(([q,a])=><details className="cd-account-faq" key={q}><summary>{q}<ChevronDown size={16}/></summary><p>{a}</p></details>)}</Card>
  </>;
}
function Preferences({user, appearance, setAppearance, onSignOut, busy}: {user: User; appearance: Appearance; setAppearance: (value: Appearance) => void; onSignOut: () => void; busy: boolean}) {
  const provider = user.app_metadata?.provider;
  const providerLabel = provider === "google" ? "Conectado com Google" : provider === "email" ? "Conectado com e-mail" : "Sessão da conta CentralDark";
  return <>
    <Card><div className="cd-account-card-heading"><div><h2>Perfil</h2><p>Dados da sua sessão atual.</p></div></div><div className="cd-account-profile"><span className="cd-account-avatar">{(user.email || "CD").slice(0,2).toUpperCase()}</span><div><strong>{user.email || "Conta CentralDark"}</strong><p>{providerLabel}</p></div><AccountButton disabled={busy} onClick={onSignOut}><LogOut/> Sair da conta</AccountButton></div></Card>
    <Card><div className="cd-account-card-heading"><div><h2>Alterar senha</h2><p>Atualize a senha utilizada para entrar.</p></div><Button asChild variant="outline" className="cd-account-btn cd-account-btn-outline"><a href="/reset-password"><KeyRound/> Alterar senha</a></Button></div></Card>
    <Card><div className="cd-account-card-heading"><div><h2>Aparência</h2><p>Escolha a aparência do painel da sua conta.</p></div><div className="cd-account-switch" role="group" aria-label="Aparência"><button type="button" aria-pressed={appearance==="dark"} onClick={()=>setAppearance("dark")}><Moon size={16}/> Escuro</button><button type="button" aria-pressed={appearance==="light"} onClick={()=>setAppearance("light")}><Sun size={16}/> Claro</button></div></div></Card>
  </>;
}
function Help() {
  return <Card><h2>Perguntas frequentes</h2>{[
    ["Como adicionar um dispositivo?","Abra o Agente Remoto, entre com sua conta CentralDark e confirme a solicitação de pareamento apresentada pelo aplicativo."],
    ["Como conectar meus agentes de IA?","Configure o cliente MCP com o endpoint CentralDark e conclua a autorização quando solicitada."],
    ["O pareamento já permite executar ferramentas?","Não necessariamente. O servidor precisa autorizar o cliente, o dispositivo e a operação solicitada."],
    ["Como acesso minha conta?","Use o login CentralDark existente. Em Configurações, você pode consultar o perfil, alterar a senha e sair."],
  ].map(([q,a])=><details className="cd-account-faq" key={q}><summary>{q}<ChevronDown size={16}/></summary><p>{a}</p></details>)}<div className="cd-account-help-endpoint"><h3>Endpoint MCP</h3><Endpoint/></div></Card>;
}
export default function Account() {
  const [section,setSection] = React.useState<Section>(currentSection);
  const [appearance,setAppearance] = React.useState<Appearance>(readAppearance);
  const [user,setUser] = React.useState<User|null>(null);
  const [state,setState] = React.useState<"loading"|"ready"|"signed-out"|"error">("loading");
  const [busy,setBusy] = React.useState(false);
  const [error,setError] = React.useState("");
  const generation = React.useRef(0);
  const verify = React.useCallback(async () => {
    const id=++generation.current;
    setState("loading"); setError("");
    try {
      const {data: session,error: sessionError}=await supabase.auth.getSession();
      if(id!==generation.current) return;
      if(sessionError) {setUser(null);setState("error");return;}
      if(!session.session) {setUser(null);setState("signed-out");return;}
      const {data,error: authError}=await supabase.auth.getUser();
      if(id!==generation.current) return;
      if(authError || !data.user) {setUser(null);setState("error");return;}
      setUser(data.user);setState("ready");
    } catch { if(id===generation.current) {setUser(null);setState("error");} }
  },[]);
  React.useEffect(()=>{
    document.documentElement.lang="pt-BR";
    void verify();
    const {data}=supabase.auth.onAuthStateChange((event,session)=>{
      if(event==="SIGNED_OUT" || (event==="INITIAL_SESSION" && !session)){
        ++generation.current;setUser(null);setState("signed-out");
      }
    });
    return ()=>{++generation.current;data.subscription.unsubscribe();};
  },[verify]);
  React.useEffect(()=>{
    const change=()=>setSection(currentSection());
    window.addEventListener("hashchange",change);
    return ()=>window.removeEventListener("hashchange",change);
  },[]);
  React.useEffect(()=>{try{localStorage.setItem("centraldark.commander.account.appearance",appearance);}catch{}},[appearance]);
  const signOut=async()=>{
    setBusy(true);setError("");
    try{
      const {error: e}=await supabase.auth.signOut({scope:"local"});
      if(e) {setError("Não foi possível sair. Tente novamente.");return;}
      window.location.replace("/");
    }catch{setError("Não foi possível sair. Tente novamente.");}
    finally{setBusy(false);}
  };
  if(state!=="ready" || !user) return <main className="grid min-h-dvh place-items-center px-4"><section className="panel-gold w-full max-w-md p-7"><CentralDarkEyeFrame/><h1 className="mt-5 text-2xl font-semibold">Minha conta</h1><p className="mt-3 text-sm text-muted-foreground">{state==="loading"?"Verificando a sessão da sua conta…":state==="signed-out"?"Entre com sua conta CentralDark para continuar.":"Não foi possível confirmar sua sessão. Tente novamente."}</p><div className="mt-6 flex gap-2">{state!=="loading"&&<Button asChild><a href="/auth">Entrar</a></Button>}{state==="error"&&<AccountButton onClick={()=>void verify()}><RefreshCw/> Tentar novamente</AccountButton>}<Button asChild variant="outline"><a href="/">Voltar ao site</a></Button></div></section></main>;
  const [title,description] = sectionTitles[section];
  return <div className="cd-account" data-appearance={appearance}>
    <aside className="cd-account-sidebar">
      <a className="cd-account-brand" href="/conta"><CentralDarkEyeFrame/><div><strong>CENTRALDARK</strong><small>Commander MCP</small></div></a>
      <nav aria-label="Minha conta" className="cd-account-nav">{items.map(({id,label,icon:Icon})=><a key={id} href={"/conta#"+id} aria-current={id===section?"page":undefined}><Icon size={18}/><span>{label}</span></a>)}</nav>
      <div className="cd-account-sidebar-bottom"><div className="cd-account-quota"><div><strong>Chamadas de ferramentas</strong><span>—</span></div><div className="cd-account-track"><span/></div><p>Consumo e limite não consultados.</p><a href="/conta#planos" className="cd-account-plan-link">Consultar planos <ArrowUpRight size={15}/></a></div><div className="cd-account-sidebar-profile"><span className="cd-account-avatar">{(user.email||"CD").slice(0,2).toUpperCase()}</span><div><strong title={user.email||"Conta CentralDark"}>{user.email||"Conta CentralDark"}</strong><small><ShieldCheck size={12}/> Sessão autenticada</small></div></div><a className="cd-account-back" href="/"><ArrowLeft size={15}/> Voltar ao site</a></div>
    </aside>
    <main className="cd-account-main" id="account-main">
      <div className="cd-account-top"><span>Minha conta <span className="cd-account-sep">/</span> {title}</span><span className="cd-account-session"><ShieldCheck size={15}/> Conta autenticada</span></div>
      <div className="cd-account-content"><header className="cd-account-page-heading"><h1>{title}</h1><p>{description}</p></header>
        {error&&<p role="alert" className="text-destructive">{error}</p>}
        {section==="dispositivos"&&<Devices/>}{section==="uso"&&<Usage/>}{section==="planos"&&<Billing/>}{section==="configuracoes"&&<Preferences user={user} appearance={appearance} setAppearance={setAppearance} onSignOut={()=>void signOut()} busy={busy}/>}
        {section==="ajuda"&&<Help/>}
      </div>
    </main>
  </div>;
}
