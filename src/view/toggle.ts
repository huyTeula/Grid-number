import { Container, Graphics } from 'pixi.js';

const W = 76;
const H = 38;

export class Toggle extends Container {
  private readonly bg = new Graphics();
  private readonly knob = new Graphics();
  private isOn: boolean;
  private readonly onChange: (on: boolean) => void;

  constructor(initial: boolean, onChange: (on: boolean) => void) {
    super();
    this.isOn = initial;
    this.onChange = onChange;

    this.addChild(this.bg, this.knob);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointertap', () => {
      this.isOn = !this.isOn;
      this.redraw();
      this.onChange(this.isOn);
    });
    this.redraw();
  }

  private redraw(): void {
    this.bg
      .clear()
      .roundRect(0, 0, W, H, H / 2)
      .fill({ color: this.isOn ? 0x22c55e : 0x475569 });
    this.knob
      .clear()
      .circle(this.isOn ? W - H / 2 : H / 2, H / 2, H / 2 - 4)
      .fill({ color: 0xffffff });
  }
}