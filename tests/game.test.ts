import { expect, test } from 'vitest';
import { GameController } from '../src/game';

test('đi, tạm dừng, hoàn tác', () => {
  const game = new GameController();
  game.state = {
    status: 'playing',
    grid: [
      [2, 2],
      [0, 0],
    ],
    score: 0,
  };
  const before = game.state;
  game.dispatch({ type: 'pause' });
  game.dispatch({ type: 'move', dir: 'left' });
  expect(game.state.score).toBe(0);
  game.dispatch({ type: 'resume' });
  game.dispatch({ type: 'move', dir: 'left' });
  expect(game.state.score).toBe(4);
  expect(game.moves).toBe(1);
  game.dispatch({ type: 'undo' });
  expect(game.state).toEqual(before);
});

test('đạt 2048 thì dừng lại, bấm chơi tiếp mới đi được', () => {
  const game = new GameController();
  game.state = {
    status: 'playing',
    grid: [
      [1024, 1024],
      [0, 0],
    ],
    score: 0,
  };
  game.dispatch({ type: 'move', dir: 'left' });
  expect(game.state.status).toBe('won');

  const won = game.state;
  game.dispatch({ type: 'move', dir: 'right' });
  expect(game.state).toBe(won);
  game.dispatch({ type: 'resume' });
  expect(game.state.status).toBe('playing');
});

test('đã có 2048 thì không báo thắng lại', () => {
  const game = new GameController();
  game.state = {
    status: 'playing',
    grid: [
      [2048, 0],
      [0, 0],
    ],
    score: 0,
  };
  game.dispatch({ type: 'move', dir: 'right' });
  expect(game.state.status).toBe('playing');
});

test('hết nước đi thì thua, vẫn hoàn tác được', () => {
  const game = new GameController();
  game.state = {
    status: 'playing',
    grid: [
      [4, 4],
      [16, 32],
    ],
    score: 0,
  };
  const before = game.state;
  game.dispatch({ type: 'move', dir: 'left' });
  expect(game.state.status).toBe('over');
  game.dispatch({ type: 'undo' });
  expect(game.state).toBe(before);
});

test('ván mới có 2 ô, điểm 0, không hoàn tác về ván cũ', () => {
  const game = new GameController();
  game.state = {
    status: 'playing',
    grid: [
      [2, 2],
      [0, 0],
    ],
    score: 0,
  };
  game.dispatch({ type: 'move', dir: 'left' });
  game.dispatch({ type: 'restart' });
  const fresh = game.state;
  expect(fresh.grid.flat().filter((n) => n > 0)).toHaveLength(2);
  expect(fresh.score).toBe(0);
  game.dispatch({ type: 'undo' });
  expect(game.state).toBe(fresh);
});

test('mỗi ván chỉ hoàn tác được một lần', () => {
  const game = new GameController();
  game.state = {
    status: 'playing',
    grid: [
      [2, 2],
      [0, 0],
    ],
    score: 0,
  };
  game.dispatch({ type: 'undo' });
  game.dispatch({ type: 'move', dir: 'left' });
  game.dispatch({ type: 'undo' });
  expect(game.state.score).toBe(0);

  game.dispatch({ type: 'move', dir: 'left' });
  const after = game.state;
  game.dispatch({ type: 'undo' });
  expect(game.state).toBe(after);
});
