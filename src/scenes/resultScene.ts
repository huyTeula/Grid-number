import { Container, Text } from 'pixi.js';
import gsap from 'gsap';
import { VIEW_WIDTH } from '../config';
import type { EndReason, RoundResult } from '../core/score';
import { Button } from '../view/button';
import type { Scene } from './scene';

export interface ResultCallbacks {
  onReplay(): void;
  onMenu(): void;
}

const TITLES: Record<EndReason, string> = {
  'time': 'Hết giờ!',
  'no-moves': 'Hết nước đi!',
  'cleared-all': 'Xóa sạch bảng!',
};

export class ResultScene implements Scene {
  readonly container = new Container();
  private readonly result: RoundResult;
  private readonly callbacks: ResultCallbacks;
  private countTween: gsap.core.Tween | null = null;

  constructor(result: RoundResult, callbacks: ResultCallbacks) {
    this.result = result;
    this.callbacks = callbacks;
  }

  enter(): void {
    const cx = VIEW_WIDTH / 2;
    const { points, clears, cellsCleared, remaining, reason } = this.result;

    const title = new Text({
      text: TITLES[reason],
      style: { fontFamily: 'Arial', fontSize: 64, fontWeight: 'bold', fill: 0xffffff },
    });
    title.anchor.set(0.5);
    title.position.set(cx, 150);

    const caption = new Text({
      text: 'Điểm của bạn',
      style: { fontFamily: 'Arial', fontSize: 28, fill: 0xcbd5e1 },
    });
    caption.anchor.set(0.5);
    caption.position.set(cx, 250);

    const pointsText = new Text({
      text: '0',
      style: { fontFamily: 'Arial', fontSize: 120, fontWeight: 'bold', fill: 0xfacc15 },
    });
    pointsText.anchor.set(0.5);
    pointsText.position.set(cx, 350);

    const stats = new Text({
      text: `Số lần ăn: ${clears}\nSố ô đã ăn: ${cellsCleared}\nSố ô còn lại: ${remaining}`,
      style: {
        fontFamily: 'Arial', fontSize: 26, fill: 0xffffff,
        align: 'center', lineHeight: 42,
      },
    });
    stats.anchor.set(0.5);
    stats.position.set(cx, 510);

    const replay = new Button('Chơi lại', () => this.callbacks.onReplay());
    replay.position.set(cx - 150, 680);
    const menu = new Button('Menu', () => this.callbacks.onMenu());
    menu.position.set(cx + 150, 680);

    this.container.addChild(title, caption, pointsText, stats, replay, menu);

    if (points > 0) {
      const counter = { v: 0 };
      this.countTween = gsap.to(counter, {
        v: points,
        duration: Math.min(1.5, 0.4 + points / 200),
        ease: 'power1.out',
        onUpdate: () => { pointsText.text = String(Math.round(counter.v)); },
      });
    }
  }

  exit(): void {
    this.countTween?.kill();
    this.container.destroy({ children: true });
  }
}