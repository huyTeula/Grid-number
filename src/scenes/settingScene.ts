import { Container, Text } from 'pixi.js';
import { UI_FONT_FAMILY, VIEW_WIDTH } from '../config';
import { AudioManager } from '../audio/audioManager';
import { getSettings, updateSettings } from '../audio/settings';
import type { Theme } from '../theme/types';
import { Button } from '../view/button';
import { Slider } from '../view/slider';
import { Toggle } from '../view/toggle';
import type { Scene } from './scene';

export interface SettingsCallbacks {
  onBack(): void;
}

export class SettingsScene implements Scene {
  readonly container = new Container();
  private readonly audio: AudioManager;
  private readonly callbacks: SettingsCallbacks;

  constructor(theme: Theme, callbacks: SettingsCallbacks) {
    this.audio = new AudioManager(theme);   // dùng để nghe thử
    this.callbacks = callbacks;
  }

  enter(): void {
    const cx = VIEW_WIDTH / 2;
    const s = getSettings();

    const title = new Text({
      text: 'SOUND SETTINGS',
      style: { fontFamily: UI_FONT_FAMILY, fontSize: 60, fontWeight: 'bold', fill: 0xffffff },
    });
    title.anchor.set(0.5);
    title.position.set(cx, 120);
    this.container.addChild(title);

    this.addRow(
      280, 'Background Music', s.musicOn, s.musicVolume,
      (on) => { updateSettings({ musicOn: on }); this.audio.refreshMusic(); },
      (v) => { updateSettings({ musicVolume: v }); this.audio.refreshMusic(); },
      () => {},
    );
    this.addRow(
      400, 'Sound Effects', s.sfxOn, s.sfxVolume,
      (on) => { updateSettings({ sfxOn: on }); this.audio.playScore(); },
      (v) => updateSettings({ sfxVolume: v }),
      () => this.audio.playScore(),   // thả tay thì phát thử âm ghi điểm
    );

    const back = new Button('Back', () => this.callbacks.onBack());
    back.position.set(cx, 590);
    this.container.addChild(back);

    this.audio.startMusic();            // nghe thử nhạc nền theo cài đặt hiện tại
  }

  exit(): void {
    this.audio.stopAll();
    this.container.destroy({ children: true });
  }

  private addRow(
    y: number,
    label: string,
    on: boolean,
    volume: number,
    onToggle: (on: boolean) => void,
    onVolume: (v: number) => void,
    onCommit: () => void,
  ): void {
    const cx = VIEW_WIDTH / 2;

    const text = new Text({
      text: label,
      style: { fontFamily: UI_FONT_FAMILY, fontSize: 30, fill: 0xffffff },
    });
    text.anchor.set(0, 0.5);
    text.position.set(cx - 390, y);

    const percent = new Text({
      text: `${Math.round(volume * 100)}%`,
      style: { fontFamily: UI_FONT_FAMILY, fontSize: 28, fill: 0xcbd5e1 },
    });
    percent.anchor.set(1, 0.5);
    percent.position.set(cx + 390, y);

    const slider = new Slider(
      340,
      volume,
      (v) => {
        percent.text = `${Math.round(v * 100)}%`;
        onVolume(v);
      },
      onCommit,
    );
    slider.position.set(cx - 40, y);
    slider.setEnabled(on);

    const toggle = new Toggle(on, (isOn) => {
      slider.setEnabled(isOn);
      onToggle(isOn);
    });
    toggle.position.set(cx - 170, y - 19);

    this.container.addChild(text, toggle, slider, percent);
  }
}