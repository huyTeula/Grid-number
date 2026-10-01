import { POINTS_PER_CLEAR } from '../config';

export type EndReason = 'time' | 'no-moves' | 'cleared-all';

export interface RoundResult {
  points: number;
  clears: number;        // số lần ăn thành công
  cellsCleared: number;  // tổng số ô đã ăn
  remaining: number;     // số ô còn lại trên bảng
  reason: EndReason;
}

export class ScoreKeeper {
  points = 0;
  clears = 0;
  cellsCleared = 0;

  registerClear(cellCount: number): number {
    this.points += POINTS_PER_CLEAR;
    this.clears++;
    this.cellsCleared += cellCount;
    return POINTS_PER_CLEAR;
  }

  toResult(reason: EndReason, remaining: number): RoundResult {
    return {
      points: this.points,
      clears: this.clears,
      cellsCleared: this.cellsCleared,
      remaining,
      reason,
    };
  }

  reset(): void {
    this.points = 0;
    this.clears = 0;
    this.cellsCleared = 0;
  }
}