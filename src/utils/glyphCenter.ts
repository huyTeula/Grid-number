const cache = new Map<string, number>();
let ctx: CanvasRenderingContext2D | null = null;

export function inkShiftX(
  char: string,
  fontFamily: string[],
  fontSize: number,
  bold: boolean,
): number {
  const key = `${char}|${fontFamily.join(',')}|${fontSize}|${bold}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  ctx ??= document.createElement('canvas').getContext('2d');
  if (!ctx) return 0;

  const family = fontFamily.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ');
  ctx.font = `${bold ? 'bold ' : ''}${fontSize}px ${family}`;
  ctx.textAlign = 'left';

  const m = ctx.measureText(char);
  const inkCenter = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
  const shift = m.width / 2 - inkCenter;
  cache.set(key, shift);
  return shift;
}