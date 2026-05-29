/*
 * src/config.ts
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const CONFIG_DIR = join(homedir(), '.config', 'inxdays');
const TOKEN_FILE = join(CONFIG_DIR, 'token');
const DEFAULT_API_URL = 'https://api.inxdays.com';

export interface Config {
  token: string;
  apiUrl: string;
}

export function getConfig(): Config {
  const apiUrl = process.env.INXDAYS_API_URL || DEFAULT_API_URL;
  let token = process.env.INXDAYS_TOKEN;
  if (!token) {
    try {
      token = readFileSync(TOKEN_FILE, 'utf8').trim();
    } catch {
      // no token file
    }
  }
  return { token: token || '', apiUrl };
}

export function saveToken(token: string): void {
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(TOKEN_FILE, token.trim(), { mode: 0o600 });
  console.log(`Token saved to ${TOKEN_FILE}`);
}

export function clearToken(): void {
  try {
    writeFileSync(TOKEN_FILE, '', { mode: 0o600 });
  } catch {
    // ignore
  }
}
