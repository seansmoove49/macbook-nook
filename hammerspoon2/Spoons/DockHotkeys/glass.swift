import AppKit

struct Badge: Decodable {
    let n: Int
    let x: Double
    let y: Double
    let size: Double
}

final class BadgeWindow: NSPanel {
    let glass = NSGlassEffectView()
    let label = NSTextField(labelWithString: "")

    init() {
        super.init(
            contentRect: .zero,
            styleMask: [.borderless, .nonactivatingPanel],
            backing: .buffered,
            defer: false
        )
        isOpaque = false
        backgroundColor = .clear
        hasShadow = false
        ignoresMouseEvents = true
        level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.dockWindow)) + 1)
        collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle, .fullScreenAuxiliary]

        label.alignment = .center
        label.textColor = .labelColor
        label.translatesAutoresizingMaskIntoConstraints = false

        let holder = NSView()
        holder.addSubview(label)
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: holder.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: holder.centerYAnchor),
        ])
        glass.contentView = holder
        contentView = glass
    }

    func show(_ badge: Badge, primaryHeight: Double, style: NSGlassEffectView.Style) {
        let size = badge.size
        glass.style = style
        let frame = NSRect(x: badge.x, y: primaryHeight - badge.y - size, width: size, height: size)
        setFrame(frame, display: true)
        glass.cornerRadius = size / 2
        let font = NSFont.systemFont(ofSize: size * 0.6, weight: .semibold)
        let rounded = font.fontDescriptor.withDesign(.rounded).flatMap { NSFont(descriptor: $0, size: font.pointSize) }
        label.font = rounded ?? font
        label.stringValue = String(badge.n)
        orderFrontRegardless()
    }
}

final class Controller {
    var windows: [BadgeWindow] = []
    var badges: [Badge] = []
    let mode = CommandLine.arguments.dropFirst().first ?? "auto"

    var style: NSGlassEffectView.Style {
        switch mode {
        case "clear": return .clear
        case "regular": return .regular
        default:
            let tint = UserDefaults.standard.persistentDomain(forName: UserDefaults.globalDomain)?["NSGlassTintAmount"] as? Double ?? 0
            return tint > 0 ? .regular : .clear
        }
    }

    func update(_ badges: [Badge]) {
        self.badges = badges
        let primaryHeight = Double(NSScreen.screens.first?.frame.height ?? 0)
        while windows.count < badges.count {
            windows.append(BadgeWindow())
        }
        for (i, window) in windows.enumerated() {
            if i < badges.count {
                window.show(badges[i], primaryHeight: primaryHeight, style: style)
            } else {
                window.orderOut(nil)
            }
        }
    }
}

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let controller = Controller()

Timer.scheduledTimer(withTimeInterval: 2, repeats: true) { _ in
    let style = controller.style
    if controller.windows.contains(where: { $0.isVisible && $0.glass.style != style }) {
        controller.update(controller.badges)
    }
}

Thread.detachNewThread {
    while let line = readLine() {
        guard let data = line.data(using: .utf8),
              let badges = try? JSONDecoder().decode([Badge].self, from: data) else { continue }
        DispatchQueue.main.async { controller.update(badges) }
    }
    DispatchQueue.main.async { exit(0) }
}

app.run()
