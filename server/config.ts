import { existsSync, readFileSync } from 'node:fs';

// Minimal .env loader so the project has no extra runtime dependencies.
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split('\n')) {
    const match = /^\s*([A-Z_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2];
  }
}

export const config = {
  port: Number(process.env.PORT ?? 3017),
};
