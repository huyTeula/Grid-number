import { Container, Graphics, Rectangle, type FederatedPointerEvent } from 'pixi.js';

const TRACK_H = 10;
const THUMB_R = 14;

export class Slider extends Container {
  private readonly trackBar = new Graphics();
  private readonly fillBar = new Graphics();
  private readonly thumb = new Graphics();
  private readonly trackWidth: number;
  private readonly onChange: (value: number) => void;
  private readonly onCommit: () => void;
  private value: number;
  private dragging = false;

  /** onChange: gọi khi giá trị đổi; onCommit: gọi khi người chơi thả tay. */
  constructor(
    width: number,
    initial: number,
    onChange: (value: number) => void,
    onCommit: () => void,
  ) {
    super();
    this.trackWidth = width;
    this.value = initial;
    this.onChange = onChange;
    this.onCommit = onCommit;

    this.addChild(this.trackBar, this.fillBar, this.thumb);
    this.hitArea = new Rectangle(-THUMB_R - 4, -26, width + (THUMB_R + 4) * 2, 52);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointerdown', this.onDown);
    this.on('globalpointermove', this.onMove);
    this.on('pointerup', this.onUp);
    this.on('pointerupoutside', this.onUp);
    this.redraw();
  }

  setEnabled(enabled: boolean): void {
    this.alpha = enabled ? 1 : 0.4;
    this.eventMode = enabled ? 'static' : 'none';
    if (!enabled) this.dragging = false;
  }

  private onDown = (e: FederatedPointerEvent): void => {
    this.dragging = true;
    this.updateFrom(e);
  };

  private onMove = (e: FederatedPointerEvent): void => {
    if (this.dragging) this.updateFrom(e);
  };

  private onUp = (): void => {
    if (!this.dragging) return;
    this.dragging = false;
    this.onCommit();
  };

  private updateFrom(e: FederatedPointerEvent): void {
    const x = this.toLocal(e.global).x;
    const v = Math.min(1, Math.max(0, x / this.trackWidth));
    if (v === this.value) return;
    this.value = v;
    this.redraw();
    this.onChange(v);
  }

  private redraw(): void {
    const w = this.trackWidth;
    const x = w * this.value;
    this.trackBar
      .clear()
      .roundRect(0, -TRACK_H / 2, w, TRACK_H, TRACK_H / 2)
      .fill({ color: 0x334155 });
    this.fillBar
      .clear()
      .roundRect(0, -TRACK_H / 2, Math.max(x, 1), TRACK_H, TRACK_H / 2)
      .fill({ color: 0x3b82f6 });
    this.thumb
      .clear()
      .circle(x, 0, THUMB_R)
      .fill({ color: 0xffffff })
      .stroke({ width: 3, color: 0x3b82f6 });
  }
}