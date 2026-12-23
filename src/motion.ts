import type { Direction, Grid } from './types';

export type Motion = { kind: 'slide' | 'merge' | 'new'; distance: number };

export function getMotions(before: Grid, after: Grid, dir: Direction) {
  const n = after.length;
  const old = before.flat();
  const now = after.flat();
  const motions: (Motion | undefined)[] = Array(n * n).fill(undefined);

  for (let line = 0; line < n; line++) {
    const cells = Array.from({ length: n }, (_, i) => {
      const p = dir === 'right' || dir === 'down' ? n - 1 - i : i;
      return dir === 'up' || dir === 'down' ? p * n + line : line * n + p;
    });
    const from = cells.map((_, i) => i).filter((i) => old[cells[i]!] !== 0);
    let k = 0;
    cells.forEach((cell, i) => {
      if (now[cell] === 0) return;
      if (k >= from.length) {
        motions[cell] = { kind: 'new', distance: 0 };
        return;
      }
      const merged = now[cell] !== old[cells[from[k]!]!];
      if (merged) k++; 
      motions[cell] = {
        kind: merged ? 'merge' : 'slide',
        distance: from[k]! - i,
      };
      k++;
    });
  }
  return motions;
}
