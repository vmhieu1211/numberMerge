export function assertNever(x: never): never {
  throw new Error(`Chưa xử lý: ${JSON.stringify(x)}`);
}
