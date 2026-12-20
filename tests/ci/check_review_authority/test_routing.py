"""Counterproof for inherited review routing, without GitHub mutations."""

from scripts.ci.check_review_authority import check, owner_errors, workflow_errors


def test_rejects_untrusted_or_missing_owner():
    rules = """# @NousResearch/hermes-agent-core
/.github/ @segredounlock
/scripts/ci/ @segredounlock @NousResearch/hermes-agent-core
/tests/
/website/ @unknown-reviewer
"""
    assert list(owner_errors(rules)) == [
        ".github/CODEOWNERS:3: unverified or missing review owner",
        ".github/CODEOWNERS:4: unverified or missing review owner",
        ".github/CODEOWNERS:5: unverified or missing review owner",
    ]


def test_keeps_upstream_source_and_rejects_team_reference():
    workflow = """# @NousResearch/hermes-agent-core documented in old receipts
if: github.repository == 'NousResearch/hermes-agent'
uses: NousResearch/hermes-agent/.github/workflows/build.yml@main
team_reviewers: ['hermes-agent-core']
run: gh api orgs/NousResearch/teams/example
"""
    assert list(workflow_errors(workflow, "ci.yml")) == [
        "ci.yml:4: upstream administrative review reference",
        "ci.yml:5: upstream administrative review reference",
    ]


def test_root_routing_is_required_and_nested_owner_is_not_the_root(tmp_path):
    folder = tmp_path / "CentralDark-Core/.github"
    folder.mkdir(parents=True)
    (folder / "CODEOWNERS").write_text("* @ServerVpss\n", encoding="utf-8")
    assert check(tmp_path) == [".github/CODEOWNERS: could not read active review routing"]
    root = tmp_path / ".github"
    root.mkdir()
    (root / "CODEOWNERS").write_text("/.github/ @segredounlock\n", encoding="utf-8")
    assert check(tmp_path) == []


def test_core_workflow_and_composite_action_are_in_scope(tmp_path):
    owners = tmp_path / ".github"
    owners.mkdir()
    (owners / "CODEOWNERS").write_text("/.github/ @segredounlock\n", encoding="utf-8")
    core = tmp_path / "CentralDark-Core/.github/workflows"
    core.mkdir(parents=True)
    (core / "review.yaml").write_text("team_reviewers: ['NousResearch/hermes-agent-core']\n", encoding="utf-8")
    action = owners / "actions/check"
    action.mkdir(parents=True)
    (action / "action.yml").write_text("run: echo hermes-agent-core\n", encoding="utf-8")
    assert check(tmp_path) == [
        ".github/actions/check/action.yml:1: upstream administrative review reference",
        "CentralDark-Core/.github/workflows/review.yaml:1: upstream administrative review reference",
    ]
