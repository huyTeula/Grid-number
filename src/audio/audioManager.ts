import type { Theme } from '../theme/types';
import { getSettings } from './settings';

export class AudioManager {
  private readonly theme: Theme;
  private wanted = false;    // đang ở trạng thái "nên có nhạc nền"
  private playing = false;   // đã gọi play() và chưa stop()

  constructor(theme: Theme) {
    this.theme = theme;
  }

  playScore(): void {
    const s = getSettings();
    if (!s.sfxOn || s.sfxVolume <= 0) return;
    this.safe(() => this.theme.sounds.score?.play({ volume: s.sfxVolume }));
  }

  playCancel(): void {
    const s = getSettings();
    if (!s.sfxOn || s.sfxVolume <= 0) return;
    this.safe(() => this.theme.sounds.cancel?.play({ volume: s.sfxVolume * 0.5 }));
  }

  startMusic(): void {
    this.wanted = true;
    this.refreshMusic();
  }

  /** Áp dụng cài đặt hiện tại (bật/tắt, âm lượng) lên nhạc nền. */
  refreshMusic(): void {
    const music = this.theme.sounds.music;
    if (!music || !this.wanted) return;
    const { musicOn, musicVolume } = getSettings();

    this.safe(() => {
      if (!musicOn) {
        if (this.playing) {
          music.stop();
          this.playing = false;
        }
        return;
      }
      if (!this.playing) {
        music.stop();   // dọn bản còn sót từ scene trước (theme được dùng chung)
        music.play({ loop: true, volume: musicVolume });
        this.playing = true;
        return;
      }
      music.volume = musicVolume;
    });
  }

  pauseMusic(): void {
    if (this.playing) this.safe(() => this.theme.sounds.music?.pause());
  }

  resumeMusic(): void {
    if (this.playing) this.safe(() => this.theme.sounds.music?.resume());
  }

  stopAll(): void {
    this.wanted = false;
    if (this.playing) this.safe(() => this.theme.sounds.music?.stop());
    this.playing = false;
  }

  /** Lỗi âm thanh không được làm hỏng luồng chơi. */
  private safe(fn: () => unknown): void {
    try {
      const result = fn();
      if (result instanceof Promise) result.catch((e) => console.warn('[audio]', e));
    } catch (e) {
      console.warn('[audio]', e);
    }
  }
}