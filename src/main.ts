import './style.css';
import { BOARD_SIZE, MIN_SWIPE, WIN_VALUE } from './config';
import { GameController } from './game';
import { getMotions, type Motion } from './motion';
import { playSound, toggleMuted, type SoundName } from './sound';
import type { Command, Direction, GameState, Status } from './types';
import {getTime, resetTimer, setRunning} from './timer';

const time = document.querySelector<HTMLElement>('#time')!;
const score = document.querySelector<HTMLElement>('#score')!;
const best = document.querySelector<HTMLElement>('#best')!;
const moves = document.querySelector<HTMLElement>('#moves')!;
const progress = document.querySelector<HTMLElement>('#progress')!;
const board = document.querySelector<HTMLElement>('#board')!;
const screen = document.querySelector<HTMLElement>('#screen')!;
const title = document.querySelector<HTMLElement>('#title')!;
const action = document.querySelector<HTMLButtonElement>('#action')!;
const undo = document.querySelector<HTMLButtonElement>('#undo')!;
const pause = document.querySelector<HTMLButtonElement>('#pause')!;
const restart = document.querySelector<HTMLButtonElement>('#restart')!;
const mute = document.querySelector<HTMLButtonElement>('#mute')!;
const game = new GameController();

const keys: Record<string, Command> = {
  ArrowUp: { type: 'move', dir: 'up' },
  ArrowDown: { type: 'move', dir: 'down' },
  ArrowLeft: { type: 'move', dir: 'left' },
  ArrowRight: { type: 'move', dir: 'right' },
  w: { type: 'move', dir: 'up' },
  s: { type: 'move', dir: 'down' },
  a: { type: 'move', dir: 'left' },
  d: { type: 'move', dir: 'right' },
  u: { type: 'undo' },
};

type View = {
  title: string;
  button: string;
  icon: 'play' | 'restart';
  cmd: Command;
};
const views: Record<Exclude<Status, 'playing'>, View> = {
  menu: {
    title: `Ghép ô giống nhau để đạt ${WIN_VALUE}`,
    button: 'Bắt đầu',
    icon: 'play',
    cmd: { type: 'restart' },
  },
  paused: {
    title: 'Tạm dừng',
    button: 'Tiếp tục',
    icon: 'play',
    cmd: { type: 'resume' },
  },
  won: {
    title: `Đã đạt ${WIN_VALUE}!`,
    button: 'Chơi tiếp',
    icon: 'play',
    cmd: { type: 'resume' },
  },
  over: {
    title: 'Hết nước đi',
    button: 'Chơi lại',
    icon: 'restart',
    cmd: { type: 'restart' },
  },
};

const BEST_KEY = 'number-merge:best';
function loadBest() {
  try {
    const n = Number(localStorage.getItem(BEST_KEY));
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}
let bestScore = loadBest();
function updateBest(n: number) {
  if (n <= bestScore) return;
  bestScore = n;
  try {
    localStorage.setItem(BEST_KEY, String(n));
  } catch {
  }
}

const steps = Array.from(
  { length: Math.log2(WIN_VALUE) },
  (_, i) => 2 ** (i + 1),
);
function progressHtml(max: number) {
  return steps
    .map(
      (n) =>
        `<span class="tile ${n > max ? 'locked' : ''}" data-value="${n}">${n}</span>`,
    )
    .join('');
}

const back: Record<Direction, [x: number, y: number]> = {
  left: [1, 0],
  right: [-1, 0],
  up: [0, 1],
  down: [0, -1],
};

function cellHtml(n: number, motion?: Motion, dir: Direction = 'left') {
  if (n === 0) return '<div class="cell"></div>';
  const [x, y] = back[dir].map((v) => v * (motion?.distance ?? 0));
  return `<div class="cell"><div class="tile ${motion?.kind ?? ''}" data-value="${n}" style="--len: ${String(n).length}; --dx: ${x}; --dy: ${y}">${n}</div></div>`;
}

function render(motions: (Motion | undefined)[] = [], dir?: Direction) {
  const { status, grid } = game.state;
  setRunning(status === 'playing');
  time.textContent = getTime();
  updateBest(game.state.score);
  score.textContent = String(game.state.score);
  best.textContent = String(bestScore);
  moves.textContent = String(game.moves);
  progress.innerHTML = progressHtml(Math.max(...grid.flat()));
  board.innerHTML = grid
    .flat()
    .map((n, i) => cellHtml(n, motions[i], dir))
    .join('');
  undo.disabled = !game.canUndo;
  pause.disabled = status !== 'playing';

  document.body.dataset.status = status; // CSS dựa vào đây để đổi màn
  screen.hidden = status === 'playing';
  if (status === 'playing') return;
  const view = views[status];
  title.textContent = view.title;
  action.title = view.button;
  action.ariaLabel = view.button; 
  action.querySelector('use')!.setAttribute('href', `#i-${view.icon}`);
  action.onclick = () => dispatch(view.cmd);
  action.focus(); 
}

function soundFor(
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

function dispatch(cmd: Command) {
  const before = game.state;
  game.dispatch(cmd);
  if (game.state === before) {
    if (cmd.type === 'move' && before.status === 'playing') playSound('error');
    return;
  }
  playSound(soundFor(before, game.state, cmd));
  if(cmd.type === 'restart') resetTimer();
  if (cmd.type === 'move')
    render(getMotions(before.grid, game.state.grid, cmd.dir), cmd.dir);
  else if (cmd.type === 'restart')
    render(game.state.grid.flat().map(() => ({ kind: 'new', distance: 0 })));
  else render();
}

undo.addEventListener('click', () => dispatch({ type: 'undo' }));
pause.addEventListener('click', () => dispatch({ type: 'pause' }));
restart.addEventListener('click', () => dispatch({ type: 'restart' }));
mute.addEventListener('click', () => {
  const muted = toggleMuted();
  mute.ariaPressed = String(muted);
  mute
    .querySelector('use')!
    .setAttribute('href', muted ? '#i-muted' : '#i-sound');
});

addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const cmd: Command | undefined =
    e.key === 'Escape'
      ? { type: game.state.status === 'paused' ? 'resume' : 'pause' }
      : keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; 
  if (!cmd) return;
  e.preventDefault(); 
  dispatch(cmd);
});


let startX = 0;
let startY = 0;
board.addEventListener('pointerdown', (e) => {
  startX = e.clientX;
  startY = e.clientY;
  board.setPointerCapture(e.pointerId); 
});
board.addEventListener('pointerup', (e) => {
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < MIN_SWIPE) return;
  const horizontal = Math.abs(dx) > Math.abs(dy);
  const dir = horizontal ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  dispatch({ type: 'move', dir });
});

board.style.setProperty('--size', String(BOARD_SIZE));
render(); 

setInterval(() => (time.textContent = getTime()), 250);

//rời tab = pause
document.addEventListener('visibilitychange', () => {
  if (document.hidden) dispatch({ type: 'pause' });
});