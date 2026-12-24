import { Assets } from 'pixi.js';

/** Nạp một font từ URL. Trả về true nếu thành công; thất bại thì game dùng font dự phòng. */
export async function loadFont(url: string, family: string): Promise<boolean> {
  try {
    await Assets.load({ alias: `font-${family}`, src: url, data: { family } });
    return true;
  } catch (e) {
    console.warn(`[font] không nạp được "${family}" từ ${url}`, e);
    return false;
  }
}