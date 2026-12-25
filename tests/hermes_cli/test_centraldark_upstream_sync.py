"""Tests for the exact-preimage upstream integration contract."""
import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location(
    "cd_upstream", Path(__file__).resolve().parents[2] / "scripts/ci/centraldark_upstream_sync.py")
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)


def row(path, old="1" * 40, new="2" * 40, status="M", oldmode="100644", mode="100644"):
    return (path, oldmode, mode, old, new, status)


def pair():
    return [row("agent/display.py"), row("tests/agent/test_display.py")]


def test_exact_parent_and_postimage():
    rows = pair()
    assert sync.allowed(rows)
    assert sync.state(rows, {r[0]: (r[1], r[3]) for r in rows}) == "compatible"
    assert sync.state(rows, {r[0]: (r[2], r[4]) for r in rows}) == "present"
    assert sync.state(rows, {rows[0][0]: ("100644", "3" * 40)}) == "divergent"


def test_protect_shell_workflow_and_updater():
    for path in ("CentralDark-Core/identity.py", "apps/desktop/shell.py",
                 ".github/workflows/change.py", "hermes_cli/update_cmd_git.py",
                 "gateway/auth.py", "agent/../outside.py"):
        assert not sync.allowed(pair() + [row(path)])
    assert not sync.allowed(pair() + [row("agent/link.py", mode="120000")])
    assert not sync.allowed(pair() + [row("agent/deleted.py", status="D")])
    assert not sync.allowed([row("agent/display.py")])


def test_added_test_and_mixed_state():
    rows = [row("agent/display.py"),
            row("tests/agent/test_new.py", old="0" * 40, oldmode="000000", status="A")]
    assert sync.allowed(rows)
    assert sync.state(rows, {rows[0][0]: ("100644", "1" * 40)}) == "compatible"
    assert sync.state(rows, {rows[0][0]: ("100644", "2" * 40)}) == "divergent"

def test_batch_advances_exact_preimages():
    first = pair()
    entries = {r[0]: (r[1], r[3]) for r in first}
    sync.advance(entries, first)
    second = [row("agent/display.py", old="2"*40, new="3"*40),
              row("tests/agent/test_display.py", old="2"*40, new="3"*40)]
    sync.advance(entries, second)
    assert entries["agent/display.py"] == ("100644", "3"*40)
    try:
        sync.advance(entries, first)
    except RuntimeError:
        pass
    else:
        raise AssertionError("stale preimage accepted")


def test_batch_rejects_invalid_lists():
    good = ",".join(f"{i:040x}" for i in range(sync.MAX_BATCH))
    assert len(sync.sources(good)) == sync.MAX_BATCH
    for bad in ("", "not-sha", "1"*40 + "," + "1"*40,
                good + "," + "f"*40):
        try:
            sync.sources(bad)
        except RuntimeError:
            pass
        else:
            raise AssertionError("invalid batch accepted")


def test_compose_orders_and_preserves_net_changes():
    a, b = "a"*40, "b"*40
    first = pair()
    second = [row("agent/display.py", old="2"*40, new="3"*40),
              row("tests/agent/test_display.py", old="2"*40, new="3"*40)]
    original = {name: getattr(sync, name)
                for name in ("snapshot", "recorded", "git", "changes")}
    try:
        sync.snapshot = lambda base: {r[0]: (r[1], r[3]) for r in first}
        sync.recorded = lambda base: set()
        sync.git = lambda *args: (a + "\n" + b + "\n").encode()
        sync.changes = lambda source: {a: first, b: second}[source]
        assert sync.select("base", "upstream") == a + "," + b
        result = sync.compose("base", a + "," + b, "upstream")
        assert len(result) == 2
        assert all(r[3] == "1"*40 and r[4] == "3"*40 for r in result)
        for invalid in (b + "," + a, b):
            try:
                sync.compose("base", invalid, "upstream")
            except RuntimeError:
                pass
            else:
                raise AssertionError("invalid order or missing preimage accepted")
    finally:
        for name, value in original.items():
            setattr(sync, name, value)
