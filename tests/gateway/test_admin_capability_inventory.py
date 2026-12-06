"""Read-only admin catalog projection: future registrations, failure states and secret boundary."""
import json
import sys
from types import ModuleType, SimpleNamespace as NS

from gateway.session_local_inventory import admin_capability_inventory


def test_inventory_reflects_future_registrations_without_activation(monkeypatch):
    def module(name, **attrs):
        m = ModuleType(name)
        m.__dict__.update(attrs)
        monkeypatch.setitem(sys.modules, name, m)

    declarations = {"base": {"tools": ["terminal", "not_ready"]}}
    registered = [NS(name="terminal", toolset="base")]
    manifests = [
        NS(name="old", source="bundled", kind="standalone", provides_tools=["old_tool"]),
        NS(name="broken", source="user", kind="standalone", provides_tools=[]),
    ]
    plugins = [{"key": "broken", "name": "broken", "source": "user", "error": "fixture-secret", "enabled": False}]

    class ProviderRegistry:
        def list_providers(self):
            return [NS(name="existing_provider")]

    registrar = [("register_browser", "browser_provider", "agent.browser_registry")]
    manager = NS(list_plugins=lambda: plugins,
                 get_portable_mcp_servers=lambda: {"portable": {"command": "fixture-secret"}})
    module("toolsets", TOOLSETS=declarations)
    module("tools.registry", registry=NS(get_all_entries=lambda: registered))
    module("hermes_cli.plugins", get_bundled_plugins_dir=lambda: None, get_plugin_manager=lambda: manager)
    module("hermes_cli.plugins_discovery",
           collect_directory_manifests=lambda: [],
           discover_entrypoint_manifests=lambda: [],
           resolve_manifest_winners=lambda ms: {m.name: m for m in ms},
           scan_directory=lambda *args: manifests, _get_disabled_plugins=lambda: {"old"})
    module("agent.provider_registry", ProviderRegistry=ProviderRegistry)
    module("hermes_cli.plugins_registrars", _SCOPED_PROVIDER_REGISTRARS=registrar)
    module("agent.browser_registry", _registry=ProviderRegistry())
    module("hermes_cli.config", load_config_readonly=lambda: {"mcp_servers": {
        "broken_server": {"url": "http://fixture-secret", "headers": {"Authorization": "fixture-secret"}},
        "disabled_server": {"enabled": False}, "malformed": "oops"}})

    def status(configured):
        assert configured == {"portable": {}, "broken_server": {"url": True}, "disabled_server": {"enabled": False}}
        return [
            {"name": "broken_server", "status": "failed", "error": "fixture-secret"},
            {"name": "disabled_server", "status": "disabled"},
            {"name": "portable", "status": "configured"},
        ]

    module("tools.mcp_tool_discovery", get_mcp_status=status)

    def snapshot():
        result = admin_capability_inventory()
        assert result["failedSections"] == []
        assert result["executionVerified"] is False
        assert "fixture-secret" not in json.dumps(result)
        rows = result["rows"]
        assert len(rows) == len({(r["kind"], r["name"], r["owner"]) for r in rows})
        return {(r["kind"], r["name"]): r["state"] for r in rows}

    a = snapshot()
    assert a[("tool", "terminal")] == "REGISTERED"
    assert a[("tool", "not_ready")] == "DECLARED"
    assert a[("plugin", "old")] == "DISABLED"
    assert a[("plugin", "broken")] == "FAILED"
    assert a[("mcp_server", "broken_server")] == "FAILED"
    assert a[("mcp_server", "disabled_server")] == "DISABLED"
    assert a[("mcp_server", "malformed")] == "UNKNOWN"
    assert a[("provider", "existing_provider")] == "REGISTERED"

    registered.append(NS(name="future_tool", toolset="future_set"))
    manifests.append(NS(name="future_plugin", source="bundled", kind="standalone", provides_tools=["future_declared"]))
    registrar.append(("register_future", "future_adapter", "agent.future_registry"))
    b = snapshot()
    assert b[("tool", "future_tool")] == "REGISTERED"
    assert b[("plugin", "future_plugin")] == "DISCOVERED"
    assert b[("adapter", "future_adapter")] == "DECLARED"
    assert b[("plugin_tool", "future_declared")] == "DECLARED"
