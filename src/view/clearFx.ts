import { Container, Graphics, Sprite } from 'pixi.js';
import gsap from 'gsap';
import type { Theme } from '../theme/types';

const PARTICLE_PX = 24; // kích thước hiển thị của một hạt khi dùng ảnh

export function playBurst(layer: Container, x: number, y: number, theme: Theme): void {
  const { count, distance, duration } = theme.clearFx;
  const tex = theme.textures.fxClear;
  const baseScale = tex ? PARTICLE_PX / Math.max(tex.width, tex.height) : 1;

  for (let i = 0; i < count; i++) {
    const p = tex
      ? new Sprite({ texture: tex, anchor: 0.5 })
      : new Graphics().circle(0, 0, 5).fill({ color: 0xffffff });
    p.tint = theme.colors.fx;
    p.position.set(x, y);
    p.scale.set(baseScale);
    layer.addChild(p);

    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.6;
    const dist = distance * (0.6 + Math.random() * 0.6);
    const time = duration * (0.8 + Math.random() * 0.4);

    gsap.to(p, {
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist - 20,   // trôi nhẹ lên trên
      alpha: 0,
      duration: time,
      ease: 'power2.out',
      onComplete: () => p.destroy(),
    });
    gsap.to(p.scale, { x: baseScale * 0.3, y: baseScale * 0.3, duration: time });
  }
}