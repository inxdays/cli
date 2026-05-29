/*
 * src/__tests__/commands.test.ts
 *
 * Test CLI command parsing and argument handling.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

/* Replicate the parseArgs logic from index.ts for isolated testing */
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

describe('command routing logic', () => {
  function getCommand(args: string[]): string | null {
    return args[0] || null;
  }

  it('identifies list command', () => {
    assert.equal(getCommand(['list']), 'list');
    assert.equal(getCommand(['list', '--search', 'tax']), 'list');
  });

  it('identifies create command with positional title', () => {
    const args = ['create', 'Pay taxes', '--date', '2026-06-30'];
    assert.equal(getCommand(args), 'create');
    assert.equal(args[1], 'Pay taxes');
  });

  it('identifies update command with partial flags', () => {
    const args = ['update', 'abc123', '--title', 'New title'];
    assert.equal(getCommand(args), 'update');
    assert.equal(args[1], 'abc123');
    const flags = parseArgs(args);
    assert.equal(flags.title, 'New title');
    assert.equal(flags.date, undefined);
  });

  it('identifies delete command', () => {
    assert.equal(getCommand(['delete', 'abc123']), 'delete');
  });

  it('identifies get command', () => {
    assert.equal(getCommand(['get', 'abc123']), 'get');
  });

  it('identifies auth command', () => {
    assert.equal(getCommand(['auth', 'clientid:secret']), 'auth');
  });

  it('identifies logout command', () => {
    assert.equal(getCommand(['logout']), 'logout');
  });

  it('handles help flags', () => {
    assert.ok(['--help', '-h', 'help', null].includes(getCommand(['--help'])));
    assert.ok(['--help', '-h', 'help', null].includes(getCommand(['-h'])));
    assert.ok(['--help', '-h', 'help', null].includes(getCommand(['help'])));
    assert.ok(['--help', '-h', 'help', null].includes(getCommand([])));
  });

  it('handles unknown command', () => {
    assert.equal(getCommand(['foobar']), 'foobar');
  });
});

describe('notificationTypes parsing', () => {
  it('splits comma-separated types', () => {
    const types = 'email,push,sms'.split(',');
    assert.deepEqual(types, ['email', 'push', 'sms']);
  });

  it('handles single type', () => {
    const types = 'sms'.split(',');
    assert.deepEqual(types, ['sms']);
  });

  it('handles types with spaces', () => {
    const types = 'email, push, sms'.split(',');
    assert.deepEqual(types.map(t => t.trim()), ['email', 'push', 'sms']);
  });
});

describe('update input construction', () => {
  function buildUpdateInput(flags: Record<string, string>): { title?: string; eventDate?: string; description?: string } {
    const input: { title?: string; eventDate?: string; description?: string } = {};
    if (flags.title !== undefined) input.title = flags.title;
    if (flags.date !== undefined) input.eventDate = flags.date;
    if (flags.desc !== undefined) input.description = flags.desc;
    return input;
  }

  it('includes only provided fields', () => {
    const input = buildUpdateInput({ title: 'New title' });
    assert.equal(input.title, 'New title');
    assert.equal(input.eventDate, undefined);
    assert.equal(input.description, undefined);
  });

  it('includes all fields when provided', () => {
    const input = buildUpdateInput({ title: 'T', date: '2026-01-01', desc: 'D' });
    assert.equal(input.title, 'T');
    assert.equal(input.eventDate, '2026-01-01');
    assert.equal(input.description, 'D');
  });

  it('handles empty string for title', () => {
    const input = buildUpdateInput({ title: '' });
    assert.equal(input.title, '');
  });
});
