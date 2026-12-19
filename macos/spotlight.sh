#!/bin/sh
set -e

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

/System/Library/PrivateFrameworks/SystemAdministration.framework/Resources/activateSettings -u
