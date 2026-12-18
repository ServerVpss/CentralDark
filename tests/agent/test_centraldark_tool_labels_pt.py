"""Human-only label regression; executable with unittest or pytest."""
import re
import unittest
from unittest.mock import patch

from agent import display, i18n
from hermes_cli.cli_modern_layout import tool_row
from tools.tool_labels import labels_for_call


class TestCentralDarkToolLabels(unittest.TestCase):
    def language(self, lang):
        return patch.object(i18n, "_resolve_language", return_value=lang)

    def test_pt_tool_rows(self):
        rows = [
            ("read_file", {"path": "fixture.md"}, "📖", "Lendo arquivos"),
            ("web_search", {"query": "fixture"}, "🔎", "Garimpando na internet"),
            ("web_extract", {"urls": ["https://example.com"]}, "🌐", "Extraindo informações da internet"),
            ("computer_use", {"action": "snapshot"}, "🖥️", "Pilotando a bancada"),
            ("terminal", {"command": "pytest -q"}, "🧪", "Provando o negócio"),
            ("terminal", {"command": "git commit -m fixture"}, "💎", "Cristalizando"),
            ("terminal", {"command": "echo fixture"}, "⚡", "Botando pra torar"),
        ]
        with self.language("pt"), patch.object(display, "_friendly_tool_labels", True):
            for name, args, emoji, label in rows:
                with self.subTest(name=name, args=args):
                    self.assertEqual(display.pt_activity_style(name, args)[:2], (emoji, label))
                    row = re.sub(r"\x1b\[[0-9;]*m", "", tool_row(name, args, 1.2))
                    self.assertTrue(row.startswith(emoji + " " + label), row)
                    self.assertIn(label, display.get_cute_tool_message(name, args, 1.2))
                    self.assertEqual(display.tool_row_emoji(name, args), emoji)

    def test_bridge_labels_and_ids(self):
        with self.language("pt"), patch.object(display, "_friendly_tool_labels", True):
            search = labels_for_call("tool_search", {"queries": ["fixture"]})[0]
            self.assertEqual((search.app, search.action, search.name), ("Garimpando ferramentas", "fixture", "tool_search"))
            for names, action in [([], "0 ferramentas"), (["terminal"], "1 ferramenta"), (["terminal", "read_file"], "2 ferramentas")]:
                item = labels_for_call("tool_describe", {"names": names})[0]
                self.assertEqual((item.app, item.action, item.name), ("Lendo detalhes das ferramentas", action, "tool_describe"))
                self.assertEqual(item.emoji, "📚")
            item = labels_for_call("tool_call", {"name": "computer_use", "arguments": {"action": "snapshot"}})[0]
            self.assertEqual((item.app, item.emoji, item.name), ("Pilotando a bancada", "🖥️", "computer_use"))

    def test_english_and_raw_mode(self):
        with self.language("en"), patch.object(display, "_friendly_tool_labels", True):
            self.assertIsNone(display.pt_activity_style("computer_use", {}))
            self.assertEqual(labels_for_call("tool_search", {"queries": ["fixture"]})[0].app, "Searching tools")
            item = labels_for_call("tool_describe", {"names": ["terminal"]})[0]
            self.assertEqual((item.app, item.action), ("Reading tool details", "1 tool"))
            self.assertEqual(item.emoji, "📖")
        with self.language("pt"), patch.object(display, "_friendly_tool_labels", False):
            self.assertIsNone(display.pt_activity_style("computer_use", {}))
            self.assertIsNone(display.get_tool_verb("computer_use"))


if __name__ == "__main__":
    unittest.main()
