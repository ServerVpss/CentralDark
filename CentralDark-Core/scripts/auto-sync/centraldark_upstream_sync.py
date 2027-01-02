#!/usr/bin/env python3
"""Conservative upstream port: exact preimages, up to ten tested commits per tick.

Run only in a disposable Actions checkout. The installed Hermes is not touched.
The publisher rebuilds the tested index from trusted Git objects, never runs
candidate Python, and only pushes a fast-forward child of the tested MAIN.
"""
import argparse
import os
import re
import subprocess
import sys

UPSTREAM = "https://github.com/NousResearch/hermes-agent.git"
IMPORT = "b1645bc40fa632d9a2abc3f683c8be608e53487f"
SHA = re.compile(r"[0-9a-f]{40}\Z")
PATH = re.compile(r"[A-Za-z0-9_./-]+\.py\Z")
RISK = re.compile(r"auth|credential|secret|token|permission|approval|security|sandbox|subprocess|terminal|shell|exec|hook|update_cmd|mcp|policy|provider", re.I)
MAX_BATCH = 10
ENGINE = ("agent/", "gateway/", "hermes_cli/")
TESTS = ("tests/agent/", "tests/gateway/", "tests/hermes_cli/")
BASELINE_TESTS = ("tests/hermes_cli/test_update_fork_sync_identity.py",
                  "tests/hermes_cli/test_workspace_git_version_cache.py",
                  "CentralDark-Core/scripts/auto-sync/test_centraldark_upstream_sync.py")


def git(*args, data=None, check=True):
    return subprocess.run(["git", "-c", "core.hooksPath=/dev/null", *args],
                          input=data, stdout=subprocess.PIPE,
                          check=check).stdout


def oid(ref):
    value = git("rev-parse", "--verify", ref).decode().strip()
    if not SHA.fullmatch(value):
        raise RuntimeError("invalid Git object ID")
    return value


def ancestor(a, b):
    return subprocess.run(["git", "merge-base", "--is-ancestor", a, b],
                          stdout=subprocess.DEVNULL).returncode == 0


def fetch():
    names = git("remote").decode().splitlines()
    if "upstream" in names:
        if git("remote", "get-url", "upstream").decode().strip() != UPSTREAM:
            raise RuntimeError("unexpected upstream")
    else:
        git("remote", "add", "upstream", UPSTREAM)
    git("config", "remote.upstream.promisor", "true")
    git("config", "remote.upstream.partialclonefilter", "blob:none")
    git("fetch", "--no-tags", "--filter=blob:none", "upstream",
        "+refs/heads/main:refs/remotes/upstream/main")
    head = oid("refs/remotes/upstream/main")
    if not ancestor(IMPORT, head):
        raise RuntimeError("upstream history no longer contains verified import")
    return head


def changes(source):
    parents = git("rev-list", "--parents", "-n", "1", source).decode().split()
    if len(parents) != 2:
        return []
    raw = git("diff-tree", "-r", "--no-commit-id", "--no-renames",
              "--no-abbrev", "--raw", "-z", parents[1], source).split(b"\0")
    rows = []
    for i in range(0, len(raw) - 1, 2):
        oldmode, mode, old, new, status = raw[i].decode().lstrip(":").split()
        try:
            path = raw[i + 1].decode("ascii")
        except UnicodeDecodeError:
            return []
        rows.append((path, oldmode, mode, old, new, status))
    return rows


def allowed(rows):
    if not rows or len(rows) > 12:
        return False
    engine = tests = False
    for path, oldmode, mode, old, new, status in rows:
        if (not PATH.fullmatch(path) or ".." in path.split("/")
                or mode != "100644" or oldmode not in ("100644", "000000")
                or status not in ("A", "M") or RISK.search(path)):
            return False
        if path.startswith(ENGINE):
            engine = True
        elif path.startswith(TESTS) and path.rsplit("/", 1)[-1].startswith("test_"):
            tests = True
        else:
            return False
    return engine and tests


def snapshot(base):
    entries = {}
    for row in git("ls-tree", "-r", "-z", base, "--",
                   "agent", "gateway", "hermes_cli", "tests").split(b"\0"):
        if not row:
            continue
        meta, path = row.split(b"\t", 1)
        mode, kind, blob = meta.decode().split()
        entries[path.decode("utf-8", "surrogateescape")] = (mode, blob)
    return entries


def state(rows, entries):
    before = all(entries.get(p, ("000000", "0" * 40)) == (om, old)
                 for p, om, m, old, new, s in rows)
    after = all(entries.get(p) == (m, new) for p, om, m, old, new, s in rows)
    return "compatible" if before else "present" if after else "divergent"


def recorded(base):
    # Keep the exact manual port and subsequent automation trailers.
    return set(re.findall(r"(?m)^(?:Upstream-Commit: |Upstream: NousResearch/hermes-agent@)([0-9a-f]{40})\s*$",
                          git("log", "--format=%B", "6c431bc24498d054a9733ed130447686921584da^.." + base).decode("utf-8", "replace")))


def advance(entries, rows):
    """Advance only after exact preimages have been verified."""
    if state(rows, entries) != "compatible":
        raise RuntimeError("candidate out of scope or its exact parent blobs differ")
    for path, oldmode, mode, old, new, status in rows:
        entries[path] = (mode, new)


def select(base, upstream):
    entries = snapshot(base)
    done = recorded(base)
    selected = []
    stats = dict(ineligible=0, divergent=0, present=0, eligible=0)
    for source in git("rev-list", "--reverse", "--topo-order", "--no-merges",
                      IMPORT + ".." + upstream).decode().splitlines():
        if source in done:
            stats["present"] += 1
            continue
        rows = changes(source)
        if not allowed(rows):
            stats["ineligible"] += 1
            continue
        classification = state(rows, entries)
        if classification == "compatible":
            advance(entries, rows)
            selected.append(source)
            stats["eligible"] += 1
            if len(selected) == MAX_BATCH:
                break
        else:
            stats[classification] += 1
    print("Selection:", stats, "commits:", len(selected), flush=True)
    return ",".join(selected)


def sources(batch):
    result = batch.split(",")
    if (not 1 <= len(result) <= MAX_BATCH or len(result) != len(set(result))
            or any(not SHA.fullmatch(source) for source in result)):
        raise RuntimeError("invalid upstream batch")
    return result


def compose(base, batch, upstream):
    initial = snapshot(base)
    entries = dict(initial)
    touched = {}
    accepted = sources(batch)
    done = recorded(base)
    # Enforce official topological order as well as exact preimages.
    official = git("rev-list", "--reverse", "--topo-order", "--no-merges",
                   IMPORT + ".." + upstream).decode().splitlines()
    wanted = set(accepted)
    if [source for source in official if source in wanted] != accepted:
        raise RuntimeError("batch is not in official upstream order")
    for source in accepted:
        if source in done:
            raise RuntimeError("upstream commit already recorded")
        rows = changes(source)
        if not allowed(rows):
            raise RuntimeError("candidate outside permitted scope")
        advance(entries, rows)
        for path, oldmode, mode, old, new, status in rows:
            before_mode, before_blob = initial.get(path, ("000000", "0" * 40))
            touched[path] = (path, before_mode, mode, before_blob, new,
                             "A" if before_mode == "000000" else "M")
    # Net-zero paths must not be staged; their tests are already at baseline.
    net = [row for path, row in sorted(touched.items())
           if initial.get(path) != entries[path]]
    if not net:
        raise RuntimeError("batch has no net changes")
    return net


def build(base, source, upstream):
    rows = compose(base, source, upstream)
    git("read-tree", base)
    for path, oldmode, mode, old, new, status in rows:
        git("cat-file", "blob", new)
        git("update-index", "--add", "--cacheinfo", mode + "," + new + "," + path)
    tree = oid(git("write-tree").decode().strip())
    changed = set(git("diff", "--cached", "--name-only", "-z", base).decode().split("\0")) - {""}
    if changed != {row[0] for row in rows}:
        raise RuntimeError("unexpected staged paths")
    for path, oldmode, mode, old, new, status in rows:
        if oid(":" + path) != new:
            raise RuntimeError("postimage mismatch")
    return tree, rows


def output(**values):
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
        for key, value in values.items():
            out.write(f"{key}={value}\n")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("mode", choices=("plan", "test", "publish"))
    p.add_argument("--base", required=True)
    p.add_argument("--source", default="")
    p.add_argument("--tree", default="")
    p.add_argument("--python", default=sys.executable)
    args = p.parse_args()
    if not SHA.fullmatch(args.base) or oid("HEAD") != args.base:
        raise RuntimeError("checkout is not the pinned MAIN")
    if git("status", "--porcelain", "--untracked-files=no"):
        raise RuntimeError("dirty checkout")
    upstream = fetch()
    if args.mode == "plan":
        source = select(args.base, upstream)
        if not source:
            output(source="", tree="", base=args.base)
            return
        tree, _ = build(args.base, source, upstream)
        output(source=source, tree=tree, base=args.base)
        return
    tree, rows = build(args.base, args.source, upstream)
    if tree != args.tree:
        raise RuntimeError("candidate differs from planned tree")
    if args.mode == "test":
        paths = [r[0] for r in rows]
        git("checkout-index", "--force", "--", *paths)
        for path in paths:
            with open(path, "rb") as f:
                compile(f.read(), path, "exec")
        test_paths = {row[0] for source in sources(args.source)
                      for row in changes(source) if row[0].startswith(TESTS)}
        tests = sorted(set(BASELINE_TESTS) | test_paths)
        subprocess.run([args.python, "-m", "pytest", "-q", "--maxfail=1", *tests], check=True)
        return
    # This job never checks out or executes candidate files. A concurrent
    # writer or branch protection rejects the non-forced push.
    current = git("ls-remote", "origin", "refs/heads/main").decode().split()[0]
    if current != args.base:
        raise RuntimeError("MAIN advanced; retry on the next tick")
    msg = ("sync: incorporate tested Hermes upstream batch\n\n"
           + "".join(f"Upstream-Commit: {source}\n" for source in sources(args.source)) +
           f"Tested-Tree: {tree}\n"
           f"Actions-Run: {os.environ['GITHUB_RUN_ID']}\n"
           "Preserved: CentralDark-Core, desktop shell, updater, workflows, dependencies.\n")
    git("config", "user.name", "github-actions[bot]")
    git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com")
    candidate = git("commit-tree", tree, "-p", args.base, "-F", "-", data=msg.encode()).decode().strip()
    git("push", "origin", candidate + ":refs/heads/main")
    if git("ls-remote", "origin", "refs/heads/main").decode().split()[0] != candidate:
        raise RuntimeError("publication readback differs")
    print("Published and verified:", candidate, flush=True)


if __name__ == "__main__":
    main()
