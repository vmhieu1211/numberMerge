import { SOUND_VOLUME } from './config';

const names = [
  'move',
  'merge',
  'click',
  'start',
  'error',
  'win',
  'lose',
] as const;
export type SoundName = (typeof names)[number];

const MUTED_KEY = 'number-merge-muted';
let muted = false;
try {
  muted = localStorage.getItem(MUTED_KEY) === '1';
} catch {
  // không đọc được thì mặc định bật tiếng
}

const sounds = new Map(
  names.map((name) => {
    const audio = new Audio(`./sounds/${name}.mp3`);
    audio.preload = 'auto';
    audio.volume = SOUND_VOLUME;
    audio.muted = muted;
    return [name, audio] as const;
  }),
);

export const isMuted = () => muted;

export function toggleMuted() {
  muted = !muted;
  for (const audio of sounds.values()) audio.muted = muted;
  try {
    localStorage.setItem(MUTED_KEY, muted ? '1' : '0');
  } catch {
    // không lưu được thì thôi
  }
}

export function playSound(name: SoundName) {
  const audio = sounds.get(name);
  if (!audio) return; 
  audio.currentTime = 0;
  audio.play().catch(() => {}); 
}
