const NAME_KEY = 'grid:player-name';
const BEST_KEY = 'grid:best-score';
export const NAME_MAX = 20;

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* chế độ riêng tư: bỏ qua */ }
}

/** Bỏ ký tự điều khiển và dấu < >, gộp khoảng trắng, cắt tối đa NAME_MAX ký tự. */
export function sanitizeName(raw: string): string {
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(cleaned).slice(0, NAME_MAX).join('');
}

export function getPlayerName(): string | null {
  const v = read(NAME_KEY);
  return v ? sanitizeName(v) || null : null;
}

export function setPlayerName(name: string): void {
  write(NAME_KEY, sanitizeName(name));
}

/** Điểm cao nhất đã gửi thành công. Chỉ gửi lên bảng khi vượt mức này. */
export function getBestScore(): number {
  const n = Number(read(BEST_KEY));
  return Number.isFinite(n) ? n : 0;
}

export function setBestScore(points: number): void {
  write(BEST_KEY, String(points));
}