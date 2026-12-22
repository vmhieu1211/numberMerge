import type { Direction } from './grid';

export type Command =
  | { type: 'move'; dir: Direction }
  | { type: 'pause' | 'resume' | 'restart' | 'undo' };
export type Dispatch = (cmd: Command) => void;