import { Container, Graphics, Sprite, type DestroyOptions, type PointData } from 'pixi.js';
import gsap from 'gsap';
import { BOARD_X, BOARD_Y, CELL_SIZE, COLS, ROWS } from '../config';
import type { Cell, Grid } from '../core/board';
import type { Theme } from '../theme/types';
import { CellView } from './cellView';
import { playBurst } from './clearFx';
import { SelectionView } from './selectionView';

export interface CellPos { r: number; c: number; }

const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));
const FRAME_PAD = 8;

export class BoardView extends Container {
  readonly selection: SelectionView;
  private readonly theme: Theme;
  private cells: (CellView | null)[][] = [];
  private readonly cellLayer = new Container();
  private readonly fxLayer = new Container();

  constructor(theme: Theme) {
    super();
    this.theme = theme;
    this.selection = new SelectionView(theme);
    this.position.set(BOARD_X, BOARD_Y);
    this.cellLayer.interactiveChildren = false;
    const fw = COLS * CELL_SIZE + FRAME_PAD * 2;
    const fh = ROWS * CELL_SIZE + FRAME_PAD * 2;
    const tex = theme.textures.board;
    if (tex) {
      const frame = new Sprite(tex);
      frame.position.set(-FRAME_PAD, -FRAME_PAD);
      frame.width = fw;
      frame.height = fh;
      this.addChild(frame);
    } else {
      this.addChild(
        new Graphics()
          .roundRect(-FRAME_PAD, -FRAME_PAD, fw, fh, 16)
          .fill({ color: theme.colors.board }),
      );
    }

    this.addChild(this.cellLayer, this.selection, this.fxLayer);
  }

  build(grid: Grid): void {
    this.cellLayer.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.cells = grid.map((row, r) =>
      row.map((value, c) => {
        if (value === 0) return null;
        const cell = new CellView(value, this.theme);
        cell.position.set(c * CELL_SIZE + CELL_SIZE / 2, r * CELL_SIZE + CELL_SIZE / 2);
        this.cellLayer.addChild(cell);
        return cell;
      }),
    );
  }

  /** Ô biến mất kèm hạt hiệu ứng, rồi hủy sprite. */
  async playClear(cleared: Cell[]): Promise<void> {
    const tasks = cleared.map(({ r, c }) => {
      const cell = this.cells[r][c];
      this.cells[r][c] = null;
      if (!cell) return Promise.resolve();

      playBurst(
        this.fxLayer,
        c * CELL_SIZE + CELL_SIZE / 2,
        r * CELL_SIZE + CELL_SIZE / 2,
        this.theme,
      );
      return cell.playClear().then(() => cell.destroy({ children: true }));
    });
    await Promise.all(tasks);
  }

  /** Tọa độ màn hình -> ô. Trả về null nếu nằm ngoài bảng. */
  pointToCell(global: PointData): CellPos | null {
    const p = this.toLocal(global);
    const c = Math.floor(p.x / CELL_SIZE);
    const r = Math.floor(p.y / CELL_SIZE);
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
    return { r, c };
  }

  /** Giống trên nhưng kẹp vào biên bảng, dùng khi đang kéo ra ngoài bảng. */
  pointToCellClamped(global: PointData): CellPos {
    const p = this.toLocal(global);
    return {
      r: clamp(Math.floor(p.y / CELL_SIZE), ROWS - 1),
      c: clamp(Math.floor(p.x / CELL_SIZE), COLS - 1),
    };
  }

  override destroy(options?: DestroyOptions): void {
    for (const child of this.fxLayer.children) gsap.killTweensOf([child, child.scale]);
    super.destroy(options);
  }
}