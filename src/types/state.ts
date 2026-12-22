import type { Grid } from './grid';

export type Status = 'menu' | 'playing' | 'paused' | 'over' | 'won';
export type GameState = Readonly<{
    status: Status;
    grid: Grid;
    score: number;
}>;