---
name: centraldark-path-reconciliation
description: Use when reconciling CentralDark paths.
version: 1.0.0
license: internal
metadata:
  hermes:
    category: devops
    tags: [centraldark, forja, path, migration, vps, worktrees, current]
---

# CentralDark Forja path reconciliation

Use this workflow when reconciling CentralDark paths, worktrees, migrations, VPS receipts or runtime bindings. The observed Casa Windows checkout is `F:\CentralDark` (SEGREDO, 16/12/2026), not K:. Read the [canonical SSH/runtime map](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/05-SSH-VPS.md#mapa-current-de-acesso--06122026-bahia) before commands. The actual Hermes config is the file under the measured HERMES_HOME; its `terminal.cwd` and `desktop.repo_scan_roots` point to F:. Keep the path as an observed binding, not a cross-host constant.

## Always-on rules

- Resolve ENVIRONMENT_ROOT through the effective configuration and Git identity before reading, searching, patching or claiming state. K:, K:\CentralDark, E:\CentralDark and old /root/CentralDark bindings are historical or scope-specific unless freshly proven; K: was not mounted in the 16/12 Casa session.
- Preserve historical receipts, worktrees, dirty state and active writers. Correct only current operational consumers with READ_CURRENT → DIFF → TARGETED_PATCH → VERIFY.
- A VPS receipt about Windows migration proves the recorded scope, not Casa disk state, process redirection, Git bindings or runtime execution. Separate UNKNOWN claims; do not promote a plan to PASS.

## Procedure

1. Measure the Casa target in native PowerShell; select the root configured by the existing Hermes profile and verify Git, rather than scanning an arbitrary drive. Example for the observed binding:

```powershell
$root = 'F:\CentralDark'
Test-Path -LiteralPath $root
git -C $root rev-parse --show-toplevel
git -C $root rev-parse HEAD
$origin = git -C $root remote get-url origin
# Verify identity without exposing an embedded credential.
if ($origin -match '[:/]ServerVpss/CentralDark(?:\.git)?
```

   Preserve the existing worktree. A local HEAD may differ from remote MAIN. Do not reset, clean, pull or switch another writer's checkout for a read-only probe. Read config keys selectively; never dump secrets.

2. Measure the authorized VPS target, independently of Casa. From native Windows, reuse the exact `desktop.ssh_path` and protected alias:

```powershell
$ssh = 'C:\Windows\System32\OpenSSH\ssh.exe'
& $ssh -o BatchMode=yes -o ConnectTimeout=8 contabo 'hostname; id -un; pwd'
```

   Expected observed host: vmi3790535; login directory /root is not a repository binding. Resolve the existing container/owner before a repo probe. In the measured Hermes container, the authorized workspace was /opt/data/workspace/CentralDark with user hermes; revalidate container identity and mount first. Do not use the host root or old SSH aliases as a repository fallback. Preserve production and use isolated development worktrees where authorized.

3. Search tracked project text at the selected Git ref, not uncontrolled vendor/cache trees. Use Git grep listing paths first, e.g. on the validated root and pinned revision:

```powershell
git -C $root grep -FIl -e openKylin -e Segredo-VPS -e 'K:\' -e '/root/CentralDark' HEAD -- CentralDark-Core/docs CentralDark-Core/.agents CentralDark-Core/skills
```

   Choose the current remote MAIN ref for a MAIN audit; local HEAD is a different claim. Classify hits around their owners without exposing credentials or reinterpreting a historical receipt as current.

4. Record independent classifications:

```text
OWNER=
PATH_FORMS_FOUND=
PLAN_OR_RECEIPT=PASS|UNKNOWN
CASA_ROOT_READBACK=PASS|UNKNOWN
ACTIVE_PROCESS_REDIRECT=PASS|UNKNOWN
GIT_BINDING_REDIRECT=PASS|UNKNOWN
RUNTIME_REDIRECT=PASS|UNKNOWN
PATH_DRIFT=NONE|HISTORICAL|CURRENT_OPERATIONAL
```

5. Measure runner namespaces and worktrees independently. Discover the actual Git root, use git worktree list, inspect junction/symlink physical targets and existing runner metadata/workFolder within the authorized scope. Do not infer WORKTREES or WORKER_NAMESPACE from a drive letter or assume runner installation is a Git checkout. Patch only the current owner.

6. Verify the effect in the exact target; reread the changed file and remeasure the path and active process when relevant. A document change is not runtime redirection.

## Decision table

| Evidence | Claim allowed |
|---|---|
| VPS text says a migration was planned | Plan/receipt exists |
| Historical copy receipt with hashes | Recorded copy completed in that operation |
| Casa root readback | Current measured path exists |
| Process command line/working directory readback | That process uses the resolved path |
| Git readback matches remote identity and HEAD | That checkout's Git state |
| Only a document mentions an old path | No runtime claim; runtime UNKNOWN |

## Known pitfalls

- Do not append CentralDark to a validated repository root or confuse CentralDark-Core with the monorepo root.
- Do not use Windows commands from a VPS as proof of Casa execution.
- Do not equate old K: worktrees, current F: worktrees, runner namespaces, and container mounts without measurement.
- Do not infer runner checkout from the repository checkout; inspect configured workFolder and workflow paths.
- Do not use stale paths to escape a dirty checkout. Preserve state and report the exact mutation boundary.
- Do not report generic migration completion; distinguish plan, copy receipt, path readback, process redirection, Git binding and runtime proof.
) { 'ORIGIN=ServerVpss/CentralDark' } else { 'ORIGIN_REVALIDATE' }
```

   Preserve the existing worktree. A local HEAD may differ from remote MAIN. Do not reset, clean, pull or switch another writer's checkout for a read-only probe. Read config keys selectively; never dump secrets.

2. Measure the authorized VPS target, independently of Casa. From native Windows, reuse the exact `desktop.ssh_path` and protected alias:

```powershell
$ssh = 'C:\Windows\System32\OpenSSH\ssh.exe'
& $ssh -o BatchMode=yes -o ConnectTimeout=8 contabo 'hostname; id -un; pwd'
```

   Expected observed host: vmi3790535; login directory /root is not a repository binding. Resolve the existing container/owner before a repo probe. In the measured Hermes container, the authorized workspace was /opt/data/workspace/CentralDark with user hermes; revalidate container identity and mount first. Do not use the host root or old SSH aliases as a repository fallback. Preserve production and use isolated development worktrees where authorized.

3. Search tracked project text at the selected Git ref, not uncontrolled vendor/cache trees. Use Git grep listing paths first, e.g. on the validated root and pinned revision:

```powershell
git -C $root grep -FIl -e openKylin -e Segredo-VPS -e 'K:\' -e '/root/CentralDark' HEAD -- CentralDark-Core/docs CentralDark-Core/.agents CentralDark-Core/skills
```

   Choose the current remote MAIN ref for a MAIN audit; local HEAD is a different claim. Classify hits around their owners without exposing credentials or reinterpreting a historical receipt as current.

4. Record independent classifications:

```text
OWNER=
PATH_FORMS_FOUND=
PLAN_OR_RECEIPT=PASS|UNKNOWN
CASA_ROOT_READBACK=PASS|UNKNOWN
ACTIVE_PROCESS_REDIRECT=PASS|UNKNOWN
GIT_BINDING_REDIRECT=PASS|UNKNOWN
RUNTIME_REDIRECT=PASS|UNKNOWN
PATH_DRIFT=NONE|HISTORICAL|CURRENT_OPERATIONAL
```

5. Measure runner namespaces and worktrees independently. Discover the actual Git root, use git worktree list, inspect junction/symlink physical targets and existing runner metadata/workFolder within the authorized scope. Do not infer WORKTREES or WORKER_NAMESPACE from a drive letter or assume runner installation is a Git checkout. Patch only the current owner.

6. Verify the effect in the exact target; reread the changed file and remeasure the path and active process when relevant. A document change is not runtime redirection.

## Decision table

| Evidence | Claim allowed |
|---|---|
| VPS text says a migration was planned | Plan/receipt exists |
| Historical copy receipt with hashes | Recorded copy completed in that operation |
| Casa root readback | Current measured path exists |
| Process command line/working directory readback | That process uses the resolved path |
| Git readback matches remote identity and HEAD | That checkout's Git state |
| Only a document mentions an old path | No runtime claim; runtime UNKNOWN |

## Known pitfalls

- Do not append CentralDark to a validated repository root or confuse CentralDark-Core with the monorepo root.
- Do not use Windows commands from a VPS as proof of Casa execution.
- Do not equate old K: worktrees, current F: worktrees, runner namespaces, and container mounts without measurement.
- Do not infer runner checkout from the repository checkout; inspect configured workFolder and workflow paths.
- Do not use stale paths to escape a dirty checkout. Preserve state and report the exact mutation boundary.
- Do not report generic migration completion; distinguish plan, copy receipt, path readback, process redirection, Git binding and runtime proof.
