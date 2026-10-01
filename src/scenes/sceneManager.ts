import type { Application } from 'pixi.js';
import type { Scene } from './scene';

export class SceneManager {
  private current: Scene | null = null;
  private readonly app: Application;

  constructor(app: Application) {
    this.app = app;
    app.ticker.add((ticker) => this.current?.update?.(ticker.deltaMS));
  }

  async change(next: Scene): Promise<void> {
    if (this.current) {
      this.app.stage.removeChild(this.current.container);
      this.current.exit();
    }
    this.current = next;
    this.app.stage.addChild(next.container);
    await next.enter();
  }
}