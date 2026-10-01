import type { Theme } from '../theme/types';

export class AudioManager {
  private readonly theme: Theme;

  constructor(theme: Theme) {
    this.theme = theme;
  }

  playScore(): void {
    this.safe(() => this.theme.sounds.score?.play());
  }

  playCancel(): void {
    this.safe(() => this.theme.sounds.cancel?.play({ volume: 0.5 }));
  }

  startMusic(): void {
    this.safe(() => {
      const music = this.theme.sounds.music;
      if (!music) return;
      music.stop();
      music.play({ loop: true, volume: 0.4 });
    });
  }

  pauseMusic(): void {
    this.safe(() => this.theme.sounds.music?.pause());
  }

  resumeMusic(): void {
    this.safe(() => this.theme.sounds.music?.resume());
  }

  stopAll(): void {
    this.safe(() => this.theme.sounds.music?.stop());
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