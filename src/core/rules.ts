import { COLS, ROWS, TARGET } from '../config';
import type { Cell, Grid, Rect } from './board';

/** Tạo rect chuẩn hóa từ hai ô bất kỳ (ô bắt đầu kéo và ô con trỏ hiện tại). */
export function makeRect(r1: number, c1: number, r2: number, c2: number): Rect {
  return {
    r1: Math.min(r1, r2), c1: Math.min(c1, c2),
    r2: Math.max(r1, r2), c2: Math.max(c1, c2),
  };
}

/** Tổng các ô trong rect (ô trống tính 0). */
export function sumRect(grid: Grid, rect: Rect): number {
  let sum = 0;
  for (let r = rect.r1; r <= rect.r2; r++)
    for (let c = rect.c1; c <= rect.c2; c++) sum += grid[r][c];
  return sum;
}

/** Các ô còn số trong rect. */
export function cellsInRect(grid: Grid, rect: Rect): Cell[] {
  const cells: Cell[] = [];
  for (let r = rect.r1; r <= rect.r2; r++)
    for (let c = rect.c1; c <= rect.c2; c++)
      if (grid[r][c] !== 0) cells.push({ r, c, value: grid[r][c] });
  return cells;
}

/** Thả chuột tại rect này có được ăn không. */
export function isClearable(grid: Grid, rect: Rect): boolean {
  return sumRect(grid, rect) === TARGET;
}

/** Tìm một rect bất kỳ có tổng = TARGET (prefix sum 2D). Không có thì trả về null. */
export function findMove(grid: Grid): Rect | null {
  const S: number[][] = Array.from({ length: ROWS + 1 }, () =>
    new Array<number>(COLS + 1).fill(0));
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      S[r + 1][c + 1] = grid[r][c] + S[r][c + 1] + S[r + 1][c] - S[r][c];

  for (let r1 = 0; r1 < ROWS; r1++)
    for (let r2 = r1; r2 < ROWS; r2++)
      for (let c1 = 0; c1 < COLS; c1++)
        for (let c2 = c1; c2 < COLS; c2++) {
          const sum = S[r2 + 1][c2 + 1] - S[r1][c2 + 1] - S[r2 + 1][c1] + S[r1][c1];
          if (sum === TARGET) return { r1, c1, r2, c2 };
        }
  return null;
}

export const hasMove = (grid: Grid): boolean => findMove(grid) !== null;