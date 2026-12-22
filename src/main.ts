import './style.css';
import { BOARD_SIZE, MAX_TILE_IMAGE, WIN_VALUE } from './config/gameConfig';
import {
  canMove,
  hasWon,
  move,
  spawn,
  type Direction,
  type Grid,
} from './core/grid';

const app = document.querySelector<HTMLDivElement>('#app')!;
const keys: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

const empty: Grid = Array.from({ length: BOARD_SIZE }, () =>
  Array<number>(BOARD_SIZE).fill(0),
);
let grid = spawn(spawn(empty)); // đầu ván có 2 ô
let score = 0;

function tileHtml(n: number) {
  if (n === 0) return '<div class="tile"></div>';
  if (n > MAX_TILE_IMAGE) return `<div class="tile big">${n}</div>`;
  return `<div class="tile"><img src="images/tiles/${n}.webp" alt="${n}" /></div>`;
}

function render() {
  const status = !canMove(grid)
    ? 'Thua rồi!'
    : hasWon(grid)
      ? `Đã đạt ${WIN_VALUE}!`
      : '';
  app.innerHTML = `
    <p aria-live="polite">Điểm: ${score} ${status}</p>
    <div class="board" style="--size: ${BOARD_SIZE}">${grid
      .flat()
      .map(tileHtml)
      .join('')}</div>`;
}

function play(dir: Direction) {
  const result = move(grid, dir);
  if (!result.moved) return; // không đổi thì không sinh ô mới
  grid = spawn(result.grid);
  score += result.score;
  render();
}

addEventListener('keydown', (e) => {
  const dir = keys[e.key];
  if (!dir) return;
  e.preventDefault(); // chặn cuộn trang
  play(dir);
});

render();
