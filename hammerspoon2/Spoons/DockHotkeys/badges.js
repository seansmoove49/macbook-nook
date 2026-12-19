const dock = require("./dock")
const glass = require("./glass")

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

  if (style.glass) {
    glass.show(icons.map((icon, i) => ({
      n: i + 1,
      x: icon.x + style.x,
      y: icon.y + style.y,
      size: style.size,
    })))
    return
  }

  canvas = hs.canvas.create(bar)
  canvas.levelValue(hs.canvas.windowLevels.dock + 1)
  canvas.behaviorList(["canJoinAllSpaces", "stationary"])
  canvas.ignoreMouseEvents(true)
  canvas.clickActivating(false)

  icons.forEach((icon, i) => {
    const x = icon.x - bar.x + style.x
    const y = icon.y - bar.y + style.y
    if (style.symbol) {
      canvas.appendElements([
        {
          type: "circle",
          action: "fill",
          center: { x: x + style.size / 2, y: y + style.size / 2 },
          radius: style.size / 2 + 1.5,
          fillColor: style.fill,
        },
        {
          type: "image",
          image: HSImage.fromSymbol(`${i + 1}.${style.symbol}`),
          frame: { x, y, w: style.size, h: style.size },
          imageScaling: "scaleProportionally",
        },
      ])
      return
    }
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
  if (spoon.badge.glass) glass.start(spoon.badge.glassStyle)
  draw(spoon.badge)
  timer = hs.timer.doEvery(1, () => draw(spoon.badge))
}

function stop() {
  if (timer) timer.stop()
  timer = null
  glass.stop()
  clear()
}

module.exports = { start, stop }
