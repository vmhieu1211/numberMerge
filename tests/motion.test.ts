import { expect, test } from 'vitest';
import { getMotions } from '../src/motion';

const slide = (distance: number) => ({ kind: 'slide', distance });
const merge = (distance: number) => ({ kind: 'merge', distance });
const fresh = { kind: 'new', distance: 0 };
const row = (r: number[]) => [r, [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
const none = undefined;

test('trượt, ghép và ô mới sinh', () => {
  const left = (a: number[], b: number[]) =>
    getMotions(row(a), row(b), 'left').slice(0, 4);
  expect(left([0, 2, 0, 4], [2, 4, 0, 2])).toEqual([
    slide(1),
    slide(2),
    none,
    fresh,
  ]);
  expect(left([2, 2, 2, 2], [4, 4, 0, 0])).toEqual([
    merge(1),
    merge(2),
    none,
    none,
  ]);
  expect(left([2, 2, 4, 0], [4, 4, 0, 0])).toEqual([
    merge(1),
    slide(1),
    none,
    none,
  ]);
});

test('đi phải và đi xuống', () => {
  expect(
    getMotions(
      [
        [2, 0],
        [0, 0],
      ],
      [
        [0, 2],
        [0, 0],
      ],
      'right',
    )[1],
  ).toEqual(slide(1));
  expect(
    getMotions(
      [
        [2, 0],
        [2, 0],
      ],
      [
        [0, 0],
        [4, 0],
      ],
      'down',
    )[2],
  ).toEqual(merge(1));
});
