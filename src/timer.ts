let elapsed = 0;
let startedAt :number | undefined;

export function resetTimer() {
    elapsed = 0;
    startedAt = undefined;
}

export function setRunning(running: boolean){
    const now = performance.now();
    if(startedAt !== undefined)
        elapsed += now - startedAt;
    startedAt = running ? now : undefined;
}

export function getTime() {
    const current = startedAt === undefined ? 0 : performance.now() - startedAt;
    const s = Math.floor((elapsed + current) / 1000);
     return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; 
}