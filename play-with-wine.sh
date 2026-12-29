#!/bin/sh
set -eu

game_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)

if ! command -v wine >/dev/null 2>&1; then
  printf '%s\n' "Wine is not installed or is not on PATH."
  exit 1
fi

exec wine start /unix "$game_dir/index.html"
