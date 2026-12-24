function pinned() {
  const dock = hs.plist.fromFile(hs.fs.homeDirectory() + "/Library/Preferences/com.apple.dock.plist")
  const tiles = (dock && dock["persistent-apps"]) || []
  return tiles
    .map((tile) => tile["tile-data"] && tile["tile-data"]["bundle-identifier"])
    .filter((id) => id)
}

function plainRect(rect) {
  return rect && { x: rect.x, y: rect.y, w: rect.w, h: rect.h }
}

function list() {
  const dock = hs.application.matchingBundleID("com.apple.dock")
  const root = dock && hs.ax.applicationElement(dock)
  return (root && root.children()[0]) || null
}

const finder = "com.apple.finder"

function items(bar, limit) {
  const found = []
  let finderItem = null
  for (const item of bar.children()) {
    if (item.subrole !== "AXApplicationDockItem") continue
    if (item.title === "Finder") {
      finderItem = item
    } else if (found.length < limit - 1) {
      found.push(item)
    }
  }
  return finderItem ? found.concat([finderItem]) : found
}

function apps(limit) {
  const ids = pinned().slice(0, limit - 1)
  while (ids.length < limit - 1) ids.push(null)
  return ids.concat([finder])
}

function icons(limit) {
  const bar = list()
  if (!bar) return { bar: null, icons: [] }
  return {
    bar: plainRect(bar.frame),
    icons: items(bar, limit).map((item) => plainRect(item.frame)),
  }
}

module.exports = { apps, icons }
