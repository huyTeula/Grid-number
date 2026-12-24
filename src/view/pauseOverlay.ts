import { Container, Graphics, Text } from 'pixi.js';
import { UI_FONT_FAMILY, VIEW_HEIGHT, VIEW_WIDTH } from '../config';
import { Button } from './button';

export class PauseOverlay extends Container {
  constructor(onResume: () => void, onExit: () => void) {
    super();
    const cx = VIEW_WIDTH / 2;

    const dim = new Graphics()
      .rect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)
      .fill({ color: 0x000000, alpha: 0.78 });
    dim.eventMode = 'static'; // chặn tương tác với phần bên dưới

    const title = new Text({
      text: 'PAUSE',
      style: { fontFamily: UI_FONT_FAMILY, fontSize: 72, fill: 0xffffff },
    });
    title.anchor.set(0.5);
    title.position.set(cx, 280);

    const resume = new Button('Resume', onResume);
    resume.position.set(cx, 420);
    const exit = new Button('Exit', onExit);
    exit.position.set(cx, 510);

    this.addChild(dim, title, resume, exit);
    this.visible = false;
  }
}