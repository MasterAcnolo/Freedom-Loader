#!/bin/sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
RESOURCES_DIR=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)

export FREEDOM_LOADER_PACKAGED=1
export FREEDOM_LOADER_HEADLESS=1
export FREEDOM_LOADER_RESOURCES="$RESOURCES_DIR"

exec "$SCRIPT_DIR/node" "$RESOURCES_DIR/app.asar.unpacked/headless.js" "$@"
