import { Container, Graphics, NineSliceSprite, type DestroyOptions } from 'pixi.js';
import gsap from 'gsap';
import { CELL_SIZE } from '../config';
import type { Rect } from '../core/board';
import type { Theme } from '../theme/types';

interface PxRect { x: number; y: number; w: number; h: number; }

const toPx = (r: Rect): PxRect => ({
  x: r.c1 * CELL_SIZE,
  y: r.r1 * CELL_SIZE,
  w: (r.c2 - r.c1 + 1) * CELL_SIZE,
  h: (r.r2 - r.r1 + 1) * CELL_SIZE,
});

export class SelectionView extends Container {
  private readonly color: number;
  private readonly box = new Graphics();
  private readonly frame: NineSliceSprite | null = null;
  private px: PxRect = { x: 0, y: 0, w: 0, h: 0 };

  constructor(theme: Theme) {
    super();
    this.color = theme.colors.select;

    const tex = theme.textures.selection;
    if (tex) {
      const s = theme.selectionSlice;
      this.frame = new NineSliceSprite({
        texture: tex, leftWidth: s, topHeight: s, rightWidth: s, bottomHeight: s,
      });
    }

    this.addChild(this.box);
    if (this.frame) this.addChild(this.frame);
    this.visible = false;
  }

  show(rect: Rect): void {
    this.stopTweens();
    this.visible = true;
    this.alpha = 1;
    this.px = toPx(rect);
    this.redraw();
  }

  /** Thả sai: khung thu nhỏ về ô xuất phát rồi ẩn. */
  cancel(start: Rect): void {
    this.stopTweens();
    const to = toPx(start);
    gsap.to(this.px, {
      ...to,
      duration: 0.15,
      ease: 'power2.in',
      onUpdate: () => this.redraw(),
      onComplete: () => this.hide(),
    });
  }

  /** Thả đúng: mờ dần rồi ẩn. */
  confirm(): void {
    this.stopTweens();
    gsap.to(this, { alpha: 0, duration: 0.25, onComplete: () => this.hide() });
  }

  hide(): void {
    this.visible = false;
  }

  override destroy(options?: DestroyOptions): void {
    this.stopTweens();
    super.destroy(options);
  }

  private redraw(): void {
    const { x, y, w, h } = this.px;
    this.box.clear().roundRect(x, y, w, h, 8).fill({ color: this.color, alpha: 0.25 });

    if (this.frame) {
      this.frame.position.set(x, y);
      this.frame.width = w;
      this.frame.height = h;
      this.frame.tint = this.color;
    } else {
      this.box.stroke({ width: 3, color: this.color });
    }
  }

  private stopTweens(): void {
    gsap.killTweensOf([this.px, this]);
  }
}