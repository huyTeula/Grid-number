import { Text, type Application } from 'pixi.js';
import { UI_FONT_FAMILY, VIEW_HEIGHT, VIEW_WIDTH } from '../config';
import type { Scene } from './scene';

const FOOTER_TEXT = '© All rights reserved by COGNOSPHERE. Other properties belong to their respective owners.';

export class SceneManager {
  private current: Scene | null = null;
  private readonly app: Application;
  private readonly footerText = new Text({
    text: FOOTER_TEXT,
    style: {
      fontFamily: UI_FONT_FAMILY,
      fontSize: 14,
      fill: 0xcbd5e1,
      letterSpacing: 0.2,
    },
  });

  constructor(app: Application) {
    this.app = app;
    this.footerText.anchor.set(1, 1);
    this.footerText.position.set(VIEW_WIDTH - 16, VIEW_HEIGHT - 12);
    this.footerText.alpha = 0.9;
    this.app.stage.addChild(this.footerText);
    app.ticker.add((ticker) => this.current?.update?.(ticker.deltaMS));
  }

  async change(next: Scene): Promise<void> {
    if (this.current) {
      this.app.stage.removeChild(this.current.container);
      this.current.exit();
    }
    this.current = next;
    this.app.stage.addChild(next.container);
    this.app.stage.addChild(this.footerText);
    await next.enter();
  }
}