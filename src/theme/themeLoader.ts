import { Assets, Color, type Texture } from "pixi.js";
import { Sound } from "@pixi/sound";
import { pick } from "../utils/random";
import type { Theme, ThemeColors, ThemeManifest } from "./types";
import { DIGIT_FONT_FAMILY, DIGIT_FONT_OFFSET } from "../config";
import { loadFont } from "../utils/fonts";

/** Thêm id vào đây khi có theme mới (kèm thư mục public/themes/<id>/). */
export const THEME_IDS: readonly string[] = ["ocean"];

const DEFAULT_COLORS: ThemeColors = {
  background: 0x1b2733,
  board: 0x14202b,
  cell: 0x2f4358,
  digit: 0xffffff,
  digitStroke: 0x14202b,
  select: 0x7dd3fc,
  fx: 0xffffff,
};

const cache = new Map<string, Promise<Theme>>();

function parseColor(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  try {
    return new Color(value).toNumber();
  } catch {
    return fallback;
  }
}

async function fileExists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD" });
    const type = res.headers.get("content-type") ?? "";
    return res.ok && !type.includes("text/html");
  } catch {
    return false;
  }
}

async function loadManifest(base: string, id: string): Promise<ThemeManifest> {
  try {
    const res = await fetch(base + "theme.json");
    if (res.ok) return { id, name: id, ...(await res.json()) };
  } catch {
    /* không có file hoặc JSON hỏng -> dùng mặc định */
  }
  return { id, name: id };
}

async function loadTexture(
  base: string,
  file?: string
): Promise<Texture | undefined> {
  if (!file) return undefined;
  const url = base + file;
  if (!(await fileExists(url))) return undefined;
  try {
    return await Assets.load<Texture>(url);
  } catch {
    return undefined;
  }
}

async function loadSound(
  base: string,
  file?: string
): Promise<Sound | undefined> {
  if (!file) return undefined;
  const url = base + file;
  if (!(await fileExists(url))) return undefined;
  return new Promise((resolve) => {
    try {
      Sound.from({
        url,
        preload: true,
        loaded: (err, sound) => resolve(err ? undefined : sound),
      });
    } catch {
      resolve(undefined);
    }
  });
}

async function buildTheme(id: string): Promise<Theme> {
  const base = `${import.meta.env.BASE_URL}themes/${id}/`;
  const m = await loadManifest(base, id);
  let fontFamily: string[] = DIGIT_FONT_FAMILY;
  if (m.font) {
    const ready = m.fontFile ? await loadFont(base + m.fontFile, m.font) : true;
    if (ready) fontFamily = [m.font, ...DIGIT_FONT_FAMILY];
  }
  const [background, board, cell, selection, fxClear, score, cancel, music] =
    await Promise.all([
      loadTexture(base, m.background),
      loadTexture(base, m.board),
      loadTexture(base, m.cell),
      loadTexture(base, m.selection),
      loadTexture(base, m.fxClear),
      loadSound(base, m.sounds?.score),
      loadSound(base, m.sounds?.cancel),
      loadSound(base, m.sounds?.music),
    ]);

  const c = m.colors ?? {};
  const d = DEFAULT_COLORS;

  return {
    id: m.id,
    name: m.name,
    fontFamily,
    colors: {
      background: parseColor(c.background, d.background),
      board: parseColor(c.board, d.board),
      cell: parseColor(c.cell, d.cell),
      digit: parseColor(c.digit, d.digit),
      digitStroke: parseColor(c.digitStroke, d.digitStroke),
      select: parseColor(c.select, d.select),
      fx: parseColor(c.fx, d.fx),
    },
    digitOffset: {
      x: m.digitOffset?.x ?? DIGIT_FONT_OFFSET.x,
      y: m.digitOffset?.y ?? DIGIT_FONT_OFFSET.y,
    },
    idle: {
      enabled: (m.idle?.type ?? "none") === "bob",
      amplitude: m.idle?.amplitude ?? 3,
      duration: m.idle?.duration ?? 1.6,
    },
    clearFx: {
      count: m.clearFx?.count ?? 6,
      distance: m.clearFx?.distance ?? 48,
      duration: m.clearFx?.duration ?? 0.6,
    },
    selectionSlice: m.selectionSlice ?? 16,
    textures: { background, board, cell, selection, fxClear },
    sounds: { score, cancel, music },
  };
}

/** Mỗi theme chỉ load một lần, các lần sau lấy từ cache. */
export function loadTheme(id: string): Promise<Theme> {
  let p = cache.get(id);
  if (!p) {
    p = buildTheme(id);
    cache.set(id, p);
  }
  return p;
}

export const loadRandomTheme = (): Promise<Theme> => loadTheme(pick(THEME_IDS));
