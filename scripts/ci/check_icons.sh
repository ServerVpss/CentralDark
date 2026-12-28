#!/usr/bin/env bash
# Fail when the committed icons differ from what scripts/generate-icons.mjs renders.
#
# On a GitHub Actions runner the whole checkout must be clean afterwards, so the step also
# catches any file an earlier step of the job left behind. Anywhere else the tree is first
# snapshotted into a scratch index and only changes against that snapshot count, so
# uncommitted work is not reported as icon drift and the real index is left alone. A failure
# leaves the regenerated icons in the tree.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/../.."

# The stable Windows originals are an input of the existing Nix icon
# derivation, and the Linux launcher must use the same generated window PNG.
# Check this before expensive rendering or a Nix build; the native Nix
# frontend-icons gate still checks decoded pixels in the built packages.
check_nix_icon_contract() {
    if ! awk '
        /^[[:space:]]*fileset[[:space:]]*=[[:space:]]*lib\.fileset\.unions[[:space:]]*\[/ { in_fileset=1; next }
        in_fileset && /^[[:space:]]*\];/ { in_fileset=0 }
        in_fileset && /^[[:space:]]*\.\.\/assets\/centraldark-windows[[:space:]]*$/ { found=1 }
        END { exit !found }
    ' nix/icons.nix; then
        echo "::error file=nix/icons.nix::Nix icon fileset must include assets/centraldark-windows (64 approved originals)." >&2
        return 1
    fi
    if ! awk '
        /^[[:space:]]*install -m 0644 \$\{generatedIcons\}\/apps\/desktop\/public\/apple-touch-icon\.png[[:space:]]*\\[[:space:]]*$/ { source=1; next }
        source { if ($0 ~ /^[[:space:]]*\$out\/share\/icons\/hicolor\/1024x1024\/apps\/hermes\.png[[:space:]]*$/) found=1; source=0 }
        END { exit !found }
    ' nix/desktop.nix; then
        echo "::error file=nix/desktop.nix::Nix launcher must use the same generated apple-touch-icon.png as the desktop window." >&2
        return 1
    fi
    echo "Nix icon packaging contract: PASS"
}
check_nix_icon_contract
if [ "${1:-}" = --nix-contract-only ]; then
    exit 0
fi

# Build identity recolours the desktop icons; the committed ones carry none.
export HERMES_PAYLOAD_TAG='' HERMES_BUILD_COMMIT=''
if [ "${GITHUB_ACTIONS:-}" = true ]; then
    changed() { git status --porcelain --untracked-files=all; }
else
    # The renderer runs isolated (-I, no PYTHONPATH), so it needs an interpreter that carries
    # Pillow and resvg-py itself: the runtime venv, not the toolchain `python` on PATH. No
    # trailing newline: on Windows print() ends in CRLF, and $(...) strips only the LF.
    HERMES_PYTHON="$(scripts/hermes-python -c \
        'from pathlib import Path; from pm.environments import project_python; print(project_python(Path(".")), end="")')"
    export HERMES_PYTHON
    index="$(mktemp)"
    trap 'rm -f "$index"' EXIT
    cp "$(git rev-parse --git-path index)" "$index"
    export GIT_INDEX_FILE="$index"
    git add -A
    changed() { git ls-files --others --exclude-standard; }
fi
node scripts/generate-icons.mjs
node scripts/generate-icons.mjs --check
if ! git diff --exit-code --stat || [ -n "$(changed)" ]; then
    changed
    echo "::error::Committed icons are stale. Run 'node scripts/generate-icons.mjs' and commit the result."
    exit 1
fi
