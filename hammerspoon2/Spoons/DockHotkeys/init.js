const badges = require("./badges")
const hotkeys = require("./hotkeys")

module.exports = {
  bindings: hotkeys.bindings,
  defaultHotkeys: hotkeys.defaultHotkeys,

  badge: {
    glass: true,
    glassStyle: "auto",
    x: 7,
    y: 13,
    size: 18,
    minSize: 17,
    iconWidth: 68,
    textSize: 12,
    textY: 1.5,
    fill: { white: 0.22, alpha: 0.95 },
    text: { white: 1 },
    stroke: { white: 1, alpha: 0.3 },
  },

  start() {
    badges.start(this)
  },

  stop() {
    badges.stop()
  },
}
