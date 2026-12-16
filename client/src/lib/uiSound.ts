export type SoundKind = "tap" | "filter" | "nav" | "success" | "menu" | "chart" | "client" | "fwoosh" | "startup";

const SOUND_KEY = "astec.ui-sound";
let audioContext: AudioContext | null = null;

function isEnabled() {
  try {
    return localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function isSoundEnabled() {
  return isEnabled();
}

export function setSoundEnabled(enabled: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, enabled ? "on" : "off");
  } catch {
    /* armazenamento opcional */
  }
}

function getContext() {
  if (typeof window === "undefined") return null;
  const AudioContextCtor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return null;
  audioContext ??= new AudioContextCtor();
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
}

function tone(context: AudioContext, frequency: number, duration: number, volume: number, type: OscillatorType, start: number, sweep = 1.08) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency * sweep), start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.min(0.32, volume * 1.7), start + Math.min(0.04, duration * 0.12));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function playStartup(context: AudioContext) {
  const now = context.currentTime;
  // Sequência curta de inicialização: três camadas ascendentes e uma resolução longa.
  tone(context, 196, 0.72, 0.13, "sine", now, 1.02);
  tone(context, 294, 0.82, 0.14, "triangle", now + 0.48, 1.02);
  tone(context, 392, 1.02, 0.15, "sine", now + 1.02, 1.015);
  tone(context, 523, 2.15, 0.16, "sine", now + 1.22, 1.002);
}

function playFwoosh(context: AudioContext) {
  const now = context.currentTime;
  // Varredura descendente + ruído filtrado, para soar como uma tela deslizando.
  tone(context, 560, 0.62, 0.13, "triangle", now, 0.22);
  tone(context, 330, 0.52, 0.08, "sine", now + 0.05, 0.42);
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * 0.42), context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / data.length);
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(980, now);
  filter.frequency.exponentialRampToValueAtTime(220, now + 0.48);
  filter.Q.value = 0.55;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.13, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
  source.buffer = buffer;
  source.connect(filter).connect(gain).connect(context.destination);
  source.start(now);
}

export function playUiSound(kind: SoundKind = "tap") {
  if (!isEnabled()) return;
  const context = getContext();
  if (!context) return;
  if (kind === "startup") {
    playStartup(context);
    return;
  }
  if (kind === "fwoosh") {
    playFwoosh(context);
    return;
  }

  const settings: Record<Exclude<SoundKind, "fwoosh" | "startup">, { frequency: number; duration: number; volume: number; type: OscillatorType; sweep?: number }> = {
    tap: { frequency: 520, duration: 0.07, volume: 0.1, type: "sine" },
    filter: { frequency: 680, duration: 0.1, volume: 0.12, type: "triangle" },
    nav: { frequency: 390, duration: 0.14, volume: 0.11, type: "sine" },
    success: { frequency: 760, duration: 0.2, volume: 0.13, type: "sine", sweep: 1.18 },
    menu: { frequency: 300, duration: 0.1, volume: 0.11, type: "triangle", sweep: 1.25 },
    chart: { frequency: 580, duration: 0.09, volume: 0.12, type: "triangle", sweep: 1.16 },
    client: { frequency: 450, duration: 0.085, volume: 0.12, type: "sine", sweep: 1.2 },
  };
  const sound = settings[kind];
  tone(context, sound.frequency, sound.duration, sound.volume, sound.type, context.currentTime, sound.sweep);
}
