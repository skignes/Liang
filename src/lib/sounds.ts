import { useStore } from '../store/useStore'

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  return ctx
}

function tone(
  ctx: AudioContext,
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType = 'sine',
  gain = 0.08,
): void {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.value = freq
  // Fade in/out to avoid clicks.
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(gain, start + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  o.connect(g)
  g.connect(ctx.destination)
  o.start(start)
  o.stop(start + dur + 0.03)
}

function enabled(): boolean {
  return useStore.getState().soundOn
}

async function play(kind: 'correct' | 'wrong' | 'complete'): Promise<void> {
  if (!enabled()) return
  const c = getCtx()
  if (!c) return
  if (c.state === 'suspended') {
    try {
      await c.resume()
    } catch {
      return
    }
  }
  const t = c.currentTime
  if (kind === 'correct') {
    tone(c, 659.25, t, 0.12)
    tone(c, 880, t + 0.1, 0.2)
  } else if (kind === 'wrong') {
    tone(c, 220, t, 0.18, 'sawtooth', 0.05)
    tone(c, 180, t + 0.15, 0.25, 'sawtooth', 0.05)
  } else {
    tone(c, 523.25, t, 0.14)
    tone(c, 659.25, t + 0.14, 0.14)
    tone(c, 783.99, t + 0.28, 0.14)
    tone(c, 1046.5, t + 0.42, 0.3)
  }
}

export function playCorrect(): void {
  void play('correct')
}
export function playWrong(): void {
  void play('wrong')
}
export function playComplete(): void {
  void play('complete')
}
