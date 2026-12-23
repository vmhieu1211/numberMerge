import type { SoundName } from './sound';
import type { Command, GameState } from './types';
export function soundFor(
  before: GameState,
  after: GameState,
  cmd: Command,
): SoundName {
  if (cmd.type === 'restart') return 'start';
  if (cmd.type !== 'move') return 'click';
  if (after.status === 'won') return 'win';
  if (after.status === 'over') return 'lose';
  return after.score > before.score ? 'merge' : 'move';
}
