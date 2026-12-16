-- App hotkeys: press once to show the app, press again to hide it.
-- To change one, edit this list and save. The config reloads by itself.
-- Find an app's ID with: osascript -e 'id of app "Spotify"'
local mods = { "cmd" }
local apps = {
  ["1"] = "com.google.Chrome",
  ["2"] = "com.mitchellh.ghostty",
  ["3"] = "com.anthropic.claudefordesktop",
  ["4"] = "com.apple.MobileSMS", -- Messages
}

-- Lets the `hs` command-line tool reload and test this config.
require("hs.ipc")

function toggleApp(id)
  local front = hs.application.frontmostApplication()
  if front and front:bundleID() == id then
    front:hide()
  else
    hs.application.launchOrFocusByBundleID(id)
  end
end

for key, id in pairs(apps) do
  hs.hotkey.bind(mods, key, function() toggleApp(id) end)
end

-- Watch the real folder, since init.lua may be a link into macbook-nook.
-- Kept global so Lua does not clean it up.
local realConfig = hs.fs.pathToAbsolute(hs.configdir .. "/init.lua")
configWatcher = hs.pathwatcher.new(realConfig:match("^(.*)/"), function(files)
  for _, file in pairs(files) do
    if file:sub(-4) == ".lua" then hs.reload() return end
  end
end):start()
