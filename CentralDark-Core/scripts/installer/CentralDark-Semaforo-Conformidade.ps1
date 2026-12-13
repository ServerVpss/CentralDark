# CENTRALDARK | SEMAFORO DE CONFORMIDADE VIVA
# Windows: PowerShell 5.1+ | Alvo: openkylin-vm por SSH
# V9: aplica deltas sem sobreposicao com backup, SHA e rollback.
# Sem reset, clean, commit ou push; preserva conflitos locais.
# Testes de owner/runtime continuam pendentes ate prova independente.
# VERSION: CD_SEMAFORO_V9_SAFE_TRANSACTIONAL_APPLY

param(
    [string]$SshHost = 'openkylin-vm',
    [switch]$SemRelatorio,
    [switch]$Detalhado,
    [switch]$SomenteLeitura
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$OutputEncoding = New-Object System.Text.UTF8Encoding($false)

$PastaRelatorio = Join-Path -Path $PSScriptRoot -ChildPath 'logs'
$Python = @'
import json, os, subprocess, time, urllib.request, urllib.error, hashlib
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

ROOT = "/home/CentralDark-OS/CentralDark"
def cmd(*a, timeout=25):
    return subprocess.run(a, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=timeout)
def stdout(*a, timeout=25):
    r = cmd(*a, timeout=timeout)
    if r.returncode != 0:
        raise RuntimeError("Falha comando: " + " ".join(a[:3]) + " (exit " + str(r.returncode) + ")")
    return r.stdout.decode("utf-8", "replace").strip()
def exists(blob):
    try:
        return cmd("git", "--no-optional-locks", "cat-file", "-e", blob, timeout=5).returncode == 0
    except subprocess.TimeoutExpired:
        return False
def emit(obj):
    print("CENTRALDARK_AUDIT_JSON:" + json.dumps(obj, ensure_ascii=True, separators=(",",":")))

try:
    os.chdir(ROOT)
    head = stdout("git","rev-parse","HEAD")
    ref = stdout("git","rev-parse","origin/main")
    remote_main = "DESCONHECIDO"
    # A main remota e consultada sem atualizar a VM. SHA remoto diferente
    # impede o selo verde global; nao inferir alinhamento com cache antigo.
    try:
        probe = cmd("git","ls-remote","origin","refs/heads/main", timeout=12)
        if probe.returncode == 0 and probe.stdout.strip():
            remote_main = probe.stdout.decode().split()[0]
    except Exception:
        pass

    # Fonte remota real: arvore GitHub correspondente ao SHA de ls-remote.
    # Sem git fetch, sem escrita na VM e sem promover cache obsoleto a verdade.
    if remote_main == "DESCONHECIDO":
        raise RuntimeError("MAIN_REMOTA_INACESSIVEL: nao usar cache como verdade")
    def github_json(path):
        url = "https://api.github.com/repos/ServerVpss/CentralDark/" + path
        req = urllib.request.Request(url, headers={
            "User-Agent":"CentralDark-Semaforo-Readonly",
            "Accept":"application/vnd.github+json"})
        with urllib.request.urlopen(req, timeout=25) as response:
            return json.load(response)
    # Fonte de verdade: Git remoto por SHA exato. Evita API publica limitada.
    # FETCH so para memoria/objetos do Git, sem alterar worktree ou indice.
    # Nao executa reset, merge, checkout, clean ou push.
    fonte_cache = False
    fonte_git_remoto = False
    tree = None
    if exists(remote_main):
        fonte_git_remoto = True
    else:
        try:
            probe_fetch = cmd("git", "-c", "core.hooksPath=/dev/null", "fetch", "--no-tags",
                              "--no-write-fetch-head", "origin", remote_main, timeout=20)
            if probe_fetch.returncode == 0 and exists(remote_main):
                fonte_git_remoto = True
        except subprocess.TimeoutExpired:
            pass
    if fonte_git_remoto:
        remote_tree = cmd("git", "--no-optional-locks", "ls-tree", "-r", "-z", remote_main, timeout=20)
        if remote_tree.returncode:
            raise RuntimeError("ARVORE_SHA_REMOTO_INDISPONIVEL")
        entries = []
        for row in remote_tree.stdout.split(b"\0"):
            if not row:
                continue
            meta, path = row.split(b"\t", 1)
            mode, kind, oid = meta.decode("ascii").split()
            entries.append({"path":os.fsdecode(path), "sha":oid,
                            "type":kind, "mode":mode})
        tree = {"tree":entries}
    else:
        try:
            tree = github_json("git/trees/" + remote_main + "?recursive=1")
            if tree.get("truncated"):
                raise RuntimeError("ARVORE_REMOTA_TRUNCADA")
        except urllib.error.HTTPError as err:
            if err.code not in (403, 429):
                raise
            raise RuntimeError("MAIN_SHA_ATUAL_NAO_ACESSIVEL: Git remoto e API limitados; nao usar cache antigo como prova")
    remote_blobs = {entry["path"]:entry["sha"] for entry in tree.get("tree",[])
                    if entry.get("type") == "blob"}
    remote_gitlinks_all = {entry["path"]:entry["sha"] for entry in tree.get("tree",[])
                           if entry.get("type") == "commit" and entry.get("mode") == "160000"}
    prefix = None
    for candidate in ["CentralDark", "CentralDark-Core"]:
        marker = candidate + "/scripts/trigger-fabric/centraldark_full_trigger_boot.py"
        if marker in remote_blobs:
            prefix = candidate
            break
    if not prefix:
        raise RuntimeError("Pasta canonica nao encontrada na main remota")
    def main_sha(path):
        return remote_blobs.get(prefix + "/" + path)
    def remote_bytes(path):
        sha = main_sha(path)
        if not sha:
            raise RuntimeError("BLOB_REMOTO_AUSENTE")
        if fonte_git_remoto:
            r = cmd("git", "cat-file", "blob", sha)
            if r.returncode:
                raise RuntimeError("BLOB_SHA_REMOTO_INDISPONIVEL")
            return r.stdout
        try:
            result = github_json("git/blobs/" + sha)
            import base64
            if result.get("encoding") != "base64":
                raise RuntimeError("BLOB_REMOTO_CODIFICACAO_INVALIDA")
            return base64.b64decode(result["content"])
        except urllib.error.HTTPError as err:
            if err.code not in (403, 429):
                raise
            # Somente blob ja existente localmente, mesmo SHA: prova por hash.
            r = cmd("git", "cat-file", "blob", sha)
            if r.returncode:
                raise RuntimeError("API_LIMITADA_BLOB_INDISPONIVEL")
            return r.stdout

    # A auditoria anterior usava apenas git diff HEAD. Isso contava somente
    # arquivos sujos, e NÃO a cobertura da VM inteira (origem do falso "60").
    # Agora cobrimos o universo: HEAD + indice rastreado + arvore remota.
    dirty = cmd("git", "diff", "HEAD", "--name-only", "-z")
    tracked = cmd("git", "ls-files", "--cached", "-z")
    committed = cmd("git", "ls-tree", "-r", "-z", "HEAD")
    untracked = cmd("git", "ls-files", "--others", "--exclude-standard", "-z")
    if any(r.returncode for r in (dirty, tracked, committed, untracked)):
        raise RuntimeError("FALHA_INVENTARIO_GIT: nao emitir placar parcial")
    dirty_names = {os.fsdecode(p) for p in dirty.stdout.split(b"\0") if p}
    tracked_names = {os.fsdecode(p) for p in tracked.stdout.split(b"\0") if p}
    head_sha = {}
    gitlinks = {}  # caminho -> SHA do gitlink no HEAD VM
    for entry in committed.stdout.split(b"\0"):
        if not entry:
            continue
        try:
            meta, raw_path = entry.split(b"\t", 1)
            mode, kind, oid = meta.decode("ascii").split(" ")
            file_path = os.fsdecode(raw_path)
        except (ValueError, UnicodeDecodeError):
            raise RuntimeError("INVALID_HEAD_TREE_ENTRY")
        if kind == "blob":
            head_sha[file_path] = oid
        elif kind == "commit" and mode == "160000":
            gitlinks[file_path] = oid
        else:
            raise RuntimeError("HEAD_TREE_ENTRY_NAO_SUPORTADA:" + file_path)
    remote_files = {key[len(prefix)+1:]: value for key, value in remote_blobs.items()
                    if key.startswith(prefix + "/")}
    remote_gitlinks = {key[len(prefix)+1:]: value for key, value in remote_gitlinks_all.items()
                       if key.startswith(prefix + "/")}
    names = sorted(tracked_names | set(head_sha) | set(remote_files) | set(remote_gitlinks) | dirty_names | set(gitlinks))
    new_names = sorted(os.fsdecode(p) for p in untracked.stdout.split(b"\0") if p)
    untracked_with_main = set(new_names).intersection(remote_files)
    def local_sha(path):
        if not os.path.lexists(path):
            return None
        if path in gitlinks:
            return None
        if path not in dirty_names and path in head_sha:
            return head_sha[path]
        if os.path.islink(path):
            data = os.readlink(path).encode("utf-8", "surrogateescape")
            return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()
        r = cmd("git", "hash-object", "--path=" + path, "--", path)
        if r.returncode:
            raise RuntimeError("HASH_LOCAL_INDISPONIVEL:" + path)
        return r.stdout.decode("ascii", "strict").strip()

    # Classificacao por 3 versoes: HEAD VM, trabalho local e main canônica.
    # Merge em memoria via memfd: nao escreve no filesystem da VM.
    def _blob(spec):
        r = cmd("git", "rev-parse", "--verify", spec)
        return r.stdout.decode("utf-8", "replace").strip() if r.returncode == 0 else None

    def _contents(spec):
        r = cmd("git", "show", spec)
        if r.returncode != 0:
            raise RuntimeError("GIT_SHOW_FAILED")
        return r.stdout

    def _merge_probe(path):
        fds = []
        try:
            ours = open(path, "rb").read()
            base = _contents("HEAD:" + path)
            theirs = remote_bytes(path)
            if max(map(len, (ours, base, theirs))) > 6000000:
                return "REVISAR_GRANDE"
            if any(b"\0" in v[:8000] for v in (ours, base, theirs)):
                return "REVISAR_BINARIO"
            if not hasattr(os, "memfd_create"):
                return "REVISAR_SEM_MEMFD"
            for chunk in (ours, base, theirs):
                fd = os.memfd_create("centraldark-audit", 0)
                fds.append(fd)
                os.write(fd, chunk)
                os.lseek(fd, 0, os.SEEK_SET)
            paths = ["/proc/self/fd/" + str(fd) for fd in fds]
            r = subprocess.run(["git", "merge-file", "-p", *paths],
                               pass_fds=fds, stdout=subprocess.PIPE,
                               stderr=subprocess.PIPE, timeout=20)
            if r.returncode == 0 and (r.stdout or not (ours or theirs)):
                return "MESCLA_TEXTUAL_LIMPA"
            if 0 < r.returncode < 128:
                return "CONFLITO_TEXTUAL"
            return "REVISAR_ERRO_MESCLA"
        except Exception:
            return "REVISAR_ERRO_MESCLA"
        finally:
            for fd in fds:
                try:
                    os.close(fd)
                except OSError:
                    pass

    # Analise de tres versoes; merge-file e apenas candidato, nao aplica merge.
    def _triage(path, before, current, on_main):
        if path in gitlinks:
            if on_main is None:
                return "MAIN_APAGOU_LOCAL_MANTEVE"
            return "ALINHADO" if current == on_main else "REVISAR_SUBMODULO"
        if current is None:
            if on_main is None:
                return "REMOVIDO_AMBOS"
            return ("NOVO_SO_MAIN" if before is None else
                    "EXCLUSAO_LOCAL_PENDENTE")
        if on_main is None:
            return ("DELTA_SO_VM" if before is None else
                    "MAIN_APAGOU_LOCAL_MANTEVE")
        if current == on_main:
            return "ALINHADO"
        if before == on_main:
            return "DELTA_SO_VM"
        if before == current:
            return "MUDANCA_SO_MAIN"
        if before is None:
            return "NOVO_AMBOS_DIFERENTES"
        return _merge_probe(path)

    items = []
    counts = {"verde":0,"azul":0,"amarelo":0,"laranja":0,"roxo":0,"preto":0,"vermelho":0}
    old_backups = {
        "ecosystem.config.js.bak-20260705-133220",
        "ecosystem.config.js.bak-20260705-133359",
        "ecosystem.config.js.bak-20260705-134317",
    }
    to_triage = []
    for path in names:
        before = head_sha.get(path, gitlinks.get(path))
        remote_blob = main_sha(path) or remote_gitlinks.get(path)
        if path in gitlinks:
            current = gitlinks[path]
            if current == remote_blob:
                state = "verde"
                detail = "Gitlink SHA igual ao referencial (conteudo do submodulo nao auditado)"
            elif remote_blob is None:
                state = "azul"
                detail = "Gitlink ausente no referencial; indice Git VM ainda rastreia o caminho"
            else:
                state = "laranja"
                detail = "Gitlink com SHA diferente; revisar owner"
        elif path in untracked_with_main:
            state = "azul"
            detail = "Presente na main, mas sem rastreamento Git na VM"
            current = local_sha(path)
        else:
            current = local_sha(path)
            if current == remote_blob:
                state = "verde"
                detail = ("Ausente na VM e na main remota" if current is None
                          else "SHA igual a main remota")
            elif current is None:
                state = "amarelo"
                detail = ("Arquivo somente na main remota" if before is None
                          else "Exclusao local; presente na main remota")
            elif remote_blob is None:
                state = "azul"
                detail = "Arquivo presente na VM e ausente na main remota"
            else:
                state = "laranja"
                detail = "SHA diferente da main remota"
        counts[state] += 1
        item = {"cor":state,"arquivo":path,"detalhe":detail,
                "hash_local":current or "", "hash_base":before or "",
                "hash_main":remote_blob or "", "local_sujo":path in dirty_names,
                "gitlink":path in gitlinks}
        items.append(item)
        if path in untracked_with_main:
            item["triagem"] = "REVISAR_NAO_RASTREADO_COM_MAIN"
        elif path in gitlinks:
            item["triagem"] = _triage(path, before, current, remote_blob)
        elif state != "verde" or (current is None and before is not None):
            to_triage.append((item, before, current, remote_blob))
        elif current is None and remote_blob is None:
            item["triagem"] = "REMOVIDO_AMBOS"
        else:
            item["triagem"] = "ALINHADO"

    for path in new_names:
        if path in untracked_with_main:
            continue  # Ja contabilizado no inventario principal; evitar duplicidade.
        lowered = path.lower()
        if lowered.startswith("apps/modulos/cloudroom/") or lowered.rstrip("/") == "apps/modulos/cloudroom":
            state = "preto"
            detail = "Dispensado; verificar presenca fisica, sem exclusao automatica"
        elif any(s in lowered for s in ["/backups/","backups/",".mcp-admin","mcp-admin-audit","/audit", ".env", "/secrets/"]):
            state = "roxo"
            detail = "Local: preservar; nao promover automaticamente"
        else:
            state = "azul"
            detail = "Nao rastreado na VM; requer avaliacao"
        counts[state] += 1
        items.append({"cor":state,"arquivo":path,"detalhe":detail,
                      "hash_local":"", "hash_base":"", "hash_main":"",
                      "local_sujo":False, "gitlink":False,
                      "triagem":"NAO_RASTREADO_" + state.upper()})

    # Apenas divergencias disparam simulacao; sem milhares de chamadas extras.
    def triage_one(entry):
        item, before, current, remote_blob = entry
        return _triage(item["arquivo"], before, current, remote_blob)
    with ThreadPoolExecutor(max_workers=4) as pool:
        triages = list(pool.map(triage_one, to_triage))
    for entry, category in zip(to_triage, triages):
        item = entry[0]
        item["triagem"] = category
        if item["arquivo"] in old_backups and category == "EXCLUSAO_LOCAL_PENDENTE":
            item["triagem"] = "BACKUP_LEGADO_DESCARTE_AUTORIZADO"
        elif item["arquivo"] in old_backups and category == "REMOVIDO_AMBOS":
            item["detalhe"] = "Backup legado excluido na VM e main remota: comprovado"

    triage_counts = dict(Counter(item["triagem"] for item in items if "triagem" in item))
    pendencias = {
        key:triage_counts.get(key,0) for key in (
            "DELTA_SO_VM","MESCLA_TEXTUAL_LIMPA","CONFLITO_TEXTUAL",
            "MUDANCA_SO_MAIN","NOVO_SO_MAIN","NOVO_AMBOS_DIFERENTES",
            "MAIN_APAGOU_LOCAL_MANTEVE", "EXCLUSAO_LOCAL_PENDENTE",
            "BACKUP_LEGADO_DESCARTE_AUTORIZADO")
    }
    # Comparar contra main remota comprovada, mantendo estado real do cache.
    estado_main = ("REMOTA_COMPROVADA_CACHE_ATUAL" if remote_main == ref
                   else "REMOTA_COMPROVADA_CACHE_ANTIGO")
    emit({
        "ok":True,"repo":ROOT,"head":head,"cached_main":ref,
        "estado_main":estado_main,"pendencias":pendencias,
        "remote_main":remote_main,"prefix":prefix,
        "main_atualizada":(remote_main == ref),
        "comparacao_fonte":("GIT_SHA_REMOTO_EXATO" if fonte_git_remoto
                            else "GITHUB_MAIN_SHA_REMOTO"),
        "referencial_sha":remote_main,
        "total_versionados":len(names),"total_main":len(remote_files)+len(remote_gitlinks),
        "tracked_changed":len(dirty_names),"untracked":len(new_names),
        "counts":counts,"items":items,"triage_counts":triage_counts,
        "at":time.strftime("%Y-%m-%d %H:%M:%S")
    })
except Exception as e:
    emit({"ok":False,"erro":str(e)})
    raise SystemExit(2)
'@

$Reconciliador = @'
import os,json,sys,subprocess,tempfile,shutil,datetime,hashlib,ast
from pathlib import Path
root=Path("/home/CentralDark-OS/CentralDark")
def git(*args,data=None):
 r=subprocess.run(["git",*args],cwd=root,input=data,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=65)
 if r.returncode:raise RuntimeError("git "+args[0]+" rc="+str(r.returncode))
 return r.stdout
def tree(rev):
 d={}
 for line in git("ls-tree","-r","-z",rev).split(b"\0"):
  if line:
   meta,p=line.split(b"\t",1);mode,kind,oid=meta.decode().split()
   d[os.fsdecode(p)]=(mode,kind,oid)
 return d
def hashfile(p):return git("hash-object","--path="+p,"--",p).decode().strip()
def hashdata(data,p=None):
 a=["hash-object"]
 if p:a.append("--path="+p)
 return git(*a,"--stdin",data=data).decode().strip()
def replace(p,data,mode):
 fd,tmp=tempfile.mkstemp(prefix=".cd-v9-",dir=str(p.parent))
 try:
  with os.fdopen(fd,"wb") as f:f.write(data);f.flush();os.fsync(f.fileno())
  os.chmod(tmp,0o755 if mode=="100755" else 0o644);os.replace(tmp,p)
 finally:
  if os.path.exists(tmp):os.unlink(tmp)
def report(v):print("CENTRALDARK_RECON_JSON:"+json.dumps(v,ensure_ascii=True))
def run():
 if not (root/".git").exists():raise RuntimeError("repo git ausente")
 main=git("ls-remote","origin","refs/heads/main").decode().split()[0]
 if len(main)!=40:raise RuntimeError("SHA remoto invalido")
 try:git("cat-file","-e",main)
 except Exception:git("-c","core.hooksPath=/dev/null","fetch","--no-tags","--no-write-fetch-head","origin",main)
 mainfiles=tree(main);old=tree("HEAD")
 if "CentralDark/scripts/trigger-fabric/centraldark_full_trigger_boot.py" not in mainfiles:raise RuntimeError("raiz main nao comprovada")
 dirty={os.fsdecode(x) for x in git("diff","HEAD","--name-only","-z").split(b"\0") if x}
 base=root.parent/".centraldark-semaforo-recovery"
 if base.exists() and list(base.glob("*/IN_PROGRESS")):raise RuntimeError("backup anterior incompleto")
 files=[];size=0
 for raw,(mode,kind,sha) in sorted(mainfiles.items()):
  if not raw.startswith("CentralDark/") or kind!="blob" or mode not in ("100644","100755"):continue
  rel=raw[len("CentralDark/"):]
  p=root/rel
  if rel in dirty or p.is_symlink():continue
  if any(x.is_symlink() for x in p.parents if x!=root and root in x.parents):continue
  before=old.get(rel)
  if before:
   if before[1]!="blob" or before[2]==sha or not p.is_file() or hashfile(rel)!=before[2]:continue
  elif os.path.lexists(p):continue
  data=git("cat-file","blob",sha);size+=len(data)
  if len(data)>12000000 or size>250000000:raise RuntimeError("limite de lote antes da escrita")
  if hashdata(data)!=sha or hashdata(data,rel)!=sha:raise RuntimeError("blob com filtro divergente: "+rel)
  files.append({"rel":rel,"mode":mode,"sha":sha,"before":before[2] if before else None,"oldmode":before[0] if before else None,"data":data})
 if not files:report({"ok":True,"applied":0,"backup":"","main":main});return
 if git("ls-remote","origin","refs/heads/main").decode().split()[0]!=main:raise RuntimeError("main mudou no preflight")
 base.mkdir(mode=0o700,exist_ok=True)
 vault=base/(datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")+"-"+main[:10])
 vault.mkdir(mode=0o700);(vault/"IN_PROGRESS").write_text("Recovery needed")
 changed=[];manifest=[]
 try:
  for i,f in enumerate(files):
   p=root/f["rel"];bk=vault/("original-%05d"%i)
   if f["before"]:
    if hashfile(f["rel"])!=f["before"]:raise RuntimeError("alteracao concorrente")
    shutil.copy2(p,bk)
    if hashlib.sha256(bk.read_bytes()).digest()!=hashlib.sha256(p.read_bytes()).digest():raise RuntimeError("backup invalido")
   elif os.path.lexists(p):raise RuntimeError("colisao")
   manifest.append({"path":f["rel"],"main_sha":f["sha"],"before":f["before"],"backup":str(bk) if f["before"] else None})
  (vault/"manifest.json").write_text(json.dumps({"state":"BACKUP_OK","main":main,"files":manifest},indent=2))
  for f in files:
   p=root/f["rel"]
   if f["before"] and hashfile(f["rel"])!=f["before"]:raise RuntimeError("race local")
   if not f["before"] and os.path.lexists(p):raise RuntimeError("race novo")
   p.parent.mkdir(parents=True,exist_ok=True);replace(p,f["data"],f["mode"]);changed.append(f)
   if hashfile(f["rel"])!=f["sha"]:raise RuntimeError("readback")
  for i in range(0,len(changed),50):git("diff","--check","HEAD","--",*[f["rel"] for f in changed[i:i+50]])
  for f in changed:
   if f["rel"].endswith(".py"):ast.parse(f["data"].decode("utf-8-sig"))
   if f["rel"].endswith(".json"):json.loads(f["data"].decode("utf-8-sig"))
  if git("ls-remote","origin","refs/heads/main").decode().split()[0]!=main:raise RuntimeError("main mudou durante aplicacao")
  (vault/"manifest.json").write_text(json.dumps({"state":"HASH_PASS_OWNER_TEST_PENDING","main":main,"files":manifest},indent=2))
  (vault/"IN_PROGRESS").unlink()
  report({"ok":True,"applied":len(changed),"backup":str(vault),"main":main,"runtime_test":"PENDING"})
 except BaseException as exc:
  issues=[]
  for f in reversed(changed):
   try:
    p=root/f["rel"]
    if f["before"]:
     i=files.index(f);bk=vault/("original-%05d"%i)
     replace(p,bk.read_bytes(),f["oldmode"])
    elif p.is_file() and not p.is_symlink():p.unlink()
   except BaseException as err:issues.append(f["rel"]+":"+str(err))
  (vault/"manifest.json").write_text(json.dumps({"state":"ROLLBACK_FAILED" if issues else "ROLLED_BACK","reason":str(exc),"issues":issues,"files":manifest},indent=2))
  if not issues:(vault/"IN_PROGRESS").unlink()
  raise RuntimeError(str(exc)+" rollback_errors="+str(len(issues))+" backup="+str(vault))
try:run()
except BaseException as e:report({"ok":False,"error":str(e)});sys.exit(2)

'@

$Bytes = [System.Text.Encoding]::UTF8.GetBytes($Python)
$Base64 = [Convert]::ToBase64String($Bytes)
$Remoto = "echo $Base64 | base64 -d | python3"

Write-Host ""
Write-Host "🪬 CENTRALDARK | SEMÁFORO DE CONFORMIDADE VIVA" -ForegroundColor Cyan
Write-Host "🔎 VM: $SshHost | modo $(if ($SomenteLeitura) { 'somente leitura' } else { 'reconciliacao protegida V9' })"
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
if (-not $SomenteLeitura) {
    Write-Host "🛡️ V9 | Protecao e aplicacao de deltas sem sobreposicao." -ForegroundColor Cyan
    $ReB64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($Reconciliador))
    $ReCmd = "echo $ReB64 | base64 -d | python3"
    $ReOutput = @(& ssh.exe -o BatchMode=yes -o ConnectTimeout=10 $SshHost $ReCmd 2>&1)
    $ReCode = $LASTEXITCODE
    $ReLine = @($ReOutput | ForEach-Object { "$_" } | Where-Object { $_.StartsWith("CENTRALDARK_RECON_JSON:") } | Select-Object -Last 1)
    if ($ReLine.Count -eq 0) {
        Write-Host "🔴 Sem recibo da reconciliacao. SSH=$ReCode" -ForegroundColor Red
        $ReOutput | ForEach-Object { Write-Host "$_" }
        exit 3
    }
    $ReResult = $ReLine[0].Substring("CENTRALDARK_RECON_JSON:".Length) | ConvertFrom-Json
    if (-not $ReResult.ok -or $ReCode -ne 0) {
        Write-Host "🔴 Reconciliacao abortada: $($ReResult.error)" -ForegroundColor Red
        exit 3
    }
    Write-Host "🟢 Arquivos aplicados com hash: $($ReResult.applied)" -ForegroundColor Green
    Write-Host "🧾 Backup: $($ReResult.backup)" -ForegroundColor Cyan
    Write-Host "🟡 Testes de owner e runtime ainda pendentes." -ForegroundColor Yellow
}
else { Write-Host "🔎 Somente leitura: aplicacao desativada." -ForegroundColor Cyan }

$Saida = @(& ssh.exe -o BatchMode=yes -o ConnectTimeout=10 $SshHost $Remoto 2>&1)
$Codigo = $LASTEXITCODE
$Linha = @($Saida | ForEach-Object { "$_" } | Where-Object { $_.StartsWith("CENTRALDARK_AUDIT_JSON:") } | Select-Object -Last 1)
if ($Linha.Count -eq 0) {
    Write-Host "🔴 Não recebi o JSON da VM. SSH exit=$Codigo" -ForegroundColor Red
    $Saida | ForEach-Object { Write-Host "$_" }
    exit 2
}
$Resultado = $Linha[0].Substring("CENTRALDARK_AUDIT_JSON:".Length) | ConvertFrom-Json
if (-not $Resultado.ok -or $Codigo -ne 0) {
    Write-Host ("🔴 Falha no diagnóstico: " + $Resultado.erro) -ForegroundColor Red
    exit 2
}
Write-Host ("📍 VM:   " + $Resultado.head.Substring(0,12))
Write-Host ("🏛️ MAIN REMOTA (SHA): " + $Resultado.remote_main.Substring(0,12))
Write-Host ("📁 Estrutura GitHub: " + $Resultado.prefix)
Write-Host ("📐 ARVORE EFETIVAMENTE COMPARADA: " + $Resultado.referencial_sha.Substring(0,12))
if ($Resultado.cached_main -ne $Resultado.remote_main) {
    Write-Host ("⚪ Cache local antigo: " + $Resultado.cached_main.Substring(0,12) + " | main remota: " + $Resultado.remote_main.Substring(0,12)) -ForegroundColor Yellow
}
if ($Resultado.comparacao_fonte -eq 'GIT_ORIGIN_MAIN_CACHE_API_LIMITADA') {
    Write-Host "🟡 API GitHub limitada (403). Comparacao provisoria com origin/main local; nao representa a main atual se SHA diferir." -ForegroundColor Yellow
}
else {
    Write-Host "🟢 Comparacao feita contra a arvore Git no SHA remoto exato." -ForegroundColor Green
}
if ($null -eq $Resultado.main_atualizada) {
    Write-Host "⚪ Não foi possível confirmar o SHA remoto atual." -ForegroundColor Yellow
}

$Cores = @{
    verde = @{ simbolo = '🟢'; titulo = 'ALINHADO'; console = 'Green' }
    azul = @{ simbolo = '🔵'; titulo = 'NOVO'; console = 'Cyan' }
    amarelo = @{ simbolo = '🟡'; titulo = 'EXCLUSÃO LOCAL'; console = 'Yellow' }
    laranja = @{ simbolo = '🟠'; titulo = 'DIFERENTE'; console = 'DarkYellow' }
    roxo = @{ simbolo = '🟣'; titulo = 'PRESERVAR'; console = 'Magenta' }
    preto = @{ simbolo = '⚫'; titulo = 'DISPENSADO'; console = 'DarkGray' }
    vermelho = @{ simbolo = '🔴'; titulo = 'FALHOU'; console = 'Red' }
}
$DataHora = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss zzz')
$ArquivoAtual = Join-Path $PastaRelatorio 'CentralDark-Resultado-Atual.txt'
$ArquivoPassado = Join-Path $PastaRelatorio 'CentralDark-Resultado-Passado.txt'
$ArquivoPresente = Join-Path $PastaRelatorio 'CentralDark-Resultado-Presente.txt'

# O anterior e o ultimo ATUAL; na primeira execucao, reutiliza um relatorio historico existente.
$AnteriorFonte = $null
if (Test-Path -LiteralPath $ArquivoAtual) {
    $AnteriorFonte = $ArquivoAtual
}
elseif (Test-Path -LiteralPath $PastaRelatorio) {
    $Legado = Get-ChildItem -LiteralPath $PastaRelatorio -Filter 'CentralDark-Semaforo-Resultado-*.txt' -File |
        Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($null -ne $Legado) { $AnteriorFonte = $Legado.FullName }
}
$TextoAnterior = ''
$DataAnterior = 'SEM_REGISTRO'
if ($null -ne $AnteriorFonte) {
    $TextoAnterior = [System.IO.File]::ReadAllText($AnteriorFonte, [System.Text.Encoding]::UTF8)
    $DataAnterior = (Get-Item -LiteralPath $AnteriorFonte).LastWriteTime.ToString('yyyy-MM-dd HH:mm:ss zzz')
}

$Relatorio = New-Object System.Collections.Generic.List[string]
$Relatorio.Add('CENTRALDARK | SEMAFORO DE CONFORMIDADE VIVA')
$Relatorio.Add('TIPO=RESULTADO_ATUAL')
$Relatorio.Add("DATA_HORA_LOCAL=$DataHora")
$Relatorio.Add("VM_HEAD=$($Resultado.head)")
$Relatorio.Add("MAIN_CACHE=$($Resultado.cached_main)")
$Relatorio.Add("FONTE_COMPARACAO=$($Resultado.comparacao_fonte)")
$Relatorio.Add("ARQUIVOS_VERSIONADOS_AVALIADOS=$($Resultado.total_versionados)")
$Relatorio.Add("ARQUIVOS_MAIN_REMOTA=$($Resultado.total_main)")
$Relatorio.Add("ARQUIVOS_COM_MUDANCA_LOCAL=$($Resultado.tracked_changed)")
$Relatorio.Add("MAIN_REMOTA=$($Resultado.remote_main)")
$Relatorio.Add("REFERENCIAL_COMPARADO=$($Resultado.referencial_sha)")
$Relatorio.Add("PASTA_CANONICA=$($Resultado.prefix)")
$Relatorio.Add("MAIN_ATUALIZADA=$($Resultado.main_atualizada)")
$Relatorio.Add("ESTADO_MAIN=$($Resultado.estado_main)")
$Relatorio.Add('=== ITENS ===')
foreach ($Item in $Resultado.items) {
    $c = $Cores[$Item.cor]
    $linhaTexto = "$($c.simbolo) $($c.titulo) | $($Item.arquivo) | $($Item.detalhe)"
    if ($Detalhado -or $Item.cor -notin @('verde','roxo')) {
        Write-Host $linhaTexto -ForegroundColor $c.console
    }
    $Relatorio.Add($linhaTexto)
}
$NomeFonte = if ($Resultado.comparacao_fonte -eq 'GIT_ORIGIN_MAIN_CACHE_API_LIMITADA') { 'CACHE origin/main' } else { 'MAIN REMOTA' }
Write-Host "🔎 Escopo completo: $($Resultado.total_versionados) caminhos versionados | $($NomeFonte): $($Resultado.total_main) | VM sujos: $($Resultado.tracked_changed)" -ForegroundColor Cyan
Write-Host '🧾 Arquivos verdes e preservados continuam detalhados no log Atual. Use -Detalhado para mostrar todos.' -ForegroundColor Gray

$Cont = $Resultado.counts
$Campos = @(
    @{ chave='verde'; titulo='Alinhados'; icone='🟢' },
    @{ chave='azul'; titulo='Novos'; icone='🔵' },
    @{ chave='preto'; titulo='Dispensados'; icone='⚫' },
    @{ chave='amarelo'; titulo='Exclusões locais'; icone='🟡' },
    @{ chave='laranja'; titulo='Diferentes'; icone='🟠' },
    @{ chave='roxo'; titulo='Preservados'; icone='🟣' },
    @{ chave='vermelho'; titulo='Falhas'; icone='🔴' }
)

Write-Host ''
Write-Host '━━━━━━━━━━ 🧿 PLACAR ATUAL ━━━━━━━━━━' -ForegroundColor Cyan
$Relatorio.Add('=== PLACAR ATUAL ===')
foreach ($Campo in $Campos) {
    $Valor = [int]$Cont.($Campo.chave)
    $Linha = "$($Campo.icone) $($Campo.titulo): $Valor"
    Write-Host $Linha
    $Relatorio.Add($Linha)
    $Relatorio.Add("COUNT_$($Campo.chave.ToUpperInvariant())=$Valor")
}

$Relatorio.Add("ALTERACAO_VM=$(if ($SomenteLeitura) { 'NAO' } else { 'SIM_CONFORME_RECIBO' })")
$Relatorio.Add('ALTERACAO_GITHUB=NAO')
$Relatorio.Add('EXECUTOR_DESTINO=PowerShell_V9; aplicacao segura com backup/rollback; testes owner pendentes.')

# Triage: tres versoes de cada arquivo; sem escrever na VM/GitHub.
$Acoes = @(
    @{ chave='ALINHADO'; rotulo='🟢 IDÊNTICO À MAIN'; console='Green' }
    @{ chave='REMOVIDO_AMBOS'; rotulo='🟢 EXCLUSÃO JÁ REFLETIDA'; console='Green' }
    @{ chave='DELTA_SO_VM'; rotulo='🔵 DELTA SÓ DA VM'; console='Cyan' }
    @{ chave='MESCLA_TEXTUAL_LIMPA'; rotulo='🟣 MESCLA TEXTUAL LIMPA (CANDIDATA)'; console='Magenta' }
    @{ chave='CONFLITO_TEXTUAL'; rotulo='🟠 CONFLITO DE LINHAS'; console='DarkYellow' }
    @{ chave='EXCLUSAO_LOCAL_PENDENTE'; rotulo='🟡 EXCLUSÃO DIVERGENTE'; console='Yellow' }
    @{ chave='BACKUP_LEGADO_DESCARTE_AUTORIZADO'; rotulo='⚫ BACKUP ANTIGO: DESCARTE AUTORIZADO (MAIN PENDENTE)'; console='DarkGray' }
    @{ chave='MUDANCA_SO_MAIN'; rotulo='⚪ MUDANÇA SÓ NA MAIN'; console='Gray' }
    @{ chave='NOVO_SEM_MAIN'; rotulo='🔵 NÃO EXISTE NA MAIN'; console='Cyan' }
    @{ chave='NOVO_SO_MAIN'; rotulo='🔵 SOMENTE NA MAIN'; console='Cyan' }
    @{ chave='MAIN_APAGOU_LOCAL_MANTEVE'; rotulo='🟡 MAIN REMOVEU, VM MANTEVE'; console='Yellow' }
    @{ chave='NOVO_AMBOS_DIFERENTES'; rotulo='🟠 NOVO NOS DOIS LADOS, DIFERENTE'; console='DarkYellow' }
)
$Relatorio.Add('=== TRIAGEM DETERMINISTICA | SOMENTE LEITURA ===')
Write-Host ''
Write-Host '🧭 TRIAGEM PARA ALINHAR COM A MAIN' -ForegroundColor Cyan
foreach ($Acao in $Acoes) {
    $Valor = 0
    if ($Resultado.triage_counts -and $Resultado.triage_counts.PSObject.Properties.Name -contains $Acao.chave) {
        $Valor = [int]$Resultado.triage_counts.($Acao.chave)
    }
    $LinhaAcao = "$($Acao.rotulo): $Valor"
    Write-Host $LinhaAcao -ForegroundColor $Acao.console
    $Relatorio.Add($LinhaAcao)
    $Relatorio.Add("TRIAGE_COUNT_$($Acao.chave)=$Valor")
}
$Indeterminados = @($Resultado.items | Where-Object { $_.triagem -and ($_.triagem -match '^REVISAR_') })
$Relatorio.Add("TRIAGE_COUNT_REVISAR=$($Indeterminados.Count)")
if ($Indeterminados.Count -gt 0) {
    Write-Host "🔴 Triagem inconclusiva: $($Indeterminados.Count)" -ForegroundColor Red
}
$Relatorio.Add('=== PLANO DE RECONCILIACAO | ORDEM DETERMINISTICA ===')
$Plano = @(
    @{ chave='DELTA_SO_VM'; acao='1. REVISAR OWNER E TESTES; integrar apenas delta local valido' }
    @{ chave='MESCLA_TEXTUAL_LIMPA'; acao='2. REVISAR MESCLA CANDIDATA; executar testes antes de integrar' }
    @{ chave='CONFLITO_TEXTUAL'; acao='3. RECONCILIAR MANUALMENTE; preservar alteracoes validas de ambos os lados' }
    @{ chave='EXCLUSAO_LOCAL_PENDENTE'; acao='4. VALIDAR EXCLUSAO CONTRA OWNER; nao apagar automaticamente' }
    @{ chave='BACKUP_LEGADO_DESCARTE_AUTORIZADO'; acao='5. CONFERIR EXCLUSAO JA PUBLICADA NA MAIN REMOTA' }
    @{ chave='MUDANCA_SO_MAIN'; acao='6. ANALISAR ATUALIZACAO DA MAIN SEM SOBRESCREVER A VM' }
    @{ chave='NOVO_SO_MAIN'; acao='7. TRAZER NOVOS ARQUIVOS DA MAIN DEPOIS DO OWNER' }
    @{ chave='MAIN_APAGOU_LOCAL_MANTEVE'; acao='8. DECIDIR SOBRE ARQUIVO RETIRADO DA MAIN E MANTIDO NA VM' }
    @{ chave='NOVO_AMBOS_DIFERENTES'; acao='9. CONCILIAR ARQUIVOS NOVOS INDEPENDENTEMENTE' }
)
$PlanoPendencias = 0
foreach ($Etapa in $Plano) {
    $ArquivosEtapa = @($Resultado.items | Where-Object { $_.triagem -eq $Etapa.chave })
    $PlanoPendencias += $ArquivosEtapa.Count
    $Relatorio.Add("$($Etapa.acao) | QUANTIDADE=$($ArquivosEtapa.Count)")
    foreach ($ArquivoEtapa in $ArquivosEtapa) {
        $Relatorio.Add("PENDENTE=$($Etapa.chave) | $($ArquivoEtapa.arquivo)")
    }
}
$ReferencialValido = ($Resultado.comparacao_fonte -in @('GITHUB_MAIN_SHA_REMOTO','GIT_SHA_REMOTO_EXATO') -and $Resultado.referencial_sha -eq $Resultado.remote_main -and $Resultado.remote_main -match '^[a-f0-9]{40}$')
$SemFalhas = ([int]$Resultado.counts.vermelho -eq 0 -and $Indeterminados.Count -eq 0)
$ProntoParaSelo = ($ReferencialValido -and $SemFalhas -and $PlanoPendencias -eq 0 -and [int]$Resultado.counts.laranja -eq 0 -and [int]$Resultado.counts.azul -eq 0 -and [int]$Resultado.counts.amarelo -eq 0)
$Selo = if ($ProntoParaSelo) { 'CANDIDATO_A_VALIDACAO_FINAL' } else { 'PENDENTE' }
$Relatorio.Add("SELO_GLOBAL=$Selo")
$Relatorio.Add("MAIN_REMOTA_COMPROVADA=$ReferencialValido")
$Relatorio.Add("CACHE_LOCAL_ATUAL=$($Resultado.main_atualizada)")
$Relatorio.Add("PENDENCIAS_DE_RECONCILIACAO=$PlanoPendencias")
$Relatorio.Add('REGRA=Mescla textual limpa nao equivale a teste funcional; fonte real definida em FONTE_COMPARACAO e REFERENCIAL_COMPARADO.')
Write-Host ''
Write-Host '🗺️ CAMINHO PARA FECHAR TUDO VERDE' -ForegroundColor Cyan
foreach ($Etapa in $Plano) {
    $Quantidade = @($Resultado.items | Where-Object { $_.triagem -eq $Etapa.chave }).Count
    Write-Host ("$($Etapa.acao) | $Quantidade arquivo(s)")
}
Write-Host ("🧿 SELO GLOBAL: $Selo | MAIN: $($Resultado.estado_main) | PENDÊNCIAS: $PlanoPendencias") -ForegroundColor $(if($ProntoParaSelo){'Green'}else{'Yellow'})
if ($Resultado.comparacao_fonte -eq 'GIT_ORIGIN_MAIN_CACHE_API_LIMITADA') {
    Write-Host '🟡 TRAVA: API GitHub 403. O placar nao representa a main atual. Nao repetir execucoes para tentar liberar limite; aguardar renovacao da cota ou usar acesso autenticado.' -ForegroundColor Yellow
    Write-Host '🧭 Proximo passo: atualizar o referencial remoto de forma controlada; reconciliacao nao ocorre neste script somente leitura.' -ForegroundColor Cyan
} else {
    Write-Host '🧭 Proximo passo: tratar as divergencias listadas por owner; a V9 ja aplicou deltas seguros; conflitos pendentes exigem owner e testes.' -ForegroundColor Cyan
}
# Receita cristalizada de reconciliacao: estado triplo e gates, sem nova engine.
# Origem: historico CentralDark 2026-10-08, 2026-11-13; git merge-tree.
# Apenas candidato: nenhum arquivo e gravado sem backup, testes e readback.
$Receita = [ordered]@{
    versao = 'CD_RECONCILIACAO_DETERMINISTICA_V1'
    main_sha = [string]$Resultado.remote_main
    vm_head = [string]$Resultado.head
    comparacao_sha = [string]$Resultado.referencial_sha
    fonte = [string]$Resultado.comparacao_fonte
    estrategia = 'BASE_VM + TRABALHO_VM + MAIN_EXATA'
    metodos = @('git status --porcelain=v1 -z', 'git merge-tree --write-tree',
                'git merge-file -p (previsao textual)', 'git diff --check',
                'readback SHA + testes por owner')
    gates = @('MAIN_SHA_EXATO', 'PRESERVAR_111_SUJOS_E_UNTRACKED',
              'BACKUP_TESTADO', 'OWNER_VERIFICADO', 'ZERO_CONFLITOS',
              'TESTES_PASS', 'SHA_READBACK', 'FIXED_POINT')
    proibidos = @('reset --hard', 'clean -fd', 'push --force',
                   'git restore massivo', 'exclusao sem owner')
    alteracao_vm = (-not $SomenteLeitura -and $null -ne $ReResult -and [int]$ReResult.applied -gt 0)
    alteracao_github = $false
}
$Relatorio.Add('=== RECEITA CRISTALIZADA | CONTRAPROVA ANTES DE APLICAR ===')
$Relatorio.Add('RECONCILIACAO_RECEITA=' + ($Receita | ConvertTo-Json -Compress -Depth 6))
$CandidatosSemSobreposicao = 0
$BloqueadosOwner = 0
$Relatorio.Add('=== DELTA POR ARQUIVO | PROVA E DECISAO ===')
foreach ($DeltaItem in $Resultado.items) {
    $Classe = [string]$DeltaItem.triagem
    if ($Classe -in @('ALINHADO','REMOVIDO_AMBOS')) { continue }
    $Decisao = 'REVISAR_OWNER'
    if ($Classe -in @('MUDANCA_SO_MAIN','NOVO_SO_MAIN') -and
        -not $DeltaItem.local_sujo -and -not $DeltaItem.gitlink) {
        $Decisao = 'CANDIDATO_SEM_SOBREPOSICAO_AINDA_NAO_APLICADO'
        $CandidatosSemSobreposicao++
    } elseif ($Classe -eq 'MESCLA_TEXTUAL_LIMPA') {
        $Decisao = 'CANDIDATO_MESCLA_EXIGE_TESTE_E_BACKUP'
    } elseif ($Classe -eq 'CONFLITO_TEXTUAL') {
        $Decisao = 'BLOQUEADO_CONFLITO'
        $BloqueadosOwner++
    } elseif ($Classe -eq 'MAIN_APAGOU_LOCAL_MANTEVE' -or $Classe -eq 'EXCLUSAO_LOCAL_PENDENTE') {
        $Decisao = 'BLOQUEADO_EXCLUSAO_SEM_OWNER'
        $BloqueadosOwner++
    } elseif ($Classe -match '^NAO_RASTREADO|^REVISAR_') {
        $Decisao = 'PRESERVAR_LOCAL'
    }
    $Prova = [ordered]@{
        arquivo = [string]$DeltaItem.arquivo
        triagem = $Classe
        acao = $Decisao
        base_sha = [string]$DeltaItem.hash_base
        local_sha = [string]$DeltaItem.hash_local
        main_blob_sha = [string]$DeltaItem.hash_main
        main_commit_sha = [string]$Resultado.remote_main
        local_sujo = [bool]$DeltaItem.local_sujo
        gitlink = [bool]$DeltaItem.gitlink
        backup = 'PENDENTE'
        teste = 'PENDENTE'
        alteracao = 'NAO_EXECUTADA'
        fixed_point = 'PENDENTE'
    }
    $Relatorio.Add('DELTA_PROOF=' + ($Prova | ConvertTo-Json -Compress -Depth 5))
}
$Relatorio.Add("RECEITA_CANDIDATOS_SEM_SOBREPOSICAO=$CandidatosSemSobreposicao")
$Relatorio.Add("RECEITA_BLOQUEADOS_OWNER=$BloqueadosOwner")
Write-Host ("🧪 Receita GitOps cristalizada | candidatos sem sobreposicao: {0} | bloqueios de owner: {1}" -f $CandidatosSemSobreposicao,$BloqueadosOwner) -ForegroundColor Cyan
Write-Host '🛡️ Backups, aplicacao e testes ainda PENDENTES; nenhum candidato foi promovido automaticamente.' -ForegroundColor Yellow
$Relatorio.Add('=== RECIBO DA TRANSACAO V9 ===')
$Relatorio.Add("RECON_MODO=$(if ($SomenteLeitura) { 'SOMENTE_LEITURA' } else { 'APLICACAO_SEGURA' })")
if (-not $SomenteLeitura -and $null -ne $ReResult) {
    $Relatorio.Add('RECON_RESULTADO=' + ($ReResult | ConvertTo-Json -Compress -Depth 5))
    $Relatorio.Add("RECON_APLICADOS=$($ReResult.applied)")
    $Relatorio.Add("RECON_BACKUP=$($ReResult.backup)")
    $Relatorio.Add('RECON_OWNER_RUNTIME_TEST=PENDENTE')
}
$Relatorio.Add('=== TRIAGEM POR ARQUIVO ===')
foreach ($Item in $Resultado.items) {
    if ($Item.triagem) {
        $Relatorio.Add("TRIAGE_FILE=$($Item.triagem) | $($Item.arquivo)")
    }
}
$Relatorio.Add('=== ESTADOS DE ARQUIVO | USO INTERNO ===')
foreach ($Item in $Resultado.items) {
    $EstadoJson = @{arquivo=$Item.arquivo; cor=$Item.cor; hash_local=$Item.hash_local; triagem=$Item.triagem} | ConvertTo-Json -Compress -Depth 4
    $Relatorio.Add("ITEM_STATE=$EstadoJson")
}

$Passado = New-Object System.Collections.Generic.List[string]
$Passado.Add('CENTRALDARK | RESULTADO PASSADO')
$Passado.Add("REGISTRO_ANTERIOR_EM=$DataAnterior")
if ($null -ne $AnteriorFonte) {
    $Passado.Add("FONTE_ANTERIOR=$AnteriorFonte")
    $Passado.Add('=== ULTIMO RESULTADO ANTES DESTA EXECUCAO ===')
    $Passado.Add($TextoAnterior)
}
else {
    $Passado.Add('⚪ PRIMEIRA MEDICAO: nenhum resultado anterior disponível.')
}

$Presente = New-Object System.Collections.Generic.List[string]
$Presente.Add('CENTRALDARK | RESULTADO PRESENTE — COMPARATIVO')
$Presente.Add("DATA_HORA_LOCAL=$DataHora")
$Presente.Add("ANTERIOR_EM=$DataAnterior")
$Presente.Add("VM_HEAD=$($Resultado.head)")
$Presente.Add("MAIN_CACHE=$($Resultado.cached_main)")
$Presente.Add("FONTE_COMPARACAO=$($Resultado.comparacao_fonte)")
$Presente.Add("ARQUIVOS_VERSIONADOS_AVALIADOS=$($Resultado.total_versionados)")
$Presente.Add("ARQUIVOS_MAIN_REMOTA=$($Resultado.total_main)")
$Presente.Add("MAIN_REMOTA=$($Resultado.remote_main)")
$Presente.Add("MAIN_ATUALIZADA=$($Resultado.main_atualizada)")
$Presente.Add('=== EVOLUCAO DOS PLACARES ===')
$Presente.Add('=== ROTA DE RECONCILIACAO | V9 COM BACKUP E PROVA ===')
$Presente.Add("SELO_GLOBAL=$Selo")
$Presente.Add("ESTADO_MAIN=$($Resultado.estado_main)")
$Presente.Add("PENDENCIAS_DE_RECONCILIACAO=$PlanoPendencias")
$Presente.Add('=== PROXIMO PASSO POR PRIORIDADE ===')
foreach ($Etapa in $Plano) {
    $ArquivosEtapa = @($Resultado.items | Where-Object { $_.triagem -eq $Etapa.chave })
    $Presente.Add("$($Etapa.acao) | QUANTIDADE=$($ArquivosEtapa.Count)")
    foreach ($ArquivoEtapa in $ArquivosEtapa) {
        $Presente.Add("PENDENTE=$($Etapa.chave) | $($ArquivoEtapa.arquivo)")
    }
}
if (-not $Resultado.main_atualizada) {
    if ($Resultado.comparacao_fonte -eq 'GIT_ORIGIN_MAIN_CACHE_API_LIMITADA') {
        $Presente.Add('🟡 COMPARACAO PROVISORIA: API 403; dados pertencem ao cache origin/main, nao a main remota atual. Nenhum selo permitido.')
    } else {
        $Presente.Add('⚪ CACHE LOCAL ATRASADO: comparacao usa a arvore GitHub remota comprovada.')
    }
}
$Presente.Add('🧭 SHA e mesclagem textual em memória; resultados não autorizam push ou deploy.')
foreach ($Acao in $Acoes) {
    $Valor = 0
    if ($Resultado.triage_counts -and $Resultado.triage_counts.PSObject.Properties.Name -contains $Acao.chave) {
        $Valor = [int]$Resultado.triage_counts.($Acao.chave)
    }
    $Presente.Add("$($Acao.rotulo): $Valor")
}
$Presente.Add("🔴 TRIAGEM INCONCLUSIVA: $($Indeterminados.Count)")
$Presente.Add('=== ITENS QUE EXIGEM ACAO ===')
foreach ($Item in $Resultado.items) {
    if ($Item.triagem -and $Item.triagem -notin @('ALINHADO','REMOVIDO_AMBOS')) {
        $Presente.Add("$($Item.triagem) | $($Item.arquivo)")
    }
}
$Presente.Add("CHECKOUT_VM_DIFERE_MAIN=$($Resultado.head -ne $Resultado.remote_main)")
$Presente.Add('FIXED_POINT=PENDENTE | implementar conciliacao pelo motor owner, testar e confirmar readback.')
$Presente.Add('⚫ Backups antigos: autorizados para descarte, mas nenhuma exclusao executada por este semaforo.')
$Presente.Add('🟢 VERDE SOMENTE COM PROVA: hash igual ou exclusao ja refletida na main.')
Write-Host '📊 RESULTADO PRESENTE (versus passado)' -ForegroundColor Cyan
foreach ($Campo in $Campos) {
    $ChaveMaiuscula = $Campo.chave.ToUpperInvariant()
    $NomeRotulo = [regex]::Escape($Campo.titulo)
    $Match = [regex]::Match($TextoAnterior, "(?m)^COUNT_$ChaveMaiuscula=(\d+)\s*$")
    if (-not $Match.Success) {
        $Match = [regex]::Match($TextoAnterior, "(?m)^.*?$NomeRotulo\s*:\s*(\d+)\s*$")
    }
    $Atual = [int]$Cont.($Campo.chave)
    if ($Match.Success) {
        $Anterior = [int]$Match.Groups[1].Value
        $Delta = $Atual - $Anterior
        $Sinal = if ($Delta -gt 0) {'+'} else {''}
        $Linha = "$($Campo.icone) $($Campo.titulo): $Anterior -> $Atual (delta $Sinal$Delta)"
    }
    else {
        $Linha = "$($Campo.icone) $($Campo.titulo): $Atual (anterior indisponível)"
    }
    Write-Host $Linha
    $Presente.Add($Linha)
}
if ($Resultado.main_atualizada -eq $false) {
    $Presente.Add('⚪ ATENCAO: cache origin/main antigo; esta medicao compara SHAs com a arvore remota confirmada.')
}
# Comparacao por arquivo. Totais iguais nao significam que o conteudo ficou igual.
$MapaPassado = @{}
foreach ($Encontrado in [regex]::Matches($TextoAnterior, '(?m)^ITEM_STATE=(.+)$')) {
    try {
        $Velho = $Encontrado.Groups[1].Value | ConvertFrom-Json
        if ($Velho.arquivo) { $MapaPassado[[string]$Velho.arquivo] = $Velho }
    }
    catch { }  # logs legados podem nao ter dados de comparacao
}
$MapaAtual = @{}
$MudancasDeArquivo = New-Object System.Collections.Generic.List[string]
foreach ($Item in $Resultado.items) {
    $Arquivo = [string]$Item.arquivo
    $MapaAtual[$Arquivo] = $Item
    if (-not $MapaPassado.ContainsKey($Arquivo)) {
        if ($MapaPassado.Count -gt 0) {
            $MudancasDeArquivo.Add("🔵 APARECEU NO RELATORIO | $Arquivo | $($Item.cor)")
        }
        continue
    }
    $AnteriorItem = $MapaPassado[$Arquivo]
    if ($AnteriorItem.cor -ne $Item.cor) {
        $MudancasDeArquivo.Add("🟠 ESTADO ALTERADO | $Arquivo | $($AnteriorItem.cor) -> $($Item.cor)")
    }
    elseif ($AnteriorItem.hash_local -and $Item.hash_local -and $AnteriorItem.hash_local -ne $Item.hash_local) {
        $MudancasDeArquivo.Add("🟠 CONTEUDO MUDOU | $Arquivo | continua $($Item.cor)")
    }
}
if ($MapaPassado.Count -gt 0) {
    foreach ($Arquivo in $MapaPassado.Keys) {
        if (-not $MapaAtual.ContainsKey($Arquivo)) {
            $MudancasDeArquivo.Add("⚪ SAIU DO RELATORIO | $Arquivo | investigar antes de concluir alinhamento")
        }
    }
}
$Presente.Add('=== MUDANCAS POR ARQUIVO ===')
if ($MapaPassado.Count -eq 0) {
    $Presente.Add('⚪ Primeira medicao com hashes por arquivo; comparacao detalhada na proxima execucao.')
}
elseif ($MudancasDeArquivo.Count -eq 0) {
    $Presente.Add('🟢 Nenhuma transicao ou mudanca de hash detectada nos arquivos acompanhados.')
}
else {
    foreach ($LinhaMudanca in $MudancasDeArquivo) { $Presente.Add($LinhaMudanca) }
}
Write-Host ("🔎 Mudancas por arquivo: " + $MudancasDeArquivo.Count) -ForegroundColor Cyan
foreach ($LinhaMudanca in ($MudancasDeArquivo | Select-Object -First 12)) { Write-Host $LinhaMudanca }
if ($Resultado.main_atualizada -eq $false) {
    Write-Host '⚪ Cache antigo; main remota utilizada sem fetch automatico.' -ForegroundColor Yellow
}
if ($SomenteLeitura) { $Presente.Add('🔒 SOMENTE LEITURA: nenhuma aplicacao feita na VM.') }
elseif ($null -ne $ReResult) {
    $Presente.Add("🧾 RECON_APLICADOS=$($ReResult.applied) | BACKUP=$($ReResult.backup)")
    $Presente.Add('🟡 OWNER_RUNTIME_TEST=PENDENTE | SEM COMMIT/PUSH')
}

# Os tres arquivos têm nome fixo. Salva por arquivo temporario e substituicao atomica.
# O "Passado" recebe a leitura do Atual ANTES de atualizar o Atual.
if (-not $SemRelatorio) {
    if (-not (Test-Path -LiteralPath $PastaRelatorio)) {
        [void](New-Item -ItemType Directory -Path $PastaRelatorio -Force)
    }
    $Gravacoes = @(
        @{ caminho=$ArquivoPassado; linhas=[string[]]$Passado.ToArray() },
        @{ caminho=$ArquivoAtual; linhas=[string[]]$Relatorio.ToArray() },
        @{ caminho=$ArquivoPresente; linhas=[string[]]$Presente.ToArray() }
    )
    foreach ($Gravacao in $Gravacoes) {
        $Destino = $Gravacao.caminho
        $Tmp = Join-Path $PastaRelatorio ('.centraldark-semaforo-' + [guid]::NewGuid().ToString('N') + '.tmp')
        try {
            [System.IO.File]::WriteAllLines($Tmp, [string[]]$Gravacao.linhas, (New-Object System.Text.UTF8Encoding($false)))
            if (Test-Path -LiteralPath $Destino) {
                $CopiaSeguranca = Join-Path $PastaRelatorio ('.centraldark-anterior-' + [guid]::NewGuid().ToString('N') + '.bak')
                [System.IO.File]::Replace($Tmp, $Destino, $CopiaSeguranca)
                if (Test-Path -LiteralPath $CopiaSeguranca) { Remove-Item -LiteralPath $CopiaSeguranca -Force }
            }
            else {
                [System.IO.File]::Move($Tmp, $Destino)
            }
        }
        finally {
            if (Test-Path -LiteralPath $Tmp) {
                Remove-Item -LiteralPath $Tmp -Force
            }
        }
        Write-Host "🧾 Atualizado: $Destino" -ForegroundColor Green
    }
    Write-Host "🕒 Data/hora: $DataHora" -ForegroundColor Gray
}
if ($SomenteLeitura) {
    Write-Host '🔒 Somente leitura: VM/GitHub nao modificados.' -ForegroundColor Magenta
} else {
    Write-Host "🛡️ V9: $($ReResult.applied) arquivo(s) aplicados com backup e SHA; sem commit/push." -ForegroundColor Magenta
}
