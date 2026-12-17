#!/usr/bin/env bash
set -euo pipefail
hit=miss

if command -v node >/dev/null 2>&1; then
  ver="$(node -v 2>/dev/null || true)"
  if [[ "$ver" == v24.* ]]; then
    echo "NODE_HIT=system version=$ver path=$(command -v node)"
    echo "hit=system" >> "$GITHUB_OUTPUT"
    exit 0
  fi
  echo "NODE_PRESENT_NOT_24 version=$ver"
fi

# Official runner's own Node 24 lives outside the noexec work tmpfs.
# Only for explicitly opted-in Node-only jobs on the measured runner.
if [[ "${CENTRALDARK_NODE_ONLY:-false}" == true && "${RUNNER_NAME:-}" == centraldark-runner-contabo-1 && "${RUNNER_ENVIRONMENT:-}" == self-hosted ]]; then
  bundled=/home/runner/externals/node24/bin/node
  if [[ -x "$bundled" ]]; then
    ver="$("$bundled" -v 2>/dev/null || true)"
    if [[ "$ver" == v24.* ]]; then
      echo "${bundled%/node}" >> "$GITHUB_PATH"
      echo "NODE_HIT=runner-bundled version=$ver"
      echo "hit=runner-bundled" >> "$GITHUB_OUTPUT"
      exit 0
    fi
  fi
  echo "::error::Trusted runner bundled Node 24 unavailable; refusing download into noexec tmpfs"
  exit 1
fi

tc="${RUNNER_TOOL_CACHE:-}"
if [[ -z "$tc" && -n "${AGENT_TOOLSDIRECTORY:-}" ]]; then
  tc="$AGENT_TOOLSDIRECTORY"
fi
if [[ -n "$tc" && -d "$tc/node" ]]; then
  # Prefer exact 24.x binary already extracted by setup-node
  while IFS= read -r bin; do
    [[ -z "$bin" ]] && continue
    if "$bin" -v 2>/dev/null | grep -q '^v24\.'; then
      dir="$(cd "$(dirname "$bin")" && pwd)"
      echo "$dir" >> "$GITHUB_PATH"
      echo "NODE_HIT=toolcache path=$bin"
      echo "hit=toolcache" >> "$GITHUB_OUTPUT"
      exit 0
    fi
  done < <(find "$tc/node" -type f -name node 2>/dev/null | head -n 20)
fi

echo "NODE_HIT=miss — setup-node will download once"
echo "hit=miss" >> "$GITHUB_OUTPUT"
