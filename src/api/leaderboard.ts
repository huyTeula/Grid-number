import {
  addDoc, collection, getDocs, limit, orderBy, query, serverTimestamp, type Timestamp,
} from 'firebase/firestore/lite';
import { db } from './firebase';

export interface ScoreEntry {
  name: string;
  points: number;
  createdAt: Date | null;
}

export const TOP_COUNT = 10;
const COLLECTION = 'scores';
const TIMEOUT_MS = 10_000;
const CACHE_MS = 30_000;

let cache: { at: number; data: ScoreEntry[] } | null = null;

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Hết thời gian chờ')), TIMEOUT_MS)),
  ]);
}

export async function submitScore(name: string, points: number): Promise<void> {
  await withTimeout(
    addDoc(collection(db, COLLECTION), { name, points, createdAt: serverTimestamp() }),
  );
  cache = null; // có điểm mới nên bảng cũ không còn đúng
}

export async function fetchTop(force = false): Promise<ScoreEntry[]> {
  if (!force && cache && Date.now() - cache.at < CACHE_MS) return cache.data;

  const q = query(collection(db, COLLECTION), orderBy('points', 'desc'), limit(TOP_COUNT));
  const snap = await withTimeout(getDocs(q));

  const data = snap.docs.map((d): ScoreEntry => {
    const x = d.data();
    const ts = x.createdAt as Timestamp | null | undefined;
    return {
      name: String(x.name ?? ''),
      points: Number(x.points ?? 0),
      createdAt: ts ? ts.toDate() : null,
    };
  });
  cache = { at: Date.now(), data };
  return data;
}