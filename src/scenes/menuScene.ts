import { Container, Text } from 'pixi.js';
import { VIEW_WIDTH } from '../config';
import { Button } from '../view/button';
import type { Scene } from './scene';

export interface MenuCallbacks {
  onStart(): void;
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
      style: { fontFamily: 'Arial', fontSize: 84, fontWeight: 'bold', fill: 0xffffff },
    });
    title.anchor.set(0.5);
    title.position.set(cx, 220);

    const guide = new Text({
      text: 'Kéo thả chuột chọn một vùng các số để có tổng bằng 10',
      style: {
        fontFamily: 'Arial', fontSize: 26, fill: 0xcbd5e1,
        align: 'center', lineHeight: 42,
      },
    });
    guide.anchor.set(0.5);
    guide.position.set(cx, 400);

    const start = new Button('Bắt đầu', () => this.callbacks.onStart());
    start.position.set(cx, 580);

    this.container.addChild(title, guide, start);
  }

  exit(): void {
    this.container.destroy({ children: true });
  }
}