#!/bin/sh
set -e

dockutil --remove all --no-restart

dockutil --add /Applications/Ghostty.app --no-restart
dockutil --add "/Applications/Google Chrome.app" --no-restart
dockutil --add "/Applications/Visual Studio Code.app" --no-restart
dockutil --add '' --type small-spacer --section apps --no-restart
dockutil --add /Applications/Todoist.app --no-restart
dockutil --add /System/Applications/Calendar.app --no-restart
dockutil --add /System/Applications/Mail.app --no-restart
dockutil --add '' --type small-spacer --section apps --no-restart
dockutil --add /System/Applications/Messages.app --no-restart
dockutil --add /Applications/Discord.app --no-restart
dockutil --add /Applications/Spotify.app --no-restart

killall Dock
