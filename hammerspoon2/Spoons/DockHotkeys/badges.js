const dock = require("./dock")

let canvas = null
let layout = null
let timer = null

function clear() {
  if (canvas) canvas.destroy()
  canvas = null
  layout = null
}

function draw(style) {
  const { bar, icons } = dock.icons(9)
  const next = JSON.stringify({ bar, icons, style })
  if (next === layout) return
  clear()
  layout = next
  if (!bar || icons.length === 0) return

  canvas = hs.canvas.create(bar)
  canvas.levelValue(hs.canvas.windowLevels.dock + 1)
  canvas.behaviorList(["canJoinAllSpaces", "stationary"])
  canvas.ignoreMouseEvents(true)
  canvas.clickActivating(false)

  icons.forEach((icon, i) => {
    const x = icon.x - bar.x + style.x
    const y = icon.y - bar.y + style.y
    canvas.appendElements([
      {
        type: "rectangle",
        action: "strokeAndFill",
        frame: { x, y, w: style.size, h: style.size },
        roundedRectRadii: style.size / 2,
        fillColor: style.fill,
        strokeColor: style.stroke,
        strokeWidth: 0.5,
      },
      {
        type: "text",
        text: String(i + 1),
        frame: { x, y: y + style.textY, w: style.size, h: style.size },
        textSize: style.textSize,
        textColor: style.text,
        textAlignment: "center",
        textDesign: "rounded",
        textWeight: "semibold",
      },
    ])
  })
  canvas.show()
}

function start(spoon) {
  if (timer) return
  draw(spoon.badge)
  timer = hs.timer.doEvery(1, () => draw(spoon.badge))
}

function stop() {
  if (timer) timer.stop()
  timer = null
  clear()
}

module.exports = { start, stop }
