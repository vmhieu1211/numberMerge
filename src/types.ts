export type Grid = readonly (readonly number[])[]; 
export type Direction = 'up' | 'down' | 'left' | 'right';

export type Status = 'menu' | 'playing' | 'paused' | 'over' | 'won';
export type GameState = Readonly<{
  status: Status;
  grid: Grid;
  score: number;
}>;

export type Command =
  | { type: 'move'; dir: Direction }
  | { type: 'pause' | 'resume' | 'restart' | 'undo' };
