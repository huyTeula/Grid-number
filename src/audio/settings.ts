export interface AudioSettings {
  musicOn: boolean;
  musicVolume: number;   // 0..1
  sfxOn: boolean;
  sfxVolume: number;     // 0..1
}

const KEY = 'ghep-so-10:audio-settings';
const DEFAULTS: AudioSettings = { musicOn: true, musicVolume: 0.4, sfxOn: true, sfxVolume: 1 };

const clamp01 = (n: unknown, fallback: number): number =>
  typeof n === 'number' && Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback;

function sanitize(raw: Partial<AudioSettings> | null | undefined): AudioSettings {
  return {
    musicOn: typeof raw?.musicOn === 'boolean' ? raw.musicOn : DEFAULTS.musicOn,
    musicVolume: clamp01(raw?.musicVolume, DEFAULTS.musicVolume),
    sfxOn: typeof raw?.sfxOn === 'boolean' ? raw.sfxOn : DEFAULTS.sfxOn,
    sfxVolume: clamp01(raw?.sfxVolume, DEFAULTS.sfxVolume),
  };
}

function load(): AudioSettings {
  try {
    const text = localStorage.getItem(KEY);
    return sanitize(text ? JSON.parse(text) : null);
  } catch {
    return { ...DEFAULTS };
  }
}

let current = load();

export const getSettings = (): Readonly<AudioSettings> => current;

export function updateSettings(patch: Partial<AudioSettings>): void {
  current = sanitize({ ...current, ...patch });
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* chế độ riêng tư: chỉ giữ trong phiên này */
  }
}