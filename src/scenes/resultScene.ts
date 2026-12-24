import { Container, Text } from 'pixi.js';
import gsap from 'gsap';
import { UI_FONT_FAMILY, VIEW_WIDTH } from '../config';
import type { EndReason, RoundResult } from '../core/score';
import { submitScore } from '../api/leaderboard';
import { promptPlayerName } from '../ui/namePrompt';
import { getBestScore, getPlayerName, setBestScore } from '../utils/playerName';
import { Button } from '../view/button';
import type { Scene } from './scene';

export interface ResultCallbacks {
  onReplay(): void;
  onMenu(): void;
  onLeaderboard(): void;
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
  private alive = true;

  constructor(result: RoundResult, callbacks: ResultCallbacks) {
    this.result = result;
    this.callbacks = callbacks;
  }

  enter(): void {
    const cx = VIEW_WIDTH / 2;
    const { points, clears, cellsCleared, remaining, reason } = this.result;

    const title = new Text({
      text: TITLES[reason],
      style: { fontFamily: UI_FONT_FAMILY, fontSize: 64, fontWeight: 'bold', fill: 0xffffff },
    });
    title.anchor.set(0.5);
    title.position.set(cx, 130);

    const caption = new Text({
      text: 'Điểm của bạn',
      style: { fontFamily: UI_FONT_FAMILY, fontSize: 28, fill: 0xcbd5e1 },
    });
    caption.anchor.set(0.5);
    caption.position.set(cx, 220);

    const pointsText = new Text({
      text: '0',
      style: { fontFamily: UI_FONT_FAMILY, fontSize: 120, fontWeight: 'bold', fill: 0xfacc15 },
    });
    pointsText.anchor.set(0.5);
    pointsText.position.set(cx, 320);

    const stats = new Text({
      text: `Số lần ăn: ${clears}\nSố ô đã ăn: ${cellsCleared}\nSố ô còn lại: ${remaining}`,
      style: {
        fontFamily: UI_FONT_FAMILY, fontSize: 26, fill: 0xffffff,
        align: 'center', lineHeight: 40,
      },
    });
    stats.anchor.set(0.5);
    stats.position.set(cx, 480);

    const status = new Text({
      text: '',
      style: { fontFamily: UI_FONT_FAMILY, fontSize: 24, fill: 0x93c5fd },
    });
    status.anchor.set(0.5);
    status.position.set(cx, 600);

    const replay = new Button('Chơi lại', () => this.callbacks.onReplay(), 220);
    replay.position.set(cx - 240, 700);
    const board = new Button('Bảng điểm', () => this.callbacks.onLeaderboard(), 220);
    board.position.set(cx, 700);
    const menu = new Button('Menu', () => this.callbacks.onMenu(), 220);
    menu.position.set(cx + 240, 700);

    this.container.addChild(title, caption, pointsText, stats, status, replay, board, menu);

    if (points > 0) {
      const counter = { v: 0 };
      this.countTween = gsap.to(counter, {
        v: points,
        duration: Math.min(1.5, 0.4 + points / 200),
        ease: 'power1.out',
        onUpdate: () => { pointsText.text = String(Math.round(counter.v)); },
      });
    }

    void this.saveScore(status);
  }

  exit(): void {
    this.alive = false;
    this.countTween?.kill();
    this.container.destroy({ children: true });
  }

  private setStatus(status: Text, text: string): void {
    if (this.alive) status.text = text;
  }

  private async saveScore(status: Text): Promise<void> {
    const { points } = this.result;
    if (points <= 0) return;

    const best = getBestScore();
    if (points <= best) {
      this.setStatus(status, `Your highest score: ${best}`);
      return;
    }

    let name = getPlayerName();
    if (!name) {
      name = await promptPlayerName();
      if (!name) {
        this.setStatus(status, 'Score not saved (you haven\'t entered your name)');
        return;
      }
    }

    this.setStatus(status, 'Saving score...');
    try {
      await submitScore(name, points);
      setBestScore(points);
      this.setStatus(status, 'Score saved to leaderboard!');
    } catch (e) {
      console.warn('[leaderboard] got error:', e);
      this.setStatus(status, 'Cannot submit score, please check your internet connection');
    }
  }
}