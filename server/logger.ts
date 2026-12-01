export type Logger = (line: string) => void;

/** Prefixes every line with the server clock's time, like the production log. */
export function createLogger(now: () => number, write: (line: string) => void = console.log): Logger {
  return (line) => write(`${new Date(now()).toISOString().slice(11, 23)} ${line}`);
}
