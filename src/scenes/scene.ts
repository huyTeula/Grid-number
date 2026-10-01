import type { Container } from 'pixi.js';

export interface Scene {
  readonly container: Container;
  enter(): void | Promise<void>;
  exit(): void;
  update?(deltaMs: number): void;
}