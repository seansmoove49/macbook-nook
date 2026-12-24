const dock = require("./dock")

function nextWindow(app) {
  const windows = app.visibleWindows
    .filter((window) => window.isStandard)
    .sort((a, b) => a.id - b.id)
  if (windows.length < 2) return null
  const focused = app.focusedWindow
  const index = windows.findIndex((window) => focused && window.id === focused.id)
  return windows[(index + 1) % windows.length]
}

function toggle(position) {
  const id = dock.apps(10)[position - 1]
  if (!id) return

  const front = hs.application.frontmost()
  if (!front || front.bundleID !== id) {
    hs.application.launchOrFocus(id)
    return
  }

  const next = nextWindow(front)
  if (next) {
    next.focus()
  } else {
    front.hide()
  }
}

const bindings = {}
const defaultHotkeys = {}
for (let position = 1; position <= 10; position++) {
  bindings["app" + position] = () => toggle(position)
  defaultHotkeys["app" + position] = [["cmd"], String(position % 10)]
}

module.exports = { bindings, defaultHotkeys }
