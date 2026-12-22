import { expect, test } from 'vitest';
import { GameController } from '../../src/game/GameController';

test('đi, tạm dừng, hoàn tác', () => {
  const game = new GameController();
  game.state = { status: 'playing', grid: [[2, 2], [0, 0]], score: 0 };
  const before = game.state;
  game.dispatch({ type: 'pause' });
  game.dispatch({ type: 'move', dir: 'left' });
  expect(game.state.score).toBe(0); 
  game.dispatch({ type: 'resume' });
  game.dispatch({ type: 'move', dir: 'left' });
  expect(game.state.score).toBe(4);
  game.dispatch({ type: 'undo' });
  expect(game.state).toEqual(before);
});