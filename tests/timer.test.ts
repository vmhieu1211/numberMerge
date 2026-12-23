import { expect, test, vi } from 'vitest';
import { formatTime, getTime, resetTimer, setRunning } from '../src/timer';

test('không tính thời gian lúc dừng', () => {
  const now = vi.spyOn(performance, 'now');
  const at = (seconds: number) => now.mockReturnValue(seconds * 1000);
  at(0);
  setRunning(true);
  at(65);
  expect(getTime()).toBe('1:05');
  setRunning(false);
  at(100);
  expect(getTime()).toBe('1:05');
  setRunning(true);
  at(110);
  expect(getTime()).toBe('1:15');
  resetTimer();
  expect(getTime()).toBe('0:00');
  now.mockRestore();
});

test.each([
  [0, '0:00'],
  [9_999, '0:09'], // chưa đủ 10 giây
  [60_000, '1:00'],
  [65_000, '1:05'],
])('formatTime %i', (ms, expected) => {
  expect(formatTime(ms)).toBe(expected);
});
