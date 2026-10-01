import { COLS, ROWS, TARGET, PLANTED_GROUPS } from '../config';
import { type Rng, randInt, shuffle, pick } from '../utils/random';

export type Grid = number[][];

/** Hình chữ nhật đã chuẩn hóa: r1<=r2, c1<=c2 (gồm cả hai đầu). */
export interface Rect { r1: number; c1: number; r2: number; c2: number; }

export interface Cell { r: number; c: number; value: number; }

// Nhóm k số chỉ đặt vào hình chữ nhật có ĐÚNG k ô (h x w),
// để không có số lạ nào lọt vào vùng chọn làm sai tổng.
const SHAPES: Record<number, ReadonlyArray<readonly [number, number]>> = {
  2: [[1, 2], [2, 1]],
  3: [[1, 3], [3, 1]],
  4: [[1, 4], [4, 1], [2, 2]],
  5: [[1, 5], [5, 1]],
};

// Chia TARGET thành k số, mỗi số >= 1. Với k >= 2 thì số lớn nhất
// là 1 + (10 - k) <= 9 nên không cần kiểm tra lại.
function randomComposition(k: number, rng: Rng): number[] {
  const parts = new Array<number>(k).fill(1);
  for (let left = TARGET - k; left > 0; left--) parts[randInt(k, rng)]++;
  return parts;
}

export function createEmptyGrid(): Grid {
  return Array.from({ length: ROWS }, () => new Array<number>(COLS).fill(0));
}

export function generateBoard(
  groupCount: number = PLANTED_GROUPS,
  rng: Rng = Math.random,
): Grid {
  const grid = createEmptyGrid();
  const used = Array.from({ length: ROWS }, () => new Array<boolean>(COLS).fill(false));

  let placed = 0;
  for (let tries = 0; placed < groupCount && tries < 500; tries++) {
    const k = 2 + randInt(4, rng);                    // 2..5
    const [h, w] = pick(SHAPES[k], rng);
    const r0 = randInt(ROWS - h + 1, rng);
    const c0 = randInt(COLS - w + 1, rng);

    let free = true;
    for (let r = r0; r < r0 + h && free; r++)
      for (let c = c0; c < c0 + w; c++)
        if (used[r][c]) { free = false; break; }
    if (!free) continue;

    const nums = shuffle(randomComposition(k, rng), rng);
    let i = 0;
    for (let r = r0; r < r0 + h; r++)
      for (let c = c0; c < c0 + w; c++) {
        grid[r][c] = nums[i++];
        used[r][c] = true;
      }
    placed++;
  }

  // Các ô còn lại điền ngẫu nhiên 1..9
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (!used[r][c]) grid[r][c] = 1 + randInt(9, rng);

  return grid;
}

/** Xóa các ô còn số trong rect, trả về danh sách ô vừa xóa (để view chạy hiệu ứng). */
export function clearRect(grid: Grid, rect: Rect): Cell[] {
  const cleared: Cell[] = [];
  for (let r = rect.r1; r <= rect.r2; r++)
    for (let c = rect.c1; c <= rect.c2; c++) {
      const value = grid[r][c];
      if (value !== 0) {
        cleared.push({ r, c, value });
        grid[r][c] = 0;
      }
    }
  return cleared;
}

export function remainingCount(grid: Grid): number {
  let n = 0;
  for (const row of grid) for (const v of row) if (v !== 0) n++;
  return n;
}