// Integrate the change of speed in phase space. A smoothstep at the ends
// gives zero angular velocity even when a reversal coasts into a stop.
export class Motion {
  target = 0
  phase = 0
  speed = 0
  start = 0

  sample(now) {
    const elapsed = Math.max(0, now - this.start)
    const direction = this.target ? 1 : -1
    const ramp = 180
    const t = Math.min(1, elapsed / ramp)
    const integrated = ramp * (t - t*t*t + .5*t*t*t*t)
    const offset = (this.speed - direction) * integrated
    const phase = this.phase + (elapsed*direction + offset) / 1600
    const velocity = direction + (this.speed - direction)*(1-t*t*(3-2*t))
    const p = Math.min(1, Math.max(0, phase))
    return {phase, velocity, angle:110*p*p*(3-2*p), done:p===this.target && direction*velocity>=0}
  }

  toggle(now) {
    const state = this.sample(now)
    this.phase = state.done ? this.target : state.phase
    this.speed = state.done ? 0 : state.velocity
    this.start = now
    this.target = 1 - this.target
  }
}
