#!/bin/sh
set -e

add() {
  osascript -e "tell application \"System Events\" to make login item at end with properties {path:\"$1\", hidden:false}" >/dev/null
}

add "/Applications/Hammerspoon 2.app"
add /Applications/Mos.app
add /Applications/Tailscale.app
