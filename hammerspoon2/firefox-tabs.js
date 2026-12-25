const firefox = "org.mozilla.firefox"

function send(key) {
  const press = () => hs.eventtap.keyStroke(["ctrl"], key)
  return [press, null, press]
}

const hotkeys = [
  hs.hotkey.create(["cmd"], "up", ...send("pageup")),
  hs.hotkey.create(["cmd"], "down", ...send("pagedown")),
]

function update(app) {
  const active = app && app.bundleID === firefox
  hotkeys.forEach((hotkey) => active ? hotkey.enable() : hotkey.disable())
}

module.exports = {
  start() {
    hs.application.on("didActivate", update)
    update(hs.application.frontmost())
  },
}
