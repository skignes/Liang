// Speech synthesis (offline) and recognition (online on iOS) wrappers.

let voices: SpeechSynthesisVoice[] = []
let chineseVoice: SpeechSynthesisVoice | null = null
let speakTimer: number | null = null

function refreshVoices(): void {
  if (!('speechSynthesis' in window)) return
  voices = window.speechSynthesis.getVoices()
  const zh = voices.filter((v) =>
    v.lang.toLowerCase().replace('_', '-').startsWith('zh'),
  )
  chineseVoice =
    zh.find(
      (v) => v.lang.toLowerCase().replace('_', '-') === 'zh-cn' && v.localService,
    ) ??
    zh.find((v) => v.lang.toLowerCase().replace('_', '-') === 'zh-cn') ??
    zh.find((v) => /ting[- ]?ting/i.test(v.name)) ??
    zh[0] ??
    null
}

export function initSpeech(): void {
  if (!('speechSynthesis' in window)) return
  refreshVoices()
  window.speechSynthesis.onvoiceschanged = refreshVoices
}

export function speak(text: string, rate = 0.75): void {
  if (!('speechSynthesis' in window)) return
  const synth = window.speechSynthesis
  if (voices.length === 0) refreshVoices()

  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'zh-CN'
  if (chineseVoice) u.voice = chineseVoice
  u.rate = rate
  u.pitch = 1
  u.volume = 1

  // Cancel any current/pending speech, then speak after a short delay. On iOS
  // Safari, calling speak() synchronously right after cancel() is often
  // silently dropped, so we schedule it on the next tick.
  synth.cancel()
  if (speakTimer) window.clearTimeout(speakTimer)
  speakTimer = window.setTimeout(() => {
    speakTimer = null
    synth.speak(u)
  }, 50)
}

export function stopSpeech(): void {
  if (speakTimer) {
    window.clearTimeout(speakTimer)
    speakTimer = null
  }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
}

export function isSpeechRecognitionAvailable(): boolean {
  const w = window as unknown as Record<string, unknown>
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition)
}

export interface RecognitionHandle {
  stop: () => void
}

export function recognizeChinese(
  onResult: (texts: string[]) => void,
  onEnd?: () => void,
): RecognitionHandle | null {
  const w = window as unknown as Record<string, any>
  const SR = w.SpeechRecognition || w.webkitSpeechRecognition
  if (!SR) return null
  const rec = new SR()
  rec.lang = 'zh-CN'
  rec.interimResults = false
  rec.maxAlternatives = 3
  rec.onresult = (e: any) => {
    const list = e.results?.[0]
    const texts: string[] = []
    if (list) {
      for (let i = 0; i < list.length; i++) texts.push(list[i].transcript)
    }
    onResult(texts)
  }
  rec.onend = () => onEnd?.()
  rec.onerror = () => onEnd?.()
  rec.start()
  return { stop: () => rec.stop() }
}
