import type { Application, PointData } from 'pixi.js';
import { VIEW_HEIGHT, VIEW_WIDTH } from '../config';

/**
 * Đặt canvas ở giữa cửa sổ. Không bao giờ phóng to (giữ nét chữ); chỉ thu nhỏ khi cửa sổ
 * không đủ chỗ. Trên thiết bị cảm ứng đang để dọc thì xoay canvas 90° để hiện ngang.
 */
export function setupScreenFit(app: Application): void {
  const canvas = app.canvas;
  const events = app.renderer.events;
  const originalMap = events.mapPositionToPoint.bind(events);
  const coarse = window.matchMedia('(pointer: coarse)');

  let rotated = false;
  let scaleX = 1;
  let scaleY = 1;

  const apply = (): void => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    rotated = coarse.matches && vh > vw;

    // Khung "ngang" có sẵn để đặt game vào
    const availW = rotated ? vh : vw;
    const availH = rotated ? vw : vh;
    const scale = Math.min(1, availW / VIEW_WIDTH, availH / VIEW_HEIGHT);

    // Kích thước và vị trí luôn là số nguyên để canvas không rơi vào nửa pixel
    const w = Math.round(VIEW_WIDTH * scale);
    const h = Math.round(VIEW_HEIGHT * scale);
    scaleX = w / VIEW_WIDTH;
    scaleY = h / VIEW_HEIGHT;

    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.style.left = `${Math.round((vw - w) / 2)}px`;
    canvas.style.top = `${Math.round((vh - h) / 2)}px`;
    canvas.style.transform = rotated ? 'rotate(90deg)' : 'none';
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
    point.x = dy / scaleX + VIEW_WIDTH / 2;
    point.y = -dx / scaleY + VIEW_HEIGHT / 2;
  };

  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', apply);
  apply();
}