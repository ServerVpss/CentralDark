"""Agent status lines (subagent ``✓ [set n · i/N]`` completions, background-process notices) arrive on other
threads mid-stream. The CLI's ``agent._print_fn`` must park them while a response box is open and release them
at the footer, never between two paragraphs of the reply."""
import os
import re
import sys

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))


def _plain(s: str) -> str:
    return re.sub(r"\x1b\[[0-9;]*m", "", s)


@pytest.fixture
def cli_stub(monkeypatch):
    from cli import HermesCLI
    import cli as climod

    cli = HermesCLI.__new__(HermesCLI)
    cli.show_reasoning = False
    cli.final_response_markdown = "raw"
    cli.show_timestamps = False
    cli._reset_stream_state()
    emitted = []
    monkeypatch.setattr(climod, "_cprint", lambda s: emitted.append(s))
    monkeypatch.setattr(climod, "_terminal_width_for_streaming", lambda: 74)
    monkeypatch.setattr(HermesCLI, "_scrollback_box_width", lambda self: 74)
    return cli, emitted


def test_answer_streams_before_turn_end_after_reasoning(cli_stub):
    """#47116: with show_reasoning on, the reasoning box closes on the first content token so the
    answer streams mid-turn instead of being held until end of turn."""
    cli, emitted = cli_stub
    cli.show_reasoning = True
    cli._stream_reasoning_delta("thinking about it\n")
    cli._stream_delta("First answer line.\n")
    # No _flush_stream(): the line must already be on screen mid-turn.
    lines = [_plain(e) for e in emitted]
    answer = [i for i, l in enumerate(lines) if "First answer line." in l]
    assert answer, lines
    reasoning = next(i for i, l in enumerate(lines) if "thinking about it" in l)
    assert reasoning < answer[0]


def test_late_reasoning_does_not_reopen_box_inside_answer(cli_stub):
    cli, emitted = cli_stub
    cli.show_reasoning = True
    cli._stream_reasoning_delta("early thought\n")
    cli._stream_delta("Answer.\n")
    cli._stream_reasoning_delta("late thought\n")
    cli._flush_stream()
    assert not any("late thought" in _plain(e) for e in emitted), emitted


def test_status_line_waits_for_box_footer(cli_stub):
    cli, emitted = cli_stub
    cli._stream_delta("First paragraph.\n")
    cli._agent_status_print("  ✓ [set 7 · 2/2] worker  (2175.14s)")
    cli._stream_delta("Second paragraph.\n")
    cli._flush_stream()
    lines = [_plain(e) for e in emitted]
    notice = next(i for i, l in enumerate(lines) if "set 7" in l)
    footer = next(i for i, l in enumerate(lines) if l.startswith("╰"))
    second = next(i for i, l in enumerate(lines) if "Second paragraph" in l)
    assert second < footer < notice, lines


def test_status_line_prints_immediately_outside_a_box(cli_stub):
    cli, emitted = cli_stub
    cli._agent_status_print("  ✓ [set 1 · 1/1] worker  (3.0s)")
    assert [_plain(e) for e in emitted] == ["  ✓ [set 1 · 1/1] worker  (3.0s)"]
    assert not getattr(cli, "_held_status_lines", [])


@pytest.mark.parametrize("response, expect_panel", [
    ("Partial answer.", False),  # the streamed text itself: already on screen
    ("Operation interrupted: waiting for model response (3.0s elapsed).", True),  # never streamed
])
def test_interrupted_reply_panel_after_tool_call_boundary(cli_stub, monkeypatch, response, expect_panel):
    """#65666: an interrupted reply streamed before a tool-call boundary reset per-segment stream
    state must not be re-rendered as a Panel, but an unstreamed interrupt status message still is."""
    from types import SimpleNamespace
    import cli as climod

    cli, _ = cli_stub
    printed = []
    monkeypatch.setattr(climod, "ChatConsole", lambda: SimpleNamespace(print=printed.append))
    cli._streamed_text_this_turn = ""
    cli._stream_delta("Partial answer.\n")
    cli._stream_delta(None)  # tool-call boundary: flush + per-segment reset
    cli._last_turn_interrupted = True
    turn = SimpleNamespace(use_streaming_tts=False, box_opened=False,
                           result={"interrupted": True, "final_response": response})
    cli._chat_print_response_panel(turn, response)
    assert bool(printed) is expect_panel, printed


def test_unstreamed_final_reply_after_streamed_segment_still_prints_panel(cli_stub, monkeypatch):
    """#65666 scope: the turn-level streamed record only suppresses the Panel for interrupted results.
    A turn that streamed text A, crossed a tool boundary, then returned an unstreamed final B must
    still render B."""
    from types import SimpleNamespace
    import cli as climod

    cli, _ = cli_stub
    printed = []
    monkeypatch.setattr(climod, "ChatConsole", lambda: SimpleNamespace(print=printed.append))
    cli._streamed_text_this_turn = ""
    cli._stream_delta("Looking that up.\n")
    cli._stream_delta(None)  # tool-call boundary
    cli._last_turn_interrupted = False
    turn = SimpleNamespace(use_streaming_tts=False, box_opened=False,
                           result={"completed": True, "final_response": "Final B"})
    cli._chat_print_response_panel(turn, "Final B")
    assert len(printed) == 1


@pytest.mark.parametrize("status, rgb, expected", [
    ("preflight", "234;179;8", "Compactação preventiva: 207.038 tokens. Limite de 192.000 atingido."),
    ("pre_api", "234;179;8", "Compactação preventiva: 282.520 tokens. Limite próximo."),
    ("progress", "167;139;250", "Espremendo o contexto — preservando a continuidade..."),
    ("heartbeat", "167;139;250", "Espremendo o contexto — resumo em andamento..."),
    ("complete", "74;222;128", "Contexto compactado — retomando a missão."),
])
def test_pt_compaction_palette(monkeypatch, status, rgb, expected):
    import agent.i18n as i18n
    from agent.conversation_compression import (
        PREFLIGHT_COMPRESSION_STATUS_TEMPLATE, PRE_API_COMPRESSION_STATUS_TEMPLATE, COMPACTION_STATUS,
        COMPACTION_HEARTBEAT_STATUS, COMPACTION_DONE_STATUS,
    )
    from hermes_cli import colors
    from hermes_cli.cli_stream_mixin import _present_compaction_status

    monkeypatch.setattr(i18n, "get_language", lambda: "pt")
    monkeypatch.setattr(colors, "should_use_color", lambda: True)
    source = {
        "preflight": PREFLIGHT_COMPRESSION_STATUS_TEMPLATE.format(tokens=207038, threshold=192000),
        "pre_api": PRE_API_COMPRESSION_STATUS_TEMPLATE.format(tokens=282520),
        "progress": COMPACTION_STATUS, "heartbeat": COMPACTION_HEARTBEAT_STATUS,
        "complete": COMPACTION_DONE_STATUS,
    }[status]
    rendered = _present_compaction_status("  " + source)
    assert rendered.startswith("  \033[38;2;" + rgb + "m")
    assert rendered.endswith("\033[0m")
    assert expected in _plain(rendered)


def test_pt_compaction_abort_preserves_diagnostics_and_history(monkeypatch):
    import agent.i18n as i18n
    from hermes_cli import colors
    from hermes_cli.cli_stream_mixin import _present_compaction_status

    monkeypatch.setattr(i18n, "get_language", lambda: "pt")
    monkeypatch.setattr(colors, "should_use_color", lambda: True)
    suffix = (". No messages were dropped — conversation continues unchanged. "
              "Run /compress to retry, or /new to start a fresh session.")
    original = ("⚠ Compression aborted: Context compression summary was truncated (finish_reason=length): "
                "generation hit the output token cap and the summary is incomplete (provider=test model=fixture)"
                + suffix)
    rendered = _present_compaction_status(original).splitlines()
    assert len(rendered) == 3
    assert rendered[0].startswith("\033[38;2;251;191;36m")
    assert "o resumo atingiu o limite de tokens de saída" in rendered[0]
    assert "(finish_reason=length)" in rendered[0]
    assert "(provider=test model=fixture)" in rendered[0]
    assert rendered[0].endswith("\033[0m")
    assert rendered[1] == "\033[38;2;74;222;128m✓ Nenhuma mensagem foi perdida. Conversa preservada integralmente.\033[0m"
    assert "/compress" in rendered[2] and "/new" in rendered[2]
    unknown = _present_compaction_status("⚠ Compression aborted: auth failure" + suffix)
    assert "auth failure" in unknown
    assert "Nenhuma mensagem foi perdida" in unknown


def test_pt_compaction_respects_language_color_policy_and_unrelated_notices(monkeypatch):
    import agent.i18n as i18n
    from agent.conversation_compression import COMPACTION_STATUS, PRE_API_COMPRESSION_STATUS_TEMPLATE
    from hermes_cli import colors
    from hermes_cli.cli_stream_mixin import _present_compaction_status

    monkeypatch.setattr(i18n, "get_language", lambda: "en")
    assert _present_compaction_status(COMPACTION_STATUS) == COMPACTION_STATUS
    pre_api = PRE_API_COMPRESSION_STATUS_TEMPLATE.format(tokens=282520)
    assert _present_compaction_status(pre_api) == pre_api
    monkeypatch.setattr(i18n, "get_language", lambda: "pt")
    monkeypatch.setattr(colors, "should_use_color", lambda: False)
    translated = _present_compaction_status(COMPACTION_STATUS)
    assert "\033[" not in translated and "Espremendo o contexto" in translated
    assert _present_compaction_status("[agent] " + pre_api, log_prefix="[agent] ") == (
        "[agent] 📦 Compactação preventiva: 282.520 tokens. Limite próximo."
    )
    for notice in ("  ✓ [set 1 · 1/1] worker (3.0s)", "⚠ Compression aborted: unrelated notice"):
        assert _present_compaction_status(notice) == notice


def test_pt_compaction_uses_existing_held_status_renderer(monkeypatch):
    import agent.i18n as i18n
    import cli
    from types import SimpleNamespace
    from agent.conversation_compression import COMPACTION_HEARTBEAT_STATUS
    from hermes_cli import colors
    from hermes_cli.cli_stream_mixin import CLIStreamMixin

    monkeypatch.setattr(i18n, "get_language", lambda: "pt")
    monkeypatch.setattr(colors, "should_use_color", lambda: True)
    emitted = []
    monkeypatch.setattr(cli, "_cprint", emitted.append)
    view = CLIStreamMixin()
    view.agent = SimpleNamespace(log_prefix="[agent] ")
    view._stream_box_live = True
    view._agent_status_print("[agent] " + COMPACTION_HEARTBEAT_STATUS)
    assert not emitted
    view._release_held_status_lines()
    assert len(emitted) == 1
    assert emitted[0].startswith("[agent] \033[38;2;167;139;250m")
    assert "resumo em andamento" in emitted[0]
    assert not view._held_status_lines

