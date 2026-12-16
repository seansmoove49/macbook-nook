-- Command+1 to Command+9 open the apps in the Dock, left to right.
-- Press once to show the app, press again to hide it.
-- Finder and the blank spacers are not counted. Rearrange the Dock and the
-- numbers follow.

-- Lets the `hs` command-line tool reload and test this config.
require("hs.ipc")

-- Show an app. If it had no window yet, make its new one fill the screen.
-- Windows that are already open keep their size.
function showApp(id)
  local app = hs.application.get(id)
  local hadWindow = app and #app:allWindows() > 0
  hs.application.launchOrFocusByBundleID(id)
  if hadWindow then return end

  local tries = 0
  openTimers = openTimers or {}
  if openTimers[id] then openTimers[id]:stop() end
  openTimers[id] = hs.timer.doEvery(0.3, function()
    tries = tries + 1
    local opened = hs.application.get(id)
    local window = opened and opened:mainWindow()
    if window and window:isStandard() then window:maximize(0) end
    if (window and window:isStandard()) or tries >= 50 then openTimers[id]:stop() end
  end)
end

function toggleApp(id)
  local front = hs.application.frontmostApplication()
  if front and front:bundleID() == id then
    front:hide()
  else
    showApp(id)
  end
end

-- Bundle IDs of the apps kept in the Dock, in order.
function dockApps()
  local dock = hs.plist.read(os.getenv("HOME") .. "/Library/Preferences/com.apple.dock.plist")
  local ids = {}
  for _, tile in ipairs(dock and dock["persistent-apps"] or {}) do
    local id = tile["tile-data"] and tile["tile-data"]["bundle-identifier"]
    if id then ids[#ids + 1] = id end
  end
  return ids
end

for n = 1, 9 do
  hs.hotkey.bind({ "cmd" }, tostring(n), function()
    local id = dockApps()[n]
    if id then toggleApp(id) end
  end)
end

-- Command+0 shows the desktop. Press again to bring the windows back.
hs.hotkey.bind({ "cmd" }, "0", function() hs.spaces.toggleShowDesktop() end)

-- Draw each app's number on the top left corner of its Dock icon.
badge = {
  x = 7, y = 13, size = 18, radius = 9, -- position on the icon, and shape
  font = ".AppleSystemUIFontRounded-Semibold", textSize = 12, textY = 1.5,
  fill = { white = 0.22, alpha = 0.95 }, text = { white = 1 },
  stroke = { white = 1, alpha = 0.3 },
}
local badgeCanvas
badgeLayout = nil

-- The Dock bar's frame, and the frames of the app icons that have a number.
local function dockIcons()
  local dock = hs.application.get("com.apple.dock")
  local list = dock and (hs.axuielement.applicationElement(dock):attributeValue("AXChildren") or {})[1]
  if not list then return nil, {} end
  local count, icons = math.min(9, #dockApps()), {}
  for _, item in ipairs(list:attributeValue("AXChildren") or {}) do
    if #icons == count then break end
    local url = item:attributeValue("AXURL")
    local path = type(url) == "table" and url.url or url or ""
    if item:attributeValue("AXSubrole") == "AXApplicationDockItem"
      and not tostring(path):find("/Finder.app", 1, true) then
      icons[#icons + 1] = item:attributeValue("AXFrame")
    end
  end
  return list:attributeValue("AXFrame"), icons
end

function drawBadges()
  local bar, icons = dockIcons()
  local layout = hs.inspect({ bar, icons })
  if layout == badgeLayout then return end
  badgeLayout = layout
  if badgeCanvas then badgeCanvas:delete() badgeCanvas = nil end
  if not bar or #icons == 0 then return end

  badgeCanvas = hs.canvas.new(bar)
  badgeCanvas:level(hs.canvas.windowLevels.dock + 1)
  badgeCanvas:behavior({ "canJoinAllSpaces", "stationary" })
  for n, icon in ipairs(icons) do
    local x, y = icon.x - bar.x + badge.x, icon.y - bar.y + badge.y
    badgeCanvas:appendElements({
      type = "rectangle", action = badge.stroke and "strokeAndFill" or "fill",
      frame = { x = x, y = y, w = badge.size, h = badge.size },
      roundedRectRadii = { xRadius = badge.radius, yRadius = badge.radius },
      fillColor = badge.fill, strokeColor = badge.stroke, strokeWidth = 0.5,
      withShadow = true,
      shadow = { blurRadius = 3, color = { white = 0, alpha = 0.45 }, offset = { w = 0, h = -1 } },
    }, {
      type = "text", text = hs.styledtext.new(tostring(n), {
        font = { name = badge.font, size = badge.textSize }, color = badge.text,
        paragraphStyle = { alignment = "center" },
      }),
      frame = { x = x, y = y + badge.textY, w = badge.size, h = badge.size },
    })
  end
  badgeCanvas:show()
end

-- Check once a second for moved icons. Kept global so Lua does not clean it up.
badgeTimer = hs.timer.doEvery(1, drawBadges)
drawBadges()

-- Finder has no Quit in its menu, so Command+Q asks it to quit here.
-- Desktop icons disappear until Finder is opened again.
-- The key is only active while Finder is in front; other apps quit as usual.
local finderID = "com.apple.finder"

function quitFinder()
  local finder = hs.application.get(finderID)
  if not finder then return end
  finder:kill() -- a normal quit request, not a force quit
end

finderQuit = hs.hotkey.new({ "cmd" }, "q", quitFinder)

local function updateFinderQuit()
  local front = hs.application.frontmostApplication()
  if front and front:bundleID() == finderID then
    finderQuit:enable()
  else
    finderQuit:disable()
  end
end

-- Kept global so Lua does not clean it up.
appWatcher = hs.application.watcher.new(function(_, event)
  if event == hs.application.watcher.activated
    or event == hs.application.watcher.deactivated
    or event == hs.application.watcher.terminated then
    updateFinderQuit()
  end
end):start()
updateFinderQuit()

-- Watch the real folder, since init.lua may be a link into macbook-nook.
-- Kept global so Lua does not clean it up.
local realConfig = hs.fs.pathToAbsolute(hs.configdir .. "/init.lua")
configWatcher = hs.pathwatcher.new(realConfig:match("^(.*)/"), function(files)
  for _, file in pairs(files) do
    if file:sub(-4) == ".lua" then hs.reload() return end
  end
end):start()
