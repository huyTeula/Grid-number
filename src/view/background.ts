import { Container, Graphics, Sprite } from 'pixi.js';
import { VIEW_HEIGHT, VIEW_WIDTH } from '../config';
import type { Theme } from '../theme/types';

export function createBackground(theme: Theme): Container {
  const layer = new Container();
  const tex = theme.textures.background;

  if (tex) {
    const sprite = new Sprite(tex);
    sprite.anchor.set(0.5);
    sprite.scale.set(Math.max(VIEW_WIDTH / tex.width, VIEW_HEIGHT / tex.height));
    sprite.position.set(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
    layer.addChild(sprite);
  } else {
    layer.addChild(
      new Graphics().rect(0, 0, VIEW_WIDTH, VIEW_HEIGHT).fill({ color: theme.colors.background }),
    );
  }
  return layer;
}