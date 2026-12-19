function apps() {
  const dock = hs.plist.fromFile(hs.fs.homeDirectory() + "/Library/Preferences/com.apple.dock.plist")
  const tiles = (dock && dock["persistent-apps"]) || []
  return tiles
    .map((tile) => tile["tile-data"] && tile["tile-data"]["bundle-identifier"])
    .filter((id) => id)
}

function plainRect(rect) {
  return rect && { x: rect.x, y: rect.y, w: rect.w, h: rect.h }
}

function icons(limit) {
  const dock = hs.application.matchingBundleID("com.apple.dock")
  const root = dock && hs.ax.applicationElement(dock)
  const list = root && root.children()[0]
  if (!list) return { bar: null, icons: [] }

  const count = Math.min(limit, apps().length)
  const found = []
  for (const item of list.children()) {
    if (found.length === count) break
    if (item.subrole !== "AXApplicationDockItem") continue
    if (item.title === "Finder") continue
    found.push(plainRect(item.frame))
  }
  return { bar: plainRect(list.frame), icons: found }
}

module.exports = { apps, icons }
