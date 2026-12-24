#!/bin/sh
set -e

dockutil --remove all --no-restart

dockutil --add /Applications/Ghostty.app --no-restart
dockutil --add /Applications/Firefox.app --no-restart
dockutil --add "/Applications/Visual Studio Code.app" --no-restart
dockutil --add '' --type small-spacer --section apps --no-restart
dockutil --add /Applications/Todoist.app --no-restart
dockutil --add /System/Applications/Calendar.app --no-restart
dockutil --add /System/Applications/Mail.app --no-restart
dockutil --add '' --type small-spacer --section apps --no-restart
dockutil --add /System/Applications/Messages.app --no-restart
dockutil --add /System/Applications/Photos.app --no-restart
dockutil --add /Applications/Spotify.app --no-restart
dockutil --add "$HOME/Downloads" --view auto --display stack --sort dateadded --no-restart

defaults write com.apple.dock tilesize -int 54
defaults write com.apple.dock magnification -bool true
defaults write com.apple.dock largesize -int 72

killall Dock
