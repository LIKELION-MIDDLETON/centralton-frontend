#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
patch_path="$project_root/scripts/cocoapods-utf8-output.rb"
runtime_patch="${TMPDIR:-/private/tmp}/centralton-cocoapods-utf8-output.rb"

cp "$patch_path" "$runtime_patch"

cd "$project_root/ios"
export LANG=en_US.UTF-8
export LC_ALL=en_US.UTF-8
export RUBYOPT="-r$runtime_patch${RUBYOPT:+ $RUBYOPT}"

exec pod install "$@"
