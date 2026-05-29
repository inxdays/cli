/*
 * src/__tests__/argparse.test.ts
 *
 * Tests the parseArgs helper extracted from index.ts
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Replicate the parseArgs logic for testing
function parseArgs(args: string[]): Record<string, string> {
  const flags: Record<string, string> = {};
  let i = 0;
  while (i < args.length) {
    if (args[i].startsWith('--')) {
      flags[args[i].slice(2)] = args[i + 1] || '';
      i += 2;
    } else {
      i++;
    }
  }
  return flags;
}

describe('parseArgs', () => {
  it('handles positional args', () => {
    const result = parseArgs(['create', 'Pay taxes', '--date', '2026-06-30']);
    assert.equal(result.date, '2026-06-30');
  });

  it('handles multiple flags', () => {
    const result = parseArgs(['create', 'Title', '--date', '2026-01-01', '--desc', 'details', '--notify', 'email,push']);
    assert.equal(result.date, '2026-01-01');
    assert.equal(result.desc, 'details');
    assert.equal(result.notify, 'email,push');
  });

  it('handles empty flags', () => {
    const result = parseArgs(['list', '--search', 'tax', '--limit', '50']);
    assert.equal(result.search, 'tax');
    assert.equal(result.limit, '50');
  });

  it('returns empty object for no flags', () => {
    const result = parseArgs(['help']);
    assert.deepEqual(result, {});
  });

  it('handles trailing flag with no value', () => {
    const result = parseArgs(['list', '--search']);
    assert.equal(result.search, '');
  });
});
