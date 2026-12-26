#!/bin/sh
# Builds the place file and plays it with a simulated player. Needs rojo and lune.
set -e
cd "$(dirname "$0")/.."
mkdir -p build
rojo build -o build/AnythingToDeclare.rbxl
lune run tests/run.luau build/AnythingToDeclare.rbxl "$@"
