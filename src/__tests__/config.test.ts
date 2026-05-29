/*
 * src/__tests__/config.test.ts
 */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

describe('config', () => {
  let originalEnv: Record<string, string | undefined>;

  beforeEach(() => {
    originalEnv = {
      INXDAYS_API_URL: process.env.INXDAYS_API_URL,
      INXDAYS_TOKEN: process.env.INXDAYS_TOKEN,
    };
    delete process.env.INXDAYS_API_URL;
    delete process.env.INXDAYS_TOKEN;
  });

  afterEach(() => {
    if (originalEnv.INXDAYS_API_URL === undefined) delete process.env.INXDAYS_API_URL;
    else process.env.INXDAYS_API_URL = originalEnv.INXDAYS_API_URL;
    if (originalEnv.INXDAYS_TOKEN === undefined) delete process.env.INXDAYS_TOKEN;
    else process.env.INXDAYS_TOKEN = originalEnv.INXDAYS_TOKEN;
  });

  it('returns default apiUrl when no env var', async () => {
    const { getConfig } = await import('../config');
    const cfg = getConfig();
    assert.equal(cfg.apiUrl, 'https://api.inxdays.com');
  });

  it('uses INXDAYS_API_URL env var', async () => {
    process.env.INXDAYS_API_URL = 'https://custom.example.com';
    const { getConfig } = await import('../config');
    const cfg = getConfig();
    assert.equal(cfg.apiUrl, 'https://custom.example.com');
  });

  it('uses INXDAYS_TOKEN env var', async () => {
    process.env.INXDAYS_TOKEN = 'sk-test:secret';
    const { getConfig } = await import('../config');
    const cfg = getConfig();
    assert.equal(cfg.token, 'sk-test:secret');
  });

  it('env token takes precedence over file token', async () => {
    // There might already be a token file on disk, but env should win
    process.env.INXDAYS_TOKEN = 'env-token';
    const { getConfig } = await import('../config');
    const cfg = getConfig();
    assert.equal(cfg.token, 'env-token');
  });

  it('saveToken and clearToken work correctly', async () => {
    const { saveToken, getConfig, clearToken } = await import('../config');
    const tokenFile = path.join(os.homedir(), '.config', 'inxdays', 'token');

    // Save a unique token
    const testToken = 'test-clientid:test-secret-' + Date.now();
    saveToken(testToken);

    // Verify file exists and has correct content
    assert.ok(fs.existsSync(tokenFile), 'token file should exist');
    const content = fs.readFileSync(tokenFile, 'utf-8').trim();
    assert.equal(content, testToken);

    // Verify getConfig reads it (no env var set)
    delete process.env.INXDAYS_TOKEN;
    const cfg = getConfig();
    assert.equal(cfg.token, testToken);

    // Verify permissions
    const stats = fs.statSync(tokenFile);
    assert.equal(stats.mode & 0o777, 0o600);

    // Clear token
    clearToken();
    const cfgAfter = getConfig();
    // After clear, token should be empty (file is empty)
    assert.equal(cfgAfter.token, '');
  });

  it('getConfig returns empty token when no token available', async () => {
    // If no token file exists and no env var, should return ''
    const { clearToken, getConfig } = await import('../config');
    // Clear any existing token
    clearToken();
    delete process.env.INXDAYS_TOKEN;
    const cfg = getConfig();
    assert.equal(cfg.token, '');
  });
});


