import { Container, Graphics, Text } from 'pixi.js';
import { UI_FONT_FAMILY } from '../config';

export class Button extends Container {
  constructor(
    caption: string,
    onClick: () => void,
    width = 260,
    height = 64,
    fontSize = 24,
  ) {
    super();

    const bg = new Graphics()
      .roundRect(0, 0, width, height, 14)
      .fill({ color: 0x3b82f6 });

    const text = new Text({
      text: caption,
      style: { fontFamily: UI_FONT_FAMILY, fontSize, fill: 0xffffff },
    });
    text.anchor.set(0.5);
    text.position.set(width / 2, height / 2);

    this.addChild(bg, text);
    this.pivot.set(width / 2, height / 2);

    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointerover', () => this.scale.set(1.06));
    this.on('pointerout', () => this.scale.set(1));
    this.on('pointertap', onClick);
  }
}