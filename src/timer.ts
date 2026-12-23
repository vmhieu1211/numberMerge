let elapsed = 0;
let startedAt: number | undefined;

export function resetTimer() {
  elapsed = 0;
  startedAt = undefined;
}

export function setRunning(running: boolean) {
  const now = performance.now();
  if (startedAt !== undefined) elapsed += now - startedAt;
  startedAt = running ? now : undefined;
}

export function formatTime(ms: number) {
  const s = Math.floor(ms / 1000);
  const minutes = Math.floor(s / 60);
  const seconds = String(s % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function getTime() {
  const current = startedAt === undefined ? 0 : performance.now() - startedAt;
  return formatTime(elapsed + current);
}
