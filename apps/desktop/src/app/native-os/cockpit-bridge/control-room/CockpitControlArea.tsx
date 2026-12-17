import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { CentralDarkEye } from "@/components/brand-mark";
import inventory from "../preview-inventory.json";
import ControlRoom from "./CockpitControlRoom";
import Connections from "./CockpitConnections";
import { CockpitWorkspaceArea } from "../workspaces/CockpitWorkspaceArea";
import "./cockpit-connections.css";
import "./control-room-native.css";

function ROV({ large }: { large?: boolean }) {
  return <CentralDarkEye size={large ? 78 : 26} className={large ? "rov big" : "rov"} />;
}

export function CockpitControlArea({ route, active, onTarget, skin, onSkin }: {
  route: string; active: string; onTarget: (target: string) => void; skin: string; onSkin: (skin: string) => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  useEffect(() => {
    setSearchOpen(false);
    setSearch("");
  }, [route, active]);
  if (route === "admin" && active === "Contas / Conexões") {
    return <section className="cdos-cockpit-native-connections">
      <Connections
        onTab={(tab: string) => onTarget("admin:" + tab)}
      />
    </section>;
  }
  const fallback = <CockpitWorkspaceArea route={route} active={active} onTarget={onTarget} skin={skin} onSkin={onSkin} />;
  return <section className="cdos-cockpit-native-control">
    <ControlRoom
      route={route}
      active={active}
      inventory={inventory}
      stars={[]}
      logs={[]}
      goTarget={onTarget}
      setPalette={setSearchOpen}
      ROV={ROV}
      fallback={fallback}
    />
    {searchOpen && <div className="cdos-cockpit-native-search" role="dialog" aria-label="Buscar setores do Cockpit">
      <div className="cdos-cockpit-native-searchbox">
        <label><Search size={17}/><input autoFocus value={search}
          onChange={e => setSearch(e.target.value)} placeholder="Buscar setor no Cockpit..."/></label>
        <button type="button" onClick={() => setSearchOpen(false)} aria-label="Fechar busca"><X size={18}/></button>
        <div className="cdos-cockpit-native-results">
          {inventory.items.filter(item => (item.name + " " + item.desc).toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR"))).slice(0,12).map(item =>
            <button type="button" key={item.id} onClick={() => {setSearchOpen(false);onTarget(item.id);}}>
              {item.name}<small>{item.desc}</small>
            </button>)}
        </div>
      </div>
    </div>}
  </section>;
}
