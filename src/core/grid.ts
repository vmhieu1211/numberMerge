import { SPAWN_TWO_CHANCE, WIN_VALUE } from '../config/gameConfig';
import type { Direction, Grid } from '../types/grid';

export function slideLeft(row: number[]) {
  const tiles = row.filter((n) => n !== 0);
  const out: number[] = [];
  let score = 0;
  for (let i = 0; i < tiles.length; i++) {
    const n = tiles[i]!;
    if (n === tiles[i + 1]) {
      out.push(n * 2);
      score += n * 2;
      i++;
    } else out.push(n);
  }
  while (out.length < row.length) out.push(0);
  return { row: out, score };
}
const flip = (g: Grid): Grid => g.map((r) => [...r].reverse());
const transpose = (g: Grid): Grid => g.map((_, i) => g.map((r) => r[i]!)); // bàn vuông

export function move(grid: Grid, dir: Direction) {
  const vertical = dir === 'up' || dir === 'down';
  const reversed = dir === 'right' || dir === 'down';

  let g = vertical ? transpose(grid) : grid;
  if (reversed) g = flip(g);
  const results = g.map(slideLeft);
  g = results.map((r) => r.row);
  if (reversed) g = flip(g); // hoàn tác theo thứ tự ngược lại
  if (vertical) g = transpose(g);

  return {
    grid: g,
    score: results.reduce((sum, r) => sum + r.score, 0),
    moved: g.some((r, y) => r.some((n, x) => n !== grid[y]![x])),
  };
}

export function spawn(grid: Grid, rng = Math.random): Grid {
  const empty = grid.flatMap((r, y) =>
    r.flatMap((n, x) => (n === 0 ? [{ x, y }] : [])),
  );
  const cell = empty[Math.floor(rng() * empty.length)];
  if (!cell) return grid; // bàn đầy
  const value = rng() < SPAWN_TWO_CHANCE ? 2 : 4;
  return grid.map((r, y) =>
    r.map((n, x) => (x === cell.x && y === cell.y ? value : n)),
  );
}

export const hasWon = (g: Grid) => g.some((r) => r.some((n) => n >= WIN_VALUE));
export const canMove = (g: Grid) =>
  (['up', 'down', 'left', 'right'] as const).some((d) => move(g, d).moved);
