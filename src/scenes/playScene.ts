import { Application, Container, type FederatedPointerEvent } from 'pixi.js';
import gsap from 'gsap';
import { ROUND_SECONDS, VIEW_WIDTH } from '../config';
import { clearRect, generateBoard, remainingCount, type Grid } from '../core/board';
import { hasMove, isClearable, makeRect } from '../core/rules';
import { ScoreKeeper, type EndReason, type RoundResult } from '../core/score';
import { AudioManager } from '../audio/audioManager';
import type { Theme } from '../theme/types';
import { createBackground } from '../view/background';
import { BoardView, type CellPos } from '../view/boardView';
import { Button } from '../view/button';
import { Hud } from '../view/hud';
import { PauseOverlay } from '../view/pauseOverlay';
import type { Scene } from './scene';

export interface PlayCallbacks {
  onFinish(result: RoundResult): void;
  onExit(): void;
}

const END_DELAY_SEC = 0.5;

export class PlayScene implements Scene {
  readonly container = new Container();
  private readonly app: Application;
  private readonly callbacks: PlayCallbacks;
  private readonly audio: AudioManager;
  private readonly board: BoardView;
  private readonly hud = new Hud();
  private readonly score = new ScoreKeeper();
  private readonly pauseOverlay: PauseOverlay;

  private grid: Grid = [];
  private start: CellPos | null = null;
  private current: CellPos | null = null;

  private remainingMs = ROUND_SECONDS * 1000;
  private shownSeconds = -1;
  private ended = false;
  private paused = false;
  private endCall: gsap.core.Tween | null = null;

  constructor(app: Application, theme: Theme, callbacks: PlayCallbacks) {
    this.app = app;
    this.callbacks = callbacks;
    this.audio = new AudioManager(theme);
    this.board = new BoardView(theme);

    const cx = VIEW_WIDTH / 2;
    const pauseBtn = new Button('Tạm dừng', () => this.setPaused(true), 130, 46, 20);
    pauseBtn.position.set(cx - 70, 46);
    const exitBtn = new Button('Thoát', () => this.callbacks.onExit(), 110, 46, 20);
    exitBtn.position.set(cx + 70, 46);

    this.pauseOverlay = new PauseOverlay(
      () => this.setPaused(false),
      () => this.callbacks.onExit(),
    );

    this.container.addChild(
      createBackground(theme),
      this.board,
      this.hud,
      pauseBtn,
      exitBtn,
      this.pauseOverlay,   // luôn ở trên cùng
    );
  }

  enter(): void {
    this.grid = generateBoard();
    this.board.build(this.grid);
    this.hud.setScore(0);
    this.hud.setTime(ROUND_SECONDS);
    this.audio.startMusic();

    const stage = this.app.stage;
    stage.eventMode = 'static';
    stage.hitArea = this.app.screen;
    stage.on('pointerdown', this.onDown);
    stage.on('pointermove', this.onMove);
    stage.on('pointerup', this.onUp);
    stage.on('pointerupoutside', this.onUp);
  }

  exit(): void {
    gsap.globalTimeline.resume();   // bắt buộc: có thể đang thoát từ trạng thái tạm dừng
    this.endCall?.kill();
    this.audio.stopAll();
    const stage = this.app.stage;
    stage.off('pointerdown', this.onDown);
    stage.off('pointermove', this.onMove);
    stage.off('pointerup', this.onUp);
    stage.off('pointerupoutside', this.onUp);
    this.container.destroy({ children: true });
  }

  update(deltaMs: number): void {
    if (this.ended || this.paused) return;
    this.remainingMs -= deltaMs;

    if (this.remainingMs <= 0) {
      this.remainingMs = 0;
      this.hud.setTime(0);
      this.finish('time');
      return;
    }
    const seconds = Math.ceil(this.remainingMs / 1000);
    if (seconds !== this.shownSeconds) {
      this.shownSeconds = seconds;
      this.hud.setTime(seconds);
    }
  }

  private setPaused(value: boolean): void {
    if (this.ended || value === this.paused) return;
    this.paused = value;

    if (value) {
      // Đang kéo dở thì hủy khung chọn trước khi dừng animation
      if (this.start) {
        this.board.selection.hide();
        this.start = null;
        this.current = null;
      }
      gsap.globalTimeline.pause();
      this.audio.pauseMusic();
    } else {
      gsap.globalTimeline.resume();
      this.audio.resumeMusic();
    }
    this.pauseOverlay.visible = value;
  }

  private finish(reason: EndReason): void {
    if (this.ended) return;
    this.ended = true;

    if (this.start) {
      this.board.selection.cancel(makeRect(this.start.r, this.start.c, this.start.r, this.start.c));
      this.start = null;
      this.current = null;
    }

    this.endCall = gsap.delayedCall(END_DELAY_SEC, () => {
      this.callbacks.onFinish(this.score.toResult(reason, remainingCount(this.grid)));
    });
  }

  private onDown = (e: FederatedPointerEvent): void => {
    if (this.ended || this.paused) return;
    const cell = this.board.pointToCell(e.global);
    if (!cell) return;
    this.start = cell;
    this.current = cell;
    this.updateSelection();
  };

  private onMove = (e: FederatedPointerEvent): void => {
    if (this.ended || this.paused || !this.start) return;
    const cell = this.board.pointToCellClamped(e.global);
    if (this.current && cell.r === this.current.r && cell.c === this.current.c) return;
    this.current = cell;
    this.updateSelection();
  };

  private onUp = (): void => {
    if (this.ended || this.paused || !this.start || !this.current) return;
    const rect = makeRect(this.start.r, this.start.c, this.current.r, this.current.c);
    const startRect = makeRect(this.start.r, this.start.c, this.start.r, this.start.c);
    this.start = null;
    this.current = null;

    if (isClearable(this.grid, rect)) {
      const cleared = clearRect(this.grid, rect);
      this.score.registerClear(cleared.length);
      this.hud.setScore(this.score.points);
      this.audio.playScore();
      this.board.selection.confirm();
      void this.board.playClear(cleared);

      if (!hasMove(this.grid)) {
        this.finish(remainingCount(this.grid) === 0 ? 'cleared-all' : 'no-moves');
      }
    } else {
      if (rect.r1 !== rect.r2 || rect.c1 !== rect.c2) this.audio.playCancel();
      this.board.selection.cancel(startRect);
    }
  };

  private updateSelection(): void {
    if (!this.start || !this.current) return;
    const rect = makeRect(this.start.r, this.start.c, this.current.r, this.current.c);
    this.board.selection.show(rect);
  }
}