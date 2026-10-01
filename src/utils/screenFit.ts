import type { Application, PointData } from 'pixi.js';
import { VIEW_HEIGHT, VIEW_WIDTH } from '../config';

/**
 * Co canvas vừa cửa sổ. Trên thiết bị cảm ứng đang để dọc thì xoay canvas 90° để hiện ngang.
 * Canvas luôn nằm chính giữa cửa sổ.
 */
export function setupScreenFit(app: Application): void {
  const canvas = app.canvas;
  const events = app.renderer.events;
  const originalMap = events.mapPositionToPoint.bind(events);
  const coarse = window.matchMedia('(pointer: coarse)');

  let rotated = false;
  let scale = 1;

  const apply = (): void => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    rotated = coarse.matches && vh > vw;

    // Khung "ngang" có sẵn để đặt game vào
    const availW = rotated ? vh : vw;
    const availH = rotated ? vw : vh;
    scale = Math.min(availW / VIEW_WIDTH, availH / VIEW_HEIGHT);

    canvas.style.width = `${VIEW_WIDTH * scale}px`;
    canvas.style.height = `${VIEW_HEIGHT * scale}px`;
    canvas.style.transform = rotated
      ? 'translate(-50%, -50%) rotate(90deg)'
      : 'translate(-50%, -50%)';
  };

  // Quy đổi tọa độ chạm (px trên cửa sổ) -> tọa độ logic của game.
  // Khi canvas xoay 90° theo chiều kim đồng hồ thì: (dx, dy) = (-v, u), nên u = dy, v = -dx.
  events.mapPositionToPoint = (point: PointData, x: number, y: number): void => {
    if (!rotated) {
      originalMap(point, x, y);
      return;
    }
    const dx = x - window.innerWidth / 2;
    const dy = y - window.innerHeight / 2;
    point.x = dy / scale + VIEW_WIDTH / 2;
    point.y = -dx / scale + VIEW_HEIGHT / 2;
  };

  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', apply);
  apply();
}