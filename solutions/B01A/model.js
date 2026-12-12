// Coordinates in model units. +Y up, +Z towards the typist.
export const width = 6.4, depth = 4.26, deck = .29, hinge = .34, thickness = .15
export const limit = 110 * Math.PI / 180

export function rotate(y, z, angle) {
  const c = Math.cos(angle), s = Math.sin(angle)
  const dy = y - hinge, dz = z + depth / 2
  return [hinge + c * dy + s * dz, -depth / 2 - s * dy + c * dz]
}

// Exact critically damped response. A new target preserves position and velocity.
export function step(x, v, target, dt) {
  const rate = 11, e = Math.exp(-rate * dt)
  const a = v + rate * (x - target)
  return [target + (x - target + a * dt) * e, (v - rate * a * dt) * e]
}

export function keyboard() {
  const rows = [
    'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◉',
    '` 1 2 3 4 5 6 7 8 9 0 - = delete:2',
    'tab:1.5 Q W E R T Y U I O P [ ] \\:1.5',
    'caps:1.8 A S D F G H J K L ; \' enter:2.2',
    'shift:2.3 Z X C V B N M , . / shift:2.7',
    'fn ctrl alt cmd:1.3 _:6.4 cmd:1.3 alt ◀ ↕ ▶'
  ]
  const keys = []
  rows.forEach((row, i) => {
    const items = row.split(' ').map(item => item.split(':'))
    const unit = 5.84 / items.reduce((sum, [,n]) => sum + Number(n || 1), 0)
    let x = -2.92
    for (const [label, n] of items) {
      const w = unit * Number(n || 1)
      keys.push({label, x: x + w/2, z: i ? -1.32 + (i-1)*.39 : -1.65,
        w: w-.044, d: i ? .342 : .22})
      x += w
    }
  })
  return keys
}
