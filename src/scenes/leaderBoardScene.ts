import { Container, Text } from 'pixi.js';
import { UI_FONT_FAMILY, VIEW_WIDTH } from '../config';
import { fetchTop, type ScoreEntry } from '../api/leaderboard';
import { promptPlayerName } from '../ui/namePrompt';
import { getPlayerName, setPlayerName } from '../utils/playerName';
import { Button } from '../view/button';
import type { Scene } from './scene';

export interface LeaderboardCallbacks {
  onBack(): void;
}

const ROW_HEIGHT = 46;
const FIRST_ROW_Y = 190;

const formatTime = (d: Date | null): string =>
  d
    ? d.toLocaleString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : '';

export class LeaderboardScene implements Scene {
  readonly container = new Container();
  private readonly callbacks: LeaderboardCallbacks;
  private readonly rows = new Container();
  private readonly message = new Text({
    text: '',
    style: { fontFamily: UI_FONT_FAMILY, fontSize: 26, fill: 0xcbd5e1 },
  });
  private entries: ScoreEntry[] = [];
  private alive = true;

  constructor(callbacks: LeaderboardCallbacks) {
    this.callbacks = callbacks;
  }

  enter(): void {
    const cx = VIEW_WIDTH / 2;

    const title = new Text({
      text: 'SCORE BOARD',
      style: { fontFamily: UI_FONT_FAMILY, fontSize: 60, fontWeight: 'bold', fill: 0xffffff },
    });
    title.anchor.set(0.5);
    title.position.set(cx, 90);

    this.message.anchor.set(0.5);
    this.message.position.set(cx, 400);

    const back = new Button('Back', () => this.callbacks.onBack(), 220);
    back.position.set(cx - 240, 730);
    const rename = new Button('Rename', () => void this.rename(), 220);
    rename.position.set(cx, 730);
    const refresh = new Button('Refresh', () => void this.load(true), 220);
    refresh.position.set(cx + 240, 730);

    this.container.addChild(title, this.rows, this.message, back, rename, refresh);
    void this.load(false);
  }

  exit(): void {
    this.alive = false;
    this.container.destroy({ children: true });
  }

  private async load(force: boolean): Promise<void> {
    this.message.text = 'Loading...';
    this.rows.removeChildren().forEach((c) => c.destroy());
    try {
      const data = await fetchTop(force);
      if (!this.alive) return;
      this.entries = data;
      this.message.text = data.length === 0 ? 'No scores yet. Be the first!' : '';
      this.renderRows();
    } catch (e) {
      console.warn('[leaderboard] failed to load leaderboard:', e);
      if (this.alive) this.message.text = 'Failed to load leaderboard. Something went wrong.';
    }
  }

  private async rename(): Promise<void> {
    const name = await promptPlayerName(getPlayerName() ?? '');
    if (!name) return;
    setPlayerName(name);
    if (this.alive) this.renderRows(); // tô sáng lại các dòng theo tên mới
  }

  private renderRows(): void {
    this.rows.removeChildren().forEach((c) => c.destroy());
    const cx = VIEW_WIDTH / 2;
    const me = getPlayerName();

    const make = (text: string, x: number, y: number, rightAlign: boolean, fill: number): void => {
      const t = new Text({
        text,
        style: { fontFamily: UI_FONT_FAMILY, fontSize: 26, fill },
      });
      t.anchor.set(rightAlign ? 1 : 0, 0.5);
      t.position.set(x, y);
      this.rows.addChild(t);
    };

    this.entries.forEach((e, i) => {
      const y = FIRST_ROW_Y + i * ROW_HEIGHT;
      const fill = me !== null && e.name === me ? 0xfacc15 : 0xffffff;
      make(String(i + 1), cx - 380, y, false, fill);
      make(e.name, cx - 320, y, false, fill);
      make(String(e.points), cx + 90, y, true, fill);
      make(formatTime(e.createdAt), cx + 390, y, true, 0xcbd5e1);
    });
  }
}