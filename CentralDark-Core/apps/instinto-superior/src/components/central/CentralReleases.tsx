import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fetchReleaseCatalog, observeReleaseNews, selectLauncherNews, upstreamReviewLinks, type ReleaseBaseline } from "@/lib/release-catalog";

/** Read-only projection of the shared installer catalog. Never installs or approves. */
export function CentralReleases() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const baseline = useRef<ReleaseBaseline>(new Map());
  const query = useQuery({
    queryKey: ["centraldark-release-catalog"],
    queryFn: ({ signal }) => fetchReleaseCatalog(fetch, signal),
    enabled,
    staleTime: 60 * 60 * 1000,
    refetchInterval: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: false,
  });
  useEffect(() => {
    const timer = window.setTimeout(() => setEnabled(true), 12_000);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!query.data || query.isError) return;
    const observed = observeReleaseNews(query.data, baseline.current);
    baseline.current = observed.baseline;
    if (observed.news.length) {
      setNewCount(count => count + observed.news.length);
      setOpen(true);
    }
  }, [query.data, query.isError]);

  const rows = query.data ?? [];
  const news = selectLauncherNews(rows);
  const unavailable = rows.filter(row => row.status === "unavailable");
  const empty = rows.filter(row => row.status === "empty");
  const state = query.isFetching ? "Consultando publicações..." : query.isError ? "Consulta indisponível."
    : !query.data ? "Consulta ainda não realizada." : unavailable.length ? "Consulta parcial."
    : "Publicações consultadas.";
  return (
    <Popover open={open} onOpenChange={value => {
      setOpen(value);
      if (value) setEnabled(true);
      else setNewCount(0);
    }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" title="Central de releases"
          aria-label={`Central de releases: ${newCount} novas publicações detectadas`}
          data-cd-header-releases="true" className="gap-1.5">
          <Download className="size-4" aria-hidden />
          <span>Releases</span>
          {newCount > 0 && <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{newCount}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" onOpenAutoFocus={event => event.preventDefault()} className="w-[min(92vw,420px)] max-h-[70vh] overflow-y-auto space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Central de releases</h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Consultar releases"
            disabled={query.isFetching} onClick={() => { setEnabled(true); void query.refetch(); }}>
            <RefreshCw className={`size-4 ${query.isFetching ? "animate-spin motion-reduce:animate-none" : ""}`} />
          </Button>
        </div>
        <p role="status" className="text-xs text-muted-foreground">{state} {newCount > 0 && `${newCount} novas publicações.`}</p>
        <p className="text-xs text-muted-foreground">Versão instalada ainda não medida neste painel. Publicações oficiais são referências, não atualizações autorizadas.</p>
        {news.map(({ source, item }) => {
          const review = upstreamReviewLinks(source, item);
          return (
          <div key={source.repo} className="border-t border-border pt-2">
            <div className="flex justify-between gap-2 text-sm font-medium">
              <span>{source.name}</span>
              <span className="break-all">{item.tag}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>{source.kind === "fork" ? "Fork próprio · candidato" : "Fornecedor · referência"} · {item.prerelease ? "Pré-release" : "Estável"}</span>
              <a className="underline" href={`https://github.com/${source.repo}/releases/tag/${encodeURIComponent(item.tag)}`} target="_blank" rel="noopener noreferrer">Ver release</a>
            </div>
            {review && <div className="mt-2 space-y-1 text-xs">
              <p className="text-muted-foreground">Triagem no fork: {review.destination}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <a className="underline" href={review.existingIssuesUrl} target="_blank" rel="noopener noreferrer">Buscar issue</a>
                <a className="underline" href={review.existingPrsUrl} target="_blank" rel="noopener noreferrer">Buscar PR</a>
                <a className="underline" href={review.draftIssueUrl} target="_blank" rel="noopener noreferrer">Preparar avaliação</a>
              </div>
            </div>}
          </div>
        );})}
        {unavailable.map(row => <p key={row.source.repo} className="text-xs text-muted-foreground">{row.source.name}: indisponível</p>)}
        {empty.map(row => <p key={row.source.repo} className="text-xs text-muted-foreground">{row.source.name}: sem releases</p>)}
      </PopoverContent>
    </Popover>
  );
}
