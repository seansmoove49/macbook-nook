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

function items(bar, limit) {
  const found = []
  for (const item of bar.children()) {
    if (found.length === limit) break
    if (item.subrole !== "AXApplicationDockItem") continue
    if (item.title === "Finder") continue
    found.push(item)
  }
  return found
}

function apps(limit) {
  const ids = pinned().slice(0, limit)
  if (ids.length === limit) return ids
  const bar = list()
  if (!bar) return ids
  for (const item of items(bar, limit).slice(ids.length)) {
    const app = hs.application.matchingName(item.title)
    ids.push(app && app.bundleID)
  }
  return ids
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
