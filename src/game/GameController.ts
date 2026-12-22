import { BOARD_SIZE } from '../config/gameConfig';
import { canMove, hasWon, move, spawn } from '../core/grid';
import type { Command } from '../types/event';
import type { Direction, Grid } from '../types/grid';
import type { GameState } from '../types/state';
import { assertNever } from '../utils/assertNever';

const empty: Grid = Array.from({ length: BOARD_SIZE }, () =>
  Array<number>(BOARD_SIZE).fill(0),
);

export class GameController {
  state: GameState = { status: 'menu', grid: empty, score: 0 };
  private past: GameState[] = []; // Undo

  dispatch(cmd: Command) {
    const { status, grid } = this.state;
    switch (cmd.type) {
      case 'move':
        if (status === 'playing') this.move(cmd.dir);
        break;
      case 'pause':
        if (status === 'playing') this.state = { ...this.state, status: 'paused' };
        break;
      case 'resume': 
        if (status === 'paused' || status === 'won')
          this.state = { ...this.state, status: canMove(grid) ? 'playing' : 'over' };
        break;
      case 'restart':
        this.past = [];
        this.state = { status: 'playing', grid: spawn(spawn(empty)), score: 0 };
        break;
      case 'undo':
        if (status !== 'paused') this.state = this.past.pop() ?? this.state;
        break;
      default:
        assertNever(cmd);
    }
  }

  private move(dir: Direction) {
    const { grid, score } = this.state;
    const result = move(grid, dir);
    if (!result.moved) return;
    this.past.push(this.state);
    const next = spawn(result.grid);
    const justWon = hasWon(next) && !hasWon(grid); 
    this.state = {
      status: justWon ? 'won' : canMove(next) ? 'playing' : 'over',
      grid: next,
      score: score + result.score,
    };
  }
}

