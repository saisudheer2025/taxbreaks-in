#!/usr/bin/env bash
set -euo pipefail

# Zero-network local installer for TaxCode India skills (.agents/skills)
# Usage: ./install.sh [--project <path>]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_SKILLS="$SCRIPT_DIR/.agents/skills"

if [ ! -d "$SRC_SKILLS" ]; then
  echo "Error: $SRC_SKILLS not found." >&2
  exit 1
fi

TARGET_PROJECT=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --project)
      TARGET_PROJECT="${2:-}"
      shift 2
      ;;
    *)
      echo "Unknown option: $1" >&2
      echo "Usage: ./install.sh [--project <path>]" >&2
      exit 1
      ;;
  esac
done

install_into() {
  local dest="$1"
  mkdir -p "$dest"
  cp -R "$SRC_SKILLS"/. "$dest"/
  echo "Installed TaxCode India skills into $dest"
}

if [ -n "$TARGET_PROJECT" ]; then
  install_into "$TARGET_PROJECT/.agents/skills"
  install_into "$TARGET_PROJECT/.claude/skills"
else
  install_into "$HOME/.claude/skills"
  install_into "$HOME/.codex/skills"
  install_into "$HOME/.agents/skills"
fi

echo "Done. Run 'npm run tax:cli -- self-test' inside the repo to verify deterministic tax math."
