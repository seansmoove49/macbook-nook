#!/bin/sh
set -e

if pgrep -xq Mos; then
  osascript -e 'tell application id "com.caldis.Mos" to quit'
  while pgrep -xq Mos; do sleep 1; done
fi

defaults write com.caldis.Mos optionsExist -string optionsExist
defaults write com.caldis.Mos smooth -bool true
defaults write com.caldis.Mos smoothVertical -bool true
defaults write com.caldis.Mos smoothHorizontal -bool true
defaults write com.caldis.Mos reverse -bool true
defaults write com.caldis.Mos reverseVertical -bool true
defaults write com.caldis.Mos reverseHorizontal -bool true
defaults write com.caldis.Mos step -float 33.6
defaults write com.caldis.Mos speed -float 2.7
defaults write com.caldis.Mos duration -float 4.35
defaults write com.caldis.Mos updateCheckOnAppStart -bool true
defaults write com.caldis.Mos SUEnableAutomaticChecks -bool true
defaults write com.caldis.Mos SUAutomaticallyUpdate -bool true

keyboard() {
  printf '{"type":"keyboard","code":%s}' "$1"
}

data() {
  defaults write com.caldis.Mos "$1" -data "$(printf '%s' "$2" | xxd -p | tr -d '\n')"
}

data dash "$(keyboard 58)"
data toggle "$(keyboard 56)"
data block "$(keyboard 55)"

data applications "$(cat <<JSON
[{"path":"/Applications/Ghostty.app/Contents/MacOS/ghostty","displayName":"","inherit":false,"scroll":{"smooth":false,"smoothVertical":true,"smoothHorizontal":true,"smoothSimTrackpad":false,"reverse":true,"reverseVertical":true,"reverseHorizontal":true,"step":33.6,"speed":1.5,"duration":2,"deadZone":1,"dash":$(keyboard 58),"toggle":$(keyboard 56),"block":$(keyboard 55)}}]
JSON
)"

open -a Mos
