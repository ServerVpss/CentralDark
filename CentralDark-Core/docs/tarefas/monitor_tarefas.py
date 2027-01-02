#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime
import subprocess, time, shutil, re, os, json, select
from tempfile import gettempdir
from shlex import quote

PAUSA = int(os.environ.get("MONITOR_TAREFAS_PAUSA", "10"))
TIMEOUT_GROK = int(os.environ.get("MONITOR_TAREFAS_GROK_TIMEOUT", "180"))

def sh(cmd, ok=True, timeout=None, stdin=None):
    p = subprocess.run(cmd, shell=True, text=True, input=stdin, capture_output=True, timeout=timeout)
    if p.returncode and not ok:
        raise RuntimeError(p.stderr or p.stdout)
    return p.returncode, p.stdout or "", p.stderr or ""

def raiz():
    return Path(subprocess.check_output("git rev-parse --show-toplevel", shell=True, text=True).strip())

ROOT = raiz()
BASE = ROOT / "docs" / "tarefas"
ABERTAS = BASE / "abertas"
ANDAMENTO = BASE / "em_andamento"
CONCLUIDAS = BASE / "concluidas"
ERRO = BASE / "com_erro"
RESULTADOS = BASE / "resultados"
LOGS = BASE / "logs"

SEGREDOS = [
    re.compile(r"(token|password|authorization|apikey|api_key|secret|senha|cookie)[=: ]+[^\s,\"]+", re.I),
    re.compile(r"\bghp_[A-Za-z0-9]{20,}\b"),
    re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b"),
    re.compile(r"\beyJ[A-Za-z0-9_\-]{20,}\.[A-Za-z0-9_\-]{20,}\.[A-Za-z0-9_\-]{20,}\b"),
]

def agora():
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")

def limpar(txt):
    txt = txt or ""
    for r in SEGREDOS:
        txt = r.sub("***OCULTO***", txt)
    return txt

def log(msg):
    LOGS.mkdir(parents=True, exist_ok=True)
    linha = f"[{agora()}] {limpar(msg)}\n"
    print(linha, end="", flush=True)
    with (LOGS / "monitor_tarefas.log").open("a", encoding="utf-8") as f:
        f.write(linha)

def preparar():
    for p in [ABERTAS, ANDAMENTO, CONCLUIDAS, ERRO, RESULTADOS, LOGS]:
        p.mkdir(parents=True, exist_ok=True)
        (p / ".gitkeep").touch()

def commit_push(msg):
    sh("git add docs/tarefas", True)
    code, out, err = sh(f'git commit -m "{msg}"', True)
    if code == 0:
        sh("git pull --rebase --autostash", True)
        sh("git push", True)

def metadados(conteudo):
    meta = {}
    if conteudo.startswith("---"):
        partes = conteudo.split("---", 2)
        if len(partes) >= 3:
            for linha in partes[1].splitlines():
                if ":" in linha:
                    k, v = linha.split(":", 1)
                    meta[k.strip().lower()] = v.strip()
    return meta

def grok_disponivel():
    code, out, err = sh("command -v grok", True)
    if code == 0 and out.strip():
        return out.strip()
    return ""

def executar_grok(prompt):
    caminho = grok_disponivel()
    diagnostico = {
        "grok_bin": caminho or "nao_encontrado",
        "tentativas": []
    }

    if not caminho:
        log("grok: CLI nao encontrado no PATH")
        return False, "Grok CLI não encontrado no PATH da VPS.", diagnostico

    prompt_path = Path(gettempdir()) / "monitor_tarefas_prompt.md"
    prompt_arg = quote(str(prompt_path))
    prompt_path.write_text(prompt, encoding="utf-8")

    comandos = [
        ("stdin", f"timeout {TIMEOUT_GROK}s grok", True),
        ("prompt-file", f'timeout {TIMEOUT_GROK}s grok -p "$(cat {prompt_arg})"', False),
        ("chat-stdin", f"timeout {TIMEOUT_GROK}s grok chat < {prompt_arg}", False),
    ]

    log("grok: preparando execucao ao vivo")
    log("grok: tarefa enviada para processamento")

    for modo, cmd, manda_stdin in comandos:
        inicio = time.time()
        ultimo_aviso = inicio
        stdout_partes = []
        stderr_partes = []

        log(f"grok: iniciando tentativa {modo}")

        try:
            proc = subprocess.Popen(
                cmd,
                shell=True,
                text=True,
                stdin=subprocess.PIPE if manda_stdin else None,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                bufsize=1,
            )

            if manda_stdin and proc.stdin:
                try:
                    proc.stdin.write(prompt)
                    proc.stdin.close()
                except BrokenPipeError:
                    pass

            while proc.poll() is None:
                agora_ts = time.time()

                if agora_ts - ultimo_aviso >= 10:
                    log(f"grok: trabalhando ha {int(agora_ts - inicio)}s...")
                    ultimo_aviso = agora_ts

                fontes = [f for f in [proc.stdout, proc.stderr] if f and not f.closed]
                if not fontes:
                    time.sleep(1)
                    continue

                ready, _, _ = select.select(fontes, [], [], 1)

                for fonte in ready:
                    linha = fonte.readline()
                    if not linha:
                        continue

                    limpa_linha = limpar(linha.strip())
                    if not limpa_linha:
                        continue

                    if fonte is proc.stdout:
                        stdout_partes.append(limpa_linha)
                        log(f"grok_saida: {limpa_linha[:500]}")
                    else:
                        stderr_partes.append(limpa_linha)
                        if "erro" in limpa_linha.lower() or "error" in limpa_linha.lower():
                            log(f"grok_erro: {limpa_linha[:500]}")

            if proc.stdout:
                resto = proc.stdout.read() or ""
                for linha in resto.splitlines():
                    limpa_linha = limpar(linha.strip())
                    if limpa_linha:
                        stdout_partes.append(limpa_linha)
                        log(f"grok_saida: {limpa_linha[:500]}")

            if proc.stderr:
                resto = proc.stderr.read() or ""
                for linha in resto.splitlines():
                    limpa_linha = limpar(linha.strip())
                    if limpa_linha:
                        stderr_partes.append(limpa_linha)

            code = proc.returncode

            diagnostico["tentativas"].append({
                "modo": modo,
                "cmd": cmd,
                "code": code,
                "duracao_s": int(time.time() - inicio),
                "stderr": limpar("\n".join(stderr_partes))[:1000],
            })

            texto = limpar("\n".join(stdout_partes)).strip()

            if code == 0 and texto:
                log(f"grok: resposta recebida em {int(time.time() - inicio)}s")
                return True, texto, diagnostico

            log(f"grok: tentativa {modo} terminou sem resposta util code={code}")

        except Exception as e:
            diagnostico["tentativas"].append({
                "modo": modo,
                "cmd": cmd,
                "erro": limpar(str(e))[:1000],
            })
            log(f"grok: erro na tentativa {modo}: {e}")

    code, help_out, help_err = sh("grok --help | head -80", True)
    diagnostico["help"] = limpar((help_out or help_err)[:2000])
    return False, "Grok foi encontrado, mas não respondeu em modo não interativo. Ver diagnostico.", diagnostico

def resultado_markdown(tarefa_id, executor, status, corpo, tarefa_original, extra=""):
    return (
        "---\n"
        f"id: {tarefa_id}\n"
        f"executor: {executor}\n"
        f"status: {status}\n"
        f"finalizado_em: {agora()}\n"
        "---\n\n"
        "# Resultado\n\n"
        f"{corpo}\n\n"
        f"{extra}\n"
        "## Tarefa lida\n\n"
        "```md\n" + tarefa_original + "\n```\n"
    )

def processar(tarefa):
    nome = tarefa.name
    tarefa_id = tarefa.stem
    em_andamento = ANDAMENTO / nome
    concluida = CONCLUIDAS / nome
    resultado = RESULTADOS / nome
    falha = ERRO / nome

    log(f"pegando tarefa {nome}")
    shutil.move(str(tarefa), str(em_andamento))

    try:
        conteudo = limpar(em_andamento.read_text(encoding="utf-8", errors="replace"))
        meta = metadados(conteudo)
        destino = meta.get("destino", "").lower()

        if destino == "grok":
            prompt = (
                "Você é o Grok trabalhando como executor assíncrono do projeto CentralDark.\n"
                "Leia a tarefa abaixo e responda de forma objetiva.\n"
                "Não exponha secrets. Não execute ação sensível. Apenas responda o pedido da tarefa.\n\n"
                + conteudo
            )
            ok, resposta, diag = executar_grok(prompt)
            if ok:
                resultado.write_text(
                    resultado_markdown(tarefa_id, "grok", "recebido", resposta, conteudo),
                    encoding="utf-8"
                )
            else:
                extra = "## Diagnóstico Grok\n\n```json\n" + json.dumps(diag, indent=2, ensure_ascii=False) + "\n```\n\n"
                resultado.write_text(
                    resultado_markdown(tarefa_id, "monitor_tarefas", "grok_pendente", resposta, conteudo, extra),
                    encoding="utf-8"
                )
        else:
            resultado.write_text(
                resultado_markdown(
                    tarefa_id,
                    "monitor_tarefas",
                    "recebido",
                    "Tarefa recebida e processada pelo monitor_tarefas.\n\nHandshake seguro funcionando. Nenhuma ação sensível foi executada.",
                    conteudo
                ),
                encoding="utf-8"
            )

        shutil.move(str(em_andamento), str(concluida))
        commit_push(f"tarefas: processar {tarefa_id}")
        log(f"tarefa concluida {nome}")
    except Exception as e:
        log(f"erro em {nome}: {e}")
        if em_andamento.exists():
            shutil.move(str(em_andamento), str(falha))
        commit_push(f"tarefas: falha {tarefa_id}")

def main():
    preparar()
    log("monitor_tarefas iniciado")
    while True:
        preparar()
        sh("git pull --rebase --autostash", True)
        tarefas = sorted([p for p in ABERTAS.glob("*.md") if p.is_file()])
        if tarefas:
            processar(tarefas[0])
        time.sleep(PAUSA)

if __name__ == "__main__":
    main()
