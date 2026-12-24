import { Container, Graphics, Sprite, Text, type DestroyOptions } from 'pixi.js';
import gsap from 'gsap';
import { CELL_SIZE } from '../config';
import type { Theme } from '../theme/types';
import { inkShiftX } from '../utils/glyphCenter';

const PAD = 3;
const FONT_SIZE = 40;
const FONT_BOLD = false;
export class CellView extends Container {
  private readonly digit: Text;

  constructor(value: number, theme: Theme) {
    super();
    const size = CELL_SIZE - PAD * 2;

    let tile: Sprite | Graphics;
    const tex = theme.textures.cell;
    if (tex) {
      tile = new Sprite(tex);
      tile.width = size;
      tile.height = size;
    } else {
      tile = new Graphics().roundRect(0, 0, size, size, 10).fill({ color: theme.colors.cell });
    }
    tile.position.set(PAD, PAD);

    this.digit = new Text({
      text: String(value),
      style: {
        fontFamily: theme.fontFamily,
        fontSize: FONT_SIZE,
        fill: theme.colors.digit,
        stroke: { color: theme.colors.digitStroke, width: 4 },
      },
    });
    this.digit.anchor.set(0.5);
    const shiftX = inkShiftX(String(value), theme.fontFamily, FONT_SIZE, FONT_BOLD);
    const baseY = CELL_SIZE / 2 + theme.digitOffset.y;
    this.digit.position.set(CELL_SIZE / 2 + theme.digitOffset.x + shiftX, baseY);

    this.addChild(tile, this.digit);
    this.pivot.set(CELL_SIZE / 2, CELL_SIZE / 2); // scale quanh tâm ô

    if (theme.idle.enabled) {
      const { amplitude, duration } = theme.idle;
      gsap.to(this.digit, {
        y: CELL_SIZE / 2 - amplitude,
        duration,
        ease: 'sine.inOut',
        yoyo: true,

        delay: Math.random() * duration,
      });
    }
  }

  /** Ô biến mất: co nhỏ + mờ dần. Hạt hiệu ứng do BoardView phát. */
  playClear(): Promise<void> {
    gsap.killTweensOf(this.digit); // dừng nhấp nhô
    return new Promise((resolve) => {
      gsap.to(this.scale, { x: 0, y: 0, duration: 0.22, ease: 'back.in(2)' });
      gsap.to(this, {
        alpha: 0,
        duration: 0.22,
        onComplete: () => {
          this.visible = false;
          resolve();
        },
      });
    });
  }

  override destroy(options?: DestroyOptions): void {
    gsap.killTweensOf([this.digit, this, this.scale]);
    super.destroy(options);
  }
}