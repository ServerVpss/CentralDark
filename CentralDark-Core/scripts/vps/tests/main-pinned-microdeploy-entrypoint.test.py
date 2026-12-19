#!/usr/bin/env python3
"""Entrypoint integration with isolated command doubles; no Docker daemon.

#OBSERVACOES# @owner: MCP deploy | @doc_ref: apps/modulos/mcp/README.md
@last_updated: 2026-12-19T00:45:16Z | @implementado: rollback de 24 e alvo incorreto.
@pendente: replay autenticado e prova do runtime.
"""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

ENTRY = Path(__file__).resolve().parents[1] / "main-pinned-microdeploy.sh"
SHA = "729fdcf02e1fbdb5e931ef436e2eb7bc92fc4e54"
UNITS = """config desktop-pairing-config device-pairing events index mcp-server
modes/admin/tools/admin-git oauth sessions tool-result-envelope
tools/aprendizado/aprendizado tools/casa/casa-private tools/core/mcp-admin
tools/core/mcp-policy tools/deploy/centraldark-capabilities tools/deploy/deploy
tools/github/github-write tools/github/github tools/vps/vps-lazy""".split()
FILES = [f"apps/modulos/mcp/{kind}/{unit}.js" for unit in UNITS for kind in ("src", "dist")]
FILES += [f"apps/modulos/mcp/dist/{unit}.js.map" for unit in ("index", "device-pairing")]
CHANGED_SRC = {"index", "tools/casa/casa-private", "tools/core/mcp-admin"}

MOCK = r'''#!/usr/bin/env python3
import json, os, pathlib, shutil, sys
name = pathlib.Path(sys.argv[0]).name
a = sys.argv[1:]
root = pathlib.Path(os.environ["FIXTURE"])
scratch = root / "scratch"
sha = os.environ["PIN"]
def log(*args):
    with (root / "calls").open("a") as f: f.write(json.dumps(args) + "\n")
if name == "git":
    if a[:1] == ["-C"]: a = a[2:]
    if a[:2] == ["rev-parse", "--show-toplevel"]: print(scratch)
    elif a[:2] == ["rev-parse", "origin/main"] or a[:2] == ["rev-parse", "HEAD"]: print(sha)
    elif a[:2] == ["worktree", "list"]: print("worktree " + str(scratch))
    elif a[:1] == ["show"]:
        sys.stdout.buffer.write((scratch / a[1].split(":", 1)[1]).read_bytes())
    elif a[:1] in (["fetch"], ["merge-base"], ["status"], ["cat-file"]): pass
    elif a[:2] == ["rev-parse", "--is-inside-work-tree"]: print("true")
    else: raise SystemExit("unexpected git " + repr(a))
elif name == "node":
    pass
elif name == "curl":
    print('{"tools":[]}')
elif name == "docker":
    log(*a)
    if a[0] == "inspect":
        if "-f" in a:
            print({"{{.Id}}":"container-id", "{{.Image}}":"image-id",
                   "{{.Config.Image}}":"centraldark/mcp:prod-device-dispatch",
                   "{{.State.Pid}}":"123", "{{.State.Running}}":"true"}[a[2]])
        else:
            labels = {"com.docker.compose.project":"centraldark_centraldark-mcp-commander",
                      "com.docker.compose.service":"mcp"}
            if os.environ.get("WRONG_CONTAINER") == "1": labels["com.docker.compose.service"] = "other"
            print(json.dumps([{"Id":"container-id","Image":"image-id","State":{"Running":True},
                "Config":{"Image":"centraldark/mcp:prod-device-dispatch","WorkingDir":"/app/CentralDark-Core/apps/modulos/mcp",
                          "Cmd":["node","dist/index.js"],"Labels":labels},
                "HostConfig":{},"Mounts":[],"NetworkSettings":{"Ports":{"9100/tcp":[{"HostIp":"127.0.0.1","HostPort":"9100"}]}}}]))
    elif a[0] == "exec":
        cmd = a[2:]
        if cmd[:2] == ["sh", "-c"]: print("FULL")
        else:
            path = cmd[2] if cmd[0] == "test" else cmd[1]
            p = root / "runtime" / path.removeprefix("/app/CentralDark-Core/apps/modulos/mcp/")
            if cmd[0] == "test": sys.exit(0 if p.exists() else 1)
            if cmd[0] == "sha256sum":
                import hashlib
                print(hashlib.sha256(p.read_bytes()).hexdigest(), p)
            else: raise SystemExit("unexpected exec " + repr(cmd))
    elif a[0] == "cp":
        src, dst = a[2:]
        def mapped(p):
            return root / "runtime" / p.split(":",1)[1].removeprefix("/app/CentralDark-Core/apps/modulos/mcp/") if ":" in p else pathlib.Path(p)
        if src.startswith(str(scratch)):
            count = root / "promotions"
            n = int(count.read_text()) + 1 if count.exists() else 1
            count.write_text(str(n))
            if n == 8: sys.exit(1)
        shutil.copyfile(mapped(src), mapped(dst))
    elif a[0] == "restart": pass
    else: raise SystemExit("unexpected docker " + repr(a))
else: raise SystemExit("unexpected command " + name)
'''


class EntrypointTest(unittest.TestCase):
    def run_case(self, wrong=False):
        with tempfile.TemporaryDirectory(prefix="microdeploy-entrypoint-") as tmp:
            root = Path(tmp)
            repo, scratch, runtime, binpath = (root / x for x in ("repo", "scratch", "runtime", "bin"))
            for p in (repo, scratch, runtime, binpath):
                p.mkdir()
            mock = binpath / "mock"
            mock.write_text(MOCK)
            mock.chmod(0o755)
            for name in ("git", "docker", "node", "curl"):
                (binpath / name).symlink_to(mock)
            tsc = repo / "CentralDark-Core/apps/modulos/mcp/node_modules/.bin/tsc"
            tsc.parent.mkdir(parents=True)
            tsc.write_text('#!/bin/sh\nwhile [ "$#" -gt 0 ]; do if [ "$1" = "--outDir" ]; then out="$2"; shift 2; else shift; fi; done\ncp -a "$FIXTURE/scratch/CentralDark-Core/apps/modulos/mcp/dist/." "$out/"\n')
            tsc.chmod(0o755)
            baseline = {}
            for rel in FILES:
                short = rel.removeprefix("apps/modulos/mcp/")
                target = runtime / short
                source = scratch / "CentralDark-Core" / rel
                target.parent.mkdir(parents=True, exist_ok=True)
                source.parent.mkdir(parents=True, exist_ok=True)
                original = ("original:" + rel + "\n").encode()
                target.write_bytes(original)
                unit = short.removeprefix("src/").removesuffix(".js")
                source.write_bytes(original if short.startswith("src/") and unit not in CHANGED_SRC else ("candidate:" + rel + "\n").encode())
                baseline[rel] = hashlib.sha256(original).hexdigest()
            env = os.environ.copy()
            env.update(PATH=str(binpath) + os.pathsep + os.environ["PATH"], FIXTURE=str(root), PIN=SHA,
                       CENTRALDARK_REPO=str(repo), CENTRALDARK_SCRATCH=str(scratch),
                       CENTRALDARK_FASTPATH_LOCK=str(root / "lock"), CENTRALDARK_FASTPATH_BACKUP_ROOT=str(root / "backups"),
                       CENTRALDARK_TMP_ROOT=str(root / "tmp"), WRONG_CONTAINER=str(int(wrong)))
            args = ["bash", str(ENTRY), "--owner", "mcp", "--source", SHA]
            for rel in FILES:
                args.extend(["--file", rel])
            result = subprocess.run(args, env=env, text=True, capture_output=True)
            calls = [json.loads(x) for x in (root / "calls").read_text().splitlines()]
            if wrong:
                self.assertEqual(result.returncode, 33, result.stdout + result.stderr)
                self.assertIn("MCP_GATEWAY_BINDING_MISMATCH", result.stdout)
                self.assertFalse(any(c[0] in ("cp", "restart") for c in calls))
                self.assertFalse(list((repo / "logs").glob("**/*.json")))
                return
            self.assertEqual(result.returncode, 41, result.stdout + result.stderr)
            self.assertIn("ROLLBACK_STATE=PASS", result.stdout)
            receipts = list((repo / "logs/receipts").glob("*.json"))
            self.assertEqual(len(receipts), 1)
            receipt = json.loads(receipts[0].read_text())
            self.assertEqual((receipt["result"], receipt["failure_phase"], receipt["rollback_state"]), ("FAIL", "promotion", "PASS"))
            self.assertEqual((len(receipt["fileset"]), len(receipt["runtime_fileset"]), len(receipt["source_only_fileset"])), (40, 24, 16))
            copies = [c for c in calls if c[0] == "cp"]
            restores = [c for c in copies if c[2].startswith(str(root / "backups"))]
            self.assertEqual(len(restores), 24)
            self.assertEqual(int((root / "promotions").read_text()), 8)
            self.assertFalse(any(c[0] == "restart" for c in calls))
            for rel in FILES:
                self.assertEqual(hashlib.sha256((runtime / rel.removeprefix("apps/modulos/mcp/")).read_bytes()).hexdigest(), baseline[rel], rel)
            self.assertEqual({c[3].split(":", 1)[1] for c in restores},
                             {"/app/CentralDark-Core/" + rel for rel in receipt["runtime_fileset"]})

    def test_partial_promotion_rolls_back_all_24(self):
        self.run_case()

    def test_wrong_container_blocked_before_mutation(self):
        self.run_case(wrong=True)


if __name__ == "__main__":
    unittest.main()
