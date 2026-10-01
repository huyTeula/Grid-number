import { Container, Text } from 'pixi.js';
import { BOARD_X, CELL_SIZE, COLS, LOW_TIME_SECONDS } from '../config';

const formatTime = (s: number): string =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const style = { fontFamily: 'Arial', fontSize: 28, fontWeight: 'bold' as const, fill: 0xffffff };

export class Hud extends Container {
  private readonly scoreText = new Text({ text: '', style: { ...style } });
  private readonly timeText = new Text({ text: '', style: { ...style } });
  private low = false;

  constructor() {
    super();
    this.scoreText.position.set(BOARD_X, 30);
    this.timeText.anchor.set(1, 0);
    this.timeText.position.set(BOARD_X + COLS * CELL_SIZE, 30);
    this.addChild(this.scoreText, this.timeText);
  }

  setScore(points: number): void {
    this.scoreText.text = `Điểm: ${points}`;
  }

  /** seconds: số giây còn lại (làm tròn lên). */
  setTime(seconds: number): void {
    this.timeText.text = `Thời gian: ${formatTime(seconds)}`;
    const low = seconds <= LOW_TIME_SECONDS;
    if (low !== this.low) {
      this.low = low;
      this.timeText.style.fill = low ? 0xf87171 : 0xffffff;
    }
  }
}