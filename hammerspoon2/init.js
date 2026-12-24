hs.ipc.start()

const dock = hs.spoons.load("DockHotkeys")

dock.bindHotkeys({
  app1: [["cmd"], "1"],
  app2: [["cmd"], "2"],
  app3: [["cmd"], "3"],
  app4: [["cmd"], "4"],
  app5: [["cmd"], "5"],
  app6: [["cmd"], "6"],
  app7: [["cmd"], "7"],
  app8: [["cmd"], "8"],
  app9: [["cmd"], "9"],
  app10: [["cmd"], "0"],
  previousApp: [["cmd"], "left"],
  nextApp: [["cmd"], "right"],
})

dock.start()
