const source = __dirname + "/glass.swift"
const cache = hs.fs.homeDirectory() + "/Library/Caches/DockHotkeys"
const binary = cache + "/glass-helper"

let task = null
let starting = false
let pending = null

function stale() {
  if (!hs.fs.exists(binary)) return true
  return hs.fs.attributes(binary).modificationDate < hs.fs.attributes(source).modificationDate
}

let mode = "auto"

function launch() {
  starting = false
  task = hs.task.create(binary, [mode], () => { task = null })
  task.start()
  if (pending) task.sendInput(pending)
}

function start(style) {
  if (task || starting) return
  mode = style || "auto"
  starting = true
  if (!stale()) return launch()
  hs.fs.mkdir(cache)
  hs.task.runAsync("/usr/bin/swiftc", ["-O", source, "-o", binary]).then((result) => {
    if (result.exitCode !== 0) {
      starting = false
      console.error("DockHotkeys: glass helper failed to build: " + result.stderr)
      return
    }
    launch()
  })
}

function show(badges) {
  pending = JSON.stringify(badges) + "\n"
  if (task && task.isRunning) task.sendInput(pending)
}

function stop() {
  if (task) task.terminate()
  task = null
  starting = false
  pending = null
}

module.exports = { start, show, stop }
