export type Rng = () => number;

export const randInt = (n: number, rng: Rng = Math.random): number =>
  Math.floor(rng() * n);

export function shuffle<T>(arr: T[], rng: Rng = Math.random): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(i + 1, rng);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const pick = <T>(arr: readonly T[], rng: Rng = Math.random): T =>
  arr[randInt(arr.length, rng)];