#!/usr/bin/env bash
set -euo pipefail

ORG="${COLLECTORS_ORG:-gasolinaradar}"
BRANCH="${COLLECTORS_BRANCH:-main}"

REPOS=(
  miterd-collector
  miteco-collector
  dgeg-collector
  plenergy-collector
  dgtEv-collector
  bonarea-collector
  andorra-collector
  repsol-collector
  ocm-collector
  ballenoil-collector
  collectors
)

dry_run=0
skip_tests=0
only=()

usage() {
  cat <<USAGE
Usage: scripts/publish-all.sh [--dry-run] [--skip-tests] [--only repo[,repo...]]

Clones the latest origin/${BRANCH} of every collector into a temp directory,
runs its tests and publishes it to npm when its version is not on npm yet.
The aggregator (collectors) is always published last.

  --dry-run      do everything except the final npm publish
  --skip-tests   skip npm ci / npm test and the prepublishOnly hook
  --only a,b     limit to the given repos
USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run) dry_run=1 ;;
    --skip-tests) skip_tests=1 ;;
    --only) shift; IFS=',' read -r -a only <<<"${1:-}" ;;
    -h|--help) usage; exit 0 ;;
    *) usage; exit 1 ;;
  esac
  shift
done

if [[ $dry_run -eq 0 ]]; then
  if ! npm whoami >/dev/null 2>&1; then
    echo "Not logged in to npm: run 'npm login' first." >&2
    if grep -qi microsoft /proc/version 2>/dev/null; then
      echo "Running inside WSL: it uses its own npm and ~/.npmrc, so a login done in Windows is not visible here. Run 'npm login' from this same WSL shell." >&2
    elif [[ -n "${WINDIR:-}" || "$(uname -s)" == MINGW* || "$(uname -s)" == MSYS* ]]; then
      echo "If you logged in from PowerShell, 'bash' may be resolving to WSL. Run this script from Git Bash or from a WSL shell where you ran 'npm login'." >&2
    fi
    exit 1
  fi
fi

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

published=()
skipped=()
failed=()

selected() {
  [[ ${#only[@]} -eq 0 ]] && return 0
  local r
  for r in "${only[@]}"; do [[ "$r" == "$1" ]] && return 0; done
  return 1
}

publish_repo() {
  local repo="$1" dir="$work/$1"
  git clone --quiet --depth 1 --branch "$BRANCH" "https://github.com/$ORG/$repo.git" "$dir" || return 1
  local name version sha
  name="$(node -p "require('$dir/package.json').name")" || return 1
  version="$(node -p "require('$dir/package.json').version")" || return 1
  sha="$(git -C "$dir" rev-parse --short HEAD)" || return 1

  if npm view "$name@$version" version >/dev/null 2>&1; then
    echo "-- $name@$version already on npm, skipping ($sha)"
    skipped+=("$name@$version")
    return 0
  fi

  local publish_flags=()
  if [[ $skip_tests -eq 1 ]]; then
    publish_flags+=(--ignore-scripts)
  else
    (cd "$dir" && npm ci --silent && npm test --silent) || return 1
  fi

  if [[ $dry_run -eq 1 ]]; then
    echo "-- $name@$version would be published ($sha)"
    (cd "$dir" && npm publish --dry-run "${publish_flags[@]}" >/dev/null) || return 1
  else
    (cd "$dir" && npm publish "${publish_flags[@]}") || return 1
    echo "-- $name@$version published ($sha)"
  fi
  published+=("$name@$version")
}

for repo in "${REPOS[@]}"; do
  selected "$repo" || continue
  echo "== $repo"
  if ! publish_repo "$repo"; then
    echo "!! $repo failed" >&2
    failed+=("$repo")
    if [[ "$repo" != "collectors" ]]; then
      echo "Stopping before the aggregator is published." >&2
      break
    fi
  fi
done

echo
echo "$([[ $dry_run -eq 1 ]] && echo "Would publish" || echo "Published"): ${published[*]:-none}"
echo "Skipped:   ${skipped[*]:-none}"
echo "Failed:    ${failed[*]:-none}"
[[ ${#failed[@]} -eq 0 ]]
