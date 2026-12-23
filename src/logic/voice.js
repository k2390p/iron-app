import { useStore } from '../store'

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
let voice = null
let unlocked = false

const pickVoice = () => {
  if (!synth) return
  const vs = synth.getVoices().filter((v) => v.lang?.startsWith('en'))
  const rank = (v) =>
    (/enhanced|premium/i.test(v.name) ? 4 : 0) +
    (v.lang === 'en-IN' ? 3 : v.lang === 'en-GB' ? 2 : v.lang === 'en-US' ? 1 : 0) +
    (v.localService ? 1 : 0)
  voice = vs.sort((a, b) => rank(b) - rank(a))[0] || null
}
if (synth) {
  pickVoice()
  synth.addEventListener?.('voiceschanged', pickVoice)
}

// 'off' · 'key' (one short callout per rest) · 'full' (adds rest length,
// form tips, "go", workout intro and summary). Older saves stored a boolean.
export const voiceMode = (v = useStore.getState().settings.voice) =>
  v === false || v === 'off' ? 'off' : v === 'full' ? 'full' : 'key'
export const voiceOn = () => !!synth && voiceMode() !== 'off'

// iOS only lets speech start from a tap; one silent utterance unlocks it.
export function unlockVoice() {
  if (!synth || unlocked) return
  unlocked = true
  const u = new SpeechSynthesisUtterance(' ')
  u.volume = 0
  synth.speak(u)
}

const forSpeech = (text) =>
  text
    .replace(/(\d)\s*[–-]\s*(\d)/g, '$1 to $2')
    .replace(/°/g, ' degrees')
    .replace(/\bmin\b/g, 'minutes')
    .replace(/\bDB\b/g, 'dumbbell')
    .replace(/\bkg\b/g, 'kilos')
    .replace(/\s*[—·]\s*/g, ', ')
    .replace(/\s{2,}/g, ' ')

export function say(text, { force = false, full = false } = {}) {
  if (!synth || !text) return
  const mode = voiceMode()
  if (!force && (mode === 'off' || (full && mode !== 'full'))) return
  synth.cancel()
  const u = new SpeechSynthesisUtterance(forSpeech(text))
  if (voice) u.voice = voice
  u.lang = voice?.lang || 'en-IN'
  u.rate = 1.03
  synth.speak(u)
}

export const spokenKg = (n) => {
  const whole = Math.floor(n)
  const frac = +(n - whole).toFixed(2)
  if (frac === 0.5) return `${whole} and a half`
  if (frac === 0.25) return `${whole} and a quarter`
  if (frac === 0.75) return `${whole} and three quarters`
  return `${+n}`
}

export const voiceSupported = () => !!synth
