#!/bin/sh
# Turn off Spotlight's Command+Space so Raycast can use it.
#
# Then set the key in Raycast by hand: Settings > General > Raycast Hotkey.
# Writing raycastGlobalHotkey with `defaults` does not work: Raycast ignores it.
set -e

# 64 is "Show Spotlight search". 32, 49, 1048576 mean Command+Space.
defaults write com.apple.symbolichotkeys AppleSymbolicHotKeys -dict-add 64 '
<dict>
  <key>enabled</key><false/>
  <key>value</key>
  <dict>
    <key>type</key><string>standard</string>
    <key>parameters</key>
    <array><integer>32</integer><integer>49</integer><integer>1048576</integer></array>
  </dict>
</dict>'

# Apply it now, without logging out.
/System/Library/PrivateFrameworks/SystemAdministration.framework/Resources/activateSettings -u
