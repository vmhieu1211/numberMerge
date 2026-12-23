import { expect, test } from 'vitest';
import { soundFor } from '../src/soundFor';
import type { Command, GameState, Status } from '../src/types';

const state = (status: Status, score = 0): GameState => ({
  status,
  score,
  grid: [],
});
const before = state('playing', 100);
const move: Command = { type: 'move', dir: 'left' };

test('nước đi: ghép khi điểm tăng, không thì đi thường', () => {
  expect(soundFor(before, state('playing', 100), move)).toBe('move');
  expect(soundFor(before, state('playing', 104), move)).toBe('merge');
});

test('thắng và thua được ưu tiên hơn ghép', () => {
  expect(soundFor(before, state('won', 2148), move)).toBe('win');
  expect(soundFor(before, state('over', 104), move)).toBe('lose');
});

test('lệnh không phải nước đi', () => {
  expect(soundFor(before, state('playing'), { type: 'restart' })).toBe('start');
  for (const type of ['undo', 'pause', 'resume'] as const)
    expect(soundFor(before, before, { type })).toBe('click');

  expect(soundFor(state('won'), state('over'), { type: 'resume' })).toBe(
    'click',
  );
});
