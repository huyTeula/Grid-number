import { Container, Text } from 'pixi.js';
import { UI_FONT_FAMILY, VIEW_WIDTH } from '../config';
import { Button } from '../view/button';
import type { Scene } from './scene';

export interface MenuCallbacks {
  onStart(): void;
  onLeaderboard(): void;
  onSettings(): void;
}

export class MenuScene implements Scene {
  readonly container = new Container();
  private readonly callbacks: MenuCallbacks;

  constructor(callbacks: MenuCallbacks) {
    this.callbacks = callbacks;
    
  }

  enter(): void {
    const cx = VIEW_WIDTH / 2;

    const title = new Text({
      text: 'Grid Number',
      style: { fontFamily: UI_FONT_FAMILY, fontSize: 72, fill: 0xffffff },
    });
    title.anchor.set(0.5);
    title.position.set(cx, 220);

    const guide = new Text({
      text: 'Drag to select numbers that total 10.\nClear as many as you can before time runs out!',
      style: {
        fontFamily: UI_FONT_FAMILY, fontSize: 24, fill: 0xcbd5e1,
        align: 'center', lineHeight: 42,
      },
    });
    guide.anchor.set(0.5);
    guide.position.set(cx, 400);

    const start = new Button('START', () => this.callbacks.onStart());
    start.position.set(cx, 540);

    const board = new Button('SCORE BOARD', () => this.callbacks.onLeaderboard());
    board.position.set(cx, 620);

    const settings = new Button('SOUND', () => this.callbacks.onSettings());
    settings.position.set(cx, 700);

    this.container.addChild(title, guide, start, board, settings);
  }

  exit(): void {
    this.container.destroy({ children: true });
  }
}