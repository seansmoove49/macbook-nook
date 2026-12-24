const dock = require("./dock")
const glass = require("./glass")

let canvas = null
let layout = null
let timer = null
let restingBar = null
let hidden = false
let settleUntil = 0
let nextCheck = 0

function clear() {
  if (canvas) canvas.destroy()
  canvas = null
  layout = null
}

function fit(style, icons) {
  if (icons.length === 0) return style
  const scale = Math.max(...icons.map((icon) => icon.w)) / style.iconWidth
  const size = Math.max(style.minSize, style.size * scale)
  return {
    ...style,
    x: style.x * scale,
    y: style.y * scale,
    size,
    textSize: style.textSize * size / style.size,
    textY: style.textY * size / style.size,
  }
}

function draw(base) {
  const { bar, icons } = dock.icons(10)
  const style = fit(base, icons)
  const next = JSON.stringify({ bar, icons, style })
  if (next === layout) return
  clear()
  layout = next
  restingBar = bar
  if (!bar || icons.length === 0) return

  if (style.glass) {
    glass.show(icons.map((icon, i) => ({
      n: (i + 1) % 10,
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
        text: String((i + 1) % 10),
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

function overDock() {
  if (!restingBar) return false
  const mouse = hs.mouse.absolutePosition()
  const margin = 60
  return mouse.x >= restingBar.x - margin
    && mouse.x <= restingBar.x + restingBar.w + margin
    && mouse.y >= restingBar.y - margin
}

function hide(style) {
  if (hidden) return
  hidden = true
  if (style.glass) glass.show([])
  if (canvas) canvas.hide()
}

function tick(style) {
  const now = Date.now()
  if (overDock()) {
    hide(style)
    settleUntil = now + 300
    return
  }
  if (now < settleUntil) return
  if (hidden) {
    hidden = false
    layout = null
    nextCheck = 0
  }
  if (now < nextCheck) return
  nextCheck = now + 300
  draw(style)
}

function start(spoon) {
  if (timer) return
  if (spoon.badge.glass) glass.start(spoon.badge.glassStyle)
  draw(spoon.badge)
  timer = hs.timer.doEvery(0.1, () => tick(spoon.badge))
}

function stop() {
  if (timer) timer.stop()
  timer = null
  hidden = false
  restingBar = null
  glass.stop()
  clear()
}

module.exports = { start, stop }
