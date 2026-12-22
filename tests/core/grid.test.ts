import { expect, test } from 'vitest';
import { canMove, move, slideLeft, spawn } from '../../src/core/grid';

test.each([
  [[2, 0, 0, 2], [4, 0, 0, 0], 4],
  [[2, 2, 2, 2], [4, 4, 0, 0], 8],
  [[2, 2, 4, 0], [4, 4, 0, 0], 4],
])('slideLeft %j', (row, expected, score) => {
  expect(slideLeft(row)).toEqual({ row: expected, score });
});

test('move, spawn, canMove', () => {
  expect(
    move(
      [
        [2, 0],
        [2, 0],
      ],
      'down',
    ).grid,
  ).toEqual([
    [0, 0],
    [4, 0],
  ]);
  expect(
    move(
      [
        [2, 0],
        [4, 0],
      ],
      'left',
    ).moved,
  ).toBe(false);
  expect(
    spawn(
      [
        [2, 0],
        [0, 0],
      ],
      () => 0,
    ),
  ).toEqual([
    [2, 2],
    [0, 0],
  ]);
  expect(
    canMove([
      [2, 4],
      [4, 2],
    ]),
  ).toBe(false);
  expect(
    canMove([
      [2, 2],
      [4, 8],
    ]),
  ).toBe(true);
});
