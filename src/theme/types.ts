import type { Texture } from 'pixi.js';
import type { Sound } from '@pixi/sound';

export interface ThemeColors {
  background: number;
  board: number;
  cell: number;
  digit: number;
  digitStroke: number;
  select: number;          // màu khung kéo chọn
  fx: number;              // màu (tint) hạt hiệu ứng khi ăn
}

/** Nội dung file theme.json: mọi trường đều tùy chọn, thiếu thì dùng mặc định. */
export interface ThemeManifest {
  id: string;
  name: string;
  background?: string;
  board?: string;
  cell?: string;
  selection?: string;
  selectionSlice?: number;
  fxClear?: string;
  sounds?: { score?: string; cancel?: string; music?: string };
  font?: string;
  fontFile?: string;
  colors?: { [K in keyof ThemeColors]?: string };
  idle?: { type?: 'none' | 'bob'; amplitude?: number; duration?: number };
  clearFx?: { count?: number; distance?: number; duration?: number };
  digitOffset?: { x?: number; y?: number };
}

/** Theme đã load xong, dùng trực tiếp trong game. */
export interface Theme {
  id: string;
  name: string;
  fontFamily: string[];
  colors: ThemeColors;
  idle: { enabled: boolean; amplitude: number; duration: number };
  clearFx: { count: number; distance: number; duration: number };
  selectionSlice: number;
  textures: {
    background?: Texture;
    board?: Texture;
    cell?: Texture;
    selection?: Texture;
    fxClear?: Texture;
  };
  sounds: { score?: Sound; cancel?: Sound; music?: Sound };
  digitOffset: { x: number; y: number };
}