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

function cycle(step) {
  const ids = dock.open()
  if (ids.length === 0) return
  const front = hs.application.frontmost()
  const index = front ? ids.indexOf(front.bundleID) : -1
  const next = index < 0 ? (step > 0 ? 0 : ids.length - 1) : (index + step + ids.length) % ids.length
  hs.application.launchOrFocus(ids[next])
}

const bindings = {
  previousApp: () => cycle(-1),
  nextApp: () => cycle(1),
}
const defaultHotkeys = {
  previousApp: [["cmd"], "left"],
  nextApp: [["cmd"], "right"],
}
for (let position = 1; position <= 10; position++) {
  bindings["app" + position] = () => toggle(position)
  defaultHotkeys["app" + position] = [["cmd"], String(position % 10)]
}

module.exports = { bindings, defaultHotkeys }
