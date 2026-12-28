"""Run half of the plugin-catalog identity corpus in a separate CI file."""

import pytest

from tests.hermes_cli.test_plugin_identity_property import (
    _plugins,
    check_plugin_list_readers,
)


@pytest.mark.platforms("posix")  # a mode-000 folder is unreadable only on POSIX
@pytest.mark.parametrize("plugin", _plugins()[1::2])
def test_every_plugin_list_reader_gives_the_loaders_verdict_for_alternate_catalog_entries(
    tmp_path, monkeypatch, plugin, _bundled_manifest_cache,
):
    check_plugin_list_readers(tmp_path, monkeypatch, plugin, _bundled_manifest_cache)
