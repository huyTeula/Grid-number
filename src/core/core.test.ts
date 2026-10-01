import { describe, it, expect } from 'vitest';
import { generateBoard, clearRect, remainingCount } from './board';
import { makeRect, sumRect, isClearable, hasMove } from './rules';
import { ROWS, COLS } from '../config';

describe('core', () => {
  it('bảng mới đủ 150 ô, giá trị 1..9 và luôn có nước đi', () => {
    for (let i = 0; i < 200; i++) {
      const g = generateBoard();
      expect(remainingCount(g)).toBe(ROWS * COLS);
      expect(g.flat().every(v => v >= 1 && v <= 9)).toBe(true);
      expect(hasMove(g)).toBe(true);
    }
  });

  it('ô trống tính 0 và clearRect xóa đúng', () => {
    const g = generateBoard();
    g[0][0] = 4; g[0][1] = 6;
    const rect = makeRect(0, 1, 0, 0);          // kéo ngược vẫn đúng
    expect(sumRect(g, rect)).toBe(10);
    expect(isClearable(g, rect)).toBe(true);
    expect(clearRect(g, rect)).toHaveLength(2);
    expect(g[0][0]).toBe(0);
    expect(remainingCount(g)).toBe(ROWS * COLS - 2);
  });
});